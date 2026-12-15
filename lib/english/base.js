/**
 * 英语学习模块公共层。
 *
 * 八个学科服务（vocab / grammar / listening / reading / papers / writing /
 * translation / speaking）共享以下基础设施，各模块只保留数据解析与差异字段：
 *
 *   - 分数读写校验   storedScore / inputScore
 *   - 英文词数统计   countEnglishWords
 *   - 进度存储       createProgressStore（容错读 + 文件锁 + 原子写 + 默认态清理）
 *                      传 historyRecord 且本次有真实分数时，自动把作答明细
 *                      （{ at, score, correct, total, wrong, picks }）追加到
 *                      条目的 history（声明 entryFields 含 'history' 时保留），
 *                      供错题本 latestWrongKeys 与进步曲线使用。
 *   - 学习统计       computeStats
 *   - 列表分页       paginate
 *   - 状态筛选       matchesStatusFilter
 *   - 数据缓存       createDataLoader（按文件 mtime + size 失效，编辑 JSON 免重启生效）
 */
import fs from 'node:fs'
import { writeFileAtomicSync } from '../core/fsx.js'
import { withFileLock } from '../core/store.js'

export const STATUSES = new Set(['new', 'learning', 'mastered'])

/** 统计英文单词数：只数字母词，忽略数字、标点与中文。 */
export function countEnglishWords(text) {
  const matches = String(text ?? '').match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)
  return matches ? matches.length : 0
}

/** 读取历史数据时容错：null / 空串 / 布尔值都不应当被 Number() 变成 0 分。 */
export function storedScore(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null
  const raw = typeof value === 'string' ? value.trim() : value
  if (raw === '') return null
  const score = Number(raw)
  if (!Number.isFinite(score)) return null
  return Math.min(100, Math.max(0, Math.trunc(score)))
}

/** 写入时校验：非法分数必须报错，不能像读取时那样静默夹到 0 或 100。 */
export function inputScore(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null
  const raw = typeof value === 'string' ? value.trim() : value
  if (raw === '') return null
  const score = Number(raw)
  if (!Number.isFinite(score) || score < 0 || score > 100) return null
  return Math.round(score)
}

/** 容错读取 JSON 对象文件：不存在 / 损坏 / 非对象一律返回空对象。 */
export function readJsonObject(file) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

/**
 * 进度条目归一化工厂。
 * 基础字段 status / star / updatedAt 所有模块一致；
 * 数值扩展字段按模块声明：
 *   attempts / lastWords / lastDuration → 非负整数
 *   lastScore / bestScore → 容错分数（0–100 或 null）
 */
export function createEntryNormalizer(fields = []) {
  const scoreFields = new Set(['lastScore', 'bestScore'])
  const withHistory = fields.includes('history')
  const fieldSet = new Set(fields.filter((field) => field !== 'history'))
  return (value) => {
    const entry = {
      status: STATUSES.has(value?.status) ? value.status : 'new',
      star: value?.star === true,
      updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
    }
    for (const field of fieldSet) {
      entry[field] = scoreFields.has(field)
        ? storedScore(value?.[field])
        : Math.max(0, Math.trunc(Number(value?.[field])) || 0)
    }
    if (withHistory) {
      entry.history = Array.isArray(value?.history)
        ? value.history.map(normalizeHistoryRecord).filter(Boolean).slice(-HISTORY_MAX)
        : []
    }
    return entry
  }
}

/**
 * 进度存储：进程内无需缓存（进度文件很小，每次读盘），写入走文件锁 + 原子写。
 *
 *   const store = createProgressStore({
 *     file: listeningProgressPath,
 *     entryFields: ['attempts', 'lastScore'],
 *   })
 *
 *   store.update(id, patch, {
 *     exists: (key) => map.has(key),
 *     notFoundMessage: '听力材料不存在：',
 *     validate: (patch) => {
 *       const extra = {}
 *       if (patch.score !== undefined) {
 *         const score = inputScore(patch.score)
 *         if (score === null) throw new Error('分数需在 0–100 之间')
 *         extra.score = score
 *       }
 *       return extra
 *     },
 *     apply: (next, extra) => {
 *       if (extra.score !== undefined) {
 *         next.attempts += 1
 *         next.lastScore = extra.score
 *         if (next.status === 'new') next.status = 'learning'
 *       }
 *     },
 *   })
 *
 * update 返回归一化后的最新条目；回到默认状态时自动删除记录，避免文件膨胀。
 */
