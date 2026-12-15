/**
 * 英语听力数据库服务。
 *
 * 数据文件：lib/data/listening.json
 *   categories[]  听力分类（短对话 / 长对话 / 短文理解 / 新闻 / 讲座 / 听写）
 *   materials[]   听力材料（原文、逐句译文、理解题、词汇、技巧）
 *
 * 学习状态单独存在 ~/.dsh/study/listening-progress.json：
 *   {
 *     "short-library": {
 *       "status": "learning",
 *       "star": true,
 *       "attempts": 2,
 *       "lastScore": 50,
 *       "updatedAt": "..."
 *     }
 *   }
 * status 取值：new / learning / mastered；score 为 0–100 的整数。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { listeningProgressPath } from '../core/paths.js'
import { logActivity } from '../core/activity.js'
import {
  STATUSES,
  inputScore,
  matchesStatusFilter,
  computeStats,
  paginate,
  scoreOf,
  normalizePicks,
  latestWrongKeys,
  createDataLoader,
  createProgressStore,
} from './base.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, '..', 'data', 'listening.json')
const MEDIA_ROOT = path.join(HERE, '..', 'media', 'listening')
const AUDIO_TYPES = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
}

/** 真人录音元数据：只允许 media/listening 下的音频文件名。 */
function normalizeAudio(value, id) {
  if (!value || typeof value !== 'object') return null
  const file = path.basename(String(value.file || '').trim())
  if (!file || !/\.(mp3|m4a|ogg|wav)$/i.test(file)) {
    throw new Error(`听力材料录音文件名不合法：${id}`)
  }
  const fullPath = path.join(MEDIA_ROOT, file)
  return {
    kind: 'human',
    file,
    src: `/dsh-study/api/listening/audio?id=${encodeURIComponent(id)}`,
    source: String(value.source || ''),
    credit: String(value.credit || ''),
    license: String(value.license || ''),
    sourceUrl: String(value.sourceUrl || ''),
    note: String(value.note || ''),
    duration: Math.max(0, Math.trunc(Number(value.duration)) || 0),
    contentType: AUDIO_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
    available: fs.existsSync(fullPath),
  }
}

const store = createProgressStore({
  file: listeningProgressPath,
  entryFields: ['attempts', 'lastScore', 'history'],
})

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (e) {
      throw new Error(`听力数据库读取失败：${e?.message ?? e}`)
    }
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.materials)) {
      throw new Error('听力数据库格式不正确')
    }

    const categories = parsed.categories.map((item) => ({
      id: String(item.id),
      name: String(item.name || item.id),
      description: String(item.description || ''),
    }))
    const categoryMap = new Map(categories.map((item) => [item.id, item]))
    const materialMap = new Map()
    const materials = parsed.materials.map((item) => {
      const id = String(item.id || '').trim()
      if (!id) throw new Error('听力材料缺少 id')
      if (materialMap.has(id)) throw new Error(`听力材料 id 重复：${id}`)
      const category = categoryMap.get(String(item.category))
      if (!category) throw new Error(`听力材料分类不存在：${id} → ${item.category}`)

      const transcript = Array.isArray(item.transcript)
        ? item.transcript.map((line) => ({
            speaker: String(line?.speaker || ''),
            en: String(line?.en || ''),
            zh: String(line?.zh || ''),
          }))
        : []
      if (!transcript.length) throw new Error(`听力材料缺少原文：${id}`)

      const questions = Array.isArray(item.questions)
        ? item.questions.map((question) => {
            const options = Array.isArray(question?.options) ? question.options.map(String) : []
            const answer = Math.trunc(Number(question?.answer))
            if (!options.length || answer < 0 || answer >= options.length) {
              throw new Error(`听力材料题目不合法：${id}`)
            }
            return {
              q: String(question?.q || ''),
              options,
              answer,
              explain: String(question?.explain || ''),
            }
          })
        : []

      const material = {
        id,
        category: category.id,
        categoryName: category.name,
        title: String(item.title || id),
        level: String(item.level || '基础'),
        scene: String(item.scene || ''),
        accent: item.accent === 'uk' ? 'uk' : 'us',
        summary: String(item.summary || ''),
        duration: Math.max(0, Math.trunc(Number(item.duration)) || 0),
        wordCount: Math.max(0, Math.trunc(Number(item.wordCount)) || 0),
        transcript,
        questions,
        audio: normalizeAudio(item.audio, id),
        vocab: Array.isArray(item.vocab)
          ? item.vocab.map((entry) => ({ w: String(entry?.w || ''), zh: String(entry?.zh || '') }))
          : [],
        tips: Array.isArray(item.tips) ? item.tips.map(String) : [],
      }
      materialMap.set(id, material)
      return material
    })

    const counts = new Map()
    for (const material of materials) counts.set(material.category, (counts.get(material.category) || 0) + 1)

    return {
      data: parsed,
      materials,
      materialMap,
      categories: categories.map((item) => ({ ...item, count: counts.get(item.id) || 0 })),
      categoryMap,
    }
  },
})

