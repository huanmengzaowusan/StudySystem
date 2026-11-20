/**
 * 刷题网站难度识别。
 *
 * 两种来源：
 *   1) 已知网站适配器 —— 直接给出该站真实的难度划分（洛谷 12 档、Codeforces 分数段…）。
 *   2) 页面探测 —— 抓取网页正文，找出里面出现的难度词（Easy/Medium/Hard、入门/普及/提高…）。
 *   兜底：简单/中等/困难，并允许用户在界面上自定义。
 *
 * detectSite 不抛错：网络失败也会返回该站适配器的难度（或兜底），只是带 warning。
 */

const CODE_LANGS = ['C++17']

// 已知站点的难度划分。hint 会作为按钮的悬浮说明。
const ADAPTERS = [
  {
    id: 'leetcode',
    slug: 'leetcode',
    name: 'LeetCode',
    hosts: [/^(www\.)?leetcode\.(cn|com)$/],
    tiers: [
      { label: '简单', hint: 'Easy' },
      { label: '中等', hint: 'Medium' },
      { label: '困难', hint: 'Hard' },
    ],
  },
  {
    id: 'luogu',
    slug: 'luogu',
    name: '洛谷',
    hosts: [/^(www\.)?luogu\.(com\.cn|org)$/, /^m\.luogu\.com\.cn$/],
    tiers: [
      '入门', '普及-', '普及', '普及+', '提高-', '提高', '提高+', '省选', 'NOI-', 'NOI', 'NOI+', 'CTSC',
    ].map((label) => ({ label, hint: '洛谷难度分档' })),
  },
  {
    id: 'codeforces',
    slug: 'codeforces',
    name: 'Codeforces',
    hosts: [/^(www\.)?codeforces\.(com|ml)$/, /^m\d?\.codeforces\.com$/],
    tiers: [
      { label: '800-1100', hint: '入门' },
      { label: '1200-1500', hint: '普及' },
      { label: '1600-1900', hint: '提高' },
      { label: '2000-2300', hint: '省选' },
      { label: '2400-2700', hint: 'NOI' },
      { label: '2800+', hint: '国集' },
    ],
  },
  {
    id: 'acwing',
    slug: 'acwing',
    name: 'AcWing',
    hosts: [/^(www\.)?acwing\.com$/],
    tiers: [
      { label: '简单', hint: 'Easy' },
      { label: '中等', hint: 'Medium' },
      { label: '困难', hint: 'Hard' },
    ],
  },
  {
    id: 'nowcoder',
    slug: 'nowcoder',
    name: '牛客',
    hosts: [/^(www\.)?nowcoder\.com$/],
    tiers: ['入门', '简单', '中等', '较难', '困难'].map((label) => ({ label, hint: '牛客难度分档' })),
  },
  {
    id: 'atcoder',
    slug: 'atcoder',
    name: 'AtCoder',
    hosts: [/^(www\.)?atcoder\.jp$/],
    tiers: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'Ex'].map((label) => ({ label, hint: '按赛题字母分档' })),
  },
  {
    id: 'hackerrank',
    slug: 'hackerrank',
    name: 'HackerRank',
    hosts: [/^(www\.)?hackerrank\.com$/],
    tiers: ['Easy', 'Medium', 'Hard', 'Expert', 'Advanced'].map((label) => ({ label, hint: 'HackerRank 难度分档' })),
  },
  {
    id: 'codechef',
    slug: 'codechef',
    name: 'CodeChef',
    hosts: [/^(www\.)?codechef\.com$/],
    tiers: ['Beginner', 'Easy', 'Medium', 'Hard', 'Challenge'].map((label) => ({ label, hint: 'CodeChef 难度分档' })),
  },
]

export const FALLBACK_TIERS = ['简单', '中等', '困难'].map((label) => ({ label, hint: '通用难度分档（未识别到网站自己的划分）' }))

// 页面里可能出现的难度词（按从易到难的常见顺序）
const CN_TOKENS = [
  '入门', '基础', '普及-', '普及+', '普及', '提高-', '提高+', '提高',
  '简单', '中等', '较难', '困难', '挑战', '进阶', '省选', 'NOI-', 'NOI+', 'NOI', 'CTSC',
]
const EN_TOKENS = [
  'Beginner', 'Easy', 'Medium', 'Hard', 'Difficult', 'Expert', 'Advanced', 'Challenge',
]

