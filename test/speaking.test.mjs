import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EventEmitter } from 'node:events'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-speaking-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const PROGRESS_FILE = path.join(TMP, 'study', 'speaking-progress.json')
const NOTES_FILE = path.join(TMP, 'study', 'speaking-notes.json')

const speaking = await import('../lib/english/speaking.js')

function resetFiles() {
  fs.rmSync(PROGRESS_FILE, { force: true })
  fs.rmSync(NOTES_FILE, { force: true })
}

test('口语数据库结构完整，覆盖三级六类', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/speaking.json'), 'utf8'))
  assert.deepEqual(raw.levels.map((item) => item.id), ['cet4', 'cet6', 'kaoyan'])
  assert.deepEqual(raw.types.map((item) => item.id), [
    'self-intro', 'opinion', 'narrative', 'situation', 'description', 'debate',
  ])
  assert.deepEqual(raw.difficulties, ['简单', '中等', '困难'])
  assert.equal(raw.topics.length, 12)

  const levelIds = new Set(raw.levels.map((item) => item.id))
  const typeIds = new Set(raw.types.map((item) => item.id))
  const ids = new Set()
  for (const topic of raw.topics) {
    assert.ok(topic.id && !ids.has(topic.id), `话题 id 重复或缺失：${topic.id}`)
    ids.add(topic.id)
    assert.ok(topic.title)
    assert.ok(topic.zhTitle)
    assert.ok(levelIds.has(topic.level), `未知等级：${topic.id}`)
    assert.ok(typeIds.has(topic.type), `未知题型：${topic.id}`)
    assert.ok(['简单', '中等', '困难'].includes(topic.difficulty))
    assert.ok(topic.minutes > 0)
    assert.ok(topic.prompt.trim().length > 20)
    assert.ok(Array.isArray(topic.outline) && topic.outline.length >= 2)
    assert.ok(Array.isArray(topic.framework) && topic.framework.length >= 1)
    assert.ok(topic.framework.every((entry) => entry.name && entry.pattern))
    assert.ok(topic.sample.trim().split(/\s+/).length >= 60, `${topic.id} 示范回答过短`)
    assert.ok(Array.isArray(topic.sentences) && topic.sentences.length >= 2)
    assert.ok(Array.isArray(topic.expressions) && topic.expressions.length >= 2)
    assert.ok(Array.isArray(topic.pitfalls) && topic.pitfalls.length >= 1)
    assert.ok(Array.isArray(topic.checklist) && topic.checklist.length >= 2)
  }

  const catalog = speaking.speakingCatalog()
  assert.equal(catalog.total, 12)
  assert.deepEqual(
    Object.fromEntries(catalog.levels.map((item) => [item.id, item.count])),
    { cet4: 5, cet6: 4, kaoyan: 3 },
  )
  assert.equal(catalog.types.reduce((sum, item) => sum + item.count, 0), 12)
  assert.equal(catalog.difficulties.reduce((sum, item) => sum + item.count, 0), 12)
})

test('口语话题支持等级、题型、难度、状态与全文搜索', () => {
  resetFiles()

  const cet4 = speaking.listTopics({ level: 'cet4', pageSize: 200 })
  assert.equal(cet4.total, 5)
  assert.ok(cet4.topics.every((item) => item.level === 'cet4' && item.levelName === '四级口语'))

  const opinion = speaking.listTopics({ type: 'opinion', pageSize: 200 })
  assert.equal(opinion.total, 3)
  assert.ok(opinion.topics.every((item) => item.type === 'opinion'))

  const hard = speaking.listTopics({ difficulty: '困难', pageSize: 200 })
  assert.equal(hard.total, 4)

  const searched = speaking.listTopics({ query: '记忆', pageSize: 200 })
  assert.ok(searched.topics.some((item) => item.id === 'cet6-memory-methods'), '搜索应命中口语话题')

  const paged = speaking.listTopics({ page: 2, pageSize: 5 })
  assert.equal(paged.total, 12)
  assert.equal(paged.page, 2)
  assert.equal(paged.pages, 3)
  assert.equal(paged.topics.length, 5)

  const topic = speaking.getTopic('cet4-self-intro')
  assert.ok(topic)
  assert.equal(topic.levelName, '四级口语')
  assert.equal(topic.typeName, '自我介绍')
  assert.ok(topic.sampleWords >= 60)
  assert.ok(topic.framework.length >= 1)
  assert.ok(topic.checklist.length >= 2)
  assert.equal(topic.progress.status, 'new')
  assert.equal(topic.progress.lastScore, null)
  assert.equal(topic.note.text, '')
  assert.equal(speaking.getTopic('missing-topic'), null)
})

