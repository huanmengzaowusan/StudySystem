/**
 * 交卷记录：按「站点 / 题目」保存每次提交的代码、评测结果与得分。
 *
 * 位置：~/.dsh/question-bank/submissions/<site>/<pid>.json
 *       ~/.dsh/question-bank/submissions/<site>/_summary.json
 *
 * 与题目缓存分开存：刷新题面不会丢提交历史；列表页用 summary 显示已通过标记。
 * 写入沿用 core/fsx 的原子写 + 跨进程文件锁，宿主和 CLI 同时写也不会互相覆盖。
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { withFileLock, writeFileAtomicSync } from '../core/fsx.js'
import { bankRoot, safePid } from './bank.js'

const root = path.join(bankRoot, 'submissions')
const MAX_RECORDS = 100
const MAX_CODE_CHARS = 120_000

const dirFor = (site) => path.join(root, safePid(site))
const fileFor = (site, pid) => path.join(dirFor(site), `${safePid(pid)}.json`)
const fileForSummary = (site) => path.join(dirFor(site), '_summary.json')

function readJson(file, fallback) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'))
    return value && typeof value === 'object' ? value : fallback
  } catch {
    return fallback
  }
}

function makeId() {
  try { return crypto.randomUUID() } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}` }
}

/** 写入一条提交记录，并更新站点汇总（已通过 / 最高分）。 */
export function saveSubmission(input = {}) {
  const site = String(input.site ?? 'luogu').trim() || 'luogu'
  const pid = String(input.pid ?? '').trim()
  if (!pid) throw new Error('缺少题目 ID，无法交卷')

  const report = input.report && typeof input.report === 'object' ? input.report : {}
  const results = Array.isArray(report.results)
    ? report.results.slice(0, 25).map((r) => ({
        idx: Number(r?.idx) || 0,
        verdict: String(r?.verdict ?? (r?.pass ? 'AC' : 'WA')),
        pass: Boolean(r?.pass),
        timeMs: Number(r?.timeMs) || 0,
        note: String(r?.note ?? '').slice(0, 500),
        input: String(r?.input ?? '').slice(0, 2000),
        expected: String(r?.expected ?? '').slice(0, 2000),
        actual: String(r?.actual ?? '').slice(0, 2000),
      }))
    : []

  const score = Math.max(0, Math.min(100, Math.round(Number(input.score) || 0)))
  const verdict = String(input.verdict ?? report.verdict ?? (score === 100 ? 'AC' : 'WA')).slice(0, 12)
  const record = {
    id: makeId(),
    site,
    pid,
    title: String(input.title ?? '').slice(0, 200),
    at: new Date().toISOString(),
    language: String(input.language ?? '').slice(0, 40),
    verdict,
    score,
    passed: Number(input.passed ?? report.passed ?? 0),
    total: Number(input.total ?? report.total ?? results.length),
    compileOk: report.compileOk !== false,
    compileMessage: String(report.compileMessage ?? '').slice(0, 2000),
    durationMs: Math.max(0, Math.trunc(Number(input.durationMs) || 0)),
    code: String(input.code ?? '').slice(0, MAX_CODE_CHARS),
    results,
  }

  fs.mkdirSync(dirFor(site), { recursive: true })

  withFileLock(fileFor(site, pid), () => {
    const list = readJson(fileFor(site, pid), [])
    const rows = Array.isArray(list) ? list : []
    rows.push(record)
    writeFileAtomicSync(fileFor(site, pid), JSON.stringify(rows.slice(-MAX_RECORDS), null, 2))
  })

  withFileLock(fileForSummary(site), () => {
    const data = readJson(fileForSummary(site), {})
    const prev = data[pid] && typeof data[pid] === 'object' ? data[pid] : {}
    data[pid] = {
      accepted: prev.accepted === true || score === 100,
      bestScore: Math.max(Number(prev.bestScore) || 0, score),
      count: (Number(prev.count) || 0) + 1,
      lastAt: record.at,
      lastVerdict: verdict,
    }
    writeFileAtomicSync(fileForSummary(site), JSON.stringify(data, null, 2))
  })

  return record
}

/** 提交历史，新的在前；默认不在列表里带大段代码。 */
export function listSubmissions({ site = 'luogu', pid = '', limit = 20, withCode = false } = {}) {
  const id = String(pid ?? '').trim()
  if (!id) return []
  const list = readJson(fileFor(site, id), [])
  const rows = Array.isArray(list) ? list : []
  const n = Math.max(1, Math.min(100, Math.trunc(Number(limit) || 20)))
  return rows.slice(-n).reverse().map((row) => withCode ? row : { ...row, code: undefined })
}

/** 取单条完整记录（含代码）。 */
export function getSubmission({ site = 'luogu', pid = '', id = '' } = {}) {
  const list = readJson(fileFor(site, pid), [])
  const rows = Array.isArray(list) ? list : []
  return rows.find((row) => row && row.id === id && id) || null
}

/** 站点汇总：pid → { accepted, bestScore, count, lastAt }，供题库列表打勾。 */
export function solvedMap(site = 'luogu') {
  const data = readJson(fileForSummary(site), {})
  const out = {}
  for (const [pid, value] of Object.entries(data)) {
    if (!value || typeof value !== 'object') continue
    out[pid] = {
      accepted: value.accepted === true,
      bestScore: Number(value.bestScore) || 0,
      count: Number(value.count) || 0,
      lastAt: String(value.lastAt || ''),
    }
  }
  return out
}

/** 某题最佳成绩；没交过返回 null。 */
export function bestOf({ site = 'luogu', pid = '' } = {}) {
  return solvedMap(site)[String(pid)] || null
}
