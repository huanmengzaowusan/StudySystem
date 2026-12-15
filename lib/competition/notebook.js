/**
 * 学习笔记本的落盘与读取。
 *
 * 目录结构（按网站分开，再按该网站自己的难度划分分文件夹）：
 *   ~/.dsh/question-notebooks/
 *     leetcode/
 *       site.json                 ← 网站名、链接、难度顺序
 *       00-索引.md                ← 按难度分组的索引（自动生成）
 *       简单/2026-11-05-两数之和/
 *         solution.cpp            ← 代码 + 中文思考注释
 *         note.md                 ← 完整思考过程、复杂度、样例结果
 *         problem.md              ← 题目原文
 *         meta.json
 */
import fs from 'node:fs'
import path from 'node:path'
import { notebookRootDefault } from './paths.js'
import { siteInfo } from './sites.js'
import { languageOf } from './languages.js'
import { writeFileAtomicSync } from '../core/fsx.js'

const NOTEBOOK_EXTS = ['.cpp', '.cc', '.cxx', '.c', '.h', '.hpp', '.py', '.java', '.md', '.json', '.txt']

const INVALID = /[\\/:*?"<>|\u0000-\u001f]/g

/** 只给 UI 展示用的短标签，避免把绝对路径回传给前端。 */
export function rootLabelOf(cfg) {
  const custom = String(cfg?.notebookDir ?? '').trim()
  if (!custom) return '~/.dsh/question-notebooks'
  return path.basename(custom.replace(/[\\/]+$/, '')) || '自定义目录'
}

export function rootOf(cfg) {
  const custom = String(cfg?.notebookDir ?? '').trim()
  return custom || notebookRootDefault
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

function atomicWrite(file, content) {
  writeFileAtomicSync(file, content)
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return fallback }
}

function readText(file) {
  try { return fs.readFileSync(file, 'utf8') } catch { return '' }
}

/** 编译检查结果只保留可安全展示的字段。 */
function normalizeVerify(value) {
  if (!value || typeof value !== 'object') return null
  return {
    ok: value.ok === true,
    skipped: value.skipped === true,
    tool: String(value.tool || '').slice(0, 40),
    message: String(value.message || '').slice(0, 600),
  }
}

function ensureSite(siteDir, { slug, url, siteName, tiers }) {
  const file = path.join(siteDir, 'site.json')
  const prev = readJson(file, null)
  const tierLabels = (tiers || []).map((t) => (typeof t === 'string' ? t : t?.label)).filter(Boolean)
  const next = {
    slug,
    url: url || prev?.url || '',
    name: siteName || prev?.name || '',
    tiers: tierLabels.length ? tierLabels : (prev?.tiers || []),
    updatedAt: new Date().toISOString(),
  }
  atomicWrite(file, JSON.stringify(next, null, 2) + '\n')
  return next
}

/** 生成该网站的分难度索引。 */
export function regenerateIndex(root, slug) {
  const siteDir = path.join(root, slug)
  if (!fs.existsSync(siteDir)) return null
  const site = readJson(path.join(siteDir, 'site.json'), {}) || {}
  const tiers = Array.isArray(site.tiers) ? site.tiers : []

  const groups = []
  const pushGroup = (name, entries) => {
    if (entries.length) groups.push({ name, entries })
  }
  let totals = 0
  const known = new Set()
  for (const tier of tiers) {
    // 难度标签来自任务参数，落盘前统一收敛成单层安全目录名，避免 ".." 之类越界
    const label = safeName(tier, '')
    if (!label || known.has(label)) continue
    known.add(label)
    const entries = scanDifficulty(siteDir, label, slug)
    totals += entries.length
    pushGroup(label, entries)
  }
  // 不在难度顺序表里的（自定义/旧数据）也列出来
  let dirs = []
  try { dirs = fs.readdirSync(siteDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) } catch {}
  for (const name of dirs) {
    if (known.has(name)) continue
    const entries = scanDifficulty(siteDir, name, slug)
    totals += entries.length
    pushGroup(name, entries)
  }

  const lines = [
    `# ${site.name || slug} · 刷题笔记本`,
    '',
    site.url ? `网站：${site.url}` : '',
    `共 ${totals} 题 · 最后更新：${new Date().toLocaleString('zh-CN')}`,
    '',
    '> 本文件由 dsh-question 自动生成。代码在各自的 solution 源文件里，思考过程同时写在代码注释和 `note.md`。',
    '',
  ]
  for (const g of groups) {
    lines.push(`## ${g.name}（${g.entries.length}）`, '')
    for (const e of g.entries) {
      const extras = [e.passed, e.tags?.length ? `知识点：${e.tags.join('、')}` : '', e.timeComplexity ? `时间 ${e.timeComplexity}` : '', e.spaceComplexity ? `空间 ${e.spaceComplexity}` : '']
        .filter(Boolean).join(' · ')
      const codeFile = e.codeFile || 'solution.cpp'
      lines.push(`- ${e.date} · [${e.title}](<./${e.subRel}/${codeFile}>)${extras ? ' · ' + extras : ''}`)
    }
    lines.push('')
  }
  if (!groups.length) lines.push('（还没有记录。完成第一道题后会自动出现在这里。）', '')

  const file = path.join(siteDir, '00-索引.md')
  atomicWrite(file, lines.filter((l, i) => l || i > 0).join('\n') + '\n')
  return { indexRel: `${slug}/00-索引.md`, totals }
}

function scanDifficulty(siteDir, difficulty, slug) {
  const dir = path.join(siteDir, difficulty)
  let entries = []
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory())
  } catch {
    return []
  }
  const out = []
  for (const ent of entries) {
    const meta = readJson(path.join(dir, ent.name, 'meta.json'), null)
    if (!meta) continue
    out.push({
      slug: ent.name,
      title: String(meta.title || ent.name),
      date: String(meta.date || '').slice(0, 10),
      difficulty: String(meta.difficulty || difficulty),
      tags: Array.isArray(meta.tags) ? meta.tags.map((t) => String(t)).filter(Boolean) : [],
      passed: String(meta.passed || ''),
      timeComplexity: String(meta.timeComplexity || ''),
      spaceComplexity: String(meta.spaceComplexity || ''),
      at: String(meta.at || ''),
      codeFile: String(meta.codeFile || 'solution.cpp'),
      verify: normalizeVerify(meta.verify),
      subRel: `${difficulty}/${ent.name}`,
      dirRel: `${slug}/${difficulty}/${ent.name}`.split(path.sep).join('/'),
    })
  }
  out.sort((a, b) => (b.date + b.at).localeCompare(a.date + a.at) || a.title.localeCompare(b.title, 'zh-Hans-CN'))
  return out
}

