import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EventEmitter } from 'node:events'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-writing-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const PROGRESS_FILE = path.join(TMP, 'study', 'writing-progress.json')
const DRAFT_FILE = path.join(TMP, 'study', 'writing-drafts.json')

const writing = await import('../lib/english/writing.js')

function resetFiles() {
  fs.rmSync(PROGRESS_FILE, { force: true })
  fs.rmSync(DRAFT_FILE, { force: true })
}

test('写作数据库结构完整，覆盖三级六类', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/writing.json'), 'utf8'))
  assert.deepEqual(raw.levels.map((item) => item.id), ['cet4', 'cet6', 'kaoyan'])
  assert.deepEqual(raw.types.map((item) => item.id), ['argument', 'proposal', 'letter', 'notice', 'chart', 'picture'])
  assert.deepEqual(raw.difficulties, ['简单', '中等', '困难'])
  assert.equal(raw.topics.length, 13)

  const levelIds = new Set(raw.levels.map((item) => item.id))
  const typeIds = new Set(raw.types.map((item) => item.id))
  const ids = new Set()
  for (const topic of raw.topics) {
    assert.ok(topic.id && !ids.has(topic.id), `题目 id 重复或缺失：${topic.id}`)
    ids.add(topic.id)
    assert.ok(topic.title)
    assert.ok(topic.zhTitle)
    assert.ok(levelIds.has(topic.level), `未知等级：${topic.id}`)
    assert.ok(typeIds.has(topic.type), `未知题型：${topic.id}`)
    assert.ok(['简单', '中等', '困难'].includes(topic.difficulty))
    assert.ok(topic.minutes > 0)
    assert.ok(topic.wordLimit)
    assert.ok(topic.prompt.trim().length > 20)
    assert.ok(Array.isArray(topic.outline) && topic.outline.length >= 2)
    assert.ok(Array.isArray(topic.structure) && topic.structure.length >= 1)
    assert.ok(topic.sample.trim().split(/\s+/).length >= 60, `${topic.id} 范文过短`)
    assert.ok(Array.isArray(topic.sentences) && topic.sentences.length >= 2)
    assert.ok(Array.isArray(topic.expressions) && topic.expressions.length >= 2)
    assert.ok(Array.isArray(topic.pitfalls) && topic.pitfalls.length >= 1)
    assert.ok(Array.isArray(topic.checklist) && topic.checklist.length >= 2)
  }

  const catalog = writing.writingCatalog()
  assert.equal(catalog.total, 13)
  assert.deepEqual(
    Object.fromEntries(catalog.levels.map((item) => [item.id, item.count])),
    { cet4: 5, cet6: 4, kaoyan: 4 },
  )
  assert.deepEqual(
    Object.fromEntries(catalog.types.map((item) => [item.id, item.count])),
    { argument: 4, proposal: 2, letter: 3, notice: 1, chart: 2, picture: 1 },
  )
  assert.deepEqual(
    Object.fromEntries(catalog.difficulties.map((item) => [item.name, item.count])),
    { 简单: 3, 中等: 7, 困难: 3 },
  )
  assert.equal(catalog.levels.reduce((sum, item) => sum + item.count, 0), 13)
  assert.equal(catalog.types.reduce((sum, item) => sum + item.count, 0), 13)
})

