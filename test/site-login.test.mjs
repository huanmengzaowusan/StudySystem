import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { EventEmitter } from 'node:events'

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-site-login-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const { cookiesToString, hasSiteSession, detectLoginByCookies, LOGIN_SITES } = await import('../lib/browser/site-login.js')
const { registerCompetition } = await import('../lib/competition/host.js')

// ── 工具函数 ─────────────────────────────────────────────────────────────

test('cookiesToString 把 CDP Cookie 列表拼成请求头串', () => {
  assert.equal(
    cookiesToString([
      { name: '__client_id', value: 'abc123' },
      { name: 'empty', value: '' },
      null,
      { value: 'no-name' },
      { name: 'x', value: '1' },
    ]),
    '__client_id=abc123; empty=; x=1',
  )
  assert.equal(cookiesToString(null), '')
  assert.equal(cookiesToString([]), '')
})

test('hasSiteSession 按站点关键 Cookie 判断', () => {
  assert.equal(hasSiteSession('luogu', [{ name: 'foo', value: '1' }, { name: '__client_id', value: 'abc' }]), true)
  assert.equal(hasSiteSession('luogu', 'foo=1; __client_id=abc'), true)
  assert.equal(hasSiteSession('luogu', 'foo=1; bar=2'), false)
  // 蓝桥没有指定关键 Cookie：非空即视为有效
  assert.equal(hasSiteSession('lanqiao', 'foo=1'), true)
  assert.equal(hasSiteSession('lanqiao', [{ name: 'x', value: '1' }]), true)
  assert.equal(hasSiteSession('lanqiao', ''), false)
})

test('LOGIN_SITES 覆盖洛谷与蓝桥云课，配置目录互相独立', () => {
  assert.equal(LOGIN_SITES.luogu.name, '洛谷')
  assert.equal(LOGIN_SITES.lanqiao.name, '蓝桥云课')
  assert.notEqual(LOGIN_SITES.luogu.profileDir, LOGIN_SITES.lanqiao.profileDir)
})

const GUEST = [{ name: '__client_id', value: 'guest-id' }, { name: 'acw_tc', value: 't1' }]

test('detectLoginByCookies：洛谷 __client_id 变值 / 出现都算登录', () => {
  assert.equal(detectLoginByCookies('luogu', GUEST, GUEST), false, '基线没变 = 未登录')
  assert.equal(
    detectLoginByCookies('luogu', GUEST, [{ name: '__client_id', value: 'user-id' }, { name: 'acw_tc', value: 't1' }]),
    true,
    '__client_id 变值 = 已登录',
  )
  assert.equal(
    detectLoginByCookies('luogu', [], [{ name: '__client_id', value: 'user-id' }]),
    true,
    '基线为空时出现 __client_id = 已登录',
  )
  assert.equal(detectLoginByCookies('luogu', GUEST, [{ name: 'acw_tc', value: 't2' }]), false, '无关 Cookie 变化不算')
})

test('detectLoginByCookies：蓝桥出现新 Cookie 算登录', () => {
  assert.equal(detectLoginByCookies('lanqiao', GUEST, GUEST), false)
  assert.equal(
    detectLoginByCookies('lanqiao', GUEST, [...GUEST, { name: 'sessionid', value: 's1' }]),
    true,
    '出现基线外的新 Cookie = 已登录',
  )
  assert.equal(detectLoginByCookies('lanqiao', GUEST, []), false, '读不到 Cookie 不误判')
  assert.equal(detectLoginByCookies('nope', GUEST, GUEST), false, '未知站点不误判')
})

// ── 宿主路由：登录进度 + Cookie 保存/清除（两个站点）─────────────────────
const routes = new Map()
const connection = { isTrusted: () => true, requestRejection: () => false }
const ctx = {
  effect(fn) { const dispose = fn(); return () => { try { dispose && dispose() } catch {} } },
  get(name) { return name === 'connection' ? connection : undefined },
  webServer: {
    register(registration) {
      routes.set(registration.path, registration.handler)
      return () => routes.delete(registration.path)
    },
  },
}
registerCompetition(ctx)

function fakeReq(method, url, body) {
  const req = new EventEmitter()
  req.method = method
  req.url = url
  req.headers = { host: '127.0.0.1:9999' }
  if (body !== undefined) req.headers['content-type'] = 'application/json'
  req.destroy = () => {}
  process.nextTick(() => {
    if (body !== undefined) req.emit('data', Buffer.from(body))
    req.emit('end')
  })
  return req
}

