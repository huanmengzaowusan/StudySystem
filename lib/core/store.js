/**
 * 学习笔记与任务进度的本地存储。
 *
 * 笔记目录：
 *   <notebookDir 或 ~/.dsh/study/notebooks>/<科目 id>/<模块 id>/<日期>-<标题>.md
 *
 * 进度文件：
 *   ~/.dsh/study/progress.json
 *   { "english:vocabulary": { "vocab-daily": true, ... } }
 *
 * 所有文件读写都做「注册表校验 + 路径收敛」，避免前端或 AI 传入 .. 越界。
 */
import fs from 'node:fs'
import path from 'node:path'
import { notebooksRootDefault, progressPath } from './paths.js'
import { getModule, getSubject } from './subjects.js'
import { writeFileAtomicSync, withFileLock } from './fsx.js'
import { logActivity } from './activity.js'
import { createDataLoader } from './dataloader.js'

export { withFileLock }

const NOTE_EXTS = new Set(['.md', '.txt'])
const INVALID = /[\\/:*?"<>|\u0000-\u001f]/g
const INVALID_TEST = /[\\/:*?"<>|\u0000-\u001f]/
// Windows 保留设备名（CON / NUL / COM1 …），带扩展名同样不可用。
const RESERVED_NAME = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i
const MAX_TITLE = 120
const MAX_NAME_BYTES = 255
// 自动生成的标题名要给日期前缀和重名序号留出字节空间。
const MAX_SAFE_NAME_BYTES = 180
const MAX_CONTENT_BYTES = 2_000_000

export function rootOf(cfg) {
  const custom = String(cfg?.notebookDir ?? '').trim()
  return custom || notebooksRootDefault
}

/** 按 UTF-8 字节截断，避免中文标题把文件名顶到 255 字节上限。 */
function truncateUtf8(value, maxBytes) {
  let out = ''
  let bytes = 0
  for (const ch of String(value ?? '')) {
    const size = Buffer.byteLength(ch, 'utf8')
    if (bytes + size > maxBytes) break
    out += ch
    bytes += size
  }
  return out
}

export function safeName(value, fallback = '未命名') {
  let s = String(value ?? '')
    .replace(INVALID, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .trim()
  s = truncateUtf8(s, MAX_SAFE_NAME_BYTES)
  if (RESERVED_NAME.test(s)) s = '_' + s
  return s || fallback
}

function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function assertSubjectModule(subjectId, moduleId) {
  const subject = getSubject(subjectId)
  if (!subject) throw new Error(`未知科目：${subjectId || '(空)'}`)
  const module = getModule(subject.id, moduleId)
  if (!module) throw new Error(`未知模块：${moduleId || '(空)'}`)
  return { subject, module }
}

export function notesDirOf(cfg, subjectId, moduleId) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  return path.join(rootOf(cfg), subject.id, module.id)
}

function normalizeNoteName(name, { addDefaultExt = false } = {}) {
  let value = String(name ?? '').trim()
  if (!value) throw new Error('缺少笔记文件名')
  if (/[\\/]/.test(value) || value === '.' || value === '..') throw new Error('笔记文件名不合法')
  if (INVALID_TEST.test(value)) throw new Error('笔记文件名包含非法字符')
  if (RESERVED_NAME.test(value)) throw new Error('笔记文件名不能使用系统保留名')
  if (/[. ]$/.test(value)) throw new Error('笔记文件名不能以点或空格结尾')
  if (addDefaultExt && !path.extname(value)) value += '.md'
  if (Buffer.byteLength(value, 'utf8') > MAX_NAME_BYTES) throw new Error('笔记文件名过长')
  const ext = path.extname(value).toLowerCase()
  if (!NOTE_EXTS.has(ext)) throw new Error('只支持 .md / .txt 笔记')
  return value
}

function readText(file) {
  return fs.readFileSync(file, 'utf8')
}

/** 只读第一行，列表页不需要把整篇笔记读进内存。 */
function firstLineOf(file, limit = 1024) {
  let fd
  try {
    fd = fs.openSync(file, 'r')
    const buffer = Buffer.alloc(limit)
    const bytes = fs.readSync(fd, buffer, 0, limit, 0)
    return buffer.subarray(0, bytes).toString('utf8').split(/\r\n|\r|\n/, 1)[0] || ''
  } catch {
    return ''
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd) } catch {}
    }
  }
}

