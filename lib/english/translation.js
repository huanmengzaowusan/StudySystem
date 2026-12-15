/**
 * 英语翻译数据库服务。
 *
 * 数据文件：lib/data/translation.json
 *   levels[]       英语等级（四级 / 六级 / 考研）
 *   types[]        话题类型（文化 / 社会 / 教育 / 科技 / 生态 / 经济 / 历史 / 生活）
 *   difficulties[] 难度（简单 / 中等 / 困难）
 *   passages[]     中文段落：原文、参考译文、逐句拆解、表达与句式
 *
 * 学习进度：~/.dsh/study/translation-progress.json
 * 译文草稿：~/.dsh/study/translation-drafts.json
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { translationProgressPath, translationDraftsPath } from '../core/paths.js'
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
const DATA_FILE = path.join(HERE, '..', 'data', 'translation.json')
const DEFAULT_DIFFICULTIES = ['简单', '中等', '困难']
const MAX_DRAFT_CHARS = 20000

function countCjkChars(text) {
  const matches = String(text ?? '').match(/[\u4e00-\u9fff]/g)
  return matches ? matches.length : 0
}

const store = createProgressStore({
  file: translationProgressPath,
  entryFields: ['attempts', 'lastScore', 'history'],
})

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (e) {
      throw new Error(`翻译数据库读取失败：${e?.message ?? e}`)
    }
    if (!parsed || !Array.isArray(parsed.levels) || !Array.isArray(parsed.types) || !Array.isArray(parsed.passages)) {
      throw new Error('翻译数据库格式不正确')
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
    if (levelMap.size !== levels.length) throw new Error('翻译等级 id 重复')
    if (typeMap.size !== types.length) throw new Error('翻译话题 id 重复')

    const difficulties = (Array.isArray(parsed.difficulties) && parsed.difficulties.length
      ? parsed.difficulties
      : DEFAULT_DIFFICULTIES).map(String)

    const passageIds = new Set()
    const passages = parsed.passages.map((item) => {
      const id = String(item.id || '').trim()
      if (!id) throw new Error('翻译段落缺少 id')
      if (passageIds.has(id)) throw new Error(`翻译段落 id 重复：${id}`)
      passageIds.add(id)

      const level = levelMap.get(String(item.level))
      if (!level) throw new Error(`翻译段落等级不存在：${id} → ${item.level}`)
      const type = typeMap.get(String(item.type))
      if (!type) throw new Error(`翻译段落话题不存在：${id} → ${item.type}`)
      const difficulty = String(item.difficulty || '')
      if (!difficulties.includes(difficulty)) throw new Error(`翻译段落难度不合法：${id} → ${difficulty}`)

      const paragraphs = (Array.isArray(item.paragraphs) ? item.paragraphs : [item.paragraphs])
        .map((text) => String(text ?? '').trim())
        .filter(Boolean)
      if (!paragraphs.length) throw new Error(`翻译段落缺少原文：${id}`)
      const charCount = countCjkChars(paragraphs.join(''))
      if (charCount < 80) throw new Error(`翻译段落过短：${id}（${charCount} 字）`)

      const reference = String(item.reference || '').trim()
      const referenceWords = countEnglishWords(reference)
      if (referenceWords < 40) throw new Error(`翻译参考译文过短：${id}（${referenceWords} 词）`)

      const segments = (Array.isArray(item.segments) ? item.segments : [])
        .map((entry) => ({
          zh: String(entry?.zh || '').trim(),
          en: String(entry?.en || '').trim(),
          note: String(entry?.note || '').trim(),
        }))
        .filter((entry) => entry.zh && entry.en)
      if (segments.length < 3) throw new Error(`翻译逐句拆解不足：${id}`)

      const phrases = (Array.isArray(item.phrases) ? item.phrases : [])
        .map((entry) => ({
          zh: String(entry?.zh || '').trim(),
          en: String(entry?.en || '').trim(),
        }))
        .filter((entry) => entry.zh && entry.en)

      const structures = (Array.isArray(item.structures) ? item.structures : [])
        .map((entry) => ({
          pattern: String(entry?.pattern || '').trim(),
          note: String(entry?.note || '').trim(),
          example: String(entry?.example || '').trim(),
        }))
        .filter((entry) => entry.pattern)

      return {
        id,
        level: level.id,
        levelName: level.name,
        type: type.id,
        typeName: type.name,
        difficulty,
        title: String(item.title || id),
        source: String(item.source || '原创模拟'),
        minutes: Math.max(1, Math.trunc(Number(item.minutes)) || 8),
        paragraphs,
        charCount,
        reference,
        referenceWords,
        segments,
        phrases,
        structures,
        tips: Array.isArray(item.tips) ? item.tips.map(String).filter(Boolean) : [],
        pitfalls: Array.isArray(item.pitfalls) ? item.pitfalls.map(String).filter(Boolean) : [],
        checklist: Array.isArray(item.checklist) ? item.checklist.map(String).filter(Boolean) : [],
        keywords: Array.isArray(item.keywords) ? item.keywords.map(String).filter(Boolean) : [],
      }
    })

    const countBy = (key) => {
      const counts = new Map()
      for (const passage of passages) counts.set(passage[key], (counts.get(passage[key]) || 0) + 1)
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

const readAllDrafts = () => readJsonObject(translationDraftsPath)

function normalizeDraft(value) {
  const text = typeof value?.text === 'string' ? value.text : ''
  return {
    text,
    wordCount: countEnglishWords(text),
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

export function translationCatalog() {
  const { data, passages, levels, types, difficulties } = load()
  return {
    id: data.id || 'translation',
    name: data.name || '英语翻译',
    description: data.description || '',
    total: passages.length,
    charTotal: passages.reduce((sum, passage) => sum + passage.charCount, 0),
    levels,
    types,
    difficulties,
  }
}

export function listTranslationPassages({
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
        passage.levelName,
        passage.typeName,
        passage.difficulty,
        ...passage.paragraphs,
        ...passage.keywords,
        ...passage.phrases.map((entry) => `${entry.zh} ${entry.en}`),
      ].join(' ').toLowerCase()
      if (!haystack.includes(q)) continue
    }

    matches.push({
      id: passage.id,
      title: passage.title,
      level: passage.level,
      levelName: passage.levelName,
      type: passage.type,
      typeName: passage.typeName,
      difficulty: passage.difficulty,
      minutes: passage.minutes,
      charCount: passage.charCount,
      status: state.status,
      star: state.star,
      lastScore: state.lastScore,
    })
  }

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, { page, pageSize, defaultSize: 20 })
  return {
    catalog: translationCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    passages: items,
  }
}

export function getTranslationPassage(id) {
  const { passageMap } = load()
  const key = String(id ?? '').trim()
  const passage = passageMap.get(key)
  if (!passage) return null
  return {
    ...passage,
    progress: store.normalizeEntry(store.readAllProgress()[key]),
    draft: normalizeDraft(readAllDrafts()[key]),
  }
}

export function translationStats() {
  const { passages } = load()
  const stats = computeStats({
    total: passages.length,
    progress: store.progressMap(),
    knownIds: new Set(passages.map((passage) => passage.id)),
  })
  return { ...stats, chars: passages.reduce((sum, passage) => sum + passage.charCount, 0) }
}

export function updateTranslationProgress(id, { status, star, score, historyRecord } = {}) {
  const { passageMap } = load()
  return store.update(id, { status, star, score, historyRecord }, {
    exists: (key) => passageMap.has(key),
    notFoundMessage: '翻译段落不存在：',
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
          module: 'translation',
          itemId: key,
          title: passageMap.get(key)?.title || key,
          status: saved.status,
          score: extra.score,
        })
      }
    },
  })
}

/** 保存译文草稿；传空串表示清空草稿。 */
export function saveTranslationDraft(id, text) {
  const { passageMap } = load()
  const key = String(id ?? '').trim()
  if (!passageMap.has(key)) throw new Error(`翻译段落不存在：${key || '(空)'}`)
  if (typeof text !== 'string') throw new Error('草稿内容必须是文本')
  if (text.length > MAX_DRAFT_CHARS) throw new Error(`草稿过长，最多 ${MAX_DRAFT_CHARS} 字符`)

  return withFileLock(translationDraftsPath, () => {
    const all = readAllDrafts()
    const trimmed = text.trim()
    if (!trimmed) {
      delete all[key]
      writeFileAtomicSync(translationDraftsPath, JSON.stringify(all, null, 2) + '\n')
      return { text: '', wordCount: 0, updatedAt: '' }
    }
    const next = {
      text,
      updatedAt: new Date().toISOString(),
    }
    all[key] = next
    writeFileAtomicSync(translationDraftsPath, JSON.stringify(all, null, 2) + '\n')
    return normalizeDraft(next)
  })
}

export { STATUSES, DEFAULT_DIFFICULTIES, MAX_DRAFT_CHARS }