/**
 * 写入一次刷题记录。
 * @param {object} input 见 tools/question.mjs 的 JSON 结构
 */
export function writeEntry(input, cfg) {
  const url = String(input.site ?? '').trim()
  const info = siteInfo(url)
  if (!info) throw new Error('网站地址无效，无法归入笔记本')
  const root = rootOf(cfg)
  const slug = info.slug
  const siteDir = path.join(root, slug)
  fs.mkdirSync(siteDir, { recursive: true })

  const siteName = String(input.siteName ?? '').trim() || info.name
  ensureSite(siteDir, { slug, url: info.url, siteName, tiers: input.tiers })

  const difficulty = safeName(input.difficulty || '未分类', '未分类')
  const title = String(input.title ?? '').trim() || '未命名题目'
  const date = String(input.date ?? '').trim() || today()
  const code = String(input.code ?? '').replace(/\r\n/g, '\n').replace(/\s+$/, '') + '\n'
  if (!code.trim()) throw new Error('代码为空，拒绝记录')

  const diffDir = path.join(siteDir, difficulty)
  fs.mkdirSync(diffDir, { recursive: true })
  const base = `${date}-${safeName(title, '未命名题目')}`
  let entryName = base
  let n = 2
  while (fs.existsSync(path.join(diffDir, entryName))) {
    // 避免在极端情况下退回到已存在的目录、把上一题的代码覆盖掉
    if (n > 99) throw new Error('同名题目过多，无法创建新的记录目录')
    entryName = `${base}-${n}`
    n += 1
  }
  const entryDir = path.join(diffDir, entryName)
  fs.mkdirSync(entryDir, { recursive: true })

  const thinking = String(input.thinking ?? '').replace(/\r\n/g, '\n').trim()
  const problem = String(input.problem ?? '').replace(/\r\n/g, '\n').trim()
  const timeComplexity = String(input.timeComplexity ?? '').trim()
  const spaceComplexity = String(input.spaceComplexity ?? '').trim()
  const sample = String(input.sample ?? '').replace(/\r\n/g, '\n').trim()
  const passed = String(input.passed ?? '').trim() || '未验证'
  const verify = normalizeVerify(input.verify)
  const lang = languageOf(input.language ?? cfg?.language)
  const language = lang.label
  const codeFile = 'solution' + lang.ext
  const tags = (Array.isArray(input.tags) ? input.tags : [input.tags])
    .map((t) => String(t ?? '').trim())
    .filter(Boolean)
    .slice(0, 8)

  atomicWrite(path.join(entryDir, codeFile), code)
  atomicWrite(path.join(entryDir, 'problem.md'), [
    `# ${title}`,
    '',
    `- 网站：${info.url}`,
    `- 难度：${difficulty}`,
    `- 记录时间：${new Date().toLocaleString('zh-CN')}`,
    '',
    '## 题目',
    '',
    problem || '（没有粘贴题目原文，可回原网站查看。）',
    '',
  ].join('\n'))

  atomicWrite(path.join(entryDir, 'note.md'), [
    `# ${title} · 思考过程`,
    '',
    `- 网站：${info.name}（${info.url}）`,
    `- 难度：${difficulty}`,
    tags.length ? `- 知识点：${tags.join('、')}` : '',
    `- 语言：${language}`,
    `- 结果：${passed}`,
    verify && !verify.skipped ? `- 编译检查：${verify.ok ? '通过' : '未通过'}${verify.tool ? `（${verify.tool}）` : ''}` : '',
    timeComplexity ? `- 时间复杂度：${timeComplexity}` : '',
    spaceComplexity ? `- 空间复杂度：${spaceComplexity}` : '',
    '',
    '## 思路',
    '',
    thinking || `（详见 ${codeFile} 里的中文注释。）`,
    '',
    sample ? '## 样例与运行结果\n\n```text\n' + sample + '\n```\n' : '',
    verify && !verify.skipped && !verify.ok ? '## 编译检查\n\n```text\n' + verify.message + '\n```\n' : '',
    '## 代码',
    '',
    '```' + lang.fence,
    code.replace(/\n$/, ''),
    '```',
    '',
  ].join('\n'))

  const meta = {
    site: info.url,
    siteName,
    siteSlug: slug,
    difficulty,
    tags,
    title,
    date,
    language,
    codeFile,
    passed,
    timeComplexity,
    spaceComplexity,
    at: new Date().toISOString(),
  }
  if (verify) meta.verify = verify
  atomicWrite(path.join(entryDir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n')

  const relDir = `${slug}/${difficulty}/${entryName}`.split(path.sep).join('/')
  const index = regenerateIndex(root, slug)
  return {
    entryDir,
    relDir,
    codeRel: `${relDir}/${codeFile}`,
    codeFile,
    language,
    noteRel: `${relDir}/note.md`,
    problemRel: `${relDir}/problem.md`,
    metaRel: `${relDir}/meta.json`,
    indexRel: index?.indexRel ?? `${slug}/00-索引.md`,
    notebookRoot: root,
    siteSlug: slug,
  }
}

/** 按 site.json 里的难度顺序收集条目；不在顺序表里的（自定义/旧数据）也排进去。 */
function collectGroups(siteDir, tiers, slug) {
  const groups = []
  const known = new Set()
  let totals = 0
  for (const tier of tiers) {
    const label = safeName(tier, '')
    if (!label || known.has(label)) continue
    known.add(label)
    const entries = scanDifficulty(siteDir, label, slug)
    totals += entries.length
    if (entries.length) groups.push({ difficulty: label, entries })
  }
  let dirs = []
  try { dirs = fs.readdirSync(siteDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) } catch {}
  const rest = dirs.filter((d) => !known.has(d))
  rest.sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))
  for (const name of rest) {
    const entries = scanDifficulty(siteDir, name, slug)
    totals += entries.length
    if (entries.length) groups.push({ difficulty: name, entries })
  }
  return { groups, totals }
}

