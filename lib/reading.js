/**
 * 英语阅读数据库服务。
 *
 * 数据文件：lib/data/reading.json
 *   levels[]       英语等级（四级 / 六级 / 考研）
 *   types[]        题型（主旨大意 / 细节理解 / 推理判断 / 词义猜测 / 态度观点 / 篇章结构）
 *   difficulties[] 难度（简单 / 中等 / 困难）
 *   passages[]     阅读文章：段落、题目、词汇、技巧
 *
 * 学习进度单独存在 ~/.dsh/study/reading-progress.json：
 *   {
 *     "cet4-library": {
 *       "status": "learning",
 *       "star": true,
 *       "attempts": 2,
 *       "lastScore": 75,
 *       "updatedAt": "..."
 *     }
 *   }
 * status 取值：new / learning / mastered；score 为 0–100 的整数。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readingProgressPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, 'data', 'reading.json')
const STATUSES = new Set(['new', 'learning', 'mastered'])
const DEFAULT_DIFFICULTIES = ['简单', '中等', '困难']
const MAX_PAGE_SIZE = 200

/** 统计英文单词数：只数字母词，忽略数字、标点与中文。 */
export function countEnglishWords(text) {
  const matches = String(text ?? '').match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)
  return matches ? matches.length : 0
}

/** 读取历史数据时容错：null / 空串 / 布尔值都不应当被 Number() 变成 0 分。 */
function storedScore(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null
  const raw = typeof value === 'string' ? value.trim() : value
  if (raw === '') return null
  const score = Number(raw)
  if (!Number.isFinite(score)) return null
  return Math.min(100, Math.max(0, Math.trunc(score)))
}

/** 写入时校验：非法分数必须报错，不能像读取时那样静默夹到 0 或 100。 */
function inputScore(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null
  const raw = typeof value === 'string' ? value.trim() : value
  if (raw === '') return null
  const score = Number(raw)
  if (!Number.isFinite(score) || score < 0 || score > 100) return null
  return Math.round(score)
}

let cache = null