test('口语进度、自评分与复盘笔记互相独立地保存', () => {
  resetFiles()

  const first = speaking.updateSpeakingProgress('cet4-self-intro', { status: 'mastered', star: true })
  assert.equal(first.status, 'mastered')
  assert.equal(first.star, true)
  assert.equal(first.lastScore, null)
  assert.equal(first.attempts, 0)
  assert.equal(first.lastWords, 0)

  const text = 'I would like to talk about time management. '.repeat(6).trim()
  const note = speaking.saveSpeakingNote('cet4-self-intro', text)
  assert.equal(note.wordCount, 48)
  assert.ok(note.updatedAt)
  assert.equal(speaking.getTopic('cet4-self-intro').note.wordCount, 48)

  const scored = speaking.updateSpeakingProgress('cet4-self-intro', { score: 82, words: 40 })
  assert.equal(scored.attempts, 1)
  assert.equal(scored.lastScore, 82)
  assert.equal(scored.lastWords, 40)
  assert.equal(scored.status, 'mastered', '已有状态不应被自评分降级')

  const stats = speaking.speakingStats()
  assert.equal(stats.total, 12)
  assert.equal(stats.new, 11)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)
  assert.equal(stats.attempts, 1)
  assert.equal(stats.avgScore, 82)

  const starred = speaking.listTopics({ status: 'starred', pageSize: 200 })
  assert.deepEqual(starred.topics.map((item) => item.id), ['cet4-self-intro'])

  const cleared = speaking.saveSpeakingNote('cet4-self-intro', '   ')
  assert.equal(cleared.text, '')
  assert.equal(speaking.getTopic('cet4-self-intro').note.text, '')

  assert.throws(() => speaking.updateSpeakingProgress('missing-topic', { status: 'learning' }), /不存在/)
  assert.throws(() => speaking.updateSpeakingProgress('cet4-self-intro', { status: 'bad' }), /不合法/)
  assert.throws(() => speaking.updateSpeakingProgress('cet4-self-intro', {}), /没有要更新的字段/)
  for (const bad of [null, '', false, -1, 101, 'abc']) {
    assert.throws(() => speaking.updateSpeakingProgress('cet4-self-intro', { score: bad }), /0–100/)
  }
  for (const bad of [null, '', false, true, -1, 5001, 'abc']) {
    assert.throws(() => speaking.updateSpeakingProgress('cet4-self-intro', { words: bad }), /0–5000/)
  }
  assert.throws(() => speaking.saveSpeakingNote('cet4-self-intro', 42), /文本/)
  assert.throws(() => speaking.saveSpeakingNote('cet4-self-intro', 'x'.repeat(20001)), /20000/)
})

test('状态更新不会把未练习话题写成 0 分，孤儿进度不污染统计', () => {
  resetFiles()

  const progress = speaking.updateSpeakingProgress('kaoyan-ai-and-jobs', { status: 'mastered', star: true })
  assert.equal(progress.lastScore, null)
  assert.equal(progress.attempts, 0)

  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({
    ghost: { status: 'mastered', star: true, attempts: 9, lastScore: 100 },
    'kaoyan-ai-and-jobs': { status: 'learning', star: false, attempts: 0, lastScore: null },
  }, null, 2))

  const stats = speaking.speakingStats()
  assert.equal(stats.total, 12)
  assert.equal(stats.new, 11)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.starred, 0)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  const row = speaking.listTopics({ level: 'kaoyan', pageSize: 200 })
    .topics.find((item) => item.id === 'kaoyan-ai-and-jobs')
  assert.equal(row.status, 'learning')
  assert.equal(row.lastScore, null)
})

test('命令行可查询口语题库并保存复盘笔记与自评分', async () => {
  resetFiles()
  const { execFileSync } = await import('node:child_process')
  const TOOL = path.join(ROOT, 'tools', 'study.mjs')

  const stats = JSON.parse(execFileSync(process.execPath, [TOOL, 'speaking-stats', '--json'], { encoding: 'utf8' }))
  assert.equal(stats.catalog.total, 12)

  const list = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'speaking-topics', '--level', 'cet4', '--type', 'self-intro', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(list.total, 1)
  assert.equal(list.topics[0].id, 'cet4-self-intro')

  const detail = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'speaking-topic', '--id', 'cet6-books-or-screens', '--json',
  ], { encoding: 'utf8' }))
  assert.ok(detail.topic.framework.length >= 1)
  assert.ok(detail.topic.sampleWords >= 60)

  const note = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'speaking-note', '--id', 'cet4-self-intro', '--text', 'I paused twice on the second sentence.', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(note.note.wordCount, 7)

  const scored = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'speaking-progress', '--id', 'cet4-self-intro', '--score', '75', '--words', '7', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(scored.progress.lastScore, 75)
  assert.equal(scored.progress.lastWords, 7)
  assert.equal(scored.progress.attempts, 1)

  const cleared = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'speaking-note', '--id', 'cet4-self-intro', '--clear', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(cleared.note.text, '')

  for (const extra of [['--score'], ['--score', ''], ['--score', 'abc']]) {
    assert.throws(
      () => execFileSync(process.execPath, [
        TOOL, 'speaking-progress', '--id', 'cet4-self-intro', ...extra, '--json',
      ], { encoding: 'utf8', stdio: 'pipe' }),
      (e) => /0–100/.test(String(e?.stderr || '')),
      `命令行应拒绝非法分数：${JSON.stringify(extra)}`,
    )
  }
})