export function createProgressStore({ file, entryFields = [] }) {
  const normalizeEntry = createEntryNormalizer(entryFields)
  const readAllProgress = () => readJsonObject(file)

  function progressMap() {
    const out = {}
    for (const [id, value] of Object.entries(readAllProgress())) out[id] = normalizeEntry(value)
    return out
  }

  function isDefaultEntry(entry) {
    const { updatedAt: _ignored, ...rest } = entry
    const { updatedAt: _defaultIgnored, ...defaultRest } = normalizeEntry({})
    return JSON.stringify(rest) === JSON.stringify(defaultRest)
  }

  function update(id, patch = {}, opts = {}) {
    const key = String(id ?? '').trim()
    if (opts.exists && !opts.exists(key)) {
      throw new Error(`${opts.notFoundMessage || '条目不存在：'}${key || '(空)'}`)
    }
    if (patch.status !== undefined && !STATUSES.has(String(patch.status))) throw new Error('状态不合法')
    // validate 只返回实际出现的扩展字段，便于判断「有没有要更新的字段」。
    const extra = opts.validate ? opts.validate(patch) : {}
    if (!['status', 'star', 'historyRecord', ...Object.keys(extra)].some((field) => patch[field] !== undefined)) {
      throw new Error('没有要更新的字段')
    }
    // 历史记录只在真实作答（分数）时落盘；格式不合法静默忽略，不让判分失败。
    const historyRecord = patch.historyRecord !== undefined
      ? normalizeHistoryRecord(patch.historyRecord)
      : undefined

    const saved = withFileLock(file, () => {
      const all = readAllProgress()
      const next = normalizeEntry(all[key])
      if (patch.status !== undefined) next.status = String(patch.status)
      if (patch.star !== undefined) next.star = patch.star === true
      if (opts.apply) opts.apply(next, extra, patch)
      if (historyRecord && extra.score !== undefined) {
        next.history = appendHistory(next.history, historyRecord)
      }
      next.updatedAt = new Date().toISOString()
      if (isDefaultEntry(next)) delete all[key]
      else all[key] = next
      writeFileAtomicSync(file, JSON.stringify(all, null, 2) + '\n')
      return next
    })
    if (opts.log) opts.log({ key, saved, extra, patch })
    return saved
  }

  return { file, normalizeEntry, readAllProgress, progressMap, update }
}

/**
 * 学习统计。progress 需是 progressMap() 的产物；
 * knownIds 用于剔除已删除条目的残留进度（vocab / grammar 不需要）。
 * opts: { questions, bestScore } — 套题 / 阅读需要额外字段。
 */
export function computeStats({ total, progress, knownIds = null, questions = null, bestScore: withBest = false }) {
  let learning = 0
  let mastered = 0
  let starred = 0
  let attempts = 0
  let scoreSum = 0
  let scored = 0
  let best = 0
  for (const [id, entry] of Object.entries(progress)) {
    if (knownIds && !knownIds.has(id)) continue
    if (entry.status === 'learning') learning += 1
    if (entry.status === 'mastered') mastered += 1
    if (entry.star) starred += 1
    if (entry.attempts !== undefined) attempts += entry.attempts
    if (entry.lastScore !== undefined && entry.lastScore !== null) {
      scoreSum += entry.lastScore
      scored += 1
    }
    if (entry.bestScore !== undefined && entry.bestScore !== null) best = Math.max(best, entry.bestScore)
  }
  const stats = {
    total,
    new: Math.max(0, total - learning - mastered),
    learning,
    mastered,
    starred,
    studied: learning + mastered,
  }
  if (questions !== null) stats.questions = questions
  // 无分数概念的模块（vocab / grammar）不输出 attempts / avgScore。
  if (progress && Object.values(progress).some((entry) => entry.attempts !== undefined)) {
    stats.attempts = attempts
    stats.avgScore = scored ? Math.round(scoreSum / scored) : 0
  }
  if (withBest) stats.bestScore = best
  return stats
}

/**
 * 列表分页。defaultSize 为模块默认每页条数，minSize 允许 vocab / grammar 的下限 10。
 */
export function paginate(matches, { page = 1, pageSize = 20, defaultSize = 20, minSize = 5 } = {}) {
  const size = Math.min(200, Math.max(minSize, Math.trunc(Number(pageSize)) || defaultSize))
  const total = matches.length
  const pages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages)
  const start = (current - 1) * size
  return { total, page: current, pageSize: size, pages, items: matches.slice(start, start + size) }
}