/** 读取某个网站的笔记本（按难度分组）。 */
export function listNotebook(cfg, url) {
  const info = siteInfo(url)
  if (!info) return { ok: false, error: '网站地址无效' }
  const root = rootOf(cfg)
  const siteDir = path.join(root, info.slug)
  const site = readJson(path.join(siteDir, 'site.json'), null)
  if (!site) {
    return {
      ok: true,
      site: { url: info.url, name: info.name, slug: info.slug },
      tiers: [],
      groups: [],
      totals: 0,
      indexRel: null,
      exists: false,
      root,
    }
  }
  const tiers = Array.isArray(site.tiers) ? site.tiers.map(String) : []
  const { groups, totals } = collectGroups(siteDir, tiers, info.slug)
  return {
    ok: true,
    site: { url: site.url || info.url, name: site.name || info.name, slug: info.slug },
    tiers,
    groups,
    totals,
    indexRel: `${info.slug}/00-索引.md`,
    exists: true,
    root,
  }
}

/** 按网站 slug 读取笔记本（给「学习笔记」这类独立页面用，不需要先知道网址）。 */
export function listNotebookBySlug(cfg, slug) {
  const root = rootOf(cfg)
  const key = safeName(slug, '')
  if (!key) return { ok: false, error: '网站标识无效' }
  const siteDir = path.join(root, key)
  const site = readJson(path.join(siteDir, 'site.json'), null)
  if (!site) {
    return {
      ok: true,
      site: { url: '', name: key, slug: key },
      tiers: [],
      groups: [],
      totals: 0,
      indexRel: null,
      exists: false,
      root,
    }
  }
  const tiers = Array.isArray(site.tiers) ? site.tiers.map(String) : []
  const { groups, totals } = collectGroups(siteDir, tiers, key)
  return {
    ok: true,
    site: { url: site.url || '', name: site.name || key, slug: key },
    tiers,
    groups,
    totals,
    indexRel: `${key}/00-索引.md`,
    exists: true,
    root,
  }
}

