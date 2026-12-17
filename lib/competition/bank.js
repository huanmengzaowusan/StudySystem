/**
 * 刷题题库（工作台模式）：题目缓存 + 洛谷直连适配器。
 *
 * 数据都在 ~/.dsh/question-bank/ 下（见 paths.js 的 bankRoot）：
 *   question-bank/<site>/index.json   题目列表缓存（pid/title/difficulty/tags）
 *   question-bank/<site>/<pid>.json   题目详情（题面/样例/草稿代码）
 *
 * 两个题库都按「直连 + 缓存回退」工作：
 *   - 洛谷：直连官方页面拉列表和题面（数据内嵌在 SSR HTML 的 lentille-context 脚本里）。
 *   - 蓝桥云课：列表直连公开接口 /api/v2/problems/（无需登录），题面接口需要登录 Cookie；
 *     没有 Cookie 或拉取失败时只读缓存（AI 抓题入库的题仍可刷）。
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { DSH_HOME } from './paths.js'

export const bankRoot = path.join(DSH_HOME, 'question-bank')

export const BANK_SITES = {
  luogu: { name: '洛谷', mode: 'remote' },
  lanqiao: { name: '蓝桥云课', mode: 'remote' },
}

/** 洛谷难度数字 → 中文标签（官方 API 里 difficulty 是 0-8 的数字）。 */
export const LUOGU_DIFFICULTY = [
  { id: 0, label: '暂无评定' },
  { id: 1, label: '入门' },
  { id: 2, label: '普及−' },
  { id: 3, label: '普及/提高−' },
  { id: 4, label: '普及+/提高' },
  { id: 5, label: '提高+/省选−' },
  { id: 6, label: '省选/NOI−' },
  { id: 7, label: 'NOI/NOI+/CTSC' },
  { id: 8, label: 'CTSC/集训队' },
]

const LUOGU_LABELS = new Map(LUOGU_DIFFICULTY.map((d) => [d.id, d.label]))

export function luoguDifficultyLabel(id) {
  return LUOGU_LABELS.get(Number(id)) || '暂无评定'
}

const FETCH_TIMEOUT_MS = 15_000
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) dsh-study/1.0'

/* ── pid / 文件名安全 ─────────────────────────────────────────────── */

/** pid 用作缓存文件名，只保留字母数字下划线连字符，其余替换成下划线。 */
export function safePid(pid) {
  const s = String(pid ?? '').trim().slice(0, 80)
  return s.replace(/[^a-zA-Z0-9_-]+/g, '_') || 'unknown'
}

const siteDir = (site) => path.join(bankRoot, safePid(site))
const indexFile = (site) => path.join(siteDir(site), 'index.json')
const problemFile = (site, pid) => path.join(siteDir(site), safePid(pid) + '.json')

/* ── 缓存读写 ─────────────────────────────────────────────────────── */