/** 状态筛选：'' 不过滤；starred 只看收藏；其余按 status 精确匹配。 */
export function matchesStatusFilter(state, statusKey) {
  if (statusKey === 'starred') return state.star === true
  if (STATUSES.has(statusKey)) return state.status === statusKey
  return true
}

/**
 * 校验并归一化按题号键控的作答（听力 / 阅读）。
 * answers 形如 { "0": 2, "1": 0 }；非法键、越界选项一律报错，未作答的题为 null。
 * optionCountOf(index) 返回该题选项数，用于越界校验。
 */
export function normalizePicks(answers, total, optionCountOf) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    throw new Error('作答格式不正确：需要 { 题号: 选项序号 } 对象')
  }
  const picks = new Array(total).fill(null)
  for (const [rawKey, rawValue] of Object.entries(answers)) {
    const index = Math.trunc(Number(rawKey))
    if (!Number.isInteger(index) || index < 0 || index >= total) {
      throw new Error(`题目序号不合法：${rawKey}`)
    }
    const picked = Math.trunc(Number(rawValue))
    const options = optionCountOf(index)
    if (!Number.isInteger(picked) || picked < 0 || picked >= options) {
      throw new Error(`选项序号不合法：第 ${index + 1} 题`)
    }
    picks[index] = picked
  }
  return picks
}

/** 由答对数计算 0–100 分（四舍五入）。 */
export function scoreOf(correctCount, total) {
  return total > 0 ? Math.round((correctCount / total) * 100) : 0
}

const HISTORY_MAX = 20

/**
 * 归一化一条答题历史记录（grade 落盘用）：
 *   { at, score, correct, total, duration?, wrong?, picks? }
 * wrong 是答错题的键数组（听力/阅读为题号，套题为 "文章id:题目id"）；
 * picks 是我的作答（题号数组或 { 题目键: 选项序号 } 对象），错题本回显用。
 * 超长截断，不抛错——历史记录属于最佳努力保存，不应让判分失败。
 */
export function normalizeHistoryRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const at = typeof raw.at === 'string' && raw.at ? raw.at : new Date().toISOString()
  const score = storedScore(raw.score)
  const record = {
    at,
    score,
    correct: Math.max(0, Math.trunc(Number(raw.correct)) || 0),
    total: Math.max(0, Math.trunc(Number(raw.total)) || 0),
  }
  if (raw.duration !== undefined) {
    record.duration = Math.max(0, Math.trunc(Number(raw.duration)) || 0)
  }
  if (Array.isArray(raw.wrong)) {
    record.wrong = raw.wrong.slice(0, 100).map((key) => String(key))
  }
  if (Array.isArray(raw.picks)) {
    record.picks = raw.picks.slice(0, 100)
  } else if (raw.picks && typeof raw.picks === 'object') {
    record.picks = Object.fromEntries(Object.entries(raw.picks).slice(0, 100))
  }
  return record
}

/** 追加一条历史记录并截断到最近 HISTORY_MAX 条；返回新数组（不改原数组）。 */
export function appendHistory(history, record) {
  const normalized = normalizeHistoryRecord(record)
  if (!normalized) return Array.isArray(history) ? history.slice(0, HISTORY_MAX) : []
  return [...(Array.isArray(history) ? history : []), normalized].slice(-HISTORY_MAX)
}

/** 从条目最近一条历史里取答错的题键数组；没有历史或上次全对返回 []。 */
export function latestWrongKeys(entry) {
  const history = Array.isArray(entry?.history) ? entry.history : []
  const last = history[history.length - 1]
  return Array.isArray(last?.wrong) ? last.wrong : []
}

/**
 * 数据缓存：按 watch 列表里每个文件的 mtime + size 生成指纹，
 * 指纹不变直接返回缓存；文件被编辑后下次调用自动重新解析。
 *
 *   const loader = createDataLoader({ watch: [DATA_FILE], parse: () => {...} })
 *   loader.load()   // 解析失败会抛出模块自己的错误
 *   loader.clear()  // 手动失效（如套题导入后）
 */
export function createDataLoader({ watch, parse }) {
  let cache = null
  let stamp = ''
  const fingerprint = () => watch.map((file) => {
    try {
      const stat = fs.statSync(file)
      return `${stat.mtimeMs}:${stat.size}`
    } catch {
      return 'missing'
    }
  }).join('|')

  const load = () => {
    const current = fingerprint()
    if (cache && current === stamp) return cache
    const built = parse()
    cache = built
    stamp = current
    return built
  }
  const clear = () => {
    cache = null
    stamp = ''
  }
  return { load, clear }
}