test('写作题目支持等级、难度、题型、状态与全文搜索', () => {
  resetFiles()

  const cet4 = writing.listTopics({ level: 'cet4', pageSize: 200 })
  assert.equal(cet4.total, 5)
  assert.ok(cet4.topics.every((item) => item.level === 'cet4' && item.levelName === '四级'))

  const argument = writing.listTopics({ type: 'argument', pageSize: 200 })
  assert.equal(argument.total, 4)
  assert.ok(argument.topics.every((item) => item.type === 'argument' && item.typeName === '议论文'))

  const hard = writing.listTopics({ difficulty: '困难', pageSize: 200 })
  assert.equal(hard.total, 3)

  const searched = writing.listTopics({ query: '学术写作', pageSize: 200 })
  assert.ok(searched.topics.some((item) => item.id === 'cet6-ai-writing'), '搜索应命中写作题目')

  const paged = writing.listTopics({ page: 2, pageSize: 5 })
  assert.equal(paged.total, 13)
  assert.equal(paged.page, 2)
  assert.equal(paged.pages, 3)
  assert.equal(paged.topics.length, 5)

  const topic = writing.getTopic('cet4-online-learning')
  assert.ok(topic)
  assert.equal(topic.levelName, '四级')
  assert.equal(topic.typeName, '议论文')
  assert.ok(topic.sampleWords >= 60)
  assert.ok(topic.structure.length >= 2)
  assert.ok(topic.sentences.length >= 2)
  assert.equal(topic.progress.status, 'new')
  assert.equal(topic.progress.lastScore, null)
  assert.equal(topic.draft.text, '')
  assert.equal(writing.getTopic('missing-topic'), null)
})

test('写作进度、词数与草稿互相独立地保存', () => {
  resetFiles()

  const first = writing.updateWritingProgress('cet4-time-management', { status: 'mastered', star: true })
  assert.equal(first.status, 'mastered')
  assert.equal(first.star, true)
  assert.equal(first.lastScore, null)
  assert.equal(first.attempts, 0)
  assert.equal(first.lastWords, 0)

  const text = 'Time management matters for every college student. '.repeat(20).trim()
  const draft = writing.saveWritingDraft('cet4-time-management', text)
  assert.equal(draft.wordCount, 140)
  assert.ok(draft.updatedAt)
  assert.equal(writing.getTopic('cet4-time-management').draft.wordCount, 140)

  const scored = writing.updateWritingProgress('cet4-time-management', { score: 82, words: 120 })
  assert.equal(scored.attempts, 1)
  assert.equal(scored.lastScore, 82)
  assert.equal(scored.lastWords, 120)
  assert.equal(scored.status, 'mastered', '已有状态不应被自评分降级')

  const stats = writing.writingStats()
  assert.equal(stats.total, 13)
  assert.equal(stats.new, 12)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)
  assert.equal(stats.attempts, 1)
  assert.equal(stats.avgScore, 82)

  const starred = writing.listTopics({ status: 'starred', pageSize: 200 })
  assert.deepEqual(starred.topics.map((item) => item.id), ['cet4-time-management'])

  const cleared = writing.saveWritingDraft('cet4-time-management', '   ')
  assert.equal(cleared.text, '')
  assert.equal(writing.getTopic('cet4-time-management').draft.text, '')

  assert.throws(() => writing.updateWritingProgress('missing-topic', { status: 'learning' }), /不存在/)
  assert.throws(() => writing.updateWritingProgress('cet4-time-management', { status: 'bad' }), /不合法/)
  assert.throws(() => writing.updateWritingProgress('cet4-time-management', {}), /没有要更新的字段/)
  for (const bad of [null, '', false, -1, 101, 'abc']) {
    assert.throws(() => writing.updateWritingProgress('cet4-time-management', { score: bad }), /0–100/)
  }
  for (const bad of [null, '', false, true, -1, 5001, 'abc']) {
    assert.throws(() => writing.updateWritingProgress('cet4-time-management', { words: bad }), /0–5000/)
  }
  assert.throws(() => writing.saveWritingDraft('cet4-time-management', 42), /文本/)
  assert.throws(() => writing.saveWritingDraft('cet4-time-management', 'x'.repeat(20001)), /20000/)
})

test('状态更新不会把未练习题目写成 0 分，孤儿进度不污染统计', () => {
  resetFiles()

  const progress = writing.updateWritingProgress('cet6-ai-writing', { status: 'mastered', star: true })
  assert.equal(progress.lastScore, null)
  assert.equal(progress.attempts, 0)

  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({
    ghost: { status: 'mastered', star: true, attempts: 9, lastScore: 100, lastWords: 500 },
    'cet6-ai-writing': { status: 'learning', star: false, attempts: 0, lastScore: null },
  }, null, 2))

  const stats = writing.writingStats()
  assert.equal(stats.total, 13)
  assert.equal(stats.new, 12)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.starred, 0)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  const row = writing.listTopics({ level: 'cet6', pageSize: 200 })
    .topics.find((item) => item.id === 'cet6-ai-writing')
  assert.equal(row.status, 'learning')
  assert.equal(row.lastScore, null)
})

