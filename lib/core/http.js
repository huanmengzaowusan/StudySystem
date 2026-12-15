/**
 * 本地 HTTP API 的公共设施：JSON 响应、请求体读取、信任栅栏。
 *
 * dsh-study 与 dsh-question 两个前缀共用同一套安全规则。以前两边各抄一份，
 * 修复时很容易只改一侧；这里集中实现，两边只负责注册路由。
 */
export const CLIENT_HEADER = 'x-dsh-study-client'
export const CLIENT_HEADER_VALUE = '1'

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function json(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

export function readBody(req, limit = 4_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new HttpError(413, '请求体过大'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export async function readJsonBody(req, limit = 4_000_000) {
  const raw = await readBody(req, limit)
  if (!raw.trim()) return {}
  let value
  try {
    value = JSON.parse(raw)
  } catch {
    throw new HttpError(400, '请求体不是合法的 JSON')
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, '请求体必须是 JSON 对象')
  }
  return value
}

export function queryOf(req) {
  return new URL(req.url, 'http://x').searchParams
}

function headerOf(req, name) {
  const headers = req?.headers
  if (!headers) return ''
  const lower = name.toLowerCase()
  const value = headers[lower] ?? headers[name] ?? headers[name.toUpperCase()]
  if (Array.isArray(value)) return String(value[0] ?? '')
  return value == null ? '' : String(value)
}

function normalizeHost(host, protocol = 'http:') {
  const raw = String(host ?? '').trim().toLowerCase()
  if (!raw) return ''
  try { return new URL(protocol + '//' + raw).host.toLowerCase() } catch { return raw }
}

function isJsonContentType(value) {
  const type = String(value ?? '').split(';')[0].trim().toLowerCase()
  return type === 'application/json'
}

/**
 * 信任栅栏。
 *
 * 规则（按顺序）：
 *   1. 跨站 Origin（与 Host 不一致、非 http(s)、Host 缺失）→ 403。
 *   2. Origin: null（沙箱 iframe / file://）的变更请求，必须带自定义头
 *      x-dsh-study-client: 1。跨站页面无法给「简单请求」加自定义头，
 *      加头会触发预检，而本服务不返回放行预检的 CORS 响应。
 *   3. 变更请求必须是 application/json，挡掉表单 / text/plain / sendBeacon。
 *   4. 回环 Host 直接可信；其他 Host 交给 DSH 的 connection 服务判定。
 *   5. connection.requestRejection 仍可追加拒绝。
 *
 * 没有 Origin 的请求放行，保留 curl / 本地脚本的兼容性。
 */
export function createTrustFence(ctx, { strict = true } = {}) {
  function connectionOf() {
    try { return ctx?.get?.('connection') || ctx?.connection || null } catch { return null }
  }

  function isLoopbackReq(req) {
    const host = String(headerOf(req, 'host')).toLowerCase()
    const h = host.startsWith('[') ? host.slice(0, host.indexOf(']') + 1) : host.split(':')[0]
    return h === '127.0.0.1' || h === 'localhost' || h === '[::1]' || h === '::1'
  }

  function isTrustedReq(req) {
    if (isLoopbackReq(req)) return true
    try {
      const conn = connectionOf()
      if (conn && typeof conn.isTrusted === 'function') return conn.isTrusted(req) === true
    } catch {}
    return false
  }

  function originKind(req) {
    const origin = headerOf(req, 'origin')
    if (!origin) return 'none'
    if (origin === 'null') return 'opaque'
    let target
    try { target = new URL(origin) } catch { return 'invalid' }
    if (target.protocol !== 'http:' && target.protocol !== 'https:') return 'invalid'
    const host = normalizeHost(headerOf(req, 'host'), target.protocol)
    if (!host) return 'cross'
    return target.host.toLowerCase() === host ? 'same' : 'cross'
  }

  function rejected(req, res, { strict: callStrict = strict } = {}) {
    const method = String(req?.method || 'GET').toUpperCase()
    const mutating = MUTATING_METHODS.has(method)

    const origin = originKind(req)
    if (origin === 'cross' || origin === 'invalid') {
      json(res, 403, { ok: false, error: '拒绝跨站请求' })
      return true
    }
    if (origin === 'opaque' && mutating && headerOf(req, CLIENT_HEADER) !== CLIENT_HEADER_VALUE) {
      json(res, 403, { ok: false, error: '拒绝跨站请求' })
      return true
    }
    if (mutating && !isJsonContentType(headerOf(req, 'content-type'))) {
      json(res, 415, { ok: false, error: '变更请求必须使用 application/json' })
      return true
    }

    if (!isTrustedReq(req)) {
      json(res, 403, { ok: false, error: '不受信任的访问来源' })
      return true
    }
    try {
      const conn = connectionOf()
      if (!conn || typeof conn.requestRejection !== 'function') {
        if (callStrict) {
          json(res, 503, { ok: false, error: '信任栅栏不可用，拒绝访问' })
          return true
        }
        return false
      }
      const code = conn.requestRejection(req)
      if (code === undefined || code === null || code === false) return false
      res.statusCode = typeof code === 'number' ? code : 403
      res.end()
      return true
    } catch {
      if (callStrict) {
        json(res, 503, { ok: false, error: '信任栅栏异常，拒绝访问' })
        return true
      }
      return false
    }
  }

  return { rejected, isTrustedReq, isLoopbackReq }
}