import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EventEmitter } from 'node:events'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-reading-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const PROGRESS_FILE = path.join(TMP, 'study', 'reading-progress.json')

const reading = await import('../lib/reading.js')

function resetProgress() {
  fs.rmSync(PROGRESS_FILE, { force: true })
}

test('阅读数据库结构完整且只包含阅读题', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/reading.json'), 'utf8'))
  assert.deepEqual(raw.levels.map((item) => item.id), ['cet4', 'cet6', 'kaoyan'])
  assert.equal(raw.types.length, 6)
  assert.deepEqual(raw.difficulties, ['简单', '中等', '困难'])
  assert.equal(raw.passages.length, 18)

  const typeIds = new Set(raw.types.map((item) => item.id))
  const ids = new Set()
  let questionTotal = 0
  for (const passage of raw.passages) {
    assert.ok(passage.id && !ids.has(passage.id), `文章 id 重复或缺失：${passage.id}`)
    ids.add(passage.id)
    assert.ok(passage.title)
    assert.ok(passage.topic)
    assert.ok(['cet4', 'cet6', 'kaoyan'].includes(passage.level))
    assert.ok(typeIds.has(passage.type), `未知主题型：${passage.type}`)
    assert.ok(['简单', '中等', '困难'].includes(passage.difficulty))
    assert.equal(passage.source, '原创模拟')
    assert.ok(passage.suggestedMinutes > 0)
    assert.ok(Array.isArray(passage.passage) && passage.passage.length >= 2)
    assert.ok(passage.passage.every((text) => typeof text === 'string' && text.trim().length > 40))
    assert.ok(Array.isArray(passage.questions) && passage.questions.length >= 3)
    assert.ok(passage.questions.some((question) => question.type === passage.type), '主题型应出现在题目中')

    const qids = new Set()
    for (const question of passage.questions) {
      questionTotal += 1
      assert.ok(question.id && !qids.has(question.id), `${passage.id} 题目 id 重复：${question.id}`)
      qids.add(question.id)
      assert.ok(typeIds.has(question.type), `未知题型：${passage.id} / ${question.id}`)
      assert.ok(question.stem)
      assert.ok(Array.isArray(question.options) && question.options.length >= 2)
      assert.ok(question.options.every((option) => typeof option === 'string' && option.trim()))
      assert.ok(Number.isInteger(question.answer))
      assert.ok(question.answer >= 0 && question.answer < question.options.length)
      assert.ok(question.explain, `${passage.id} / ${question.id} 缺少解析`)
    }

    assert.ok(Array.isArray(passage.vocab) && passage.vocab.length >= 2)
    assert.ok(passage.vocab.every((entry) => entry.w && entry.zh))
    assert.ok(Array.isArray(passage.tips) && passage.tips.length >= 1)
  }
  assert.equal(questionTotal, 72)

  const catalog = reading.readingCatalog()
  assert.equal(catalog.total, 18)
  assert.equal(catalog.questionTotal, 72)
  assert.deepEqual(
    Object.fromEntries(catalog.levels.map((item) => [item.id, item.count])),
    { cet4: 6, cet6: 6, kaoyan: 6 },
  )
  assert.deepEqual(
    Object.fromEntries(catalog.types.map((item) => [item.id, item.count])),
    { main: 4, detail: 4, infer: 3, vocab: 3, attitude: 2, structure: 2 },
  )
  assert.deepEqual(
    Object.fromEntries(catalog.difficulties.map((item) => [item.name, item.count])),
    { 简单: 2, 中等: 10, 困难: 6 },
  )
  assert.equal(catalog.levels.reduce((sum, item) => sum + item.count, 0), 18)
  assert.equal(catalog.types.reduce((sum, item) => sum + item.count, 0), 18)
  assert.equal(catalog.difficulties.reduce((sum, item) => sum + item.count, 0), 18)
})

