/**
 * 四 / 六级词库服务。
 *
 * 词库文件放在 lib/data/ 下（从公开词典转换为紧凑 JSON）：
 *   cet4.json  四级词汇（新东方 CET4_3）2607 词（核心词书）
 *   cet6.json  六级词汇（大纲版，含四级基础）5905 词
 *   六级词库按 ECDICT cet6 标签收录，并补齐四级词书中的基础词。
 *
 * 每个词条：
 *   { "w": "cancel", "p": "ˈkænsl", "t": ["vt. 取消，撤销；删去"],
 *     "e": { "en": "...", "zh": "..." }, "ph": [{ "en": "...", "zh": "..." }], "r": 1 }
 *
 * 学习状态单独存在 ~/.dsh/study/vocab-progress.json：
 *   { "cet4:cancel": { "status": "learning", "star": true, "updatedAt": "..." } }
 * status 取值：new / learning / mastered。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { vocabProgressPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, 'data')
const BOOK_FILES = { cet4: 'cet4.json', cet6: 'cet6.json' }
const STATUSES = new Set(['new', 'learning', 'mastered'])
const MAX_PAGE_SIZE = 200

const cache = new Map()

function loadBook(bookId) {
  const id = String(bookId ?? '').trim()
  if (!BOOK_FILES[id]) throw new Error(`未知词库：${id || '(空)'}`)
  if (cache.has(id)) return cache.get(id)

  const file = path.join(DATA_DIR, BOOK_FILES[id])
  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    throw new Error(`词库文件读取失败（${id}）：${e?.message ?? e}`)
  }
  if (!parsed || !Array.isArray(parsed.words)) throw new Error(`词库文件格式不正确：${id}`)

  const index = new Map()
  for (const word of parsed.words) {
    if (word && word.w) index.set(String(word.w).toLowerCase(), word)
  }
  const entry = { data: parsed, index }
  cache.set(id, entry)
  return entry
}

function bookMeta(data) {
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    source: data.source || '',
    count: data.words.length,
  }
}

function keyOf(bookId, word) {
  return `${bookId}:${String(word ?? '').trim().toLowerCase()}`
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
    const value = JSON.parse(fs.readFileSync(vocabProgressPath, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

export function listBooks() {
  return Object.keys(BOOK_FILES).map((id) => bookMeta(loadBook(id).data))
}

export function progressForBook(bookId) {
  const prefix = `${bookId}:`
  const all = readAllProgress()
  const out = {}
  for (const [key, value] of Object.entries(all)) {
    if (!key.startsWith(prefix)) continue
    out[key.slice(prefix.length)] = normalizeEntry(value)
  }
  return out
}

export function wordProgress(bookId, word) {
  const all = readAllProgress()
  return normalizeEntry(all[keyOf(bookId, word)])
}

function hashSeed(value) {
  let h = 2166136261 >>> 0
  const text = String(value)
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** 固定种子的随机数，保证乱序翻页时顺序稳定、不重复、不遗漏。 */
function mulberry32(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleInPlace(list, seed) {
  const random = mulberry32(hashSeed(seed))
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    const tmp = list[i]
    list[i] = list[j]
    list[j] = tmp
  }
}

/**
 * 分页 + 搜索 + 筛选词条。
 *   query   同时匹配英文单词和中文释义
 *   letter  A-Z，按首字母筛选
 *   status  new / learning / mastered / starred
 *   order   ''（词库原顺序）/ asc（A-Z 正序）/ random（乱序）
 *   seed    乱序种子；同一 seed 下翻页顺序稳定
 */
