/**
 * 错题本：自动收录评测未通过的题目，支持复习标记与移除。
 *
 * 位置：~/.dsh/question-bank/wrongbook/<site>/<pid>.json
 *       ~/.dsh/question-bank/wrongbook/_summary.json
 *
 * 写入沿用 core/fsx 的原子写 + 跨进程文件锁，宿主和 CLI 同时写也不会互相覆盖。
 */
import fs from 'node:fs'
import path from 'node:path'
import { withFileLock, writeFileAtomicSync } from '../core/fsx.js'
import { bankRoot, safePid } from './bank.js'

const root = path.join(bankRoot, 'wrongbook')

const dirFor = (site) => path.join(root, safePid(site))
const fileFor = (site, pid) => path.join(dirFor(site), `${safePid(pid)}.json`)
const fileForSummary = () => path.join(root, '_summary.json')

function readJson(file, fallback) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'))
    return value && typeof value === 'object' ? value : fallback
  } catch {
    return fallback
  }
}

function listSiteProblems(site) {
  const dir = dirFor(site)
  let names = []
  try { names = fs.readdirSync(dir).filter((n) => n.endsWith('.json')) } catch { return [] }
  const rows = names.map((n) => readJson(path.join(dir, n), null)).filter(Boolean)
  rows.sort((a, b) => (Number(b.lastAt) || 0) - (Number(a.lastAt) || 0))
  return rows
}

/** 收录 / 更新一条错题：评测失败时由提交链路自动调用。 */
export function recordWrong(input = {}) {
  const site = String(input.site ?? 'luogu').trim() || 'luogu'
  const pid = String(input.pid ?? '').trim()
  if (!pid) throw new Error('缺少题目 ID，无法收录错题')

  const prev = readJson(fileFor(site, pid), null)
  const now = Date.now()
  const entry = {
    site,
    pid,
    title: String(input.title ?? prev?.title ?? '').trim() || '(未命名)',
    difficulty: String(input.difficulty ?? prev?.difficulty ?? ''),
    tags: Array.isArray(input.tags) && input.tags.length ? input.tags.map(String).slice(0, 8) : prev?.tags || [],
    failCount: (Number(prev?.failCount) || 0) + 1,
    lastVerdict: String(input.verdict ?? 'WA').slice(0, 12),
    lastScore: Math.max(0, Math.min(100, Math.round(Number(input.score) || 0))),
    lastPassed: Number(input.passed) || 0,
    lastTotal: Number(input.total) || 0,
    lastCode: String(input.code ?? prev?.lastCode ?? '').slice(0, 120_000),
    lastAt: now,
    firstAt: Number(prev?.firstAt) || now,
    reviewCount: Number(prev?.reviewCount) || 0,
    lastReviewAt: Number(prev?.lastReviewAt) || 0,
    status: 'open',
  }

  fs.mkdirSync(dirFor(site), { recursive: true })
  withFileLock(fileFor(site, pid), () => writeFileAtomicSync(fileFor(site, pid), JSON.stringify(entry, null, 2)))
  // 统计：新收录 open+1；已解决的题再次答错 → 重新打开（resolved-1 open+1）
  updateSummary(site, (s) => {
    if (!prev) s.open = (Number(s.open) || 0) + 1
    else if (prev.status === 'resolved') {
      s.resolved = Math.max(0, (Number(s.resolved) || 0) - 1)
      s.open = (Number(s.open) || 0) + 1
    }
  })
  return entry
}

/** 评测通过时若错题本里有这条题，自动标记为已解决（不再计入待复习）。 */
export function resolveWrongOnAccepted({ site, pid } = {}) {
  const file = fileFor(String(site ?? 'luogu').trim() || 'luogu', String(pid ?? '').trim())
  const entry = readJson(file, null)
  if (!entry || entry.status === 'resolved') return false
  entry.status = 'resolved'
  entry.resolvedAt = Date.now()
  withFileLock(file, () => writeFileAtomicSync(file, JSON.stringify(entry, null, 2)))
  const s = String(entry.site)
  updateSummary(s, (sum) => {
    sum.open = Math.max(0, (Number(sum.open) || 0) - 1)
    sum.resolved = Math.max(0, (Number(sum.resolved) || 0) + 1)
  })
  return true
}

/** 标记复习：status = reviewed（复习过但还没过）/ resolved（已解决）/ open（重新打开）；delete 为移除。 */
export function markWrong(input = {}) {
  const site = String(input.site ?? 'luogu').trim() || 'luogu'
  const pid = String(input.pid ?? '').trim()
  if (!pid) throw new Error('缺少题目 ID')
  const file = fileFor(site, pid)
  const entry = readJson(file, null)
  if (!entry) return null

  const action = String(input.action ?? '').trim()
  if (action === 'delete') {
    try { fs.rmSync(file) } catch {}
    updateSummary(site, (s) => {
      const key = entry.status === 'resolved' ? 'resolved' : 'open'
      s[key] = Math.max(0, (Number(s[key]) || 0) - 1)
    })
    return { deleted: true }
  }

  const prevStatus = entry.status
  if (action === 'resolved') { entry.status = 'resolved'; entry.resolvedAt = Date.now() }
  else if (action === 'open') entry.status = 'open'
  else entry.status = 'open' // reviewed / 默认：复习过一次，保持待复习
  entry.reviewCount = (Number(entry.reviewCount) || 0) + 1
  entry.lastReviewAt = Date.now()

  withFileLock(file, () => writeFileAtomicSync(file, JSON.stringify(entry, null, 2)))
  if (prevStatus !== entry.status) {
    updateSummary(site, (s) => {
      if (entry.status === 'resolved') {
        s.open = Math.max(0, (Number(s.open) || 0) - 1)
        s.resolved = Math.max(0, (Number(s.resolved) || 0) + 1)
      } else if (prevStatus === 'resolved') {
        s.resolved = Math.max(0, (Number(s.resolved) || 0) - 1)
        s.open = Math.max(0, (Number(s.open) || 0) + 1)
      }
    })
  }
  return entry
}

/** 错题列表。site 为空返回全部站点；status 支持 open/resolved/all。 */
export function listWrong({ site = '', status = 'all', keyword = '' } = {}) {
  const sites = String(site).trim() ? [String(site).trim()] : readSites()
  let rows = sites.flatMap((s) => listSiteProblems(s))
  if (status === 'open' || status === 'resolved') rows = rows.filter((r) => r.status === status)
  const kw = String(keyword).trim().toLowerCase()
  if (kw) rows = rows.filter((r) => r.title.toLowerCase().includes(kw) || String(r.pid).toLowerCase().includes(kw))
  return rows
}

function readSites() {
  try {
    return fs.readdirSync(root, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
      .map((e) => e.name)
  } catch { return [] }
}

function updateSummary(site, mutate) {
  const file = fileForSummary()
  withFileLock(file, () => {
    const summary = readJson(file, {})
    const s = summary[site] && typeof summary[site] === 'object' ? summary[site] : {}
    mutate(s)
    summary[site] = s
    writeFileAtomicSync(file, JSON.stringify(summary, null, 2))
  })
}

export function wrongStats() {
  const summary = readJson(fileForSummary(), {})
  const stats = {}
  let open = 0
  let resolved = 0
  for (const [site, s] of Object.entries(summary)) {
    const o = Number(s?.open) || 0
    const r = Number(s?.resolved) || 0
    stats[site] = { open: o, resolved: r }
    open += o
    resolved += r
  }
  return { sites: stats, open, resolved }
}

export const __test = { fileFor, readJson, root }
