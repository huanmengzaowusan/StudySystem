/**
 * 四 / 六级词库服务。
 *
 * 词库文件放在 lib/data/ 下（从公开词典转换为紧凑 JSON）：
 *   cet4.json  四级词汇（大纲版）5546 词：ECDICT zk / gk / cet4 标签合并的完整大纲口径，
 *              其中 2607 词来自新东方 CET4_3 词书（带例句与常用短语）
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
import { vocabProgressPath } from '../core/paths.js'
import { logActivity } from '../core/activity.js'
import {
  STATUSES,
  computeStats,
  paginate,
  createDataLoader,
  createProgressStore,
} from './base.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, '..', 'data')
const BOOK_FILES = { cet4: 'cet4.json', cet6: 'cet6.json' }

const store = createProgressStore({ file: vocabProgressPath })

const loader = createDataLoader({
  watch: Object.values(BOOK_FILES).map((file) => path.join(DATA_DIR, file)),
  parse: () => {
    const books = new Map()
    for (const [id, file] of Object.entries(BOOK_FILES)) {
      let parsed
      try {
        parsed = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'))
      } catch (e) {
        throw new Error(`词库文件读取失败（${id}）：${e?.message ?? e}`)
      }
      if (!parsed || !Array.isArray(parsed.words)) throw new Error(`词库文件格式不正确：${id}`)

      const index = new Map()
      for (const word of parsed.words) {
        if (!word || !word.w) continue
        // 预计算小写搜索文本：cet6 有 5905 词，搜索时不必每次全量重建 haystack。
        word._hay = `${word.w} ${(Array.isArray(word.t) ? word.t : []).join(' ')}`.toLowerCase()
        index.set(String(word.w).toLowerCase(), word)
      }
      books.set(id, { data: parsed, index })
    }
    return { books }
  },
})

const loadBook = (bookId) => {
  const id = String(bookId ?? '').trim()
  if (!BOOK_FILES[id]) throw new Error(`未知词库：${id || '(空)'}`)
  const books = loader.load().books
  if (!books.has(id)) throw new Error(`未知词库：${id}`)
  return books.get(id)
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

export function listBooks() {
  return Object.keys(BOOK_FILES).map((id) => bookMeta(loadBook(id).data))
}

export function progressForBook(bookId) {
  const prefix = `${bookId}:`
  const all = store.readAllProgress()
  const out = {}
  for (const [key, value] of Object.entries(all)) {
    if (!key.startsWith(prefix)) continue
    out[key.slice(prefix.length)] = store.normalizeEntry(value)
  }
  return out
}

export function wordProgress(bookId, word) {
  return store.normalizeEntry(store.readAllProgress()[keyOf(bookId, word)])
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

    if (q && !word._hay.includes(q)) continue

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

  const { total, page: current, pageSize: size, pages, items } = paginate(matches, {
    page,
    pageSize,
    defaultSize: 50,
    minSize: 10,
  })
  return {
    book: bookMeta(data),
    total,
    page: current,
    pageSize: size,
    pages,
    order: orderKey || 'origin',
    seed: seedKey,
    words: items,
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
  const stats = computeStats({ total: data.words.length, progress: progressForBook(data.id) })
  return { ...stats, book: bookMeta(data) }
}

/** 更新单词状态；只接受词库里真实存在的单词。 */
export function updateWordProgress(book, word, { status, star } = {}) {
  const { index } = loadBook(book)
  const name = String(word ?? '').trim()
  if (!name) throw new Error('缺少单词')
  if (!index.has(name.toLowerCase())) throw new Error(`词库中没有这个词：${name}`)

  return store.update(keyOf(book, name), { status, star }, {
    validate: () => ({}),
    log: ({ key, saved }) => {
      if (status !== undefined) {
        logActivity({
          type: saved.status === 'mastered' ? 'review' : 'practice',
          subject: 'english',
          module: 'vocabulary',
          itemId: key,
          title: name,
          status: saved.status,
        })
      }
    },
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