/** 枚举笔记本根目录下所有已有记录的网站（读取各站 site.json）。 */
export function listSites(cfg) {
  const root = rootOf(cfg)
  const sites = []
  let dirs = []
  try {
    dirs = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
  } catch {}
  for (const name of dirs) {
    const slug = safeName(name, '')
    if (!slug || slug !== name) continue
    const site = readJson(path.join(root, slug, 'site.json'), null)
    if (!site || typeof site !== 'object') continue
    const tiers = Array.isArray(site.tiers) ? site.tiers.map(String) : []
    const { totals } = collectGroups(path.join(root, slug), tiers, slug)
    sites.push({
      slug,
      name: String(site.name || slug),
      url: String(site.url || ''),
      tiers,
      totals,
    })
  }
  sites.sort((a, b) => (b.totals - a.totals) || a.name.localeCompare(b.name, 'zh-Hans-CN'))
  return { ok: true, root, sites }
}

/** 把某个网站的整本笔记拼成一份 Markdown（导出让用户带走 / 归档）。 */
export function exportNotebookMarkdown(cfg, slug) {
  const key = safeName(slug, '')
  if (!key) return { ok: false, error: '网站标识无效' }
  const root = rootOf(cfg)
  const siteDir = path.join(root, key)
  const site = readJson(path.join(siteDir, 'site.json'), null)
  if (!site) return { ok: false, error: '这个网站还没有刷题记录' }

  const tiers = Array.isArray(site.tiers) ? site.tiers.map(String) : []
  const { groups, totals } = collectGroups(siteDir, tiers, key)
  const name = String(site.name || key)
  const lines = [
    `# ${name} · 刷题笔记本`,
    '',
    site.url ? `网站：${site.url}` : '',
    `共 ${totals} 题 · 导出时间：${new Date().toLocaleString('zh-CN')}`,
    '',
  ]

  for (const group of groups) {
    lines.push(`## ${group.difficulty}（${group.entries.length}）`, '')
    for (const entry of group.entries) {
      lines.push(`### ${entry.title}`, '')
      const facts = [
        entry.date ? `日期：${entry.date}` : '',
        entry.tags.length ? `知识点：${entry.tags.join('、')}` : '',
        entry.passed ? `结果：${entry.passed}` : '',
        entry.timeComplexity ? `时间：${entry.timeComplexity}` : '',
        entry.spaceComplexity ? `空间：${entry.spaceComplexity}` : '',
        entry.verify && !entry.verify.skipped
          ? `编译检查：${entry.verify.ok ? '通过' : '未通过'}${entry.verify.tool ? `（${entry.verify.tool}）` : ''}`
          : '',
      ].filter(Boolean)
      if (facts.length) lines.push(facts.join(' · '), '')

      const dir = path.join(siteDir, group.difficulty, entry.slug)
      const problem = readText(path.join(dir, 'problem.md')).trim()
      const note = readText(path.join(dir, 'note.md')).trim()
      if (problem) lines.push(problem, '')
      if (note) lines.push(note, '')
    }
  }

  const content = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'
  if (content.length > 8_000_000) return { ok: false, error: '笔记本太大，无法一次导出' }
  return {
    ok: true,
    slug: key,
    filename: `${safeName(name, key)}-笔记.md`,
    totals,
    content,
  }
}

