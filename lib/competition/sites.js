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

import dns from 'node:dns/promises'
import net from 'node:net'

const CODE_LANGS = ['C++17']
const MAX_REDIRECTS = 3
const FETCH_TIMEOUT_MS = 10_000

class UnsafeUrlError extends Error {}

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map((part) => Number(part))
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true
  const [a, b, c] = parts
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true
  if (a === 192 && b === 168) return true
  if (a === 198 && (b === 18 || b === 19)) return true
  if (a === 198 && b === 51 && c === 100) return true
  if (a === 203 && b === 0 && c === 113) return true
  if (a >= 224) return true
  return false
}

function isPrivateIpv6(ip) {
  const value = ip.toLowerCase()
  if (value === '::' || value === '::1') return true

  // IPv4-mapped：::ffff:127.0.0.1 与 ::ffff:7f00:1
  if (value.startsWith('::ffff:')) {
    const tail = value.slice(7)
    if (net.isIP(tail) === 4) return isPrivateIpv4(tail)
    const hex = tail.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/)
    if (!hex) return true
    const hi = parseInt(hex[1], 16)
    const lo = parseInt(hex[2], 16)
    return isPrivateIpv4(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`)
  }
  // 其余 :: 开头的是未指定 / IPv4-compatible / 保留地址
  if (value.startsWith('::')) return true

  const first = parseInt(value.split(':')[0] || '0', 16)
  if ((first & 0xfe00) === 0xfc00) return true // fc00::/7 唯一本地地址
  if ((first & 0xffc0) === 0xfe80) return true // fe80::/10 链路本地
  if ((first & 0xffc0) === 0xfec0) return true // fec0::/10 站点本地（已废弃）
  if ((first & 0xff00) === 0xff00) return true // ff00::/8 组播
  if (value.startsWith('2001:db8:')) return true // 文档示例
  if (value.startsWith('64:ff9b:')) return true // NAT64
  if (value.startsWith('100::')) return true // 丢弃前缀
  return false
}

function isPrivateAddress(address) {
  const ip = String(address ?? '').trim().toLowerCase()
  const family = net.isIP(ip)
  if (family === 4) return isPrivateIpv4(ip)
  if (family === 6) return isPrivateIpv6(ip)
  return true
}

function isPrivateHostname(hostname) {
  const host = String(hostname ?? '').toLowerCase().replace(/\.$/, '')
  if (!host) return true
  if (host === 'localhost' || host.endsWith('.localhost')) return true
  return host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.lan') || host.endsWith('.home.arpa')
}

/** 只允许抓取公网 http(s) 地址；本机、内网、元数据地址一律拒绝。 */
async function assertPublicUrl(url, lookupImpl) {
  const target = url instanceof URL ? url : new URL(String(url))
  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    throw new UnsafeUrlError('只允许访问 http(s) 地址')
  }
  if (target.username || target.password) {
    throw new UnsafeUrlError('网址不能包含用户名或密码')
  }

  const host = target.hostname.replace(/^\[|\]$/g, '')
  if (!host) throw new UnsafeUrlError('网址缺少主机名')
  if (isPrivateHostname(host)) throw new UnsafeUrlError('不允许访问本机或内网地址')
  if (net.isIP(host)) {
    if (isPrivateAddress(host)) throw new UnsafeUrlError('不允许访问本机或内网地址')
    return
  }

  let records
  try {
    records = await lookupImpl(host, { all: true, verbatim: true })
  } catch (e) {
    throw new Error(`域名解析失败：${e?.message ?? e}`)
  }
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('域名解析失败：没有可用地址')
  }
  // 任一解析结果落在内网就整体拒绝，避免 DNS 轮询/重绑定绕过
  for (const record of records) {
    if (isPrivateAddress(record?.address)) throw new UnsafeUrlError('不允许访问本机或内网地址')
  }
}

async function fetchPage(startUrl, { fetchImpl, lookupImpl }) {
  let current = new URL(startUrl)
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    await assertPublicUrl(current, lookupImpl)
    const res = await fetchImpl(current.toString(), {
      redirect: 'manual',
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml',
      },
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(FETCH_TIMEOUT_MS)
        : undefined,
    })
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers?.get?.('location')
      if (!location) return res
      if (redirects === MAX_REDIRECTS) throw new Error('重定向次数过多')
      let next
      try { next = new URL(location, current) } catch { throw new Error('重定向地址无效') }
      if (next.protocol !== 'http:' && next.protocol !== 'https:') {
        throw new UnsafeUrlError('重定向到了不支持的协议')
      }
      current = next
      continue
    }
    return res
  }
  throw new Error('重定向次数过多')
}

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
  {
    id: 'lanqiao',
    slug: 'lanqiao',
    name: '蓝桥云课',
    hosts: [/^(www\.)?lanqiao\.cn$/],
    tiers: [
      { label: 'LV1', hint: '入门' },
      { label: 'LV2', hint: '基础' },
      { label: 'LV3', hint: '简单' },
      { label: 'LV4', hint: '较易' },
      { label: 'LV5', hint: '中等' },
      { label: 'LV6', hint: '较难' },
      { label: 'LV7', hint: '困难' },
      { label: 'LV8', hint: '竞赛级' },
    ],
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
    // 网址里的账号密码会被写进 site.json，统一剥离。
    u.username = ''
    u.password = ''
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
export async function detectSite(rawUrl, { customTiers, fetchImpl, lookupImpl } = {}) {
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
    const res = await fetchPage(url, {
      fetchImpl: fetchImpl || fetch,
      lookupImpl: lookupImpl || dns.lookup,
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
    if (e instanceof UnsafeUrlError) return { ok: false, error: e.message }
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
