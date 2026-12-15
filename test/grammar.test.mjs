import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-grammar-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')

const grammar = await import('../lib/english/grammar.js')

test('语法数据库结构完整', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/grammar.json'), 'utf8'))
  assert.equal(raw.topics.length, 77)
  assert.equal(raw.categories.length, 9)

  const categoryIds = new Set(raw.categories.map((item) => item.id))
  const ids = new Set()
  for (const topic of raw.topics) {
    assert.ok(topic.id && !ids.has(topic.id), `专题 id 重复或缺失：${topic.id}`)
    ids.add(topic.id)
    assert.ok(categoryIds.has(topic.category), `未知分类：${topic.category}`)
    assert.ok(topic.title)
    assert.ok(Array.isArray(topic.rules) && topic.rules.length >= 2)
    assert.ok(Array.isArray(topic.examples) && topic.examples.length >= 1)
    assert.ok(Array.isArray(topic.pitfalls) && topic.pitfalls.length >= 1)
    assert.ok(Array.isArray(topic.keywords) && topic.keywords.length >= 2)
  }

  const catalog = grammar.grammarCatalog()
  assert.equal(catalog.total, 77)
  assert.equal(catalog.categories.reduce((sum, item) => sum + item.count, 0), 77)

  // 16 种时态：4 个时间（现在 / 过去 / 将来 / 过去将来）× 4 种体（一般 / 进行 / 完成 / 完成进行）。
  const tenseIds = new Set(raw.topics.filter((item) => item.category === 'tense').map((item) => item.id))
  for (const id of ['present-simple', 'present-continuous', 'present-perfect', 'present-perfect-continuous',
    'past-simple', 'past-continuous', 'past-perfect', 'past-perfect-continuous',
    'future', 'future-continuous', 'future-perfect', 'future-perfect-continuous', 'future-in-the-past', 'future-in-the-past-continuous', 'future-in-the-past-perfect', 'future-in-the-past-perfect-continuous']) {
    assert.ok(tenseIds.has(id), `缺少时态专题：${id}`)
  }
})

test('语法专题支持搜索、分类、难度与状态筛选', () => {
  const clauses = grammar.listTopics({ category: 'clause', pageSize: 200 })
  assert.equal(clauses.total, 8)
  assert.ok(clauses.topics.every((item) => item.category === 'clause'))

  const high = grammar.listTopics({ level: '高频', pageSize: 200 })
  assert.ok(high.total > 0)
  assert.ok(high.topics.every((item) => item.level === '高频'))

  const searched = grammar.listTopics({ query: '定语从句', pageSize: 200 })
  assert.ok(searched.total >= 1)
  assert.ok(searched.topics.some((item) => item.id === 'attributive'))

  const keyword = grammar.listTopics({ query: '主将从现', pageSize: 200 })
  assert.ok(keyword.topics.some((item) => item.id === 'tense-sequence'))

  const topic = grammar.getTopic('attributive')
  assert.ok(topic)
  assert.equal(topic.categoryName, '从句')
  assert.ok(topic.rules.length >= 3)
  assert.ok(topic.examples.some((item) => item.en.includes('The book')))
  assert.equal(grammar.getTopic('missing-topic'), null)
})

test('语法专题学习状态可更新并统计', () => {
  const updated = grammar.updateTopicProgress('present-perfect', { status: 'learning', star: true })
  assert.equal(updated.status, 'learning')
  assert.equal(updated.star, true)

  const stats = grammar.grammarStats()
  assert.equal(stats.total, 77)
  assert.equal(stats.learning, 1)
  assert.equal(stats.new, 76)
  assert.equal(stats.starred, 1)

  const learning = grammar.listTopics({ status: 'learning', pageSize: 200 })
  assert.deepEqual(learning.topics.map((item) => item.id), ['present-perfect'])
  const starred = grammar.listTopics({ status: 'starred', pageSize: 200 })
  assert.deepEqual(starred.topics.map((item) => item.id), ['present-perfect'])

  const detail = grammar.getTopic('present-perfect')
  assert.equal(detail.progress.status, 'learning')
  assert.equal(detail.progress.star, true)

  grammar.updateTopicProgress('present-perfect', { status: 'mastered' })
  assert.equal(grammar.grammarStats().mastered, 1)
  grammar.updateTopicProgress('present-perfect', { status: 'new', star: false })
  assert.equal(grammar.grammarStats().studied, 0)
  assert.equal(grammar.grammarStats().starred, 0)

  assert.throws(() => grammar.updateTopicProgress('missing-topic', { status: 'learning' }), /不存在/)
  assert.throws(() => grammar.updateTopicProgress('present-perfect', { status: 'bad' }), /不合法/)
})

