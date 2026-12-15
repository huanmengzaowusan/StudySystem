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
import { readingProgressPath } from '../core/paths.js'
import { logActivity } from '../core/activity.js'
import {
  STATUSES,
  countEnglishWords,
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
const DATA_FILE = path.join(HERE, '..', 'data', 'reading.json')
const DEFAULT_DIFFICULTIES = ['简单', '中等', '困难']

const store = createProgressStore({
  file: readingProgressPath,
  entryFields: ['attempts', 'lastScore', 'history'],
})

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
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

    return {
      data: parsed,
      passages,
      passageMap: new Map(passages.map((passage) => [passage.id, passage])),
      levels: levels.map((item) => ({ ...item, count: levelCounts.get(item.id) || 0 })),
      types: types.map((item) => ({ ...item, count: typeCounts.get(item.id) || 0 })),
      difficulties: difficulties.map((name) => ({ name, count: difficultyCounts.get(name) || 0 })),
    }
  },
})

const load = () => loader.load()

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
  const progress = store.progressMap()

  const matches = []
  for (const passage of passages) {
    if (levelKey && passage.level !== levelKey) continue
    if (typeKey && passage.type !== typeKey) continue
    if (difficultyKey && passage.difficulty !== difficultyKey) continue

    const state = progress[passage.id] || { status: 'new', star: false, lastScore: null }
    if (!matchesStatusFilter(state, statusKey)) continue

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

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, { page, pageSize, defaultSize: 20 })
  return {
    catalog: readingCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    passages: items,
  }
}

export function getPassage(id) {
  const { passageMap } = load()
  const key = String(id ?? '').trim()
  const passage = passageMap.get(key)
  if (!passage) return null
  return { ...passage, progress: store.normalizeEntry(store.readAllProgress()[key]) }
}

export function readingStats() {
  const { passages } = load()
  return computeStats({
    total: passages.length,
    progress: store.progressMap(),
    knownIds: new Set(passages.map((passage) => passage.id)),
    questions: passages.reduce((sum, passage) => sum + passage.questionCount, 0),
  })
}

/** 更新文章状态、收藏或答题分数；只接受数据库里真实存在的文章。 */
export function updateReadingProgress(id, { status, star, score, historyRecord } = {}) {
  const { passageMap } = load()
  return store.update(id, { status, star, score, historyRecord }, {
    exists: (key) => passageMap.has(key),
    notFoundMessage: '阅读文章不存在：',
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
          module: 'reading',
          itemId: key,
          title: passageMap.get(key)?.title || key,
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
 */
export function gradeReading(id, answers) {
  const { passageMap } = load()
  const key = String(id ?? '').trim()
  const passage = passageMap.get(key)
  if (!passage) throw new Error(`阅读文章不存在：${key || '(空)'}`)
  const questions = passage.questions
  if (!questions.length) throw new Error('该阅读文章没有题目')

  const picks = normalizePicks(answers, questions.length, (index) => questions[index].options.length)
  const results = questions.map((question, index) => ({
    index,
    questionId: question.id,
    picked: picks[index],
    answer: question.answer,
    correct: picks[index] !== null && picks[index] === question.answer,
  }))
  const correctCount = results.filter((result) => result.correct).length
  const score = scoreOf(correctCount, questions.length)
  const progress = updateReadingProgress(key, {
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

export { STATUSES, DEFAULT_DIFFICULTIES, countEnglishWords }

/**
 * 错题本：取每篇文章最近一次作答中答错的题（重做全对自动移出）。
 */
export function listReadingMistakes() {
  const { passageMap } = load()
  const progress = store.progressMap()
  const items = []
  for (const [id, entry] of Object.entries(progress)) {
    const wrongKeys = latestWrongKeys(entry)
    if (!wrongKeys.length) continue
    const passage = passageMap.get(id)
    if (!passage) continue
    const questions = passage.questions || []
    const last = entry.history[entry.history.length - 1]
    const pickedOf = (index) => (Array.isArray(last?.picks) ? last.picks[index] ?? null : null)
    const wrongQuestions = wrongKeys
      .map((raw) => {
        const index = Math.trunc(Number(raw))
        const question = Number.isInteger(index) ? questions[index] : null
        if (!question) return null
        return {
          key: String(index),
          stem: question.stem,
          options: question.options,
          answer: question.answer,
          picked: pickedOf(index),
          explain: question.explain || '',
        }
      })
      .filter(Boolean)
    if (!wrongQuestions.length) continue
    items.push({
      id,
      title: passage.title,
      at: last?.at ?? '',
      score: last?.score ?? null,
      correct: last?.correct ?? 0,
      total: last?.total ?? questions.length,
      questions: wrongQuestions,
    })
  }
  items.sort((a, b) => String(b.at).localeCompare(String(a.at)))
  return items
}
