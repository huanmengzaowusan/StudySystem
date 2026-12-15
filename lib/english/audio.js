/**
 * 四 / 六级词汇发音音频服务。
 *
 * 索引文件（随插件分发）：
 *   lib/data/cet4-audio.json  四级词书 5546 词
 *   lib/data/cet6-audio.json  六级词书 5905 词（含四级基础）
 *
 * 索引只记录词表、音频 URL 模板和口音类型：
 *   https://dict.youdao.com/dictvoice?audio={word}&type={type}
 *   us → type=2（美音），uk → type=1（英音）
 *
 * 音频文件不塞进插件仓库，按需下载并缓存到：
 *   ~/.dsh/study/audio/<book>/<accent>/<word>.mp3
 *
 * 这样既能离线复听已经播放过的词，也不会让插件包膨胀上百 MB。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { audioRoot } from '../core/paths.js'
import { writeFileAtomicSync } from '../core/fsx.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, '..', 'data')
const AUDIO_FILES = { cet4: 'cet4-audio.json', cet6: 'cet6-audio.json' }
const ACCENT_KEYS = new Set(['us', 'uk'])
const DEFAULT_ACCENT = 'us'
const DOWNLOAD_TIMEOUT_MS = 15_000
const MIN_AUDIO_BYTES = 512
const MAX_AUDIO_BYTES = 5 * 1024 * 1024

const cache = new Map()
const inflight = new Map()

function loadAudioBook(bookId) {
  const id = String(bookId ?? '').trim().toLowerCase()
  if (!AUDIO_FILES[id]) throw new Error(`未知音频库：${id || '(空)'}`)
  if (cache.has(id)) return cache.get(id)

  const file = path.join(DATA_DIR, AUDIO_FILES[id])
  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    throw new Error(`音频索引读取失败（${id}）：${e?.message ?? e}`)
  }
  if (!parsed || !Array.isArray(parsed.words) || !parsed.urlTemplate) {
    throw new Error(`音频索引格式不正确：${id}`)
  }

  const index = new Map()
  for (const item of parsed.words) {
    const name = String(item ?? '').trim()
    if (name) index.set(name.toLowerCase(), name)
  }
  const entry = { data: parsed, index }
  cache.set(id, entry)
  return entry
}

function metaOf(data) {
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    source: data.source || '',
    sourceUrl: data.sourceUrl || '',
    format: data.format || { ext: 'mp3', mime: 'audio/mpeg' },
    count: Array.isArray(data.words) ? data.words.length : 0,
  }
}

function normalizeAccent(value) {
  const key = String(value ?? '').trim().toLowerCase() || DEFAULT_ACCENT
  if (!ACCENT_KEYS.has(key)) throw new Error('发音口音只支持 us（美音）/ uk（英音）')
  return key
}

function urlOf(data, word, accent) {
  const conf = data.accents?.[accent]
  if (!conf) throw new Error(`音频索引缺少口音配置：${accent}`)
  return String(data.urlTemplate)
    .replace('{word}', encodeURIComponent(word))
    .replace('{type}', String(conf.type))
}

function canonicalWord(entry, word) {
  const name = String(word ?? '').trim()
  if (!name) return null
  return entry.index.get(name.toLowerCase()) || null
}

function isFileReady(file) {
  try { return fs.statSync(file).size > 0 } catch { return false }
}

export function listAudioBooks() {
  return Object.keys(AUDIO_FILES).map((id) => {
    const data = loadAudioBook(id).data
    return {
      ...metaOf(data),
      accents: Object.fromEntries(
        Object.entries(data.accents || {}).map(([key, conf]) => [key, { label: conf.label, type: conf.type }]),
      ),
    }
  })
}

export function audioWords(book) {
  return loadAudioBook(book).data.words.slice()
}

/** 查询单词的音频信息；词库中没有该词时返回 null。 */
export function audioFor(book, word) {
  const entry = loadAudioBook(book)
  const canonical = canonicalWord(entry, word)
  if (!canonical) return null

  const accents = {}
  for (const [key, conf] of Object.entries(entry.data.accents || {})) {
    if (!ACCENT_KEYS.has(key)) continue
    const file = audioCachePath(entry.data.id, canonical, key)
    accents[key] = {
      label: conf.label || key,
      type: conf.type,
      url: urlOf(entry.data, canonical, key),
      cached: isFileReady(file),
      cachePath: file,
    }
  }

  return {
    book: metaOf(entry.data),
    word: canonical,
    accents,
  }
}

export function audioCachePath(book, word, accent) {
  const entry = loadAudioBook(book)
  const canonical = canonicalWord(entry, word)
  if (!canonical) throw new Error(`音频库中没有这个词：${word || '(空)'}`)
  const key = normalizeAccent(accent)
  const ext = String(entry.data.format?.ext || 'mp3').replace(/[^a-z0-9]/gi, '') || 'mp3'
  const filename = canonical.toLowerCase().replace(/[^a-z0-9._-]/g, '_') + '.' + ext
  return path.join(audioRoot, entry.data.id, key, filename)
}