test('宿主接口可读取语法数据库并更新状态', async () => {
  const { EventEmitter } = await import('node:events')
  const plugin = (await import('../index.js')).default
  const routes = new Map()
  const connection = { isTrusted: () => true, requestRejection: () => false }
  const ctx = {
    effect(fn) { const dispose = fn(); return () => { try { dispose && dispose() } catch {} } },
    get(name) { return name === 'connection' ? connection : undefined },
    connection,
    webServer: {
      register(registration) {
        routes.set(registration.path, registration.handler)
        return () => routes.delete(registration.path)
      },
    },
    sessionController: {
      async create({ sessionId } = {}) { return { sessionId: sessionId || 'test-session' } },
      async selectModel() {},
      async prompt() {},
    },
  }
  plugin.apply(ctx)

  const call = (method, url, body) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = method
    req.url = url
    req.headers = { host: '127.0.0.1:1234' }
    if (body !== undefined) {
      req.headers['content-type'] = 'application/json'
    }
    const res = {
      statusCode: 200,
      headers: {},
      writeHead(status, headers) { this.statusCode = status; this.headers = headers || {} },
      end(payload) {
        try { resolve({ status: this.statusCode, body: JSON.parse(String(payload || '{}')) }) }
        catch (e) { reject(e) }
      },
    }
    const handler = routes.get(url.split('?')[0])
    if (!handler) { reject(new Error(`没有注册路由：${url}`)); return }
    handler(req, res).catch(reject)
    if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body)))
    req.emit('end')
  })

  const list = await call('GET', '/dsh-study/api/grammar/topics?category=tense&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.ok, true)
  assert.equal(list.body.total, 16)

  const topic = await call('GET', '/dsh-study/api/grammar/topic?id=subjunctive')
  assert.equal(topic.body.topic.title, '虚拟语气')

  const marked = await call('POST', '/dsh-study/api/grammar/progress', { id: 'subjunctive', status: 'learning' })
  assert.equal(marked.body.progress.status, 'learning')
  assert.ok(marked.body.stats.learning >= 1)

  const stats = await call('GET', '/dsh-study/api/grammar/stats')
  assert.equal(stats.body.catalog.total, 77)

  const relative = await call('POST', '/dsh-study/api/settings', { config: { notebookDir: 'relative/dir' } })
  assert.equal(relative.status, 400)

  const rootDir = await call('POST', '/dsh-study/api/settings', { config: { notebookDir: path.parse(TMP).root } })
  assert.equal(rootDir.status, 400)

  const filePath = path.join(TMP, 'notebook-file.txt')
  fs.writeFileSync(filePath, 'x', 'utf8')
  const fileDir = await call('POST', '/dsh-study/api/settings', { config: { notebookDir: filePath } })
  assert.equal(fileDir.status, 400)

  const goodDir = path.join(TMP, 'notebooks-check')
  const saved = await call('POST', '/dsh-study/api/settings', { config: { notebookDir: goodDir } })
  assert.equal(saved.status, 200)
  assert.ok(fs.existsSync(goodDir), '设置保存时应创建并校验可写目录')

  const before = await call('GET', '/dsh-study/api/home')
  const beforeCount = before.body.subjects.find((item) => item.id === 'english').stats.noteCount

  const created = await call('POST', '/dsh-study/api/note', {
    subject: 'english',
    module: 'grammar',
    title: '冲突测试',
    content: '内容 A',
    name: 'conflict-http.md',
  })
  assert.equal(created.status, 200)
  assert.ok(created.body.note.updatedAt)

  const notesRes = await call('GET', '/dsh-study/api/notes?subject=english&module=grammar')
  assert.equal(notesRes.status, 200)
  assert.equal(Object.prototype.hasOwnProperty.call(notesRes.body, 'dir'), false, '接口不应回传绝对路径')

  const after = await call('GET', '/dsh-study/api/home')
  const afterCount = after.body.subjects.find((item) => item.id === 'english').stats.noteCount
  assert.equal(afterCount, beforeCount + 1)

  const conflict = await call('POST', '/dsh-study/api/note', {
    subject: 'english',
    module: 'grammar',
    title: '冲突测试',
    content: '内容 B',
    name: 'conflict-http.md',
    updatedAt: '2000-01-01T00:00:00.000Z',
  })
  assert.equal(conflict.status, 409)
})