function fakeRes() {
  let resolve
  const done = new Promise((r) => { resolve = r })
  const res = { statusCode: 0, writeHead(status) { res.statusCode = status }, end(body) { res.body = body; resolve() } }
  res.wait = () => done
  return res
}

async function call(method, url, body) {
  const handler = routes.get(url.split('?')[0])
  assert.ok(handler, `route not found: ${url}`)
  const req = fakeReq(method, url, body === undefined ? undefined : JSON.stringify(body))
  const res = fakeRes()
  await handler(req, res)
  await res.wait()
  return { status: res.statusCode, json: res.body ? JSON.parse(res.body) : null }
}

test('每个站点都有 login / cookie 路由，GET 返回空闲任务快照', async () => {
  for (const siteId of ['luogu', 'lanqiao']) {
    const res = await call('GET', `/dsh-question/api/${siteId}/login`)
    assert.equal(res.status, 200)
    assert.equal(res.json.ok, true)
    assert.deepEqual(res.json.job, { running: false, loggedIn: false, error: '', phase: '', message: '' })
  }
})

test('站点 login / cookie 路由拒绝其他方法', async () => {
  assert.equal((await call('PUT', '/dsh-question/api/luogu/login', {})).status, 405)
  assert.equal((await call('GET', '/dsh-question/api/lanqiao/cookie')).status, 405)
})

test('POST /luogu/cookie 校验 __client_id 并保存（明文不回传）', async () => {
  const bad = await call('POST', '/dsh-question/api/luogu/cookie', { cookie: 'foo=1; bar=2' })
  assert.equal(bad.status, 400)

  const empty = await call('POST', '/dsh-question/api/luogu/cookie', { cookie: '   ' })
  assert.equal(empty.status, 400)

  const ok = await call('POST', '/dsh-question/api/luogu/cookie', { cookie: 'foo=1; __client_id=abc123' })
  assert.equal(ok.status, 200)
  assert.equal(ok.json.ok, true)
  assert.equal(ok.json.hasCookie, true)

  const meta = await call('GET', '/dsh-question/api/bank/meta')
  assert.equal(meta.json.hasLuoguCookie, true)
  const settings = await call('GET', '/dsh-question/api/settings')
  assert.equal(settings.json.config.hasLuoguCookie, true)
  assert.equal(settings.json.config.luoguCookie, '')
})

test('POST /lanqiao/cookie 非空即可保存', async () => {
  const empty = await call('POST', '/dsh-question/api/lanqiao/cookie', { cookie: '' })
  assert.equal(empty.status, 400)

  const ok = await call('POST', '/dsh-question/api/lanqiao/cookie', { cookie: 'sessionid=xyz; csrftoken=abc' })
  assert.equal(ok.status, 200)
  assert.equal(ok.json.hasCookie, true)
  const meta = await call('GET', '/dsh-question/api/bank/meta')
  assert.equal(meta.json.hasLanqiaoCookie, true)
})

test('POST /<site>/cookie clear 清除登录态', async () => {
  for (const siteId of ['luogu', 'lanqiao']) {
    const res = await call('POST', `/dsh-question/api/${siteId}/cookie`, { clear: true })
    assert.equal(res.status, 200)
    assert.equal(res.json.hasCookie, false)
  }
  const meta = await call('GET', '/dsh-question/api/bank/meta')
  assert.equal(meta.json.hasLuoguCookie, false)
  assert.equal(meta.json.hasLanqiaoCookie, false)
})

test('保存其它设置不会误清站点 Cookie（整包回传明文为空）', async () => {
  await call('POST', '/dsh-question/api/luogu/cookie', { cookie: 'a=1; __client_id=keep' })
  await call('POST', '/dsh-question/api/lanqiao/cookie', { cookie: 'sessionid=keep' })
  // 模拟前端整包回传：Cookie 明文被 GET 掩码成了空串
  const res = await call('POST', '/dsh-question/api/settings', { config: { language: 'C++17', luoguCookie: '', lanqiaoCookie: '' } })
  assert.equal(res.status, 200)
  const meta = await call('GET', '/dsh-question/api/bank/meta')
  assert.equal(meta.json.hasLuoguCookie, true)
  assert.equal(meta.json.hasLanqiaoCookie, true)
})
