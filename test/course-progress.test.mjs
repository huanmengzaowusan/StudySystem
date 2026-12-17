import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { EventEmitter } from 'node:events'

// course-progress.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-course-progress-'))
process.env.DSH_HOME = temp
const store = await import('../lib/core/course-progress.js')

test('初始进度为空，汇总字段完整', () => {
  const value = store.getCourseProgress('mathdb')
  assert.equal(value.module, 'mathdb')
  assert.deepEqual(value.sections, {})
  assert.deepEqual(value.summary, { total: 0, learning: 0, mastered: 0 })
})

test('小节状态可设置、读取与重置，各模块数据互相隔离', () => {
  assert.equal(store.setSectionStatus('mathdb', 'MA02#1', 'learning').status, 'learning')
  assert.equal(store.setSectionStatus('mathdb', 'MA02#1', 'mastered').status, 'mastered')
  store.setSectionStatus('cdb', 'ch02#3', 'mastered')
  assert.equal(store.getCourseProgress('mathdb').summary.mastered, 1)
  assert.equal(store.getCourseProgress('cdb').summary.mastered, 1)
  assert.equal(store.getCourseProgress('cdb').sections['ch02#3'].status, 'mastered')
  store.setSectionStatus('mathdb', 'MA02#1', 'not_started')
  assert.deepEqual(store.getCourseProgress('mathdb').sections, {})
})

test('非法参数被拒绝：module 标识、小节标识、状态枚举', () => {
  assert.throws(() => store.getCourseProgress('../evil'), /module 标识无效/)
  assert.throws(() => store.setSectionStatus('mathdb', 'a b#c', 'learning'), /小节标识无效/)
  assert.throws(() => store.setSectionStatus('mathdb', 'MA02#1', 'done'), /学习状态只能是/)
})

test('宿主路由支持 GET / POST course-progress 并返回真实数据', async () => {
  const plugin = (await import('../index.js')).default
  const routes = new Map()
  const connection = { isTrusted: () => true, requestRejection: () => false }
  const ctx = {
    effect(fn) { const dispose = fn(); return () => { try { dispose?.() } catch {} } },
    get(name) { return name === 'connection' ? connection : undefined },
    connection,
    webServer: { register(registration) { routes.set(registration.path, registration.handler); return () => routes.delete(registration.path) } },
    sessionController: { async create({ sessionId } = {}) { return { sessionId: sessionId || 'test-session' } }, async selectModel() {}, async prompt() {} },
  }
  plugin.apply(ctx)
  const call = (url, method = 'GET', body = null) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = method; req.url = url; req.headers = { host: '127.0.0.1:1234', 'content-type': 'application/json', 'x-dsh-study-client': '1' }
    if (body) queueMicrotask(() => { req.emit('data', Buffer.from(JSON.stringify(body))); req.emit('end') })
    const res = {
      statusCode: 200,
      writeHead(code, headers) { this.statusCode = code; this.headers = headers },
      end(raw) { try { resolve({ status: this.statusCode, body: raw ? JSON.parse(raw) : null }) } catch (error) { reject(error) } },
    }
    const handler = routes.get(url.split('?')[0])
    assert.ok(handler, `路由未注册：${url}`)
    Promise.resolve(handler(req, res)).catch(reject)
  })

  const initial = await call('/dsh-study/api/course-progress?module=lineardb')
  assert.equal(initial.status, 200)
  assert.deepEqual(initial.body.progress.sections, {})

  const saved = await call('/dsh-study/api/course-progress', 'POST', { module: 'lineardb', key: 'LA02#0', status: 'learning' })
  assert.equal(saved.status, 200)
  assert.equal(saved.body.item.status, 'learning')

  const again = await call('/dsh-study/api/course-progress?module=lineardb')
  assert.equal(again.body.progress.sections['LA02#0'].status, 'learning')
  assert.equal(again.body.progress.summary.learning, 1)

  const bad = await call('/dsh-study/api/course-progress', 'POST', { module: 'lineardb', key: 'LA02#0', status: 'done' })
  assert.equal(bad.status, 400)

  const reset = await call('/dsh-study/api/course-progress', 'POST', { module: 'lineardb', key: 'LA02#0', status: 'not_started' })
  assert.equal(reset.status, 200)
  const cleared = await call('/dsh-study/api/course-progress?module=lineardb')
  assert.deepEqual(cleared.body.progress.sections, {})
})