const load = () => loader.load()

export function listeningCatalog() {
  const { data, categories, materials } = load()
  return {
    id: data.id || 'listening',
    name: data.name || '英语听力',
    description: data.description || '',
    total: materials.length,
    categories,
  }
}

export function listMaterials({
  query = '',
  category = '',
  level = '',
  status = '',
  page = 1,
  pageSize = 20,
} = {}) {
  const { materials } = load()
  const q = String(query ?? '').trim().toLowerCase()
  const categoryKey = String(category ?? '').trim()
  const levelKey = String(level ?? '').trim()
  const statusKey = String(status ?? '').trim()
  const progress = store.progressMap()

  const matches = []
  for (const material of materials) {
    if (categoryKey && material.category !== categoryKey) continue
    if (levelKey && material.level !== levelKey) continue

    const state = progress[material.id] || { status: 'new', star: false, lastScore: null }
    if (!matchesStatusFilter(state, statusKey)) continue

    if (q) {
      const haystack = [
        material.title,
        material.summary,
        material.scene,
        material.categoryName,
        material.level,
        ...material.transcript.map((line) => `${line.en} ${line.zh}`),
        ...material.vocab.map((entry) => `${entry.w} ${entry.zh}`),
        ...material.tips,
      ].join(' ').toLowerCase()
      if (!haystack.includes(q)) continue
    }

    matches.push({
      id: material.id,
      title: material.title,
      category: material.category,
      categoryName: material.categoryName,
      level: material.level,
      scene: material.scene,
      accent: material.accent,
      summary: material.summary,
      duration: material.duration,
      wordCount: material.wordCount,
      questionCount: material.questions.length,
      hasAudio: Boolean(material.audio?.available),
      status: state.status,
      star: state.star,
      lastScore: state.lastScore,
    })
  }

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, { page, pageSize, defaultSize: 20 })
  return {
    catalog: listeningCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    materials: items,
  }
}

export function getMaterial(id) {
  const { materialMap } = load()
  const key = String(id ?? '').trim()
  const material = materialMap.get(key)
  if (!material) return null
  return { ...material, progress: store.normalizeEntry(store.readAllProgress()[key]) }
}

export function listeningStats() {
  const { materials } = load()
  return computeStats({
    total: materials.length,
    progress: store.progressMap(),
    knownIds: new Set(materials.map((item) => item.id)),
  })
}