test('命令行可查询写作题库并保存草稿与自评分', async () => {
  resetFiles()
  const { execFileSync } = await import('node:child_process')
  const TOOL = path.join(ROOT, 'tools', 'study.mjs')

  const stats = JSON.parse(execFileSync(process.execPath, [TOOL, 'writing-stats', '--json'], { encoding: 'utf8' }))
  assert.equal(stats.catalog.total, 13)

  const list = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'writing-topics', '--level', 'cet4', '--type', 'letter', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(list.total, 1)
  assert.equal(list.topics[0].id, 'cet4-volunteer-letter')

  const detail = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'writing-topic', '--id', 'cet6-ai-writing', '--json',
  ], { encoding: 'utf8' }))
  assert.ok(detail.topic.sampleWords >= 60)
  assert.ok(detail.topic.sample.includes('AI') || detail.topic.sample.includes('artificial'))

  const draft = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'writing-draft', '--id', 'cet6-ai-writing', '--text', 'Artificial intelligence is changing education.', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(draft.draft.wordCount, 5)

  const scored = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'writing-progress', '--id', 'cet6-ai-writing', '--score', '75', '--words', '5', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(scored.progress.lastScore, 75)
  assert.equal(scored.progress.lastWords, 5)
  assert.equal(scored.progress.attempts, 1)

  const cleared = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'writing-draft', '--id', 'cet6-ai-writing', '--clear', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(cleared.draft.text, '')

  for (const extra of [['--score'], ['--score', ''], ['--score', 'abc']]) {
    assert.throws(
      () => execFileSync(process.execPath, [
        TOOL, 'writing-progress', '--id', 'cet6-ai-writing', ...extra, '--json',
      ], { encoding: 'utf8', stdio: 'pipe' }),
      (e) => /0–100/.test(String(e?.stderr || '')),
      `命令行应拒绝非法分数：${JSON.stringify(extra)}`,
    )
  }

  assert.throws(
    () => execFileSync(process.execPath, [
      TOOL, 'writing-progress', '--id', 'cet6-ai-writing', '--words', '--json',
    ], { encoding: 'utf8', stdio: 'pipe' }),
    (e) => /0–5000/.test(String(e?.stderr || '')),
    '--words 不带值应报错',
  )

  assert.throws(
    () => execFileSync(process.execPath, [TOOL, 'writing-topic', '--id', 'missing-topic', '--json'], {
      encoding: 'utf8', stdio: 'pipe',
    }),
    (e) => /写作题目不存在/.test(String(e?.stderr || '')),
  )
})

test('宿主接口可读取写作题库、保存草稿并写入自评分', async () => {
  resetFiles()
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

  const list = await call('GET', '/dsh-study/api/writing/topics?level=cet4&type=letter&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.total, 1)
  assert.equal(list.body.topics[0].id, 'cet4-volunteer-letter')

  const detail = await call('GET', '/dsh-study/api/writing/topic?id=cet4-online-learning')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.topic.levelName, '四级')
  assert.ok(detail.body.topic.outline.length >= 2)

  const missing = await call('GET', '/dsh-study/api/writing/topic?id=missing-topic')
  assert.equal(missing.status, 404)

  const draft = await call('POST', '/dsh-study/api/writing/draft', {
    id: 'cet4-online-learning',
    text: 'Online learning offers flexibility but requires self-discipline.',
  })
  assert.equal(draft.status, 200)
  assert.ok(draft.body.draft.wordCount >= 6)

  const marked = await call('POST', '/dsh-study/api/writing/progress', {
    id: 'cet4-online-learning', score: 88, words: 8,
  })
  assert.equal(marked.body.progress.lastScore, 88)
  assert.equal(marked.body.progress.lastWords, 8)
  assert.equal(marked.body.progress.status, 'learning')

  const bad = await call('POST', '/dsh-study/api/writing/progress', { id: 'cet4-online-learning', score: 101 })
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /0–100/)

  const stats = await call('GET', '/dsh-study/api/writing/stats')
  assert.equal(stats.body.catalog.total, 13)
  assert.equal(stats.body.stats.learning, 1)
  assert.equal(stats.body.stats.avgScore, 88)

  const wrongMethod = await call('GET', '/dsh-study/api/writing/progress')
  assert.equal(wrongMethod.status, 405)
})