/** 读取笔记本里的单个文件（限制在笔记本根目录内，且解析软链接后仍须在根目录内）。 */
export function readNotebookFile(cfg, relPath) {
  const root = rootOf(cfg)
  const rel = String(relPath ?? '').replace(/\\/g, '/').replace(/^\/+/, '')
  if (!rel || rel.includes('..')) throw new Error('路径无效')

  let rootReal = path.resolve(root)
  try { rootReal = fs.realpathSync(rootReal) } catch {}
  const file = path.resolve(rootReal, rel)
  if (file !== rootReal && !file.startsWith(rootReal + path.sep)) throw new Error('路径越界')

  let stat
  try { stat = fs.statSync(file) } catch { throw new Error('文件不存在') }
  if (!stat.isFile()) throw new Error('不是文件')

  // 软链接解析后再校验一次，防止根目录内的链接指向外部文件
  let real = file
  try { real = fs.realpathSync(file) } catch {}
  if (real !== rootReal && !real.startsWith(rootReal + path.sep)) throw new Error('路径越界')

  const ext = path.extname(file).toLowerCase()
  if (!NOTEBOOK_EXTS.includes(ext)) throw new Error('不支持的文件类型')
  if (stat.size > 1_500_000) throw new Error('文件太大')
  return { rel, ext, content: fs.readFileSync(file, 'utf8'), size: stat.size }
}

export { today }