test('宿主接口可读取口语题库、保存复盘笔记并写入自评分', async () => {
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

  const list = await call('GET', '/dsh-study/api/speaking/topics?level=cet4&type=self-intro&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.total, 1)
  assert.equal(list.body.topics[0].id, 'cet4-self-intro')

  const detail = await call('GET', '/dsh-study/api/speaking/topic?id=cet4-self-intro')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.topic.levelName, '四级口语')
  assert.ok(detail.body.topic.framework.length >= 1)

  const missing = await call('GET', '/dsh-study/api/speaking/topic?id=missing-topic')
  assert.equal(missing.status, 404)

  const note = await call('POST', '/dsh-study/api/speaking/note', {
    id: 'cet4-self-intro', text: 'I need to slow down and breathe between sentences.',
  })
  assert.equal(note.status, 200)
  assert.ok(note.body.note.wordCount >= 8)

  const marked = await call('POST', '/dsh-study/api/speaking/progress', {
    id: 'cet4-self-intro', score: 88, words: 9,
  })
  assert.equal(marked.body.progress.lastScore, 88)
  assert.equal(marked.body.progress.lastWords, 9)
  assert.equal(marked.body.progress.status, 'learning')

  const bad = await call('POST', '/dsh-study/api/speaking/progress', { id: 'cet4-self-intro', score: 101 })
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /0–100/)

  const stats = await call('GET', '/dsh-study/api/speaking/stats')
  assert.equal(stats.body.catalog.total, 12)
  assert.equal(stats.body.stats.learning, 1)
  assert.equal(stats.body.stats.avgScore, 88)

  const wrongMethod = await call('GET', '/dsh-study/api/speaking/progress')
  assert.equal(wrongMethod.status, 405)
})

test('客户端注册口语面板并渲染两栏、框架与复盘笔记', async () => {
  resetFiles()
  const noteText = 'I paused twice and used a filler word.'
  speaking.saveSpeakingNote('cet4-self-intro', noteText)

  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'speaking'"), '模块路由应包含 speaking')
  assert.ok(code.includes('exports.SpeakingPanel'), '应导出 SpeakingPanel')
  assert.ok(code.includes('ds-write-textarea'), '口语面板应提供复盘笔记编辑器')
  assert.ok(code.includes('ds-speak-framework'), '口语面板应展示表达框架')
  assert.ok(code.includes('ds-speak-note'), '口语面板应展示复盘区')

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
  assert.equal(typeof mod.SpeakingPanel, 'function')
  assert.doesNotThrow(() => mod.SpeakingPanel())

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

  const topic = speaking.getTopic('cet4-self-intro')
  const seedValues = [
    speaking.speakingCatalog(),   // 1 catalog
    speaking.speakingStats(),     // 2 stats
    speaking.listTopics({ pageSize: 200 }).topics, // 3 topics
    12,                           // 4 total
    '',                           // 5 queryInput
    '',                           // 6 query
    '',                           // 7 level
    '',                           // 8 type
    '',                           // 9 difficulty
    '',                           // 10 status
    'cet4-self-intro',            // 11 selectedId
    topic,                        // 12 topic
    false,                        // 13 loading
    false,                        // 14 loadingTopic
    '',                           // 15 busy
    '',                           // 16 err
    '',                           // 17 msg
    0,                            // 18 reloadKey
    noteText,                     // 19 note
    false,                        // 20 showSample
    '',                           // 21 scoreInput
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
  assert.doesNotThrow(() => { tree = seeded.SpeakingPanel() })
  assert.equal(seedIndex, seedValues.length, '口语面板的初始状态数量应与测试预置一致')

  const grids = findNodes(tree, 'ds-read')
  assert.equal(grids.length, 1, '口语两栏网格应只有一个')
  assert.equal(grids[0].children.length, 2, '口语网格应只包含左侧列表与右侧详情')

  const textareas = findNodes(tree, 'ds-write-textarea')
  assert.equal(textareas.length, 1, '复盘笔记编辑器应只有一个')
  assert.equal(textareas[0].props.value, noteText)

  assert.equal(findNodes(tree, 'ds-speak-framework').length >= 1, true, '应渲染表达框架')
  assert.equal(findNodes(tree, 'ds-read-item').length, 12, '左侧应渲染 12 张口语话题卡')
  assert.ok(findNodes(tree, 'ds-read-title').some((node) => node.children.includes(topic.title)))
})
