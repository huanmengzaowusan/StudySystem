/**
 * 英语口语数据库服务。
 *
 * 数据文件：lib/data/speaking.json
 *   levels[]       英语等级（四级口语 / 六级口语 / 考研复试）
 *   types[]        题型（自我介绍 / 观点陈述 / 经历叙述 / 情景应对 / 描述描绘 / 辩论反驳）
 *   difficulties[] 难度（简单 / 中等 / 困难）
 *   topics[]       话题卡：题目要求、准备要点、表达框架、示范回答、句型与复盘清单
 *
 * 学习进度：~/.dsh/study/speaking-progress.json
 * 复盘笔记：~/.dsh/study/speaking-notes.json
 *   { "cet4-self-intro": { "text": "...", "wordCount": 88, "updatedAt": "..." } }
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { speakingProgressPath, speakingNotesPath } from '../core/paths.js'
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
const DATA_FILE = path.join(HERE, '..', 'data', 'speaking.json')
const DEFAULT_DIFFICULTIES = ['简单', '中等', '困难']
const MAX_NOTE_CHARS = 20000
const MIN_SAMPLE_WORDS = 60

const store = createProgressStore({
  file: speakingProgressPath,
  entryFields: ['attempts', 'lastScore', 'lastWords', 'history'],
})

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (e) {
      throw new Error(`口语数据库读取失败：${e?.message ?? e}`)
    }
    if (!parsed || !Array.isArray(parsed.levels) || !Array.isArray(parsed.types) || !Array.isArray(parsed.topics)) {
      throw new Error('口语数据库格式不正确')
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
    if (levelMap.size !== levels.length) throw new Error('口语等级 id 重复')
    if (typeMap.size !== types.length) throw new Error('口语题型 id 重复')

    const difficulties = (Array.isArray(parsed.difficulties) && parsed.difficulties.length
      ? parsed.difficulties
      : DEFAULT_DIFFICULTIES).map(String)

    const topicIds = new Set()
    const topics = parsed.topics.map((item) => {
      const id = String(item.id || '').trim()
      if (!id) throw new Error('口语话题缺少 id')
      if (topicIds.has(id)) throw new Error(`口语话题 id 重复：${id}`)
      topicIds.add(id)

      const level = levelMap.get(String(item.level))
      if (!level) throw new Error(`口语话题等级不存在：${id} → ${item.level}`)
      const type = typeMap.get(String(item.type))
      if (!type) throw new Error(`口语话题题型不存在：${id} → ${item.type}`)
      const difficulty = String(item.difficulty || '')
      if (!difficulties.includes(difficulty)) throw new Error(`口语话题难度不合法：${id} → ${difficulty}`)

      const prompt = String(item.prompt || '').trim()
      if (!prompt) throw new Error(`口语话题缺少题目要求：${id}`)
      const outline = (Array.isArray(item.outline) ? item.outline : []).map(String).filter(Boolean)
      if (outline.length < 2) throw new Error(`口语话题准备要点不足：${id}`)

      const framework = (Array.isArray(item.framework) ? item.framework : [])
        .map((entry) => ({
          name: String(entry?.name || '').trim(),
          pattern: String(entry?.pattern || '').trim(),
          note: String(entry?.note || '').trim(),
        }))
        .filter((entry) => entry.name && entry.pattern)
      if (!framework.length) throw new Error(`口语话题缺少表达框架：${id}`)

      const sample = String(item.sample || '').trim()
      const sampleWords = countEnglishWords(sample)
      if (sampleWords < MIN_SAMPLE_WORDS) throw new Error(`口语示范回答过短：${id}（${sampleWords} 词）`)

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
        minutes: Math.max(1, Math.trunc(Number(item.minutes)) || 2),
        prompt,
        situation: String(item.situation || ''),
        outline,
        framework,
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

const readAllNotes = () => readJsonObject(speakingNotesPath)

function normalizeNote(value) {
  const text = typeof value?.text === 'string' ? value.text : ''
  return {
    text,
    wordCount: countEnglishWords(text),
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

export function speakingCatalog() {
  const { data, topics, levels, types, difficulties } = load()
  return {
    id: data.id || 'speaking',
    name: data.name || '英语口语',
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
        ...topic.framework.flatMap((entry) => [entry.name, entry.pattern, entry.note]),
        ...topic.keywords,
        ...topic.sentences.map((entry) => `${entry.en} ${entry.zh}`),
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
      status: state.status,
      star: state.star,
      lastScore: state.lastScore,
    })
  }

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, { page, pageSize, defaultSize: 20 })
  return {
    catalog: speakingCatalog(),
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
    note: normalizeNote(readAllNotes()[key]),
  }
}

export function speakingStats() {
  const { topics } = load()
  return computeStats({
    total: topics.length,
    progress: store.progressMap(),
    knownIds: new Set(topics.map((topic) => topic.id)),
  })
}

/** 更新话题状态、收藏或自评分；只接受数据库里真实存在的话题。 */
export function updateSpeakingProgress(id, { status, star, score, words, historyRecord } = {}) {
  const { topicMap } = load()
  return store.update(id, { status, star, score, words, historyRecord }, {
    exists: (key) => topicMap.has(key),
    notFoundMessage: '口语话题不存在：',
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
          module: 'speaking',
          itemId: key,
          title: topicMap.get(key)?.title || key,
          status: saved.status,
          score: extra.score,
        })
      }
    },
  })
}

/** 保存录音复盘笔记；传空串表示清空。 */
export function saveSpeakingNote(id, text) {
  const { topicMap } = load()
  const key = String(id ?? '').trim()
  if (!topicMap.has(key)) throw new Error(`口语话题不存在：${key || '(空)'}`)
  if (typeof text !== 'string') throw new Error('复盘笔记必须是文本')
  if (text.length > MAX_NOTE_CHARS) throw new Error(`复盘笔记过长，最多 ${MAX_NOTE_CHARS} 字符`)

  return withFileLock(speakingNotesPath, () => {
    const all = readAllNotes()
    const trimmed = text.trim()
    if (!trimmed) {
      delete all[key]
      writeFileAtomicSync(speakingNotesPath, JSON.stringify(all, null, 2) + '\n')
      return { text: '', wordCount: 0, updatedAt: '' }
    }
    const next = { text, updatedAt: new Date().toISOString() }
    all[key] = next
    writeFileAtomicSync(speakingNotesPath, JSON.stringify(all, null, 2) + '\n')
    return normalizeNote(next)
  })
}

export { STATUSES, DEFAULT_DIFFICULTIES, MAX_NOTE_CHARS, MIN_SAMPLE_WORDS }
