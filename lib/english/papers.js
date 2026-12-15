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
import { papersProgressPath, papersCustomPath } from '../core/paths.js'
import { writeFileAtomicSync } from '../core/fsx.js'
import { logActivity } from '../core/activity.js'
import { getPassage as getReadingPassage, countEnglishWords } from './reading.js'
import {
  STATUSES,
  inputScore,
  matchesStatusFilter,
  computeStats,
  paginate,
  scoreOf,
  latestWrongKeys,
  createDataLoader,
  createProgressStore,
} from './base.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, '..', 'data', 'papers.json')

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
      const { progress: _progress, ...rest } = passage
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

const store = createProgressStore({
  file: papersProgressPath,
  entryFields: ['attempts', 'lastScore', 'bestScore', 'lastDuration', 'history'],
})

// 同时盯住内置题库与用户自定义文件：任一被编辑都自动重新合并。
const loader = createDataLoader({
  watch: [DATA_FILE, papersCustomPath],
  parse: () => {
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

    return {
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
  },
})

const load = () => loader.load()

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
  const progress = store.progressMap()

  const matches = []
  for (const paper of papers) {
    if (categoryKey && paper.category !== categoryKey) continue
    const state = progress[paper.id] || { status: 'new', star: false, lastScore: null, bestScore: null }
    if (!matchesStatusFilter(state, statusKey)) continue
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

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, { page, pageSize, defaultSize: 20 })
  return {
    catalog: papersCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    papers: items,
  }
}

export function getPaper(id) {
  const { paperMap } = load()
  const key = String(id ?? '').trim()
  const paper = paperMap.get(key)
  if (!paper) return null
  return { ...paper, progress: store.normalizeEntry(store.readAllProgress()[key]) }
}

export function papersStats() {
  const { papers } = load()
  return computeStats({
    total: papers.length,
    progress: store.progressMap(),
    knownIds: new Set(papers.map((paper) => paper.id)),
    questions: papers.reduce((sum, paper) => sum + paper.questionCount, 0),
    bestScore: true,
  })
}

export function updatePaperProgress(id, { status, star, score, duration, historyRecord } = {}) {
  const { paperMap } = load()
  return store.update(id, { status, star, score, duration, historyRecord }, {
    exists: (key) => paperMap.has(key),
    notFoundMessage: '套题不存在：',
    validate: (patch) => {
      const extra = {}
      if (patch.score !== undefined) {
        const value = inputScore(patch.score)
        if (value === null) throw new Error('分数需在 0–100 之间')
        extra.score = value
      }
      if (patch.duration !== undefined) extra.duration = inputDuration(patch.duration)
      return extra
    },
    apply: (next, extra) => {
      if (extra.score !== undefined) {
        next.attempts += 1
        next.lastScore = extra.score
        next.bestScore = next.bestScore === null ? extra.score : Math.max(next.bestScore, extra.score)
        next.lastDuration = extra.duration ?? 0
        if (next.status === 'new') next.status = 'learning'
      }
    },
    log: ({ key, saved, extra }) => {
      if (status !== undefined || extra.score !== undefined) {
        logActivity({
          type: extra.score !== undefined ? 'answer' : 'practice',
          subject: 'english',
          module: 'papers',
          itemId: key,
          title: paperMap.get(key)?.title || key,
          status: saved.status,
          score: extra.score,
          durationSec: extra.duration || undefined,
        })
      }
    },
  })
}

/**
 * 服务端判分：按「文章id:题目id」比对作答，算分并写入进度（含用时）。
 * answers 形如 { "cet4-set-a-p1:q3": 2 }。
 */
export function gradePaper(id, answers, { duration } = {}) {
  const { paperMap } = load()
  const key = String(id ?? '').trim()
  const paper = paperMap.get(key)
  if (!paper) throw new Error(`套题不存在：${key || '(空)'}`)

  const rows = []
  for (const passage of paper.passages) {
    for (const question of passage.questions) {
      rows.push({ passageId: passage.id, question, key: `${passage.id}:${question.id}` })
    }
  }
  if (!rows.length) throw new Error('该套题没有可判分的题目')
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    throw new Error('作答格式不正确：需要 { "文章id:题目id": 选项序号 } 对象')
  }

  const pickMap = new Map()
  for (const [rawKey, rawValue] of Object.entries(answers)) {
    const row = rows.find((item) => item.key === rawKey)
    if (!row) throw new Error(`题目键不合法：${rawKey}`)
    const picked = Math.trunc(Number(rawValue))
    if (!Number.isInteger(picked) || picked < 0 || picked >= row.question.options.length) {
      throw new Error(`选项序号不合法：${rawKey}`)
    }
    pickMap.set(rawKey, picked)
  }

  const results = rows.map((row) => {
    const picked = pickMap.has(row.key) ? pickMap.get(row.key) : null
    return {
      passageId: row.passageId,
      questionId: row.question.id,
      picked,
      answer: row.question.answer,
      correct: picked !== null && picked === row.question.answer,
    }
  })
  const correctCount = results.filter((result) => result.correct).length
  const score = scoreOf(correctCount, rows.length)
  const progress = updatePaperProgress(key, {
    score,
    ...(duration !== undefined ? { duration } : {}),
    historyRecord: {
      score,
      correct: correctCount,
      total: rows.length,
      ...(duration !== undefined ? { duration } : {}),
      wrong: results.filter((result) => !result.correct).map((result) => `${result.passageId}:${result.questionId}`),
      picks: Object.fromEntries(pickMap),
    },
  })
  return { score, correctCount, total: rows.length, results, progress }
}

/**
 * 错题本：取每套题最近一次作答中答错的题（重做全对自动移出）。
 * 键为「文章id:题目id」，附带所属文章标题便于定位。
 */
export function listPaperMistakes() {
  const { paperMap } = load()
  const progress = store.progressMap()
  const items = []
  for (const [id, entry] of Object.entries(progress)) {
    const wrongKeys = latestWrongKeys(entry)
    if (!wrongKeys.length) continue
    const paper = paperMap.get(id)
    if (!paper) continue
    const rowMap = new Map()
    for (const passage of paper.passages) {
      for (const question of passage.questions) {
        rowMap.set(`${passage.id}:${question.id}`, { passage, question })
      }
    }
    const last = entry.history[entry.history.length - 1]
    const wrongQuestions = wrongKeys
      .map((key) => {
        const row = rowMap.get(key)
        if (!row) return null
        return {
          key,
          passageTitle: row.passage.title,
          stem: row.question.stem,
          options: row.question.options,
          answer: row.question.answer,
          picked: last?.picks?.[key] ?? null,
          explain: row.question.explain || '',
        }
      })
      .filter(Boolean)
    if (!wrongQuestions.length) continue
    items.push({
      id,
      title: paper.title,
      at: last?.at ?? '',
      score: last?.score ?? null,
      correct: last?.correct ?? 0,
      total: last?.total ?? rowMap.size,
      questions: wrongQuestions,
    })
  }
  items.sort((a, b) => String(b.at).localeCompare(String(a.at)))
  return items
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
  loader.clear()
  let merged
  try {
    merged = load()
  } catch (e) {
    if (backup === null) fs.rmSync(papersCustomPath, { force: true })
    else fs.writeFileSync(papersCustomPath, backup)
    loader.clear()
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
  loader.clear()
}

export { STATUSES }