export function listWords({
  book,
  query = '',
  letter = '',
  status = '',
  page = 1,
  pageSize = 50,
  order = '',
  seed = '',
} = {}) {
  const { data } = loadBook(book)
  const progress = progressForBook(data.id)
  const q = String(query ?? '').trim().toLowerCase()
  const letterKey = String(letter ?? '').trim().toUpperCase()
  const statusKey = String(status ?? '').trim()
  const requestedOrder = String(order ?? '').trim().toLowerCase()
  const orderKey = requestedOrder === 'origin' || requestedOrder === 'frequency' ? '' : requestedOrder
  if (orderKey && orderKey !== 'asc' && orderKey !== 'random') {
    throw new Error('排序方式只支持 asc（正序）/ random（乱序）')
  }
  const seedKey = orderKey === 'random'
    ? String(seed ?? '').trim() || Math.random().toString(36).slice(2, 10)
    : ''
  const size = Math.min(MAX_PAGE_SIZE, Math.max(10, Math.trunc(Number(pageSize)) || 50))

  const matches = []
  for (const word of data.words) {
    const name = String(word.w || '')
    if (!name) continue
    if (letterKey && name[0]?.toUpperCase() !== letterKey) continue

    const state = progress[name.toLowerCase()] || { status: 'new', star: false }
    if (statusKey === 'starred') {
      if (!state.star) continue
    } else if (STATUSES.has(statusKey)) {
      if (state.status !== statusKey) continue
    }

    if (q) {
      const haystack = `${name} ${(word.t || []).join(' ')}`.toLowerCase()
      if (!haystack.includes(q)) continue
    }

    matches.push({
      w: name,
      p: word.p || '',
      t: Array.isArray(word.t) ? word.t.slice(0, 2) : [],
      status: state.status,
      star: state.star,
      rank: Number(word.r) || 0,
    })
  }

  if (orderKey === 'asc') {
    matches.sort((a, b) => {
      const left = a.w.toLowerCase()
      const right = b.w.toLowerCase()
      return left < right ? -1 : left > right ? 1 : 0
    })
  } else if (orderKey === 'random') {
    shuffleInPlace(matches, seedKey)
  }

  const total = matches.length
  const pages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages)
  const start = (current - 1) * size
  return {
    book: bookMeta(data),
    total,
    page: current,
    pageSize: size,
    pages,
    order: orderKey || 'origin',
    seed: seedKey,
    words: matches.slice(start, start + size),
  }
}

export function getWord(book, word) {
  const { data, index } = loadBook(book)
  const name = String(word ?? '').trim()
  if (!name) return null
  const hit = index.get(name.toLowerCase())
  if (!hit) return null
  const state = wordProgress(data.id, hit.w)
  return { ...hit, book: bookMeta(data), progress: state }
}

export function bookStats(book) {
  const { data } = loadBook(book)
  const progress = progressForBook(data.id)
  let learning = 0
  let mastered = 0
  let starred = 0
  for (const entry of Object.values(progress)) {
    if (entry.status === 'learning') learning += 1
    if (entry.status === 'mastered') mastered += 1
    if (entry.star) starred += 1
  }
  const total = data.words.length
  return {
    book: bookMeta(data),
    total,
    new: Math.max(0, total - learning - mastered),
    learning,
    mastered,
    starred,
    studied: learning + mastered,
  }
}

/** 更新单词状态；只接受词库里真实存在的单词。 */
export function updateWordProgress(book, word, { status, star } = {}) {
  const { index } = loadBook(book)
  const name = String(word ?? '').trim()
  if (!name) throw new Error('缺少单词')
  if (!index.has(name.toLowerCase())) throw new Error(`词库中没有这个词：${name}`)
  if (status !== undefined && !STATUSES.has(String(status))) throw new Error('状态不合法')
  if (status === undefined && star === undefined) throw new Error('没有要更新的字段')

  return withFileLock(vocabProgressPath, () => {
    const all = readAllProgress()
    const key = keyOf(book, name)
    const next = normalizeEntry(all[key])
    if (status !== undefined) next.status = String(status)
    if (star !== undefined) next.star = star === true
    next.updatedAt = new Date().toISOString()

    // 完全回到默认状态时不保留记录，避免文件无限膨胀。
    if (next.status === 'new' && !next.star) delete all[key]
    else all[key] = next

    writeFileAtomicSync(vocabProgressPath, JSON.stringify(all, null, 2) + '\n')
    return next
  })
}

/** 随机抽词，供“今日 20 词”这类入口使用。 */
export function randomWords(book, count = 20, { status = '' } = {}) {
  const { data } = loadBook(book)
  const progress = progressForBook(data.id)
  const size = Math.min(200, Math.max(1, Math.trunc(Number(count)) || 20))
  const statusKey = String(status ?? '').trim()

  const pool = data.words.filter((word) => {
    if (!word?.w) return false
    if (!statusKey) return true
    const state = progress[String(word.w).toLowerCase()] || { status: 'new', star: false }
    if (statusKey === 'starred') return state.star
    return state.status === statusKey
  })

  // 部分 Fisher-Yates：只打乱需要的数量。
  for (let i = 0; i < Math.min(size, pool.length); i += 1) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
  }

  return pool.slice(0, size).map((word) => {
    const state = progress[String(word.w).toLowerCase()] || { status: 'new', star: false }
    return { ...word, progress: state }
  })
}

export { STATUSES }
