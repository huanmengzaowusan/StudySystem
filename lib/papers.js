/**
 * 英语套题服务。
 *
 * 数据来源：
 *   1. 内置题库 lib/data/papers.json（原创模拟套题）
 *   2. 用户导入 ~/.dsh/study/papers-custom.json（可放自己合法获取的真题）
 *
 * 一套题由写作、阅读、翻译三部分组成：
 *   - 阅读部分引用阅读数据库的文章（passageIds），或直接内联 passages
 *   - 写作 / 翻译提供题目、参考范文与技巧，不参与自动评分
 *
 * 学习进度单独存在 ~/.dsh/study/papers-progress.json：
 *   {
 *     "cet4-set-a": {
 *       "status": "learning",
 *       "star": true,
 *       "attempts": 2,
 *       "lastScore": 75,
 *       "bestScore": 83,
 *       "lastDuration": 2130,
 *       "updatedAt": "..."
 *     }
 *   }
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { papersProgressPath, papersCustomPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'
import { getPassage as getReadingPassage, countEnglishWords } from './reading.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, 'data', 'papers.json')
const STATUSES = new Set(['new', 'learning', 'mastered'])
const MAX_PAGE_SIZE = 200

function storedScore(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null
  const raw = typeof value === 'string' ? value.trim() : value
  if (raw === '') return null
  const score = Number(raw)
  if (!Number.isFinite(score)) return null
  return Math.min(100, Math.max(0, Math.trunc(score)))
}

function inputScore(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return null
  const raw = typeof value === 'string' ? value.trim() : value
  if (raw === '') return null
  const score = Number(raw)
  if (!Number.isFinite(score) || score < 0 || score > 100) return null
  return Math.round(score)
}

function inputDuration(value) {
  if (value === null || value === undefined || value === '') return 0
  const seconds = Number(value)
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error('用时需为非负秒数')
  return Math.min(24 * 60 * 60, Math.trunc(seconds))
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    if (e?.code === 'ENOENT') return null
    throw new Error(`${label}读取失败：${e?.message ?? e}`)
  }
}

function readCustomRaw() {
  try {
    const value = readJson(papersCustomPath, '自定义套题')
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return { data: { categories: [], papers: [] }, error: '' }
    }
    return {
      data: {
        categories: Array.isArray(value.categories) ? value.categories : [],
        papers: Array.isArray(value.papers) ? value.papers : [],
        notice: typeof value.notice === 'string' ? value.notice : '',
      },
      error: '',
    }
  } catch (e) {
    return { data: { categories: [], papers: [] }, error: String(e?.message ?? e) }
  }
}

function normalizeCategory(raw, index) {
  const id = String(raw?.id || '').trim()
  if (!id) throw new Error(`套题分类缺少 id（第 ${index + 1} 个）`)
  return {
    id,
    name: String(raw?.name || id),
    description: String(raw?.description || ''),
  }
}

function normalizeQuestion(raw, paperId, passageId, index) {
  const id = String(raw?.id || `q${index + 1}`).trim()
  const options = Array.isArray(raw?.options) ? raw.options.map(String) : []
  const answer = Math.trunc(Number(raw?.answer))
  if (!id) throw new Error(`套题题目缺少 id：${paperId} / ${passageId}`)
  if (options.length < 2 || !Number.isInteger(answer) || answer < 0 || answer >= options.length) {
    throw new Error(`套题题目选项或答案不合法：${paperId} / ${passageId} / ${id}`)
  }
  return {
    id,
    type: String(raw?.type || 'detail'),
    typeName: String(raw?.typeName || (raw?.type === 'main' ? '主旨大意' : '阅读判断')),
    stem: String(raw?.stem || raw?.q || ''),
    options,
    answer,
    explain: String(raw?.explain || ''),
  }
}

function normalizeInlinePassage(raw, paperId, index, categoryName) {
  const id = String(raw?.id || `${paperId}-p${index + 1}`).trim()
  const paragraphs = (Array.isArray(raw?.paragraphs)
    ? raw.paragraphs
    : Array.isArray(raw?.passage)
      ? raw.passage
      : [raw?.passage])
    .map((text) => String(text ?? '').trim())
    .filter(Boolean)
  if (paragraphs.length < 1) throw new Error(`套题文章缺少正文：${paperId} / ${id}`)
  const questions = (Array.isArray(raw?.questions) ? raw.questions : [])
    .map((question, qIndex) => normalizeQuestion(question, paperId, id, qIndex))
  if (questions.length < 1) throw new Error(`套题文章缺少题目：${paperId} / ${id}`)
  const vocab = (Array.isArray(raw?.vocab) ? raw.vocab : [])
    .map((entry) => ({ w: String(entry?.w || '').trim(), zh: String(entry?.zh || '').trim() }))
    .filter((entry) => entry.w && entry.zh)
  return {
    id,
    title: String(raw?.title || id),
    topic: String(raw?.topic || ''),
    level: String(raw?.level || ''),
    levelName: String(raw?.levelName || categoryName || ''),
    type: String(raw?.type || 'detail'),
    typeName: String(raw?.typeName || '阅读理解'),
    difficulty: String(raw?.difficulty || ''),
    source: String(raw?.source || '用户导入'),
    paragraphs,
    wordCount: countEnglishWords(paragraphs.join(' ')),
    questions,
    questionCount: questions.length,
    questionTypes: [...new Set(questions.map((question) => question.type))],
    vocab,
    tips: Array.isArray(raw?.tips) ? raw.tips.map(String).filter(Boolean) : [],
  }
}

function resolvePassages(raw, paperId, categoryName) {
  const ids = Array.isArray(raw?.passageIds) ? raw.passageIds.map(String).filter(Boolean) : []
  if (ids.length) {
    return ids.map((id) => {
      const passage = getReadingPassage(id)
      if (!passage) throw new Error(`套题引用的文章不存在：${paperId} → ${id}`)
      const { progress, ...rest } = passage
      return rest
    })
  }
  const inline = Array.isArray(raw?.reading?.passages)
    ? raw.reading.passages
    : Array.isArray(raw?.passages)
      ? raw.passages
      : []
  return inline.map((passage, index) => normalizeInlinePassage(passage, paperId, index, categoryName))
}

function normalizePaper(raw, categories, origin) {
  const id = String(raw?.id || '').trim()
  if (!id) throw new Error('套题缺少 id')
  const categoryId = String(raw?.category || '').trim()
  const category = categories.find((item) => item.id === categoryId)
  if (!category) throw new Error(`套题分类不存在：${id} → ${categoryId || '(空)'}`)
  const passages = resolvePassages(raw, id, category.name)
  if (!passages.length) throw new Error(`套题缺少阅读文章：${id}`)
  const questionCount = passages.reduce((sum, passage) => sum + passage.questionCount, 0)
  const minutes = raw?.minutes && typeof raw.minutes === 'object' ? raw.minutes : {}
  const duration = Math.max(1, Math.trunc(Number(raw?.duration)) || 80)
  const writing = raw?.writing && raw.writing.prompt
    ? {
        prompt: String(raw.writing.prompt),
        sample: String(raw.writing.sample || ''),
        tips: Array.isArray(raw.writing.tips) ? raw.writing.tips.map(String).filter(Boolean) : [],
        minutes: Math.max(1, Math.trunc(Number(minutes.writing)) || 30),
      }
    : null
  const translation = raw?.translation && raw.translation.prompt
    ? {
        prompt: String(raw.translation.prompt),
        reference: String(raw.translation.reference || ''),
        tips: Array.isArray(raw.translation.tips) ? raw.translation.tips.map(String).filter(Boolean) : [],
        minutes: Math.max(1, Math.trunc(Number(minutes.translation)) || 10),
      }
    : null
  return {
    id,
    category: category.id,
    categoryName: category.name,
    title: String(raw?.title || id),
    subtitle: String(raw?.subtitle || ''),
    kind: String(raw?.kind || 'mock'),
    year: Number.isInteger(Number(raw?.year)) ? Number(raw.year) : null,
    month: Number.isInteger(Number(raw?.month)) ? Number(raw.month) : null,
    source: String(raw?.source || '原创模拟'),
    license: String(raw?.license || ''),
    duration,
    minutes: {
      writing: writing?.minutes || 30,
      reading: Math.max(1, Math.trunc(Number(minutes.reading)) || 40),
      translation: translation?.minutes || 10,
    },
    description: String(raw?.description || ''),
    origin,
    writing,
    translation,
    reading: {
      minutes: Math.max(1, Math.trunc(Number(minutes.reading)) || 40),
      passages,
    },
    passages,
    passageCount: passages.length,
    questionCount,
  }
}

let cache = null

function load() {
  if (cache) return cache
  const bundled = readJson(DATA_FILE, '内置套题')
  if (!bundled || !Array.isArray(bundled.categories) || !Array.isArray(bundled.papers)) {
    throw new Error('内置套题数据库格式不正确')
  }
  const custom = readCustomRaw()
  const rawCategories = [...bundled.categories]
  for (const item of custom.data.categories) {
    const category = normalizeCategory(item, rawCategories.length)
    if (!rawCategories.some((existing) => String(existing.id) === category.id)) rawCategories.push(category)
  }
  const categories = rawCategories.map((item, index) => normalizeCategory(item, index))
  const categoryIds = new Set(categories.map((item) => item.id))
  if (categoryIds.size !== categories.length) throw new Error('套题分类 id 重复')

  const papers = []
  const ids = new Set()
  for (const raw of bundled.papers) {
    const paper = normalizePaper(raw, categories, 'bundled')
    ids.add(paper.id)
    papers.push(paper)
  }
  for (const raw of custom.data.papers) {
    const paper = normalizePaper(raw, categories, 'custom')
    const existing = papers.findIndex((item) => item.id === paper.id)
    if (existing >= 0) papers[existing] = paper
    else papers.push(paper)
    ids.add(paper.id)
  }

  const counts = new Map()
  for (const paper of papers) counts.set(paper.category, (counts.get(paper.category) || 0) + 1)
  const notice = custom.data.notice || bundled.notice || ''

  cache = {
    notice,
    categories: categories.map((item) => ({ ...item, count: counts.get(item.id) || 0 })),
    papers,
    paperMap: new Map(papers.map((paper) => [paper.id, paper])),
    custom: {
      path: papersCustomPath,
      count: custom.data.papers.length,
      error: custom.error,
    },
  }
  return cache
}

function clearCache() {
  cache = null
}

function normalizeEntry(value) {
  return {
    status: STATUSES.has(value?.status) ? value.status : 'new',
    star: value?.star === true,
    attempts: Math.max(0, Math.trunc(Number(value?.attempts)) || 0),
    lastScore: storedScore(value?.lastScore),
    bestScore: storedScore(value?.bestScore),
    lastDuration: Math.max(0, Math.trunc(Number(value?.lastDuration)) || 0),
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

function readAllProgress() {
  try {
    const value = JSON.parse(fs.readFileSync(papersProgressPath, 'utf8'))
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

export function papersCatalog() {
  const { notice, categories, papers, custom } = load()
  return {
    id: 'papers',
    name: '英语套题',
    notice,
    total: papers.length,
    questionTotal: papers.reduce((sum, paper) => sum + paper.questionCount, 0),
    categories,
    custom: {
      path: custom.path,
      count: custom.count,
      error: custom.error,
    },
  }
}

export function listPapers({
  query = '',
  category = '',
  status = '',
  page = 1,
  pageSize = 20,
} = {}) {
  const { papers } = load()
  const q = String(query ?? '').trim().toLowerCase()
  const categoryKey = String(category ?? '').trim()
  const statusKey = String(status ?? '').trim()
  const progress = progressMap()

  const matches = []
  for (const paper of papers) {
    if (categoryKey && paper.category !== categoryKey) continue
    const state = progress[paper.id] || { status: 'new', star: false, lastScore: null, bestScore: null }
    if (statusKey === 'starred') {
      if (!state.star) continue
    } else if (STATUSES.has(statusKey)) {
      if (state.status !== statusKey) continue
    }
    if (q) {
      const haystack = [
        paper.title,
        paper.subtitle,
        paper.categoryName,
        paper.source,
        paper.description,
        paper.writing?.prompt || '',
        paper.translation?.prompt || '',
        ...paper.passages.flatMap((passage) => [
          passage.title,
          passage.topic,
          ...passage.paragraphs,
          ...passage.questions.flatMap((question) => [question.stem, ...question.options, question.explain]),
        ]),
      ].join(' ').toLowerCase()
      if (!haystack.includes(q)) continue
    }
    matches.push({
      id: paper.id,
      category: paper.category,
      categoryName: paper.categoryName,
      title: paper.title,
      subtitle: paper.subtitle,
      kind: paper.kind,
      year: paper.year,
      month: paper.month,
      source: paper.source,
      duration: paper.duration,
      passageCount: paper.passageCount,
      questionCount: paper.questionCount,
      status: state.status,
      star: state.star,
      lastScore: state.lastScore,
      bestScore: state.bestScore,
      attempts: state.attempts,
    })
  }

  const size = Math.min(MAX_PAGE_SIZE, Math.max(5, Math.trunc(Number(pageSize)) || 20))
  const total = matches.length
  const pages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages)
  const start = (current - 1) * size
  return {
    catalog: papersCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    papers: matches.slice(start, start + size),
  }
}

export function getPaper(id) {
  const { paperMap } = load()
  const key = String(id ?? '').trim()
  const paper = paperMap.get(key)
  if (!paper) return null
  return { ...paper, progress: normalizeEntry(readAllProgress()[key]) }
}

export function papersStats() {
  const { papers } = load()
  const known = new Set(papers.map((paper) => paper.id))
  const progress = progressMap()
  let learning = 0
  let mastered = 0
  let starred = 0
  let attempts = 0
  let scoreSum = 0
  let scored = 0
  let bestScore = 0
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
    if (entry.bestScore !== null) bestScore = Math.max(bestScore, entry.bestScore)
  }
  const total = papers.length
  return {
    total,
    questions: papers.reduce((sum, paper) => sum + paper.questionCount, 0),
    new: Math.max(0, total - learning - mastered),
    learning,
    mastered,
    starred,
    studied: learning + mastered,
    attempts,
    avgScore: scored ? Math.round(scoreSum / scored) : 0,
    bestScore,
  }
}

export function updatePaperProgress(id, { status, star, score, duration } = {}) {
  const { paperMap } = load()
  const key = String(id ?? '').trim()
  if (!paperMap.has(key)) throw new Error(`套题不存在：${key || '(空)'}`)
  if (status !== undefined && !STATUSES.has(String(status))) throw new Error('状态不合法')

  let nextScore = null
  if (score !== undefined) {
    nextScore = inputScore(score)
    if (nextScore === null) throw new Error('分数需在 0–100 之间')
  }
  const nextDuration = duration !== undefined ? inputDuration(duration) : null
  if (status === undefined && star === undefined && score === undefined) throw new Error('没有要更新的字段')

  return withFileLock(papersProgressPath, () => {
    const all = readAllProgress()
    const next = normalizeEntry(all[key])
    if (status !== undefined) next.status = String(status)
    if (star !== undefined) next.star = star === true
    if (score !== undefined) {
      next.attempts += 1
      next.lastScore = nextScore
      next.bestScore = next.bestScore === null ? nextScore : Math.max(next.bestScore, nextScore)
      next.lastDuration = nextDuration === null ? 0 : nextDuration
      if (next.status === 'new') next.status = 'learning'
    }
    next.updatedAt = new Date().toISOString()

    const empty = next.status === 'new' && !next.star && !next.attempts && next.lastScore === null
    if (empty) delete all[key]
    else all[key] = next

    writeFileAtomicSync(papersProgressPath, JSON.stringify(all, null, 2) + '\n')
    return next
  })
}

/**
 * 导入本地套题 JSON。格式与内置 papers.json 相同：
 *   { "categories": [...], "papers": [...] }
 *
 * sourcePath 可以是单个 JSON 文件，也可以是存放多个 JSON 的目录；
 * 目录模式会按文件名排序合并所有 .json，适合一次导入十年真题。
 * 导入前会先合并校验，校验失败会恢复原文件，避免写坏用户数据。
 */
