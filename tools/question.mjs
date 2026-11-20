#!/usr/bin/env node
/**
 * dsh-question 命令行（AI 刷完题后用它把结果写进学习笔记本）。
 *
 *   node question.mjs detect --url <网站地址> [--custom-tiers "简单,中等,困难"]
 *   node question.mjs record --job <任务id> --json <结果json>
 *   node question.mjs record --json <结果json>          # 不带 job 也直接记录
 *   node question.mjs list --url <网站地址>
 *   node question.mjs show --path <笔记本内相对路径>
 *
 * record 的结果 JSON（--json 文件里）：
 * {
 *   "site": "https://...", "difficulty": "中等", "title": "两数之和",
 *   "tags": ["数组", "哈希表"],
 *   "problem": "题目原文或链接", "code": "完整 C++ 代码（含中文思考注释）",
 *   "thinking": "完整思考过程", "timeComplexity": "O(n)", "spaceComplexity": "O(n)",
 *   "sample": "样例与运行结果", "passed": "样例通过", "language": "C++17"
 * }
 */
import fs from 'node:fs'
import path from 'node:path'
import { detectSite, siteInfo } from '../lib/competition/sites.js'
import { readConfig, writeConfig } from '../lib/competition/config.js'
import { writeEntry, listNotebook, readNotebookFile } from '../lib/competition/notebook.js'
import { readJob, patchJob } from '../lib/competition/jobs.js'
import { verifyCode } from '../lib/competition/verify.js'
import { workDir } from '../lib/competition/paths.js'

const normalizeTitle = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()

/** record 成功后，清掉本次任务写在 question-work 下的临时 JSON（只删本任务自己的文件）。 */
function cleanupInputFile(filePath, jobId) {
  if (typeof filePath !== 'string' || !jobId) return
  try {
    const abs = path.resolve(filePath)
    if (path.dirname(abs) !== path.resolve(workDir)) return
    const base = path.basename(abs)
    if (!base.startsWith(jobId) || !base.endsWith('.json')) return
    fs.rmSync(abs, { force: true })
  } catch {}
}

function parseArgs(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token === '--') { out._.push(...argv.slice(i + 1)); break }
    if (!token.startsWith('--')) { out._.push(token); continue }
    const key = token.slice(2)
    const next = argv[i + 1]
    if (next !== undefined && !next.startsWith('--')) { out[key] = next; i += 1 }
    else out[key] = true
  }
  return out
}

function human(label, value) {
  if (value === undefined || value === null || value === '') return
  console.log(`${label}：${value}`)
}

function readStdinJson() {
  try {
    const input = fs.readFileSync(0, 'utf8')
    return JSON.parse(input)
  } catch (e) {
    throw new Error('读取标准输入 JSON 失败：' + (e?.message ?? e))
  }
}

function cmdDetect(args) {
  const custom = args['custom-tiers'] ?? args.customTiers
  return detectSite(args.url || args._[0], { customTiers: custom }).then((r) => {
    if (args.json) { console.log(JSON.stringify(r, null, 2)); return }
    if (!r.ok) { console.error(r.error); process.exitCode = 2; return }
    console.log(`网站：${r.site.name}（${r.site.url}）`)
    console.log(`难度划分（${r.site.source}）：${r.site.tiers.map((t) => t.label).join(' / ')}`)
    human('页面标题', r.site.pageTitle)
    human('提示', r.warning)
  })
}