function load() {
  if (cache) return cache
  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
  } catch (e) {
    throw new Error(`阅读数据库读取失败：${e?.message ?? e}`)
  }
  if (!parsed || !Array.isArray(parsed.levels) || !Array.isArray(parsed.types) || !Array.isArray(parsed.passages)) {
    throw new Error('阅读数据库格式不正确')
  }

  const levels = parsed.levels.map((item) => ({
    id: String(item.id),
    name: String(item.name || item.id),
    description: String(item.description || ''),
  }))
  const types = parsed.types.map((item) => ({
    id: String(item.id),
    name: String(item.name || item.id),
    description: String(item.description || ''),
  }))
  const levelMap = new Map(levels.map((item) => [item.id, item]))
  const typeMap = new Map(types.map((item) => [item.id, item]))
  if (levelMap.size !== levels.length) throw new Error('阅读等级 id 重复')
  if (typeMap.size !== types.length) throw new Error('阅读题型 id 重复')

  const difficulties = (Array.isArray(parsed.difficulties) && parsed.difficulties.length
    ? parsed.difficulties
    : DEFAULT_DIFFICULTIES).map(String)

  const passageIds = new Set()
  const passages = parsed.passages.map((item) => {
    const id = String(item.id || '').trim()
    if (!id) throw new Error('阅读文章缺少 id')
    if (passageIds.has(id)) throw new Error(`阅读文章 id 重复：${id}`)
    passageIds.add(id)

    const level = levelMap.get(String(item.level))
    if (!level) throw new Error(`阅读文章等级不存在：${id} → ${item.level}`)
    const type = typeMap.get(String(item.type))
    if (!type) throw new Error(`阅读文章题型不存在：${id} → ${item.type}`)
    const difficulty = String(item.difficulty || '')
    if (!difficulties.includes(difficulty)) throw new Error(`阅读文章难度不合法：${id} → ${difficulty}`)

    const paragraphs = (Array.isArray(item.passage) ? item.passage : [item.passage])
      .map((text) => String(text ?? '').trim())
      .filter(Boolean)
    if (paragraphs.length < 2) throw new Error(`阅读文章段落不足：${id}`)
    const wordCount = countEnglishWords(paragraphs.join(' '))
    if (wordCount < 60) throw new Error(`阅读文章过短：${id}（${wordCount} 词）`)

    const questionIds = new Set()
    const questions = (Array.isArray(item.questions) ? item.questions : []).map((question) => {
      const qid = String(question?.id || '').trim()
      if (!qid) throw new Error(`阅读题目缺少 id：${id}`)
      if (questionIds.has(qid)) throw new Error(`阅读题目 id 重复：${id} / ${qid}`)
      questionIds.add(qid)
      const qType = typeMap.get(String(question?.type))
      if (!qType) throw new Error(`阅读题目题型不存在：${id} / ${qid}`)
      const options = Array.isArray(question?.options) ? question.options.map(String) : []
      const answer = Math.trunc(Number(question?.answer))
      if (options.length < 2 || !Number.isInteger(answer) || answer < 0 || answer >= options.length) {
        throw new Error(`阅读题目选项或答案不合法：${id} / ${qid}`)
      }
      return {
        id: qid,
        type: qType.id,
        typeName: qType.name,
        stem: String(question?.stem || ''),
        options,
        answer,
        explain: String(question?.explain || ''),
      }
    })
    if (questions.length < 3) throw new Error(`阅读题目不足：${id}`)
    if (!questions.some((question) => question.type === type.id)) {
      throw new Error(`阅读文章主题型未出现在题目中：${id} → ${type.id}`)
    }

    const vocab = (Array.isArray(item.vocab) ? item.vocab : [])
      .map((entry) => ({ w: String(entry?.w || '').trim(), zh: String(entry?.zh || '').trim() }))
      .filter((entry) => entry.w && entry.zh)

    return {
      id,
      title: String(item.title || id),
      topic: String(item.topic || ''),
      level: level.id,
      levelName: level.name,
      type: type.id,
      typeName: type.name,
      difficulty,
      source: String(item.source || '原创模拟'),
      suggestedMinutes: Math.max(1, Math.trunc(Number(item.suggestedMinutes)) || 6),
      paragraphs,
      wordCount,
      questions,
      questionCount: questions.length,
      questionTypes: [...new Set(questions.map((question) => question.type))],
      vocab,
      tips: Array.isArray(item.tips) ? item.tips.map(String).filter(Boolean) : [],
    }
  })

  const countBy = (list) => {
    const counts = new Map()
    for (const passage of passages) counts.set(passage[list], (counts.get(passage[list]) || 0) + 1)
    return counts
  }
  const levelCounts = countBy('level')
  const typeCounts = countBy('type')
  const difficultyCounts = countBy('difficulty')

  cache = {
    data: parsed,
    passages,
    passageMap: new Map(passages.map((passage) => [passage.id, passage])),
    levels: levels.map((item) => ({ ...item, count: levelCounts.get(item.id) || 0 })),
    types: types.map((item) => ({ ...item, count: typeCounts.get(item.id) || 0 })),
    difficulties: difficulties.map((name) => ({ name, count: difficultyCounts.get(name) || 0 })),
  }
  return cache
}