export function importPapers(sourcePath) {
  const file = String(sourcePath || '').trim()
  if (!file) throw new Error('请提供要导入的 JSON 文件路径')
  let stat
  try {
    stat = fs.statSync(file)
  } catch {
    throw new Error(`导入路径不存在：${file}`)
  }

  let raw
  let files = 0
  if (stat.isDirectory()) {
    const names = fs.readdirSync(file)
      .filter((name) => name.toLowerCase().endsWith('.json'))
      .sort()
    if (!names.length) throw new Error('导入目录里没有 JSON 文件')
    raw = { categories: [], papers: [] }
    for (const name of names) {
      const item = readJson(path.join(file, name), `导入文件 ${name}`)
      if (!item || !Array.isArray(item.papers)) throw new Error(`导入文件格式不正确：${name}`)
      for (const category of Array.isArray(item.categories) ? item.categories : []) {
        const id = String(category?.id || '').trim()
        if (!id) continue
        if (!raw.categories.some((existing) => String(existing.id) === id)) raw.categories.push(category)
      }
      for (const paper of item.papers) {
        const id = String(paper?.id || '').trim()
        if (!id) throw new Error(`导入套题缺少 id：${name}`)
        const index = raw.papers.findIndex((existing) => String(existing?.id) === id)
        if (index >= 0) raw.papers[index] = paper
        else raw.papers.push(paper)
      }
      if (item.notice) raw.notice = item.notice
      files += 1
    }
  } else {
    raw = readJson(file, '导入文件')
    files = 1
  }

  if (!raw || !Array.isArray(raw.papers)) throw new Error('导入文件缺少 papers 数组')
  if (!raw.papers.length) throw new Error('导入文件没有套题')

  const custom = readCustomRaw()
  if (custom.error) throw new Error(custom.error)
  const current = custom.data
  const categories = [...current.categories]
  for (const item of Array.isArray(raw.categories) ? raw.categories : []) {
    const id = String(item?.id || '').trim()
    if (!id) continue
    if (!categories.some((existing) => String(existing.id) === id)) categories.push(item)
  }

  const papers = [...current.papers]
  let added = 0
  let replaced = 0
  for (const item of raw.papers) {
    const id = String(item?.id || '').trim()
    if (!id) throw new Error('导入套题缺少 id')
    const index = papers.findIndex((existing) => String(existing?.id) === id)
    if (index >= 0) {
      papers[index] = item
      replaced += 1
    } else {
      papers.push(item)
      added += 1
    }
  }

  const next = {
    ...(current.notice ? { notice: current.notice } : {}),
    ...(raw.notice ? { notice: raw.notice } : {}),
    categories,
    papers,
  }

  const backup = fs.existsSync(papersCustomPath) ? fs.readFileSync(papersCustomPath) : null
  const dir = path.dirname(papersCustomPath)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  writeFileAtomicSync(papersCustomPath, JSON.stringify(next, null, 2) + '\n')
  clearCache()
  let merged
  try {
    merged = load()
  } catch (e) {
    if (backup === null) fs.rmSync(papersCustomPath, { force: true })
    else fs.writeFileSync(papersCustomPath, backup)
    clearCache()
    throw new Error(`导入校验失败，已恢复原数据：${e?.message ?? e}`)
  }
  return {
    ok: true,
    added,
    replaced,
    files,
    path: papersCustomPath,
    total: merged.papers.length,
    customTotal: papers.length,
    catalog: papersCatalog(),
  }
}

export function reloadPapers() {
  clearCache()
}

export { STATUSES }