function cmdRecord(args) {
  let data
  if (typeof args.json === 'string') {
    try { data = JSON.parse(fs.readFileSync(args.json, 'utf8')) }
    catch (e) { throw new Error('读取 --json 文件失败：' + (e?.message ?? e)) }
  } else {
    data = readStdinJson()
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('结果 JSON 必须是对象')

  const job = typeof args.job === 'string' ? readJob(args.job) : null
  // 有 --job 时，网站 / 站点名 / 难度分档以任务为准，避免 AI 写错站导致归错目录；
  // 单题的实际难度仍允许 AI 填（同一次任务里各题难度可能不同）。
  const merged = {
    ...data,
    site: job?.site || data.site,
    siteName: job?.siteName || data.siteName,
    tiers: job?.tiers || data.tiers,
    difficulty: data.difficulty || job?.difficulty,
    title: data.title || job?.title,
    problem: data.problem || job?.problem,
    // 任务创建时快照了语言：以任务为准，避免 AI 写错或中途改设置导致扩展名不一致
    language: job?.language || data.language,
  }
  if (!merged.site) throw new Error('缺少 site（网站地址）')
  if (!merged.difficulty) throw new Error('缺少 difficulty（难度）')
  if (!merged.title) throw new Error('缺少 title（题目标题）')
  if (!merged.code || !String(merged.code).trim()) throw new Error('缺少 code（完整代码）')

  // 重试场景下，AI 可能把同一道题再记录一次：同一任务内按标题去重，保持幂等。
  if (job && Array.isArray(job.entries)
    && job.entries.some((entry) => normalizeTitle(entry?.title) === normalizeTitle(merged.title))) {
    cleanupInputFile(args.json, job.id)
    console.log('✓ 这道题已经在本任务里记录过，跳过重复记录')
    return
  }

  const cfg = readConfig()
  // 宿主侧独立做一次编译检查（只编译不运行）；没有编译器 / 超时都静默降级，不影响记录
  if (cfg.compileCheck !== false) {
    const verify = verifyCode({ code: merged.code, language: merged.language || cfg.language })
    if (!verify.skipped) {
      merged.verify = verify
      if (!verify.ok) {
        const first = String(verify.message || '').split('\n')[0]
        console.error('⚠ 编译检查未通过：' + first)
      }
    }
  }
  const result = writeEntry(merged, cfg)

  // 顺手记住上次网站，设置页下次打开能直接恢复
  const info = siteInfo(merged.site)
  if (info) {
    cfg.lastSite = { url: info.url, name: merged.siteName || info.name, tiers: (merged.tiers || []).map((t) => (typeof t === 'string' ? t : t?.label)).filter(Boolean) }
    try { writeConfig(cfg) } catch {}
  }

  if (job) {
    // 逐题任务：每记录一题就累加进度；达到 count 才算完成。
    // 在锁内基于最新文件计算，避免与宿主 / 其它进程互相覆盖。
    patchJob(job.id, (fresh) => {
      const total = Math.max(1, Number(fresh.count) || 1)
      const entries = Array.isArray(fresh.entries) ? fresh.entries.slice() : []
      if (!entries.some((e) => e && e.relDir === result.relDir)) {
        entries.push({
          title: merged.title,
          difficulty: merged.difficulty,
          relDir: result.relDir,
          codeRel: result.codeRel,
          noteRel: result.noteRel,
          at: new Date().toISOString(),
        })
      }
      const done = Math.min(total, entries.length)
      const finished = done >= total
      const now = new Date().toISOString()
      const base = {
        done,
        entries,
        entryRel: result.relDir,
        codeRel: result.codeRel,
        noteRel: result.noteRel,
        indexRel: result.indexRel,
        updatedAt: now,
      }
      // 已取消的任务只补充记录，不改回 running / done
      if (fresh.status === 'cancelled') return { ...base, error: fresh.error || '已手动取消' }
      if (finished) return { ...base, status: 'done', finishedAt: now }
      return { ...base, status: 'running' }
    })
  }

  cleanupInputFile(args.json, job?.id)

  if (args.jsonOut) console.log(JSON.stringify({ ok: true, ...result }, null, 2))
  else {
    console.log('✓ 已记入笔记本')
    human('网站', info?.name || merged.site)
    human('难度', merged.difficulty)
    human('题目', merged.title)
    human('索引', result.indexRel)
    human('代码', result.codeRel)
    human('笔记', result.noteRel)
  }
}

function cmdList(args) {
  const cfg = readConfig()
  const r = listNotebook(cfg, args.url || args._[0])
  if (!r.ok) { console.error(r.error); process.exitCode = 2; return }
  if (args.json) { console.log(JSON.stringify(r, null, 2)); return }
  console.log(`${r.site.name}：共 ${r.totals} 题${r.indexRel ? '（索引 ' + r.indexRel + '）' : ''}`)
  for (const g of r.groups) {
    console.log(`\n## ${g.difficulty}（${g.entries.length}）`)
    for (const e of g.entries) console.log(`  - ${e.date} ${e.title}${e.passed ? ' · ' + e.passed : ''}`)
  }
  if (!r.groups.length) console.log('（还没有记录）')
}

function cmdShow(args) {
  const cfg = readConfig()
  try {
    const r = readNotebookFile(cfg, args.path || args._[0])
    console.log(r.content)
  } catch (e) {
    console.error(e?.message ?? e)
    process.exitCode = 2
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const cmd = args._[0]
  if (!cmd || cmd === 'help' || cmd === '--help') {
    console.log('用法：node question.mjs <detect|record|list|show> [参数]')
    console.log('  detect --url <网站地址> [--custom-tiers "简单,中等,困难"] [--json]')
    console.log('  record --job <任务id> --json <结果json> [--json-out]')
    console.log('  record --json <结果json> [--json-out]')
    console.log('  list   --url <网站地址> [--json]')
    console.log('  show   --path <笔记本内相对路径>')
    return
  }
  if (cmd === 'detect') return cmdDetect(args)
  if (cmd === 'record') return cmdRecord(args)
  if (cmd === 'list') return cmdList(args)
  if (cmd === 'show') return cmdShow(args)
  console.error('未知命令：' + cmd)
  process.exitCode = 2
}

main().catch((e) => {
  console.error('✗ ' + (e?.message ?? e))
  process.exitCode = 2
})