test('阅读文章支持等级、难度、题型、状态与全文搜索', () => {
  resetProgress()

  const cet4 = reading.listPassages({ level: 'cet4', pageSize: 200 })
  assert.equal(cet4.total, 6)
  assert.ok(cet4.passages.every((item) => item.level === 'cet4' && item.levelName === '四级'))

  const hard = reading.listPassages({ difficulty: '困难', pageSize: 200 })
  assert.equal(hard.total, 6)
  assert.ok(hard.passages.every((item) => item.difficulty === '困难'))

  const main = reading.listPassages({ type: 'main', pageSize: 200 })
  assert.equal(main.total, 4)
  assert.ok(main.passages.every((item) => item.type === 'main' && item.typeName === '主旨大意'))

  const searched = reading.listPassages({ query: 'serendipity', pageSize: 200 })
  assert.deepEqual(searched.passages.map((item) => item.id), ['cet4-library'])

  const explanation = reading.listPassages({ query: '同义改写', pageSize: 200 })
  assert.ok(explanation.total >= 1, '搜索应覆盖题目解析')

  const combined = reading.listPassages({ level: 'kaoyan', difficulty: '困难', pageSize: 200 })
  assert.ok(combined.total >= 1)
  assert.ok(combined.passages.every((item) => item.level === 'kaoyan' && item.difficulty === '困难'))

  const paged = reading.listPassages({ page: 2, pageSize: 5 })
  assert.equal(paged.total, 18)
  assert.equal(paged.page, 2)
  assert.equal(paged.pages, 4)
  assert.equal(paged.passages.length, 5)

  const passage = reading.getPassage('cet4-library')
  assert.ok(passage)
  assert.equal(passage.title, 'The Library Without Books')
  assert.equal(passage.levelName, '四级')
  assert.equal(passage.typeName, '主旨大意')
  assert.equal(passage.questions.length, 4)
  assert.equal(passage.questionCount, 4)
  assert.ok(passage.wordCount >= 150)
  assert.deepEqual(passage.questionTypes, ['main', 'detail', 'infer', 'vocab'])
  assert.ok(passage.vocab.length >= 2)
  assert.ok(passage.tips.length >= 1)
  assert.equal(passage.progress.status, 'new')
  assert.equal(passage.progress.lastScore, null)
  assert.equal(reading.getPassage('missing-passage'), null)
})

test('阅读进度记录状态、收藏与答题分数', () => {
  resetProgress()

  const first = reading.updateReadingProgress('cet4-library', { score: 50 })
  assert.equal(first.status, 'learning')
  assert.equal(first.attempts, 1)
  assert.equal(first.lastScore, 50)

  const second = reading.updateReadingProgress('cet4-library', { score: 100 })
  assert.equal(second.status, 'learning')
  assert.equal(second.attempts, 2)
  assert.equal(second.lastScore, 100)

  let stats = reading.readingStats()
  assert.equal(stats.total, 18)
  assert.equal(stats.questions, 72)
  assert.equal(stats.new, 17)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.attempts, 2)
  assert.equal(stats.avgScore, 100)

  reading.updateReadingProgress('cet4-library', { status: 'mastered', star: true })
  stats = reading.readingStats()
  assert.equal(stats.new, 17)
  assert.equal(stats.learning, 0)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)

  const detail = reading.getPassage('cet4-library')
  assert.equal(detail.progress.status, 'mastered')
  assert.equal(detail.progress.star, true)
  assert.equal(detail.progress.lastScore, 100)

  const starred = reading.listPassages({ status: 'starred', pageSize: 200 })
  assert.deepEqual(starred.passages.map((item) => item.id), ['cet4-library'])
  const mastered = reading.listPassages({ status: 'mastered', pageSize: 200 })
  assert.deepEqual(mastered.passages.map((item) => item.id), ['cet4-library'])
  const learning = reading.listPassages({ status: 'learning', pageSize: 200 })
  assert.equal(learning.total, 0)

  assert.throws(() => reading.updateReadingProgress('missing-passage', { status: 'learning' }), /不存在/)
  assert.throws(() => reading.updateReadingProgress('cet4-library', { status: 'bad' }), /不合法/)
  assert.throws(() => reading.updateReadingProgress('cet4-library', {}), /没有要更新的字段/)
  assert.throws(() => reading.updateReadingProgress('cet4-library', { score: 101 }), /0–100/)
})

test('状态更新不会把未答题文章写成 0 分', () => {
  resetProgress()

  const progress = reading.updateReadingProgress('cet6-museums', { status: 'mastered', star: true })
  assert.equal(progress.lastScore, null)
  assert.equal(progress.attempts, 0)

  const detail = reading.getPassage('cet6-museums')
  assert.equal(detail.progress.lastScore, null)
  assert.equal(detail.progress.attempts, 0)

  const row = reading.listPassages({ level: 'cet6', pageSize: 200 })
    .passages.find((item) => item.id === 'cet6-museums')
  assert.equal(row.lastScore, null)

  const stats = reading.readingStats()
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  for (const bad of [null, '', false, -1, 101, 'abc']) {
    assert.throws(
      () => reading.updateReadingProgress('cet6-museums', { score: bad }),
      /0–100/,
      `非法分数应被拒绝：${String(bad)}`,
    )
  }
})

test('孤儿进度不会污染阅读统计', () => {
  resetProgress()
  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({
    ghost: { status: 'mastered', star: true, attempts: 9, lastScore: 100 },
    'cet4-library': { status: 'learning', star: false, attempts: 0, lastScore: null },
  }, null, 2))

  const stats = reading.readingStats()
  assert.equal(stats.total, 18)
  assert.equal(stats.new, 17)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.starred, 0)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  const starred = reading.listPassages({ status: 'starred', pageSize: 200 })
  assert.equal(starred.total, 0)
  assert.equal(reading.getPassage('ghost'), null)
})