test('客户端注册写作面板并渲染两栏、草稿与范文', async () => {
  resetFiles()
  const draftText = 'Online learning offers flexibility. It also requires strong self-discipline.'
  writing.saveWritingDraft('cet4-online-learning', draftText)

  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'writing'"), '模块路由应包含 writing')
  assert.ok(code.includes('exports.WritingPanel'), '应导出 WritingPanel')
  assert.ok(code.includes('ds-write-textarea'), '写作面板应提供草稿编辑器')
  assert.ok(code.includes('ds-write-outline'), '写作面板应展示提纲')
  assert.ok(code.includes('ds-write-grid'), '写作面板应展示模板与句型')

  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load(entry) {
        captured = entry
        return entry
      },
    },
  }
  await import('../client.js')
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
  assert.equal(typeof mod.WritingPanel, 'function')
  assert.doesNotThrow(() => mod.WritingPanel())

  const flattenChildren = (list) => list
    .flat(Infinity)
    .filter((child) => child !== null && child !== undefined && child !== false && child !== true)
  const makeNode = (type, props, ...children) => ({
    type,
    props: props || {},
    children: flattenChildren(children),
  })
  const findNodes = (node, className, out = []) => {
    if (!node || typeof node !== 'object') return out
    const own = String(node.props?.className || '').split(/\s+/).filter(Boolean)
    if (own.includes(className)) out.push(node)
    for (const child of node.children || []) findNodes(child, className, out)
    return out
  }

  const topic = writing.getTopic('cet4-online-learning')
  const seedValues = [
    writing.writingCatalog(),
    writing.writingStats(),
    writing.listTopics({ pageSize: 200 }).topics,
    13,
    '', '', '', '',
    '', '',
    'cet4-online-learning',
    topic,
    false, false,
    '', '', '', 0,
    draftText,
    true,
    '80',
  ]
  let seedIndex = 0
  const seededReact = {
    ...React,
    createElement: makeNode,
    useState: (value) => [
      seedIndex < seedValues.length ? seedValues[seedIndex++] : value,
      () => {},
    ],
  }
  const seeded = captured.factory((name) => {
    if (name === 'react') return seededReact
    throw new Error('unexpected require: ' + name)
  })
  let tree
  assert.doesNotThrow(() => { tree = seeded.WritingPanel() })
  assert.equal(seedIndex, seedValues.length, '写作面板的初始状态数量应与测试预置一致')

  const grids = findNodes(tree, 'ds-read')
  assert.equal(grids.length, 1, '写作两栏网格应只有一个')
  assert.equal(grids[0].children.length, 2, '写作网格应只包含左侧列表与右侧详情')
  assert.match(String(grids[0].children[0].props.className), /ds-read-list/)
  assert.match(String(grids[0].children[1].props.className), /ds-read-detail/)

  const textareas = findNodes(tree, 'ds-write-textarea')
  assert.equal(textareas.length, 1, '草稿编辑器应只有一个')
  assert.equal(textareas[0].props.value, draftText)

  assert.equal(findNodes(tree, 'ds-write-outline').length, 1, '应渲染提纲')
  assert.equal(findNodes(tree, 'ds-write-sample-text').length, 1, '展开状态应渲染参考范文')
  assert.equal(findNodes(tree, 'ds-write-grid').length >= 1, true, '应渲染结构模板或句型')
  assert.equal(findNodes(tree, 'ds-read-item').length, 13, '左侧应渲染 13 道写作题')
  assert.ok(findNodes(tree, 'ds-read-title').some((node) => node.children.includes(topic.title)))
})