/** 更新材料状态、收藏或答题分数；只接受数据库里真实存在的材料。 */
export function updateListeningProgress(id, { status, star, score, historyRecord } = {}) {
  const { materialMap } = load()
  return store.update(id, { status, star, score, historyRecord }, {
    exists: (key) => materialMap.has(key),
    notFoundMessage: '听力材料不存在：',
    validate: (patch) => {
      const extra = {}
      if (patch.score !== undefined) {
        const value = inputScore(patch.score)
        if (value === null) throw new Error('分数需在 0–100 之间')
        extra.score = value
      }
      return extra
    },
    apply: (next, extra) => {
      if (extra.score !== undefined) {
        next.attempts += 1
        next.lastScore = extra.score
        if (next.status === 'new') next.status = 'learning'
      }
    },
    log: ({ key, saved, extra }) => {
      if (status !== undefined || extra.score !== undefined) {
        logActivity({
          type: extra.score !== undefined ? 'answer' : 'practice',
          subject: 'english',
          module: 'listening',
          itemId: key,
          title: materialMap.get(key)?.title || key,
          status: saved.status,
          score: extra.score,
        })
      }
    },
  })
}

/**
 * 服务端判分：比对作答与正确答案，算分并写入进度。
 * answers 形如 { "0": 2, "1": 0 }（键为题号，值为选项序号）。
 * 返回 { score, correctCount, total, results, progress }，results 含每题的对错明细。
 */
export function gradeListening(id, answers) {
  const { materialMap } = load()
  const key = String(id ?? '').trim()
  const material = materialMap.get(key)
  if (!material) throw new Error(`听力材料不存在：${key || '(空)'}`)
  const questions = material.questions
  if (!questions.length) throw new Error('该听力材料没有理解题')

  const picks = normalizePicks(answers, questions.length, (index) => questions[index].options.length)
  const results = questions.map((question, index) => ({
    index,
    picked: picks[index],
    answer: question.answer,
    correct: picks[index] !== null && picks[index] === question.answer,
  }))
  const correctCount = results.filter((result) => result.correct).length
  const score = scoreOf(correctCount, questions.length)
  const progress = updateListeningProgress(key, {
    score,
    historyRecord: {
      score,
      correct: correctCount,
      total: questions.length,
      wrong: results.filter((result) => !result.correct).map((result) => result.index),
      picks: picks,
    },
  })
  return { score, correctCount, total: questions.length, results, progress }
}

export { STATUSES }

/**
 * 错题本：取每篇材料最近一次作答中答错的题（重做全对自动移出）。
 * 题面、选项、正确答案与「我当时的选择」一起返回，便于直接复盘。
 */
export function listListeningMistakes() {
  const { materialMap } = load()
  const progress = store.progressMap()
  const items = []
  for (const [id, entry] of Object.entries(progress)) {
    const wrongKeys = latestWrongKeys(entry)
    if (!wrongKeys.length) continue
    const material = materialMap.get(id)
    if (!material) continue
    const questions = material.questions || []
    const last = entry.history[entry.history.length - 1]
    const pickedOf = (index) => (Array.isArray(last?.picks) ? last.picks[index] ?? null : null)
    const questions_out = wrongKeys
      .map((raw) => {
        const index = Math.trunc(Number(raw))
        const question = Number.isInteger(index) ? questions[index] : null
        if (!question) return null
        return {
          key: String(index),
          stem: question.q,
          options: question.options,
          answer: question.answer,
          picked: pickedOf(index),
          explain: question.explain || '',
        }
      })
      .filter(Boolean)
    if (!questions_out.length) continue
    items.push({
      id,
      title: material.title,
      at: last?.at ?? '',
      score: last?.score ?? null,
      correct: last?.correct ?? 0,
      total: last?.total ?? questions.length,
      questions: questions_out,
    })
  }
  items.sort((a, b) => String(b.at).localeCompare(String(a.at)))
  return items
}

/** 返回材料对应的本地真人录音；没有录音或文件缺失时返回 null。 */
export function listeningAudioFile(id) {
  const { materialMap } = load()
  const key = String(id ?? '').trim()
  const material = materialMap.get(key)
  if (!material?.audio) return null
  const fullPath = path.join(MEDIA_ROOT, material.audio.file)
  if (!fs.existsSync(fullPath)) return null
  return {
    path: fullPath,
    file: material.audio.file,
    contentType: material.audio.contentType,
    materialId: material.id,
    title: material.title,
  }
}