export function normalizeUrl(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return null
  let candidate = s
  if (!/^https?:\/\//i.test(candidate)) candidate = 'https://' + candidate
  try {
    const u = new URL(candidate)
    if (!/^https?:$/.test(u.protocol)) return null
    return u.toString()
  } catch {
    return null
  }
}

export function matchAdapter(url) {
  let host = ''
  try { host = new URL(url).hostname.toLowerCase() } catch { return null }
  for (const a of ADAPTERS) {
    if (a.hosts.some((re) => re.test(host))) return a
  }
  return null
}

export function slugFromHost(url) {
  let host = ''
  try { host = new URL(url).hostname.toLowerCase() } catch {}
  return (host || 'unknown-site').replace(/[^a-z0-9.-]/g, '-').replace(/\.+/g, '.').replace(/^-|-$/g, '') || 'unknown-site'
}

export function siteInfo(url) {
  const u = normalizeUrl(url)
  if (!u) return null
  const adapter = matchAdapter(u)
  let host = ''
  try { host = new URL(u).hostname } catch {}
  return {
    url: u,
    host,
    name: adapter?.name || host,
    slug: adapter?.slug || slugFromHost(u),
    adapter: adapter?.id || 'generic',
  }
}

export function tiersOf(adapter) {
  return (adapter?.tiers || FALLBACK_TIERS).map((t) => ({ label: String(t.label), hint: String(t.hint ?? '') }))
}

/** 自定义难度：接受数组或逗号分隔字符串。 */
export function normalizeTiers(input) {
  let list = []
  if (Array.isArray(input)) list = input
  else if (typeof input === 'string') list = input.split(/[,，、;；]/)
  const seen = new Set()
  const out = []
  for (const item of list) {
    const label = String(item ?? '').trim().slice(0, 40)
    if (!label || seen.has(label)) continue
    seen.add(label)
    out.push({ label, hint: '自定义难度分档' })
    if (out.length >= 24) break
  }
  return out
}

function extractTitle(html) {
  const m = String(html).match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  if (!m) return ''
  return decodeEntities(m[1].replace(/\s+/g, ' ').trim()).slice(0, 120)
}

function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

function stripTags(html) {
  return decodeEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/\s+/g, ' ')
}

function detectTokens(text) {
  const source = String(text)
  const clean = ' ' + source + ' '
  const found = []
  const seen = new Set()
  const add = (label) => {
    if (!seen.has(label)) { seen.add(label); found.push({ label, hint: '页面里识别到的难度' }) }
  }
  // 中文按子串匹配（"普及+" 这种带符号的也能命中）
  for (const token of CN_TOKENS) {
    if (!seen.has(token) && clean.includes(token)) add(token)
  }
  // 英文必须整词匹配：否则 "Difficult" 会把 "Hard"/"Easy" 之类的词也误判进去 ✗
  for (const token of EN_TOKENS) {
    if (seen.has(token)) continue
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp('\\b' + escaped + '\\b', 'i').test(source)) add(token)
  }
  return found
}

/**
 * @returns {Promise<{ok:boolean, site?:object, error?:string, warning?:string}>}
 */
export async function detectSite(rawUrl, { customTiers, fetchImpl } = {}) {
  const url = normalizeUrl(rawUrl)
  if (!url) return { ok: false, error: '网站地址无效，请输入 http(s) 链接或域名' }
  const info = siteInfo(url)
  const adapter = matchAdapter(url)
  const custom = normalizeTiers(customTiers)
  if (custom.length) {
    return { ok: true, site: { ...info, tiers: custom, source: 'custom', pageTitle: '' } }
  }

  // 已知站点直接用内置难度划分：不抓页面，避免网络失败时弹无意义的错误提示
  if (adapter) {
    return { ok: true, site: { ...info, tiers: tiersOf(adapter), source: 'adapter', pageTitle: '' } }
  }

  let pageText = ''
  let pageTitle = ''
  let warning = ''
  try {
    const doFetch = fetchImpl || fetch
    const res = await doFetch(url, {
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml',
      },
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(10_000) : undefined,
    })
    const type = String(res.headers?.get?.('content-type') || '')
    if (res.ok && /text\/html|application\/xhtml/i.test(type || 'text/html')) {
      const body = (await res.text()).slice(0, 2_500_000)
      pageTitle = extractTitle(body)
      pageText = stripTags(body)
    } else if (!res.ok) {
      warning = `页面返回 HTTP ${res.status}，已回退到通用难度`
    }
  } catch (e) {
    warning = `抓取页面失败（${e?.message ?? e}），已回退到通用难度`
  }

  const found = detectTokens(pageText)
  if (found.length) {
    return { ok: true, site: { ...info, tiers: found, source: 'page', pageTitle }, warning }
  }
  return {
    ok: true,
    site: { ...info, tiers: FALLBACK_TIERS.map((t) => ({ ...t })), source: 'fallback', pageTitle },
    warning: warning || '页面上没找到难度划分，先用通用三档；可以在下方自定义难度',
  }
}

export const LANGUAGES = CODE_LANGS