function readJson(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

export function readIndex(site) {
  const data = readJson(indexFile(site))
  const problems = Array.isArray(data?.problems) ? data.problems : []
  return { site, updatedAt: data?.updatedAt || '', problems }
}

export function writeIndex(site, problems) {
  fs.mkdirSync(siteDir(site), { recursive: true })
  const data = { site, updatedAt: new Date().toISOString(), problems }
  const tmp = indexFile(site) + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf8')
  fs.renameSync(tmp, indexFile(site))
  return data
}

/** 把一批题目合并进索引：按 pid 去重，新数据覆盖旧的同 pid 条目。 */
export function upsertProblems(site, list) {
  const cur = readIndex(site)
  const map = new Map(cur.problems.map((p) => [String(p.pid), p]))
  let added = 0
  for (const p of Array.isArray(list) ? list : []) {
    const pid = String(p?.pid ?? '').trim()
    if (!pid) continue
    const prev = map.get(pid)
    map.set(pid, {
      pid,
      title: String(p.title ?? prev?.title ?? '').trim() || '(未命名)',
      difficulty: String(p.difficulty ?? prev?.difficulty ?? ''),
      tags: Array.isArray(p.tags) ? p.tags.map(String).slice(0, 8) : prev?.tags || [],
      passRate: typeof p.passRate === 'number' ? p.passRate : prev?.passRate ?? null,
    })
    if (!prev) added += 1
  }
  const problems = [...map.values()]
  writeIndex(site, problems)
  return { problems, added }
}

/** 保存题目详情（题面/样例），保留已有的草稿代码。 */
export function saveProblem(site, problem) {
  const pid = String(problem?.pid ?? '').trim()
  if (!pid) throw new Error('题目缺少 pid')
  const prev = readProblem(site, pid) || {}
  const data = {
    pid,
    title: String(problem.title ?? prev.title ?? '').trim() || '(未命名)',
    difficulty: String(problem.difficulty ?? prev.difficulty ?? ''),
    tags: Array.isArray(problem.tags) ? problem.tags.map(String).slice(0, 8) : prev.tags || [],
    statement: String(problem.statement ?? prev.statement ?? ''),
    samples: normalizeSamples(problem.samples ?? prev.samples),
    hint: String(problem.hint ?? prev.hint ?? ''),
    updatedAt: new Date().toISOString(),
    draft: typeof problem.draft === 'string' ? problem.draft : (prev.draft || ''),
  }
  fs.mkdirSync(siteDir(site), { recursive: true })
  const file = problemFile(site, pid)
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
  return data
}

export function readProblem(site, pid) {
  return readJson(problemFile(site, pid))
}

/** 保存某道题的代码草稿（评测和手动保存都会走这里）。 */
export function saveDraft(site, pid, code) {
  const prev = readProblem(site, pid)
  if (!prev) throw new Error('题目不存在，请先打开一次题目')
  const data = { ...prev, draft: String(code ?? ''), updatedAt: new Date().toISOString() }
  const file = problemFile(site, pid)
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
  return data
}

/** 样例统一成 [{input, output}]；洛谷的 [{ '0': ..., '1': ... }] / [input, output] 都能兼容；保留 name（如「AI推演1」）。 */
export function normalizeSamples(samples) {
  if (!Array.isArray(samples)) return []
  return samples.slice(0, 25).map((s, i) => {
    if (Array.isArray(s)) return { input: String(s[0] ?? ''), output: String(s[1] ?? '') }
    if (s && typeof s === 'object') {
      const item = {
        input: String(s.input ?? s['0'] ?? ''),
        output: String(s.output ?? s['1'] ?? ''),
      }
      const name = String(s.name ?? '').trim()
      if (name) item.name = name
      return item
    }
    return { input: '', output: String(s ?? '') }
  }).filter((s) => s.input !== '' || s.output !== '')
}

/* ── 洛谷直连 ─────────────────────────────────────────────────────── */

function luoguHeaders(cookie) {
  // 洛谷的 WAF 会对缺少浏览器 sec-fetch-* 头的请求做无限 302 循环，
  // 所以这里必须伪装成一次普通的页面导航请求。
  const headers = {
    'user-agent': UA,
    accept: 'text/html,application/xhtml+xml,application/json',
    'accept-language': 'zh-CN,zh;q=0.9',
    'sec-fetch-mode': 'navigate',
    'sec-fetch-site': 'none',
    'sec-fetch-user': '?1',
    'upgrade-insecure-requests': '1',
  }
  const c = String(cookie ?? '').trim()
  if (c) headers.cookie = c
  return headers
}

/**
 * 洛谷 2026 改版后不再提供 JSON 接口：无论带不带 Cookie，/problem/list、
 * /problem/<pid> 都返回 SSR HTML，题目数据内嵌在
 * `<script id="lentille-context">` 里（纯 JSON）。这里直接取页面解析内嵌数据。
 */
function extractLuoguPageData(html) {
  const m = /<script id="lentille-context"[^>]*>([\s\S]*?)<\/script>/i.exec(String(html || ''))
  if (!m) return null
  try {
    const data = JSON.parse(m[1].trim())
    return data && typeof data === 'object' ? data : null
  } catch {
    return null
  }
}

async function fetchLuoguPage(url, cookie) {
  // 洛谷 WAF 流程：首次请求 302 回同一 URL 并下发 C3VK 等 Cookie，带上后重试即放行。
  // 手动跟随重定向，把 Set-Cookie 累积成 jar 逐跳重试（最多 3 跳）。
  let jar = ''
  for (let hop = 0; hop < 3; hop++) {
    const headers = luoguHeaders([cookie, jar].filter(Boolean).join('; '))
    const res = await fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
    if (res.status >= 300 && res.status < 400) {
      const set = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
      const fresh = set.map((line) => line.split(';')[0]).filter(Boolean).join('; ')
      if (fresh) jar = jar ? `${jar}; ${fresh}` : fresh
      continue
    }
    const text = await res.text()
    const data = extractLuoguPageData(text)
    if (!data) {
      const err = new Error(`洛谷页面没有返回题目数据（HTTP ${res.status}，可能被限流，请稍后再试）`)
      err.status = res.status >= 400 ? res.status : 502
      throw err
    }
    return data
  }
  const err = new Error('洛谷 WAF 校验未通过（连续重定向），请稍后再试')
  err.status = 502
  throw err
}

function luoguTagsOf(tags) {
  if (!Array.isArray(tags)) return []
  // 改版后列表/详情里 tags 只剩数字 ID（没有名字），数字解析不出可读标签就丢弃
  return tags
    .map((t) => (typeof t === 'string' ? t : typeof t === 'object' && t ? String(t.name ?? '') : ''))
    .filter((t) => t && !/^\d+$/.test(t))
    .slice(0, 8)
}

/** 洛谷题目详情 → 缓存结构：改版后 content 是完整 Markdown 题面，样例是 [输入, 输出] 数组对。 */
export function luoguProblemFrom(raw) {
  const p = raw?.data?.problem || raw?.problem
  if (!p?.pid) return null
  const statement = String(p.content ?? '').trim()
  return {
    pid: String(p.pid),
    title: String(p.name ?? p.title ?? '').trim(),
    difficulty: luoguDifficultyLabel(p.difficulty),
    tags: luoguTagsOf(p.tags),
    statement,
    samples: normalizeSamples(p.samples),
    hint: String(p.hint ?? ''),
  }
}

export async function fetchLuoguList({ page = 1, keyword = '', difficulty = '', cookie = '' } = {}) {
  const params = new URLSearchParams({ page: String(Math.max(1, Math.trunc(Number(page)) || 1)) })
  if (keyword.trim()) params.set('keyword', keyword.trim())
  if (difficulty !== '' && difficulty !== null && difficulty !== undefined) params.set('difficulty', String(difficulty))
  const data = await fetchLuoguPage(`https://www.luogu.com.cn/problem/list?${params.toString()}`, cookie)
  const problems = data?.data?.problems
  const result = Array.isArray(problems?.result) ? problems.result : []
  return {
    count: Number(problems?.count) || result.length,
    problems: result.map((p) => ({
      pid: String(p?.pid ?? '').trim(),
      title: String(p?.name ?? p?.title ?? '').trim(),
      difficulty: luoguDifficultyLabel(p?.difficulty),
      tags: luoguTagsOf(p?.tags),
    })).filter((p) => p.pid),
  }
}

export async function fetchLuoguProblem(pid, cookie) {
  const id = String(pid ?? '').trim()
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('题目 ID 无效')
  const data = await fetchLuoguPage(`https://www.luogu.com.cn/problem/${encodeURIComponent(id)}`, cookie)
  const problem = luoguProblemFrom(data)
  if (!problem) throw new Error('洛谷返回的题目数据不完整')
  return problem
}

/* ── 蓝桥云课直连 ─────────────────────────────────────────────────── */

const LANQIAO_LIST_URL = 'https://www.lanqiao.cn/api/v2/problems/'
const LANQIAO_CATEGORIES_URL = 'https://www.lanqiao.cn/api/v2/problems/categories/'
const LANQIAO_TAGS_URL = 'https://www.lanqiao.cn/api/v2/problems/tags/'

// 官方分类树 + 知识点标签缓存（10 分钟），避免每次进页面都打两个接口
const lanqiaoMetaCache = { at: 0, categories: [], tags: [] }

/**
 * 蓝桥分类与知识点：categories 为官方返回的一级/二级分类树
 * （算法 6946 题、场景实战 1202 题等），tags 是全量知识点名称数组。
 */
export async function fetchLanqiaoMeta({ cookie = '' } = {}) {
  const now = Date.now()
  if (lanqiaoMetaCache.categories.length && lanqiaoMetaCache.tags.length && now - lanqiaoMetaCache.at < 600_000) {
    return { categories: lanqiaoMetaCache.categories, tags: lanqiaoMetaCache.tags }
  }
  const [cateData, tagData] = await Promise.all([
    fetchLanqiaoJson(LANQIAO_CATEGORIES_URL, cookie),
    fetchLanqiaoJson(LANQIAO_TAGS_URL, cookie),
  ])
  const categories = Array.isArray(cateData)
    ? cateData.map((c) => ({
        id: Number(c?.id) || 0,
        name: String(c?.name ?? '').trim(),
        subs: Array.isArray(c?.sub_cates)
          ? c.sub_cates.map((s) => ({ id: Number(s?.id) || 0, name: String(s?.name ?? '').trim() })).filter((s) => s.id && s.name)
          : [],
      })).filter((c) => c.id && c.name)
    : []
  const tags = Array.isArray(tagData)
    ? tagData.map((t) => String(t ?? '').trim()).filter(Boolean)
    : []
  if (categories.length && tags.length) Object.assign(lanqiaoMetaCache, { at: now, categories, tags })
  return { categories, tags }
}

function lanqiaoHeaders(cookie) {
  const headers = {
    'user-agent': UA,
    accept: 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    referer: 'https://www.lanqiao.cn/problems/',
  }
  const c = String(cookie ?? '').trim()
  if (c) headers.cookie = c
  return headers
}

async function fetchLanqiaoJson(url, cookie) {
  const res = await fetch(url, {
    headers: lanqiaoHeaders(cookie),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  const text = await res.text()
  let data
  try { data = JSON.parse(text) } catch {
    throw new Error(`蓝桥云课返回的数据不是 JSON（HTTP ${res.status}），请稍后再试`)
  }
  // 未登录时站点返回 200 + { code: 'not_authenticated' }，必须显式报错，
  // 否则会被当成空列表写进缓存，把已有题目冲掉。
  if (!res.ok || (data?.code && data.code !== 'success')) {
    const message = String(data?.message ?? data?.detail ?? '').trim()
    const status = res.status >= 400 ? res.status : 401
    const err = new Error(
      status === 401 || /认证|登录|authenticate/i.test(message)
        ? `蓝桥需要登录态（请在「设置 → 站点账号」重新登录蓝桥云课）：${message || `HTTP ${res.status}`}`
        : message || `蓝桥云课接口返回 HTTP ${res.status}`,
    )
    err.status = status
    throw err
  }
  return data
}

const lanqiaoTagsOf = (tags) => Array.isArray(tags)
  ? tags.map((t) => String(t ?? '').trim()).filter(Boolean).slice(0, 8)
  : []

const lanqiaoLevelOf = (p) => {
  const level = Number(p?.difficulty_level)
  return Number.isFinite(level) && level >= 0 ? `LV${Math.trunc(level)}` : ''
}

/**
 * 蓝桥列表：公开接口分页，name 搜索，difficulty_level 对应 UI 的 LV0–LV15。
 * category 是 "一级ID" 或 "一级.二级"（来自官方分类树），tag 是知识点名称。
 * 站点接口没有难度名字段，缓存里直接存 LVn，和筛选按钮保持一致。
 */
export async function fetchLanqiaoList({ page = 1, keyword = '', difficulty = '', tag = '', category = '', cookie = '' } = {}) {
  const params = new URLSearchParams({ page: String(Math.max(1, Math.trunc(Number(page)) || 1)) })
  if (keyword.trim()) params.set('name', keyword.trim())
  const level = /^LV(\d+)$/i.exec(String(difficulty ?? '').trim())
  if (level) params.set('difficulty_level', level[1])
  const trimmedTag = String(tag ?? '').trim()
  if (trimmedTag) params.set('tags', trimmedTag)
  const cate = /^(\d+)(?:\.(\d+))?$/.exec(String(category ?? '').trim())
  if (cate) {
    params.set('first_category_id', cate[1])
    if (cate[2]) params.set('second_category_id', cate[2])
  }
  const data = await fetchLanqiaoJson(`${LANQIAO_LIST_URL}?${params.toString()}`, cookie)
  const result = Array.isArray(data?.results) ? data.results : []
  return {
    count: Number(data?.count) || result.length,
    problems: result.map((p) => ({
      pid: String(p?.id ?? '').trim(),
      title: String(p?.name ?? p?.title ?? '').trim(),
      difficulty: lanqiaoLevelOf(p),
      tags: lanqiaoTagsOf(p?.tags),
      passRate: typeof p?.statistics?.pass_rate === 'number'
        ? Math.round(p.statistics.pass_rate * 1000) / 10
        : null,
    })).filter((p) => p.pid),
  }
}

/**
 * 从蓝桥题面 Markdown 里抽样例，兼容站点上的几种排版：
 *   1. 「>输入\n```txt\n…```」「>输出\n```txt\n…```」成对出现（旧版引用式）
 *   2. 「### 样例输入\n\n```text\n…```」「### 样例输出\n\n```text\n…```」（标题式）
 *   3. 「输入样例 1：\n```…```」无标题前缀 + 带序号的写法
 * 统一要求标记后紧跟围栏代码块（```txt / ```text / 裸 ```），这样
 * 「输入描述」「输出格式」这类普通段落不会被误抓成样例。
 */
export function lanqiaoSamplesFromStatement(text) {
  const source = String(text ?? '')
  const inputs = []
  const outputs = []
  const grab = (marker, sink) => {
    const re = new RegExp(
      `(?:^|\\n)\\s*(?:#{1,6}\\s*|>\\s*|\\*{1,2}\\s*)?(?:样例)?${marker}(?:样例)?[\\d\\s*:：]*\\n\\s*\`\`\`[A-Za-z]*\\n([\\s\\S]*?)\`\`\``,
      'g',
    )
    let m
    while ((m = re.exec(source)) !== null) sink.push(String(m[1]).replace(/\s+$/, ''))
  }
  grab('输入', inputs)
  grab('输出', outputs)
  const n = Math.min(inputs.length, outputs.length)
  const pairs = []
  for (let i = 0; i < n; i++) pairs.push({ input: inputs[i], output: outputs[i] })
  return pairs
}

/** 蓝桥题面：接口需要登录态；字段在不同版本里叫法不一，逐个兜底读取。 */
export async function fetchLanqiaoProblem(pid, cookie) {
  const id = String(pid ?? '').trim()
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('题目 ID 无效')
  const data = await fetchLanqiaoJson(`${LANQIAO_LIST_URL}${encodeURIComponent(id)}/`, cookie)
  const p = data?.problem || data?.data?.problem || data?.data || data
  if (!p || typeof p !== 'object') throw new Error('蓝桥返回的题目数据不完整')

  const firstText = (...values) => {
    for (const value of values) {
      const text = String(value ?? '').trim()
      if (text) return text
    }
    return ''
  }

  // 2026 版接口：题面整体是 Markdown，放在 p.oj.content 里（含样例块）；旧字段只做兜底。
  const oj = p.oj && typeof p.oj === 'object' ? p.oj : {}
  const ojContent = String(oj.content ?? '').trim()

  const statement = [
    firstText(ojContent, p.description, p.content, p.statement, p.problem_description),
    firstText(p.input_description, p.inputDescription, p.input) && `输入描述\n${firstText(p.input_description, p.inputDescription, p.input)}`,
    firstText(p.output_description, p.outputDescription, p.output) && `输出描述\n${firstText(p.output_description, p.outputDescription, p.output)}`,
  ].filter(Boolean).join('\n\n')

  if (!statement) {
    const e = new Error('蓝桥题面需要登录态：请先在「设置 → 站点账号」登录蓝桥云课，或让 AI 抓题补充缓存')
    e.status = 401
    throw e
  }
  const rawSamples = ojContent ? lanqiaoSamplesFromStatement(ojContent) : []
  const samples = rawSamples.length
    ? normalizeSamples(rawSamples)
    : normalizeSamples(p.samples ?? p.examples ?? p.sample ?? p.io_samples ?? [])
  return {
    pid: String(p.id ?? id),
    title: firstText(p.name, p.title),
    difficulty: lanqiaoLevelOf(p),
    tags: lanqiaoTagsOf(p.tags),
    statement,
    samples,
    hint: firstText(p.hint, p.tips, p.note),
  }
}

/* ── 对外入口：列表与详情 ─────────────────────────────────────────── */

const cacheDifficultyMatch = (p, difficulty) => {
  if (!difficulty) return true
  const d = String(difficulty).trim()
  // 洛谷的难度筛选用数字 ID，缓存里存的是中文标签；蓝桥直接用 LV 标签
  if (/^\d+$/.test(d)) return String(p.difficulty ?? '') === luoguDifficultyLabel(d)
  return String(p.difficulty ?? '') === d || String(p.difficulty ?? '').toLowerCase() === d.toLowerCase()
}

const cacheKeywordMatch = (p, keyword) => {
  const q = String(keyword ?? '').trim().toLowerCase()
  if (!q) return true
  return String(p.title ?? '').toLowerCase().includes(q) || String(p.pid ?? '').toLowerCase().includes(q)
}

/**
 * 题目列表：洛谷与蓝桥都直连远程（各自适配器），结果落缓存；
 * 远程失败时回退本地缓存并带 warning，保证离线仍能刷之前抓过的题。
 */
export async function bankList({ site, page = 1, keyword = '', difficulty = '', tag = '', category = '', cookie = '', pageSize = 50 } = {}) {
  const name = BANK_SITES[site]?.name || site
  if (site === 'luogu' || site === 'lanqiao') {
    try {
      const remote = site === 'luogu'
        ? await fetchLuoguList({ page, keyword, difficulty, cookie })
        : await fetchLanqiaoList({ page, keyword, difficulty, tag, category, cookie })
      if (remote.problems.length) upsertProblems(site, remote.problems)
      return {
        ok: true, site, mode: 'remote', name,
        problems: remote.problems,
        total: remote.count,
        page: Math.max(1, Math.trunc(Number(page)) || 1),
        pageSize,
      }
    } catch (e) {
      const cached = listFromCache(site, { keyword, difficulty, tag, page, pageSize })
      return { ...cached, warning: String(e?.message ?? e), mode: 'cache' }
    }
  }
  const cached = listFromCache(site, { keyword, difficulty, tag, page, pageSize })
  return { ...cached }
}

function listFromCache(site, { keyword, difficulty, tag = '', page, pageSize }) {
  const { problems, updatedAt } = readIndex(site)
  const tagQuery = String(tag ?? '').trim().toLowerCase()
  const filtered = problems.filter((p) => cacheDifficultyMatch(p, difficulty)
    && cacheKeywordMatch(p, keyword)
    && (!tagQuery || (p.tags || []).some((t) => String(t).toLowerCase() === tagQuery)))
  const size = Math.max(10, Math.min(200, Math.trunc(Number(pageSize)) || 50))
  const cur = Math.max(1, Math.trunc(Number(page)) || 1)
  return {
    ok: true,
    site,
    mode: 'cache',
    name: BANK_SITES[site]?.name || site,
    problems: filtered.slice((cur - 1) * size, cur * size),
    total: filtered.length,
    page: cur,
    pageSize: size,
    updatedAt,
  }
}

// ── 题面配图代理 ─────────────────────────────────────────────────────────
// 题面里的 Markdown 图片（如 doc.shiyanlou.com 的无扩展名图片）由本地代理拉取：
// ① 避免页面 CSP / 防盗链直接加载失败；② 落盘缓存，二次打开不重复下载。
const IMAGE_HOST_ALLOW = ['doc.shiyanlou.com', 'pic.lanqiao.cn', '.lanqiao.cn', '.luogu.com.cn']
const imageCacheDir = path.join(bankRoot, 'images')
const imageMemCache = new Map()

/** 校验题面配图 URL：只允许 https 与题库站点白名单域名（防 SSRF）。 */
export function validateImageUrl(raw) {
  const text = String(raw ?? '').trim()
  let u
  try { u = new URL(text) } catch { return null }
  if (u.protocol !== 'https:') return null
  const host = u.hostname.toLowerCase()
  const ok = IMAGE_HOST_ALLOW.some((allow) => (allow.startsWith('.') ? host.endsWith(allow) || host === allow.slice(1) : host === allow))
  return ok ? text : null
}

const IMAGE_EXT_BY_TYPE = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp', 'image/bmp': '.bmp' }

/** 抓取题面配图，返回 { buffer, contentType }；带磁盘缓存（question-bank/images/<sha1>.<ext>）。 */
export async function bankImage(rawUrl) {
  const url = validateImageUrl(rawUrl)
  if (!url) throw new Error('图片地址不在允许的题库站点白名单内')
  if (imageMemCache.has(url)) return imageMemCache.get(url)

  const key = crypto.createHash('sha1').update(url).digest('hex')
  const cachedFiles = (() => {
    try { return fs.readdirSync(imageCacheDir).filter((f) => f.startsWith(key + '.')) } catch { return [] }
  })()
  if (cachedFiles.length) {
    const file = path.join(imageCacheDir, cachedFiles[0])
    const value = { buffer: fs.readFileSync(file), contentType: cachedFiles[0].split('.').slice(1).join('.') || 'image/png' }
    imageMemCache.set(url, value)
    return value
  }

  const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (DSH study plugin; bank image proxy)' }, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`抓取题面配图失败（HTTP ${response.status}）`)
  const type = String(response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  if (!IMAGE_EXT_BY_TYPE[type]) throw new Error(`题面配图返回的不是位图（${type || '未知类型'}）`)
  const buffer = Buffer.from(await response.arrayBuffer())
  if (!buffer.length) throw new Error('题面配图为空')

  fs.mkdirSync(imageCacheDir, { recursive: true })
  const file = path.join(imageCacheDir, key + IMAGE_EXT_BY_TYPE[type])
  fs.writeFileSync(file, buffer)
  const value = { buffer, contentType: type }
  imageMemCache.set(url, value)
  return value
}

/** 题目详情：缓存优先；未缓存时按站点适配器直连抓一次。 */
export async function bankProblem({ site, pid, cookie = '' }) {
  const id = String(pid ?? '').trim()
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('题目 ID 无效')
  const cached = readProblem(site, id)
  if (cached) {
    // 旧版解析器只认「>输入 + ```txt」排版，漏抓过「### 样例输入 + ```text」
    // 这类题面（样例明明写了却存成 0 组）。缓存题面完整但样例为空时，
    // 用新解析器从题面里补抽一次并回写，避免这道题永远拿不到样例。
    if (site === 'lanqiao'
      && !(Array.isArray(cached.samples) && cached.samples.length)
      && String(cached.statement ?? '').trim()) {
      const recovered = normalizeSamples(lanqiaoSamplesFromStatement(cached.statement))
      if (recovered.length) {
        const merged = { ...cached, samples: recovered }
        saveProblem(site, merged)
        return { ok: true, problem: merged, cached: true }
      }
    }
    return { ok: true, problem: cached, cached: true }
  }
  if (site === 'luogu' || site === 'lanqiao') {
    const problem = site === 'luogu'
      ? await fetchLuoguProblem(id, cookie)
      : await fetchLanqiaoProblem(id, cookie)
    saveProblem(site, problem)
    upsertProblems(site, [problem])
    return { ok: true, problem, cached: false }
  }
  throw new Error('本地没有这道题的缓存，且该站点不支持在线抓取')
}
