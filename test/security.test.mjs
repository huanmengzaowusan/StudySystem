import test from 'node:test'
import assert from 'node:assert/strict'
import { CLIENT_HEADER, createTrustFence } from '../lib/core/http.js'

function makeRes() {
  return {
    statusCode: 0,
    headers: null,
    body: '',
    writeHead(status, headers) {
      this.statusCode = status
      this.headers = headers || {}
    },
    end(payload = '') {
      this.body = String(payload)
    },
  }
}

function makeReq({ method = 'GET', origin, host = '127.0.0.1:1234', contentType, client, headers } = {}) {
  const next = { ...(headers || {}) }
  if (host !== undefined && host !== null) next.host = host
  if (origin !== undefined) next.origin = origin
  if (contentType !== undefined) next['content-type'] = contentType
  if (client !== undefined) next[CLIENT_HEADER] = client
  return { method, url: '/dsh-study/api/x', headers: next }
}

function makeCtx({ trusted = true, rejection = false } = {}) {
  const connection = {
    isTrusted: () => trusted,
    requestRejection: () => rejection,
  }
  return {
    connection,
    get(name) {
      return name === 'connection' ? connection : undefined
    },
  }
}

function run(req, { ctx = makeCtx(), strict } = {}) {
  const fence = createTrustFence(ctx)
  const res = makeRes()
  const rejected = fence.rejected(req, res, strict === undefined ? undefined : { strict })
  return { rejected, status: res.statusCode, body: res.body }
}

test('同源 JSON 变更请求放行', () => {
  const result = run(makeReq({
    method: 'POST',
    origin: 'http://127.0.0.1:1234',
    contentType: 'application/json',
  }))
  assert.equal(result.rejected, false)
})

test('没有 Origin 的本地请求放行（curl / 本地脚本）', () => {
  const result = run(makeReq({ method: 'POST', contentType: 'application/json' }))
  assert.equal(result.rejected, false)
})

test('跨站 Origin 的读写请求都拒绝', () => {
  const read = run(makeReq({ method: 'GET', origin: 'https://evil.example' }))
  assert.equal(read.rejected, true)
  assert.equal(read.status, 403)
  assert.match(JSON.parse(read.body).error, /跨站/)

  const write = run(makeReq({
    method: 'POST',
    origin: 'https://evil.example',
    contentType: 'application/json',
  }))
  assert.equal(write.rejected, true)
  assert.equal(write.status, 403)
})

test('Origin: null 的变更请求必须带客户端自定义头', () => {
  const without = run(makeReq({
    method: 'POST',
    origin: 'null',
    contentType: 'application/json',
  }))
  assert.equal(without.rejected, true)
  assert.equal(without.status, 403)

  const withHeader = run(makeReq({
    method: 'POST',
    origin: 'null',
    contentType: 'application/json',
    client: '1',
  }))
  assert.equal(withHeader.rejected, false)
})

test('Origin: null 的只读请求放行', () => {
  const result = run(makeReq({ method: 'GET', origin: 'null' }))
  assert.equal(result.rejected, false)
})

test('变更请求必须是 application/json，挡住表单和 text/plain', () => {
  const plain = run(makeReq({
    method: 'POST',
    contentType: 'text/plain',
  }))
  assert.equal(plain.rejected, true)
  assert.equal(plain.status, 415)

  const form = run(makeReq({
    method: 'POST',
    origin: 'http://127.0.0.1:1234',
    contentType: 'application/x-www-form-urlencoded',
  }))
  assert.equal(form.rejected, true)
  assert.equal(form.status, 415)

  const missing = run(makeReq({ method: 'POST' }))
  assert.equal(missing.rejected, true)
  assert.equal(missing.status, 415)
})

test('带 charset 的 application/json 仍然放行', () => {
  const result = run(makeReq({
    method: 'POST',
    contentType: 'application/json; charset=utf-8',
  }))
  assert.equal(result.rejected, false)
})

test('其他变更方法同样要求 JSON', () => {
  const result = run(makeReq({ method: 'DELETE', contentType: 'text/plain' }))
  assert.equal(result.rejected, true)
  assert.equal(result.status, 415)
})

test('Host 缺失或 Origin 协议异常时按跨站拒绝', () => {
  const noHost = run(makeReq({
    method: 'GET',
    origin: 'http://127.0.0.1:1234',
    host: null,
  }))
  assert.equal(noHost.rejected, true)
  assert.equal(noHost.status, 403)

  const fileOrigin = run(makeReq({ method: 'GET', origin: 'file:///tmp/a.html' }))
  assert.equal(fileOrigin.rejected, true)
  assert.equal(fileOrigin.status, 403)
})

test('默认端口与 IPv6 的同源判断正确', () => {
  const defaultPort = run(makeReq({
    method: 'GET',
    origin: 'http://127.0.0.1',
    host: '127.0.0.1:80',
  }))
  assert.equal(defaultPort.rejected, false)

  const ipv6 = run(makeReq({
    method: 'GET',
    origin: 'http://[::1]:1234',
    host: '[::1]:1234',
  }))
  assert.equal(ipv6.rejected, false)

  const httpsDefaultPort = run(makeReq({
    method: 'GET',
    origin: 'https://localhost',
    host: 'localhost:443',
  }))
  assert.equal(httpsDefaultPort.rejected, false)
})

test('非回环 Host 且 connection 不信任时拒绝', () => {
  const result = run(
    makeReq({ method: 'GET', host: 'evil.example:1234' }),
    { ctx: makeCtx({ trusted: false }) },
  )
  assert.equal(result.rejected, true)
  assert.equal(result.status, 403)
  assert.match(JSON.parse(result.body).error, /不受信任/)
})

test('connection.requestRejection 的拒绝结果会透传', () => {
  const result = run(
    makeReq({ method: 'GET' }),
    { ctx: makeCtx({ rejection: 403 }) },
  )
  assert.equal(result.rejected, true)
  assert.equal(result.status, 403)
})

test('缺少 requestRejection 时放行（新版宿主无此钩子）', () => {
  // 前四步的可信判定已完成，requestRejection 只是宿主的「可选」追加拒绝钩子。
  // 新版 DSH 宿主不再暴露该方法，不能因此把本地可信请求打成 503。
  const result = run(makeReq({ method: 'GET' }), {
    ctx: { get: () => undefined, connection: undefined },
  })
  assert.equal(result.rejected, false)

  // connection 服务存在但没有 requestRejection 方法——同样放行
  const partial = run(makeReq({ method: 'GET' }), {
    ctx: { get: (n) => n === 'connection' ? { isTrusted: () => true } : undefined },
  })
  assert.equal(partial.rejected, false)
})

test('requestRejection 执行异常时严格拒绝', () => {
  const result = run(makeReq({ method: 'GET' }), {
    ctx: {
      get: (n) => n === 'connection'
        ? { isTrusted: () => true, requestRejection: () => { throw new Error('boom') } }
        : undefined,
    },
  })
  assert.equal(result.rejected, true)
  assert.equal(result.status, 503)
  assert.match(JSON.parse(result.body).error, /栅栏异常/)
})