test('命令行更新阅读进度会拒绝空分数与非法参数', async () => {
  resetProgress()
  const { execFileSync } = await import('node:child_process')
  const TOOL = path.join(ROOT, 'tools', 'study.mjs')

  const stats = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'reading-stats', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(stats.catalog.total, 18)
  assert.equal(stats.catalog.questionTotal, 72)

  const list = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'reading-passages', '--level', 'cet4', '--type', 'vocab', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(list.total, 1)
  assert.equal(list.passages[0].id, 'cet4-repair-cafe')

  const detail = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'reading-passage', '--id', 'cet4-library', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(detail.passage.questions.length, 4)
  assert.equal(detail.passage.progress.lastScore, null)

  const ok = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'reading-progress', '--id', 'cet4-library', '--score', '75', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(ok.progress.lastScore, 75)
  assert.equal(ok.progress.attempts, 1)

  for (const extra of [['--score'], ['--score', ''], ['--score', 'abc']]) {
    assert.throws(
      () => execFileSync(process.execPath, [
        TOOL, 'reading-progress', '--id', 'cet4-library', ...extra, '--json',
      ], { encoding: 'utf8', stdio: 'pipe' }),
      (e) => /0–100/.test(String(e?.stderr || '')),
      `命令行应拒绝非法分数：${JSON.stringify(extra)}`,
    )
  }

  assert.throws(
    () => execFileSync(process.execPath, [
      TOOL, 'reading-passage', '--id', 'missing-passage', '--json',
    ], { encoding: 'utf8', stdio: 'pipe' }),
    (e) => /阅读文章不存在/.test(String(e?.stderr || '')),
    '不存在的文章应报错退出',
  )

  const after = reading.getPassage('cet4-library')
  assert.equal(after.progress.lastScore, 75)
  assert.equal(after.progress.attempts, 1)
})

test('宿主接口可读取阅读数据库并写入答题分数', async () => {
  resetProgress()
  const plugin = (await import('../lib/index.js')).default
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
    if (body !== undefined) req.headers['content-type'] = 'application/json'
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

  const list = await call('GET', '/dsh-study/api/reading/passages?level=cet4&difficulty=简单&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.ok, true)
  assert.equal(list.body.total, 2)
  assert.ok(list.body.passages.every((item) => item.level === 'cet4' && item.difficulty === '简单'))

  const detail = await call('GET', '/dsh-study/api/reading/passage?id=cet4-library')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.passage.title, 'The Library Without Books')
  assert.equal(detail.body.passage.questions.length, 4)

  const missing = await call('GET', '/dsh-study/api/reading/passage?id=missing-passage')
  assert.equal(missing.status, 404)
  assert.equal(missing.body.ok, false)

  const marked = await call('POST', '/dsh-study/api/reading/progress', { id: 'cet4-library', score: 50 })
  assert.equal(marked.body.progress.status, 'learning')
  assert.equal(marked.body.progress.lastScore, 50)
  assert.ok(marked.body.stats.attempts >= 1)

  const starred = await call('POST', '/dsh-study/api/reading/progress', { id: 'cet4-library', star: true })
  assert.equal(starred.body.progress.star, true)
  assert.equal(starred.body.progress.lastScore, 50)

  const bad = await call('POST', '/dsh-study/api/reading/progress', { id: 'cet4-library', score: 101 })
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /0–100/)

  const stats = await call('GET', '/dsh-study/api/reading/stats')
  assert.equal(stats.body.catalog.total, 18)
  assert.equal(stats.body.stats.learning, 1)
  assert.equal(stats.body.stats.avgScore, 50)

  const wrongMethod = await call('GET', '/dsh-study/api/reading/progress')
  assert.equal(wrongMethod.status, 405)
})

test('客户端注册阅读面板并导出组件', async () => {
  const code = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'reading'"), '模块路由应包含 reading')
  assert.ok(code.includes('exports.ReadingPanel'), '应导出 ReadingPanel')
  assert.ok(code.includes('ds-read-filters'), '阅读面板应提供筛选区')
  assert.ok(code.includes('ds-read-lv is-'), '阅读面板应按英语等级着色')
  assert.ok(code.includes('ds-read-ring'), '阅读面板应展示答题得分')
  assert.ok(!code.includes("h(GrammarPanel)\n                  : moduleId === 'reading'"), '阅读面板不应被错误插入到语法分支')

  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load(entry) {
        captured = entry
        return entry
      },
    },
  }
  await import('../lib/client.js')
  assert.ok(captured, 'client.js 应该通过 ModuleLoader 注册')

  const React = {
    createElement: () => null,
    useCallback: (fn) => fn,
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (value) => ({ current: value }),
    useState: (value) => [value, () => {}],
  }
  const mod = captured.factory((name) => {
    if (name === 'react') return React
    throw new Error('unexpected require: ' + name)
  })
  assert.equal(typeof mod.ReadingPanel, 'function')
  assert.doesNotThrow(() => mod.ReadingPanel())
})