/**
 * 英语写作数据库服务。
 *
 * 数据文件：lib/data/writing.json
 *   levels[]       英语等级（四级 / 六级 / 考研）
 *   types[]        题型（议论文 / 建议 / 书信 / 通知 / 图表 / 图画）
 *   difficulties[] 难度（简单 / 中等 / 困难）
 *   topics[]       作文题目：要求、提纲、结构模板、范文、句型、易错点
 *
 * 学习进度：~/.dsh/study/writing-progress.json
 * 作文草稿：~/.dsh/study/writing-drafts.json
 *   { "cet4-time-management": { "text": "...", "wordCount": 168, "updatedAt": "..." } }
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { writingProgressPath, writingDraftsPath } from '../core/paths.js'
import { writeFileAtomicSync } from '../core/fsx.js'
import { withFileLock } from '../core/store.js'
import { logActivity } from '../core/activity.js'
import {
  STATUSES,
  countEnglishWords,
  inputScore,
  matchesStatusFilter,
  computeStats,
  paginate,
  readJsonObject,
  createDataLoader,
  createProgressStore,
} from './base.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, '..', 'data', 'writing.json')
const DEFAULT_DIFFICULTIES = ['简单', '中等', '困难']
const MAX_DRAFT_CHARS = 20000

const store = createProgressStore({
  file: writingProgressPath,
  entryFields: ['attempts', 'lastScore', 'lastWords', 'history'],
})

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (e) {
      throw new Error(`写作数据库读取失败：${e?.message ?? e}`)
    }
    if (!parsed || !Array.isArray(parsed.levels) || !Array.isArray(parsed.types) || !Array.isArray(parsed.topics)) {
      throw new Error('写作数据库格式不正确')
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
    if (levelMap.size !== levels.length) throw new Error('写作等级 id 重复')
    if (typeMap.size !== types.length) throw new Error('写作题型 id 重复')

    const difficulties = (Array.isArray(parsed.difficulties) && parsed.difficulties.length
      ? parsed.difficulties
      : DEFAULT_DIFFICULTIES).map(String)

    const topicIds = new Set()
    const topics = parsed.topics.map((item) => {
      const id = String(item.id || '').trim()
      if (!id) throw new Error('写作题目缺少 id')
      if (topicIds.has(id)) throw new Error(`写作题目 id 重复：${id}`)
      topicIds.add(id)

      const level = levelMap.get(String(item.level))
      if (!level) throw new Error(`写作题目等级不存在：${id} → ${item.level}`)
      const type = typeMap.get(String(item.type))
      if (!type) throw new Error(`写作题目题型不存在：${id} → ${item.type}`)
      const difficulty = String(item.difficulty || '')
      if (!difficulties.includes(difficulty)) throw new Error(`写作题目难度不合法：${id} → ${difficulty}`)

      const prompt = String(item.prompt || '').trim()
      if (!prompt) throw new Error(`写作题目缺少要求：${id}`)
      const outline = (Array.isArray(item.outline) ? item.outline : []).map(String).filter(Boolean)
      if (!outline.length) throw new Error(`写作题目缺少提纲：${id}`)

      const structure = (Array.isArray(item.structure) ? item.structure : [])
        .map((entry) => ({
          name: String(entry?.name || '').trim(),
          pattern: String(entry?.pattern || '').trim(),
          note: String(entry?.note || '').trim(),
        }))
        .filter((entry) => entry.name && entry.pattern)
      const sample = String(item.sample || '').trim()
      const sampleWords = countEnglishWords(sample)
      if (sampleWords < 60) throw new Error(`写作范文过短：${id}（${sampleWords} 词）`)

      const sentences = (Array.isArray(item.sentences) ? item.sentences : [])
        .map((entry) => ({
          en: String(entry?.en || '').trim(),
          zh: String(entry?.zh || '').trim(),
        }))
        .filter((entry) => entry.en && entry.zh)
      const expressions = (Array.isArray(item.expressions) ? item.expressions : [])
        .map((entry) => ({
          en: String(entry?.en || '').trim(),
          zh: String(entry?.zh || '').trim(),
        }))
        .filter((entry) => entry.en && entry.zh)

      return {
        id,
        level: level.id,
        levelName: level.name,
        type: type.id,
        typeName: type.name,
        difficulty,
        title: String(item.title || id),
        zhTitle: String(item.zhTitle || ''),
        minutes: Math.max(1, Math.trunc(Number(item.minutes)) || 30),
        wordLimit: String(item.wordLimit || ''),
        prompt,
        situation: String(item.situation || ''),
        outline,
        structure,
        sample,
        sampleWords,
        sentences,
        expressions,
        pitfalls: Array.isArray(item.pitfalls) ? item.pitfalls.map(String).filter(Boolean) : [],
        checklist: Array.isArray(item.checklist) ? item.checklist.map(String).filter(Boolean) : [],
        keywords: Array.isArray(item.keywords) ? item.keywords.map(String).filter(Boolean) : [],
      }
    })

    const countBy = (key) => {
      const counts = new Map()
      for (const topic of topics) counts.set(topic[key], (counts.get(topic[key]) || 0) + 1)
      return counts
    }
    const levelCounts = countBy('level')
    const typeCounts = countBy('type')
    const difficultyCounts = countBy('difficulty')

    return {
      data: parsed,
      topics,
      topicMap: new Map(topics.map((topic) => [topic.id, topic])),
      levels: levels.map((item) => ({ ...item, count: levelCounts.get(item.id) || 0 })),
      types: types.map((item) => ({ ...item, count: typeCounts.get(item.id) || 0 })),
      difficulties: difficulties.map((name) => ({ name, count: difficultyCounts.get(name) || 0 })),
    }
  },
})

const load = () => loader.load()

const readAllDrafts = () => readJsonObject(writingDraftsPath)

function normalizeDraft(value) {
  const text = typeof value?.text === 'string' ? value.text : ''
  return {
    text,
    wordCount: countEnglishWords(text),
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

export function writingCatalog() {
  const { data, topics, levels, types, difficulties } = load()
  return {
    id: data.id || 'writing',
    name: data.name || '英语写作',
    description: data.description || '',
    total: topics.length,
    levels,
    types,
    difficulties,
  }
}

export function listTopics({
  query = '',
  level = '',
  type = '',
  difficulty = '',
  status = '',
  page = 1,
  pageSize = 20,
} = {}) {
  const { topics } = load()
  const q = String(query ?? '').trim().toLowerCase()
  const levelKey = String(level ?? '').trim()
  const typeKey = String(type ?? '').trim()
  const difficultyKey = String(difficulty ?? '').trim()
  const statusKey = String(status ?? '').trim()
  const progress = store.progressMap()

  const matches = []
  for (const topic of topics) {
    if (levelKey && topic.level !== levelKey) continue
    if (typeKey && topic.type !== typeKey) continue
    if (difficultyKey && topic.difficulty !== difficultyKey) continue

    const state = progress[topic.id] || { status: 'new', star: false, lastScore: null }
    if (!matchesStatusFilter(state, statusKey)) continue

    if (q) {
      const haystack = [
        topic.title,
        topic.zhTitle,
        topic.levelName,
        topic.typeName,
        topic.difficulty,
        topic.prompt,
        topic.situation,
        ...topic.outline,
        ...topic.keywords,
        ...topic.expressions.map((entry) => `${entry.en} ${entry.zh}`),
      ].join(' ').toLowerCase()
      if (!haystack.includes(q)) continue
    }

    matches.push({
      id: topic.id,
      title: topic.title,
      zhTitle: topic.zhTitle,
      level: topic.level,
      levelName: topic.levelName,
      type: topic.type,
      typeName: topic.typeName,
      difficulty: topic.difficulty,
      minutes: topic.minutes,
      wordLimit: topic.wordLimit,
      status: state.status,
      star: state.star,
      lastScore: state.lastScore,
    })
  }

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, { page, pageSize, defaultSize: 20 })
  return {
    catalog: writingCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    topics: items,
  }
}

export function getTopic(id) {
  const { topicMap } = load()
  const key = String(id ?? '').trim()
  const topic = topicMap.get(key)
  if (!topic) return null
  return {
    ...topic,
    progress: store.normalizeEntry(store.readAllProgress()[key]),
    draft: normalizeDraft(readAllDrafts()[key]),
  }
}

export function writingStats() {
  const { topics } = load()
  return computeStats({
    total: topics.length,
    progress: store.progressMap(),
    knownIds: new Set(topics.map((topic) => topic.id)),
  })
}

export function updateWritingProgress(id, { status, star, score, words, historyRecord } = {}) {
  const { topicMap } = load()
  return store.update(id, { status, star, score, words, historyRecord }, {
    exists: (key) => topicMap.has(key),
    notFoundMessage: '写作题目不存在：',
    validate: (patch) => {
      const extra = {}
      if (patch.score !== undefined) {
        const value = inputScore(patch.score)
        if (value === null) throw new Error('分数需在 0–100 之间')
        extra.score = value
      }
      if (patch.words !== undefined) {
        if (patch.words === null || typeof patch.words === 'boolean'
          || (typeof patch.words === 'string' && patch.words.trim() === '')) {
          throw new Error('词数需在 0–5000 之间')
        }
        const value = Number(patch.words)
        if (!Number.isFinite(value) || value < 0 || value > 5000) throw new Error('词数需在 0–5000 之间')
        extra.words = Math.round(value)
      }
      return extra
    },
    apply: (next, extra) => {
      if (extra.words !== undefined) next.lastWords = extra.words
      if (extra.score !== undefined) {
        next.attempts += 1
        next.lastScore = extra.score
        if (next.status === 'new') next.status = 'learning'
      }
    },
    log: ({ key, saved, extra }) => {
      if (status !== undefined || extra.score !== undefined || extra.words !== undefined) {
        logActivity({
          type: extra.score !== undefined ? 'answer' : 'practice',
          subject: 'english',
          module: 'writing',
          itemId: key,
          title: topicMap.get(key)?.title || key,
          status: saved.status,
          score: extra.score,
        })
      }
    },
  })
}

/** 保存作文草稿；传空串表示清空草稿。 */
export function saveWritingDraft(id, text) {
  const { topicMap } = load()
  const key = String(id ?? '').trim()
  if (!topicMap.has(key)) throw new Error(`写作题目不存在：${key || '(空)'}`)
  if (typeof text !== 'string') throw new Error('草稿内容必须是文本')
  if (text.length > MAX_DRAFT_CHARS) throw new Error(`草稿过长，最多 ${MAX_DRAFT_CHARS} 字符`)

  return withFileLock(writingDraftsPath, () => {
    const all = readAllDrafts()
    const trimmed = text.trim()
    if (!trimmed) {
      delete all[key]
      writeFileAtomicSync(writingDraftsPath, JSON.stringify(all, null, 2) + '\n')
      return { text: '', wordCount: 0, updatedAt: '' }
    }
    const next = {
      text,
      updatedAt: new Date().toISOString(),
    }
    all[key] = next
    writeFileAtomicSync(writingDraftsPath, JSON.stringify(all, null, 2) + '\n')
    return normalizeDraft(next)
  })
}

export { STATUSES, DEFAULT_DIFFICULTIES, MAX_DRAFT_CHARS }