/** 统计某个词库的音频缓存情况。 */
export function audioStats(book) {
  const entry = loadAudioBook(book)
  const data = entry.data
  const meta = metaOf(data)
  const ext = String(data.format?.ext || 'mp3').replace(/[^a-z0-9]/gi, '') || 'mp3'
  const accents = {}

  for (const [key, conf] of Object.entries(data.accents || {})) {
    if (!ACCENT_KEYS.has(key)) continue
    let cached = 0
    try {
      const dir = path.join(audioRoot, data.id, key)
      for (const name of fs.readdirSync(dir)) {
        if (!name.toLowerCase().endsWith('.' + ext)) continue
        const word = name.slice(0, -(ext.length + 1))
        if (entry.index.has(word.toLowerCase())) cached += 1
      }
    } catch {}
    accents[key] = {
      label: conf.label || key,
      type: conf.type,
      cached,
      total: meta.count,
    }
  }

  return { book: meta, total: meta.count, accents }
}

/**
 * 确保某个词的音频已在本地缓存；没有就下载。
 * 返回 { path, bytes, cached }。
 */
export async function ensureAudioFile(book, word, accent) {
  const entry = loadAudioBook(book)
  const canonical = canonicalWord(entry, word)
  if (!canonical) throw new Error(`音频库中没有这个词：${word || '(空)'}`)
  const key = normalizeAccent(accent)
  const file = audioCachePath(entry.data.id, canonical, key)

  if (isFileReady(file)) {
    return { book: entry.data.id, word: canonical, accent: key, path: file, bytes: fs.statSync(file).size, cached: true }
  }
  if (inflight.has(file)) return inflight.get(file)

  const task = downloadTo(file, urlOf(entry.data, canonical, key))
    .then((bytes) => ({ book: entry.data.id, word: canonical, accent: key, path: file, bytes, cached: false }))
    .finally(() => { inflight.delete(file) })
  inflight.set(file, task)
  return task
}

async function downloadTo(file, url) {
  let res
  try {
    res = await fetch(url, {
      headers: {
        accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.1',
        'user-agent': 'dsh-study/0.1 (CET vocabulary audio cache)',
      },
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    })
  } catch (e) {
    throw new Error(`音频下载失败：${e?.message ?? e}`)
  }
  if (!res.ok) {
    let detail = ''
    try { detail = (await res.text()).slice(0, 200) } catch {}
    throw new Error(`音频下载失败：HTTP ${res.status}${detail ? ' ' + detail : ''}`)
  }

  const type = String(res.headers.get('content-type') || '').toLowerCase()
  if (type && !type.startsWith('audio/') && !type.includes('octet-stream')) {
    throw new Error(`音频下载失败：返回内容不是音频（${type}）`)
  }

  const declared = Number(res.headers.get('content-length') || 0)
  if (declared > MAX_AUDIO_BYTES) throw new Error('音频下载失败：文件超过 5MB 上限')

  const buffer = Buffer.from(await res.arrayBuffer())
  if (buffer.length < MIN_AUDIO_BYTES) throw new Error('音频下载失败：文件过小或内容为空')
  if (buffer.length > MAX_AUDIO_BYTES) throw new Error('音频下载失败：文件超过 5MB 上限')
  writeFileAtomicSync(file, buffer)
  return buffer.length
}

/**
 * 清理音频缓存。book / accent 都可省略（省略即全库）；
 * olderThanDays 只清理超过 N 天未访问的文件，缺省清理全部。
 * 缓存可随时重新下载，因此直接删除即可；返回 { files, bytes }。
 */
export function audioPrune({ book = '', accent = '', olderThanDays = 0 } = {}) {
  const bookKey = String(book ?? '').trim().toLowerCase()
  if (bookKey && !AUDIO_FILES[bookKey]) throw new Error(`未知音频库：${bookKey}`)
  const accentKey = String(accent ?? '').trim().toLowerCase()
  if (accentKey && !ACCENT_KEYS.has(accentKey)) throw new Error(`口音只支持 us / uk：${accentKey}`)
  const cutoff = olderThanDays > 0 ? Date.now() - olderThanDays * 24 * 60 * 60 * 1000 : 0

  const roots = bookKey ? [path.join(audioRoot, bookKey)] : [audioRoot]
  let files = 0
  let bytes = 0
  for (const root of roots) {
    let entries
    try { entries = fs.readdirSync(root, { withFileTypes: true, recursive: true }) } catch { continue }
    for (const item of entries) {
      if (!item.isFile() || !item.name.toLowerCase().endsWith('.mp3')) continue
      const dir = item.parentPath ?? item.path
      // 缓存结构固定为 <audioRoot>/<book>/<accent>/<word>.mp3
      if (accentKey && dir.split(/[\\/]/).pop() !== accentKey) continue
      const file = path.join(dir, item.name)
      let stat
      try { stat = fs.statSync(file) } catch { continue }
      if (cutoff && stat.mtimeMs >= cutoff) continue
      try {
        fs.unlinkSync(file)
        files += 1
        bytes += stat.size
      } catch {}
    }
  }
  return { files, bytes }
}