function normalizeEntry(value) {
  return {
    status: STATUSES.has(value?.status) ? value.status : 'new',
    star: value?.star === true,
    attempts: Math.max(0, Math.trunc(Number(value?.attempts)) || 0),
    lastScore: storedScore(value?.lastScore),
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

function readAllProgress() {
  try {
    const value = JSON.parse(fs.readFileSync(readingProgressPath, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function progressMap() {
  const out = {}
  for (const [id, value] of Object.entries(readAllProgress())) out[id] = normalizeEntry(value)
  return out
}

export function readingCatalog() {
  const { data, passages, levels, types, difficulties } = load()
  return {
    id: data.id || 'reading',
    name: data.name || '英语阅读',
    description: data.description || '',
    total: passages.length,
    questionTotal: passages.reduce((sum, passage) => sum + passage.questionCount, 0),
    levels,
    types,
    difficulties,
  }
}

export function listPassages({
  query = '',
  level = '',
  type = '',
  difficulty = '',
  status = '',
  page = 1,
  pageSize = 20,
} = {}) {
  const { passages } = load()
  const q = String(query ?? '').trim().toLowerCase()
  const levelKey = String(level ?? '').trim()
  const typeKey = String(type ?? '').trim()
  const difficultyKey = String(difficulty ?? '').trim()
  const statusKey = String(status ?? '').trim()
  const progress = progressMap()

  const matches = []
  for (const passage of passages) {
    if (levelKey && passage.level !== levelKey) continue
    if (typeKey && passage.type !== typeKey) continue
    if (difficultyKey && passage.difficulty !== difficultyKey) continue

    const state = progress[passage.id] || { status: 'new', star: false, lastScore: null }
    if (statusKey === 'starred') {
      if (!state.star) continue
    } else if (STATUSES.has(statusKey)) {
      if (state.status !== statusKey) continue
    }

    if (q) {
      const haystack = [
        passage.title,
        passage.topic,
        passage.levelName,
        passage.typeName,
        passage.difficulty,
        ...passage.paragraphs,
        ...passage.questions.flatMap((question) => [question.stem, ...question.options, question.explain]),
        ...passage.vocab.map((entry) => `${entry.w} ${entry.zh}`),
        ...passage.tips,
      ].join(' ').toLowerCase()
      if (!haystack.includes(q)) continue
    }

    matches.push({
      id: passage.id,
      title: passage.title,
      topic: passage.topic,
      level: passage.level,
      levelName: passage.levelName,
      type: passage.type,
      typeName: passage.typeName,
      difficulty: passage.difficulty,
      suggestedMinutes: passage.suggestedMinutes,
      wordCount: passage.wordCount,
      questionCount: passage.questionCount,
      status: state.status,
      star: state.star,
      lastScore: state.lastScore,
    })
  }

  const size = Math.min(MAX_PAGE_SIZE, Math.max(5, Math.trunc(Number(pageSize)) || 20))
  const total = matches.length
  const pages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages)
  const start = (current - 1) * size
  return {
    catalog: readingCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    passages: matches.slice(start, start + size),
  }
}

export function getPassage(id) {
  const { passageMap } = load()
  const key = String(id ?? '').trim()
  const passage = passageMap.get(key)
  if (!passage) return null
  return { ...passage, progress: normalizeEntry(readAllProgress()[key]) }
}

export function readingStats() {
  const { passages } = load()
  const known = new Set(passages.map((passage) => passage.id))
  const progress = progressMap()
  let learning = 0
  let mastered = 0
  let starred = 0
  let attempts = 0
  let scoreSum = 0
  let scored = 0
  for (const [id, entry] of Object.entries(progress)) {
    if (!known.has(id)) continue
    if (entry.status === 'learning') learning += 1
    if (entry.status === 'mastered') mastered += 1
    if (entry.star) starred += 1
    attempts += entry.attempts
    if (entry.lastScore !== null) {
      scoreSum += entry.lastScore
      scored += 1
    }
  }
  const total = passages.length
  return {
    total,
    questions: passages.reduce((sum, passage) => sum + passage.questionCount, 0),
    new: Math.max(0, total - learning - mastered),
    learning,
    mastered,
    starred,
    studied: learning + mastered,
    attempts,
    avgScore: scored ? Math.round(scoreSum / scored) : 0,
  }
}

/** 更新文章状态、收藏或答题分数；只接受数据库里真实存在的文章。 */
export function updateReadingProgress(id, { status, star, score } = {}) {
  const { passageMap } = load()
  const key = String(id ?? '').trim()
  if (!passageMap.has(key)) throw new Error(`阅读文章不存在：${key || '(空)'}`)
  if (status !== undefined && !STATUSES.has(String(status))) throw new Error('状态不合法')

  let nextScore = null
  if (score !== undefined) {
    nextScore = inputScore(score)
    if (nextScore === null) throw new Error('分数需在 0–100 之间')
  }
  if (status === undefined && star === undefined && score === undefined) throw new Error('没有要更新的字段')

  return withFileLock(readingProgressPath, () => {
    const all = readAllProgress()
    const next = normalizeEntry(all[key])
    if (status !== undefined) next.status = String(status)
    if (star !== undefined) next.star = star === true
    if (score !== undefined) {
      next.attempts += 1
      next.lastScore = nextScore
      if (next.status === 'new') next.status = 'learning'
    }
    next.updatedAt = new Date().toISOString()

    const empty = next.status === 'new' && !next.star && !next.attempts && next.lastScore === null
    if (empty) delete all[key]
    else all[key] = next

    writeFileAtomicSync(readingProgressPath, JSON.stringify(all, null, 2) + '\n')
    return next
  })
}

export { STATUSES, DEFAULT_DIFFICULTIES }