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
import { writeFileAtomicSync } from './fsx.js'

const NOTE_EXTS = new Set(['.md', '.txt'])
const INVALID = /[\\/:*?"<>|\u0000-\u001f]/g
const MAX_TITLE = 120
const MAX_CONTENT_BYTES = 2_000_000
const LOCK_STALE_MS = 10_000
// 同步锁等待会阻塞事件循环，2 秒足够覆盖正常写入；超时让调用方重试。
const LOCK_WAIT_MS = 2_000

export function rootOf(cfg) {
  const custom = String(cfg?.notebookDir ?? '').trim()
  return custom || notebooksRootDefault
}

export function safeName(value, fallback = '未命名') {
  const s = String(value ?? '')
    .replace(INVALID, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .trim()
    .slice(0, 80)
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
  if (addDefaultExt && !path.extname(value)) value += '.md'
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

/** 列出某科目 / 模块下的笔记，按更新时间倒序。目录不存在时返回空列表。 */
export function listNotes(cfg, subjectId, moduleId) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  const dir = notesDirOf(cfg, subject.id, module.id)
  const entries = noteNamesIn(dir)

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
  return noteNamesIn(path.join(rootOf(cfg), subject.id, module.id)).length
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

/**
 * 保存笔记。
 *   - 不传 name：按「日期-标题.md」新建，重名时自动加序号。
 *   - 传 name：覆盖该文件（用于 AI 更新同一篇笔记）。
 * 正文如果没有以 "# " 开头，会自动补一行标题。
 */
export function saveNote(cfg, subjectId, moduleId, { title = '', content = '', name = '' } = {}) {
  const { subject, module } = assertSubjectModule(subjectId, moduleId)
  const body = String(content ?? '')
  if (!body.trim()) throw new Error('笔记内容不能为空')
  if (Buffer.byteLength(body, 'utf8') > MAX_CONTENT_BYTES) throw new Error('笔记内容超过 2MB 上限')

  const cleanTitle = String(title ?? '').trim().slice(0, MAX_TITLE) || '未命名'
  const dir = notesDirOf(cfg, subject.id, module.id)
  fs.mkdirSync(dir, { recursive: true })

  let fileName
  if (String(name ?? '').trim()) {
    fileName = normalizeNoteName(name, { addDefaultExt: true })
  } else {
    const base = `${today()}-${safeName(cleanTitle)}`
    fileName = `${base}.md`
    for (let i = 2; fs.existsSync(path.join(dir, fileName)); i += 1) {
      fileName = `${base}-${i}.md`
    }
  }

  const text = /^#\s/.test(body) ? body : `# ${cleanTitle}\n\n${body}`
  writeFileAtomicSync(path.join(dir, fileName), text.endsWith('\n') ? text : text + '\n')
  return readNote(cfg, subject.id, module.id, fileName)
}

/* ── 任务进度 ─────────────────────────────────────────────────────────── */

function sleepSync(ms) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
  } catch {
    const until = Date.now() + ms
    while (Date.now() < until) { /* busy wait fallback */ }
  }
}

/** 宿主和 CLI 会同时读改写同一个 JSON 文件，用文件锁避免丢更新。 */
export function withFileLock(file, fn) {
  const lock = file + '.lock'
  fs.mkdirSync(path.dirname(file), { recursive: true })
  let fd = null
  const started = Date.now()
  for (;;) {
    try {
      fd = fs.openSync(lock, 'wx')
      break
    } catch (e) {
      if (e?.code !== 'EEXIST') throw e
      try {
        const stat = fs.statSync(lock)
        if (Date.now() - stat.mtimeMs > LOCK_STALE_MS) {
          fs.rmSync(lock, { force: true })
          continue
        }
      } catch {}
      if (Date.now() - started > LOCK_WAIT_MS) throw new Error('数据文件被占用，请稍后重试')
      sleepSync(15)
    }
  }
  try {
    return fn()
  } finally {
    try { if (fd !== null) fs.closeSync(fd) } catch {}
    try { fs.rmSync(lock, { force: true }) } catch {}
  }
}

function withProgressLock(fn) {
  return withFileLock(progressPath, fn)
}

export function readProgressAll() {
  try {
    const value = JSON.parse(fs.readFileSync(progressPath, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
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

  return withProgressLock(() => {
    const all = readProgressAll()
    const key = `${subject.id}:${module.id}`
    const current = all[key] && typeof all[key] === 'object' ? { ...all[key] } : {}
    if (done) current[task.id] = true
    else delete current[task.id]
    if (Object.keys(current).length) all[key] = current
    else delete all[key]
    writeFileAtomicSync(progressPath, JSON.stringify(all, null, 2) + '\n')
    return current
  })
}

/** @param {object} [allProgress] 已读取的进度快照；聚合接口可传一次，避免逐模块重读文件。 */
export function progressSummary(subjectId, moduleId, allProgress) {
  const { module } = assertSubjectModule(subjectId, moduleId)
  const checked = progressIn(allProgress ?? readProgressAll(), subjectId, moduleId)
  const done = module.tasks.filter((task) => checked[task.id] === true).length
  return { done, total: module.tasks.length, checked }
}

export { NOTE_EXTS }
