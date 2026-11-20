/**
 * 英语语法数据库服务。
 *
 * 数据文件：lib/data/grammar.json
 *   categories[]  语法分类（词法 / 句法 / 时态 / 语态 / 非谓语 / 从句 / 特殊句式 / 构词搭配 / 应试）
 *   topics[]      语法专题（规则、例句、易错点、关键词）
 *
 * 学习状态单独存在 ~/.dsh/study/grammar-progress.json：
 *   { "present-perfect": { "status": "learning", "star": true, "updatedAt": "..." } }
 * status 取值：new / learning / mastered。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { grammarProgressPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, 'data', 'grammar.json')
const STATUSES = new Set(['new', 'learning', 'mastered'])
const MAX_PAGE_SIZE = 200

let cache = null

function load() {
  if (cache) return cache
  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
  } catch (e) {
    throw new Error(`语法数据库读取失败：${e?.message ?? e}`)
  }
  if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.topics)) {
    throw new Error('语法数据库格式不正确')
  }

  const categories = parsed.categories.map((item) => ({
    id: String(item.id),
    name: String(item.name || item.id),
    description: String(item.description || ''),
  }))
  const categoryMap = new Map(categories.map((item) => [item.id, item]))
  const topicMap = new Map()
  const topics = parsed.topics.map((item) => {
    const id = String(item.id || '').trim()
    if (!id) throw new Error('语法专题缺少 id')
    if (topicMap.has(id)) throw new Error(`语法专题 id 重复：${id}`)
    const category = categoryMap.get(String(item.category))
    if (!category) throw new Error(`语法专题分类不存在：${id} → ${item.category}`)
    const topic = {
      id,
      category: category.id,
      categoryName: category.name,
      title: String(item.title || id),
      level: String(item.level || '基础'),
      summary: String(item.summary || ''),
      rules: Array.isArray(item.rules) ? item.rules.map(String) : [],
      examples: Array.isArray(item.examples)
        ? item.examples.map((example) => ({ en: String(example?.en || ''), zh: String(example?.zh || '') }))
        : [],
      pitfalls: Array.isArray(item.pitfalls) ? item.pitfalls.map(String) : [],
      keywords: Array.isArray(item.keywords) ? item.keywords.map(String) : [],
    }
    topicMap.set(id, topic)
    return topic
  })

  const counts = new Map()
  for (const topic of topics) counts.set(topic.category, (counts.get(topic.category) || 0) + 1)

  cache = {
    data: parsed,
    topics,
    topicMap,
    categories: categories.map((item) => ({ ...item, count: counts.get(item.id) || 0 })),
    categoryMap,
  }
  return cache
}

function normalizeEntry(value) {
  return {
    status: STATUSES.has(value?.status) ? value.status : 'new',
    star: value?.star === true,
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

function readAllProgress() {
  try {
    const value = JSON.parse(fs.readFileSync(grammarProgressPath, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function progressMap() {
  const out = {}
  for (const [id, value] of Object.entries(readAllProgress())) {
    out[id] = normalizeEntry(value)
  }
  return out
}

export function grammarCatalog() {
  const { data, categories, topics } = load()
  return {
    id: data.id || 'grammar',
    name: data.name || '英语语法',
    description: data.description || '',
    total: topics.length,
    categories,
  }
}

export function listTopics({
  query = '',
  category = '',
  level = '',
  status = '',
  page = 1,
  pageSize = 30,
} = {}) {
  const { topics } = load()
  const q = String(query ?? '').trim().toLowerCase()
  const categoryKey = String(category ?? '').trim()
  const levelKey = String(level ?? '').trim()
  const statusKey = String(status ?? '').trim()
  const progress = progressMap()

  const matches = []
  for (const topic of topics) {
    if (categoryKey && topic.category !== categoryKey) continue
    if (levelKey && topic.level !== levelKey) continue

    const state = progress[topic.id] || { status: 'new', star: false }
    if (statusKey === 'starred') {
      if (!state.star) continue
    } else if (STATUSES.has(statusKey)) {
      if (state.status !== statusKey) continue
    }

    if (q) {
      const haystack = [
        topic.title,
        topic.summary,
        topic.categoryName,
        topic.level,
        ...topic.keywords,
        ...topic.rules,
        ...topic.pitfalls,
      ].join(' ').toLowerCase()
      if (!haystack.includes(q)) continue
    }

    matches.push({
      id: topic.id,
      title: topic.title,
      category: topic.category,
      categoryName: topic.categoryName,
      level: topic.level,
      summary: topic.summary,
      keywords: topic.keywords.slice(0, 4),
      status: state.status,
      star: state.star,
    })
  }

  const size = Math.min(MAX_PAGE_SIZE, Math.max(10, Math.trunc(Number(pageSize)) || 30))
  const total = matches.length
  const pages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages)
  const start = (current - 1) * size
  return {
    catalog: grammarCatalog(),
    total,
    page: current,
    pageSize: size,
    pages,
    topics: matches.slice(start, start + size),
  }
}

export function getTopic(id) {
  const { topicMap } = load()
  const key = String(id ?? '').trim()
  const topic = topicMap.get(key)
  if (!topic) return null
  return { ...topic, progress: normalizeEntry(readAllProgress()[key]) }
}

export function grammarStats() {
  const { topics } = load()
  const progress = progressMap()
  let learning = 0
  let mastered = 0
  let starred = 0
  for (const entry of Object.values(progress)) {
    if (entry.status === 'learning') learning += 1
    if (entry.status === 'mastered') mastered += 1
    if (entry.star) starred += 1
  }
  const total = topics.length
  return {
    total,
    new: Math.max(0, total - learning - mastered),
    learning,
    mastered,
    starred,
    studied: learning + mastered,
  }
}

/** 更新专题状态；只接受数据库里真实存在的专题。 */
export function updateTopicProgress(id, { status, star } = {}) {
  const { topicMap } = load()
  const key = String(id ?? '').trim()
  if (!topicMap.has(key)) throw new Error(`语法专题不存在：${key || '(空)'}`)
  if (status !== undefined && !STATUSES.has(String(status))) throw new Error('状态不合法')
  if (status === undefined && star === undefined) throw new Error('没有要更新的字段')

  return withFileLock(grammarProgressPath, () => {
    const all = readAllProgress()
    const next = normalizeEntry(all[key])
    if (status !== undefined) next.status = String(status)
    if (star !== undefined) next.star = star === true
    next.updatedAt = new Date().toISOString()

    if (next.status === 'new' && !next.star) delete all[key]
    else all[key] = next

    writeFileAtomicSync(grammarProgressPath, JSON.stringify(all, null, 2) + '\n')
    return next
  })
}

export { STATUSES }