function titleOf(file, firstLine) {
  const first = String(firstLine || '')
  if (first.startsWith('# ')) return first.slice(2).trim()
  return path.basename(file, path.extname(file)).replace(/^\d{4}-\d{2}-\d{2}-/, '')
}

function metaOf(file, name, stat, firstLine) {
  return {
    name,
    title: titleOf(file, firstLine),
    size: stat.size,
    updatedAt: stat.mtime.toISOString(),
  }
}

function noteMeta(file, name) {
  const stat = fs.statSync(file)
  return metaOf(file, name, stat, firstLineOf(file))
}

function noteNamesIn(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && NOTE_EXTS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
  } catch {
    return []
  }
}

// 目录列表缓存：按目录 mtime 失效（文件增删会更新目录 mtime）。
// 笔记内容修改不影响目录 mtime，但列表展示用的是 statSync 的实时结果，不受影响。
const nameCache = new Map()

function noteNamesCached(dir) {
  let loader = nameCache.get(dir)
  if (!loader) {
    loader = createDataLoader({ watch: [dir], parse: () => noteNamesIn(dir) })
    nameCache.set(dir, loader)
  }
  return loader.load()
}

/** 列出某科目 / 模块下的笔记，按更新时间倒序。目录不存在时返回空列表。 */
export function listNotes(cfg, subjectId, moduleId) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  const dir = notesDirOf(cfg, subject.id, module.id)
  const entries = noteNamesCached(dir)

  const notes = []
  for (const name of entries) {
    try {
      notes.push(noteMeta(path.join(dir, name), name))
    } catch {}
  }
  notes.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
  return { subject: subject.id, module: module.id, dir, notes }
}

/** 只统计数量，不读文件内容；首页 / 科目总览用。 */
export function countNotes(cfg, subjectId, moduleId) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  return noteNamesCached(path.join(rootOf(cfg), subject.id, module.id)).length
}

export function readNote(cfg, subjectId, moduleId, name) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  const fileName = normalizeNoteName(name)
  const dir = notesDirOf(cfg, subject.id, module.id)
  const file = path.join(dir, fileName)
  if (path.dirname(file) !== dir) throw new Error('笔记文件名不合法')
  if (!fs.existsSync(file)) throw new Error('笔记不存在：' + fileName)

  const stat = fs.statSync(file)
  if (!stat.isFile()) throw new Error('笔记不存在：' + fileName)
  const content = readText(file)
  return {
    ...metaOf(file, fileName, stat, content.split(/\r\n|\r|\n/, 1)[0] || ''),
    ext: path.extname(fileName).toLowerCase(),
    content,
  }
}

function conflictError(fileName) {
  const error = new Error(`笔记已被修改：${fileName}，请重新读取后再保存`)
  error.code = 'NOTE_CONFLICT'
  return error
}

/**
 * 保存笔记。
 *   - 不传 name：按「日期-标题.md」新建，重名时自动加序号。
 *   - 传 name：覆盖该文件（用于 AI 更新同一篇笔记）。
 *   - expectedUpdatedAt：传入读取时的 updatedAt，文件已被改动时拒绝覆盖（409）。
 *   - 覆盖时若正文有变化，会先留一份同名 .bak，避免静默丢内容。
 * 正文如果没有以 "# " 开头，会自动补一行标题。
 */
