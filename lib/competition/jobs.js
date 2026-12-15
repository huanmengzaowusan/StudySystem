import fs from 'node:fs'
import path from 'node:path'
import { jobsDir } from './paths.js'
import { writeFileAtomicSync } from '../core/fsx.js'

const ID_RE = /^[a-z0-9-]{8,64}$/
const LOCK_STALE_MS = 10_000
const LOCK_WAIT_MS = 5_000

export function jobFile(id) {
  if (!ID_RE.test(String(id ?? ''))) return null
  return path.join(jobsDir, String(id) + '.json')
}

function readRaw(file) {
  try {
    const job = JSON.parse(fs.readFileSync(file, 'utf8'))
    return job && typeof job === 'object' && !Array.isArray(job) ? job : null
  } catch {
    return null
  }
}

function writeRaw(file, job) {
  writeFileAtomicSync(file, JSON.stringify(job, null, 2))
}

function sleepSync(ms) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
  } catch {
    const until = Date.now() + ms
    while (Date.now() < until) { /* busy wait fallback */ }
  }
}

/**
 * 对单个任务文件加进程间锁：宿主和 CLI 是两个进程，都会读改写同一个 JSON，
 * 不加锁会出现「一边刚记录完，另一边用旧副本覆盖」的丢记录问题。
 */
function withJobLock(id, fn) {
  const file = jobFile(id)
  if (!file) throw new Error('任务 id 无效')
  fs.mkdirSync(jobsDir, { recursive: true })
  const lock = file + '.lock'
  let fd = null
  const started = Date.now()
  for (;;) {
    try {
      fd = fs.openSync(lock, 'wx')
      break
    } catch (e) {
      if (e?.code !== 'EEXIST') throw e
      try {
        const st = fs.statSync(lock)
        if (Date.now() - st.mtimeMs > LOCK_STALE_MS) {
          fs.rmSync(lock, { force: true })
          continue
        }
      } catch {}
      if (Date.now() - started > LOCK_WAIT_MS) throw new Error('任务文件被占用，请稍后重试')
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

export function readJob(id) {
  const file = jobFile(id)
  if (!file) return null
  return readRaw(file)
}

export function writeJob(job) {
  const file = jobFile(job?.id)
  if (!file) throw new Error('任务 id 无效')
  withJobLock(job.id, () => writeRaw(file, job))
  return file
}

/**
 * 读改写任务。patch 可以是对象，也可以是 (job) => 对象 的函数；
 * 函数返回 null 表示不改写（例如任务已被取消，不再覆盖状态）。
 */
export function patchJob(id, patch) {
  const file = jobFile(id)
  if (!file) return null
  return withJobLock(id, () => {
    const job = readRaw(file)
    if (!job) return null
    const delta = typeof patch === 'function' ? patch(job) : patch
    if (!delta) return job
    const next = { ...job, ...delta }
    writeRaw(file, next)
    return next
  })
}

/** 只保留最近 200 个任务文件，避免长期使用把目录堆爆。 */
export function pruneJobs(keep = 200) {
  try {
    const files = fs.readdirSync(jobsDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => ({ f, t: fs.statSync(path.join(jobsDir, f)).mtimeMs }))
      .sort((a, b) => b.t - a.t)
    for (const { f } of files.slice(keep)) {
      // 进行中的任务无论多老都不删，避免把正在跑的任务清掉
      const job = readRaw(path.join(jobsDir, f))
      if (job && (job.status === 'queued' || job.status === 'running' || job.status === 'pending')) continue
      try { fs.rmSync(path.join(jobsDir, f), { force: true }) } catch {}
    }
  } catch {}
}

/** 最近的任务（按创建时间倒序），给前端恢复上一次任务用。 */
export function listJobs(limit = 20) {
  let files = []
  try { files = fs.readdirSync(jobsDir).filter((f) => f.endsWith('.json')) } catch { return [] }
  const jobs = []
  for (const f of files) {
    const job = readRaw(path.join(jobsDir, f))
    if (job && typeof job.id === 'string') jobs.push(job)
  }
  jobs.sort((a, b) => String(b.at || b.updatedAt || '').localeCompare(String(a.at || a.updatedAt || '')))
  return jobs.slice(0, Math.max(0, Number(limit) || 20))
}

export function summarizeJob(job) {
  return {
    id: job.id,
    at: job.at,
    updatedAt: job.updatedAt,
    status: job.status,
    site: job.site,
    siteName: job.siteName,
    difficulty: job.difficulty,
    requirement: job.requirement,
    count: job.count,
    done: job.done,
    slot: Number(job.slot) || 0,
    attempt: Number(job.attempt) || 0,
    language: job.language || '',
    entries: Array.isArray(job.entries) ? job.entries : [],
    entryRel: job.entryRel,
    codeRel: job.codeRel,
    noteRel: job.noteRel,
    error: job.error,
    cancelledAt: job.cancelledAt,
    finishedAt: job.finishedAt,
  }
}