export function saveNote(cfg, subjectId, moduleId, {
  title = '',
  content = '',
  name = '',
  expectedUpdatedAt = '',
} = {}) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  const body = String(content ?? '')
  if (!body.trim()) throw new Error('笔记内容不能为空')
  if (Buffer.byteLength(body, 'utf8') > MAX_CONTENT_BYTES) throw new Error('笔记内容超过 2MB 上限')

  const cleanTitle = String(title ?? '').trim().slice(0, MAX_TITLE) || '未命名'
  const dir = notesDirOf(cfg, subject.id, module.id)
  fs.mkdirSync(dir, { recursive: true })

  let fileName
  let overwrite = false
  if (String(name ?? '').trim()) {
    fileName = normalizeNoteName(name, { addDefaultExt: true })
    overwrite = fs.existsSync(path.join(dir, fileName))
    if (overwrite && String(expectedUpdatedAt ?? '').trim()) {
      const actual = fs.statSync(path.join(dir, fileName)).mtime.toISOString()
      if (actual !== String(expectedUpdatedAt).trim()) throw conflictError(fileName)
    }
  } else {
    const base = `${today()}-${safeName(cleanTitle)}`
    fileName = `${base}.md`
    for (let i = 2; fs.existsSync(path.join(dir, fileName)); i += 1) {
      fileName = `${base}-${i}.md`
    }
  }

  const file = path.join(dir, fileName)
  const text = /^#\s/.test(body) ? body : `# ${cleanTitle}\n\n${body}`
  const next = text.endsWith('\n') ? text : text + '\n'

  if (overwrite) {
    let previous = ''
    try { previous = readText(file) } catch {}
    if (previous && previous !== next) {
      try { writeFileAtomicSync(`${file}.bak`, previous) } catch {}
    }
  }
  writeFileAtomicSync(file, next)
  const saved = readNote(cfg, subject.id, module.id, fileName)
  logActivity({
    type: 'note',
    subject: subject.id,
    module: module.id,
    itemId: saved.name,
    title: saved.title,
  })
  return saved
}

/* ── 任务进度 ─────────────────────────────────────────────────────────── */

function withProgressLock(fn) {
  return withFileLock(progressPath, fn)
}

// 进度文件缓存：按 mtime + size 失效，聚合接口与逐模块查询不必反复读盘。
// 本进程写入（原子 rename）与其它进程写入都会改变指纹，不会读到陈旧数据。
const progressLoader = createDataLoader({
  watch: [progressPath],
  parse: () => {
    try {
      const value = JSON.parse(fs.readFileSync(progressPath, 'utf8'))
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    } catch {
      return {}
    }
  },
})

export function readProgressAll() {
  return progressLoader.load()
}

function progressIn(all, subjectId, moduleId) {
  const value = all?.[`${subjectId}:${moduleId}`]
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

export function progressOf(subjectId, moduleId) {
  return progressIn(readProgressAll(), subjectId, moduleId)
}

export function setProgress(subjectId, moduleId, taskId, done) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  const task = module.tasks.find((item) => item.id === String(taskId ?? '').trim())
  if (!task) throw new Error(`未知任务：${taskId || '(空)'}`)

  const current = withProgressLock(() => {
    // readProgressAll 返回的是缓存共享对象，这里浅拷贝后再改，避免污染缓存。
    const all = { ...readProgressAll() }
    const key = `${subject.id}:${module.id}`
    const next = all[key] && typeof all[key] === 'object' ? { ...all[key] } : {}
    if (done) next[task.id] = true
    else delete next[task.id]
    if (Object.keys(next).length) all[key] = next
    else delete all[key]
    writeFileAtomicSync(progressPath, JSON.stringify(all, null, 2) + '\n')
    return next
  })
  if (done) {
    logActivity({
      type: 'task',
      subject: subject.id,
      module: module.id,
      itemId: task.id,
      title: task.title,
      status: 'done',
    })
  }
  return current
}

/** @param {object} [allProgress] 已读取的进度快照；聚合接口可传一次，避免逐模块重读文件。 */
export function progressSummary(subjectId, moduleId, allProgress) {
  const { module } = assertSubjectModule(subjectId, moduleId)
  const checked = progressIn(allProgress ?? readProgressAll(), subjectId, moduleId)
  const done = module.tasks.filter((task) => checked[task.id] === true).length
  return { done, total: module.tasks.length, checked }
}

export { NOTE_EXTS }
