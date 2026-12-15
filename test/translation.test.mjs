import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EventEmitter } from 'node:events'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-translation-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const PROGRESS_FILE = path.join(TMP, 'study', 'translation-progress.json')
const DRAFT_FILE = path.join(TMP, 'study', 'translation-drafts.json')

const translation = await import('../lib/english/translation.js')

function resetFiles() {
  fs.rmSync(PROGRESS_FILE, { force: true })
  fs.rmSync(DRAFT_FILE, { force: true })
}

test('翻译数据库结构完整，八类话题均有材料', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/translation.json'), 'utf8'))
  assert.deepEqual(raw.levels.map((item) => item.id), ['cet4', 'cet6', 'kaoyan'])
  assert.deepEqual(raw.types.map((item) => item.id), [
    'culture', 'society', 'education', 'technology', 'ecology', 'economy', 'history', 'daily',
  ])
  assert.deepEqual(raw.difficulties, ['简单', '中等', '困难'])
  assert.equal(raw.passages.length, 13)

  const levelIds = new Set(raw.levels.map((item) => item.id))
  const typeIds = new Set(raw.types.map((item) => item.id))
  const ids = new Set()
  for (const passage of raw.passages) {
    assert.ok(passage.id && !ids.has(passage.id), `段落 id 重复或缺失：${passage.id}`)
    ids.add(passage.id)
    assert.ok(passage.title)
    assert.ok(levelIds.has(passage.level), `未知等级：${passage.id}`)
    assert.ok(typeIds.has(passage.type), `未知话题：${passage.id}`)
    assert.ok(['简单', '中等', '困难'].includes(passage.difficulty))
    assert.equal(passage.source, '原创模拟')
    assert.ok(passage.minutes > 0)
    assert.ok(Array.isArray(passage.paragraphs) && passage.paragraphs.length >= 2)
    assert.ok(passage.paragraphs.every((text) => text.trim().length >= 30), `${passage.id} 段落过短`)
    assert.ok(passage.reference.trim().split(/\s+/).length >= 60, `${passage.id} 参考译文过短`)
    assert.ok(Array.isArray(passage.segments) && passage.segments.length >= 3)
    assert.ok(passage.segments.every((entry) => entry.zh && entry.en && entry.note))
    assert.ok(Array.isArray(passage.phrases) && passage.phrases.length >= 4)
    assert.ok(passage.phrases.every((entry) => entry.zh && entry.en))
    assert.ok(Array.isArray(passage.structures) && passage.structures.length >= 2)
    assert.ok(Array.isArray(passage.tips) && passage.tips.length >= 2)
    assert.ok(Array.isArray(passage.pitfalls) && passage.pitfalls.length >= 2)
    assert.ok(Array.isArray(passage.checklist) && passage.checklist.length >= 2)
    assert.ok(Array.isArray(passage.keywords) && passage.keywords.length >= 1)
  }

  const catalog = translation.translationCatalog()
  assert.equal(catalog.total, 13)
  assert.ok(catalog.charTotal >= 1500)
  assert.deepEqual(
    Object.fromEntries(catalog.levels.map((item) => [item.id, item.count])),
    { cet4: 5, cet6: 4, kaoyan: 4 },
  )
  assert.deepEqual(
    Object.fromEntries(catalog.types.map((item) => [item.id, item.count])),
    { culture: 4, society: 1, education: 1, technology: 1, ecology: 2, economy: 2, history: 1, daily: 1 },
  )
  assert.deepEqual(
    Object.fromEntries(catalog.difficulties.map((item) => [item.name, item.count])),
    { 简单: 4, 中等: 5, 困难: 4 },
  )
  assert.equal(catalog.types.reduce((sum, item) => sum + item.count, 0), 13)
})

test('翻译段落支持等级、难度、话题、状态与全文搜索', () => {
  resetFiles()

  const cet4 = translation.listTranslationPassages({ level: 'cet4', pageSize: 200 })
  assert.equal(cet4.total, 5)
  assert.ok(cet4.passages.every((item) => item.level === 'cet4' && item.levelName === '四级'))

  const culture = translation.listTranslationPassages({ type: 'culture', pageSize: 200 })
  assert.equal(culture.total, 4)
  assert.ok(culture.passages.every((item) => item.type === 'culture' && item.typeName === '文化'))

  const hard = translation.listTranslationPassages({ difficulty: '困难', pageSize: 200 })
  assert.equal(hard.total, 4)

  const searched = translation.listTranslationPassages({ query: '茶', pageSize: 200 })
  assert.ok(searched.passages.some((item) => item.id === 'cet4-tea-culture'))

  const daily = translation.listTranslationPassages({ type: 'daily', pageSize: 200 })
  assert.deepEqual(daily.passages.map((item) => item.id), ['cet4-food-delivery'])

  const paged = translation.listTranslationPassages({ page: 2, pageSize: 5 })
  assert.equal(paged.total, 13)
  assert.equal(paged.page, 2)
  assert.equal(paged.pages, 3)
  assert.equal(paged.passages.length, 5)

  const passage = translation.getTranslationPassage('cet4-tea-culture')
  assert.ok(passage)
  assert.equal(passage.levelName, '四级')
  assert.equal(passage.typeName, '文化')
  assert.ok(passage.charCount >= 100)
  assert.ok(passage.referenceWords >= 80)
  assert.equal(passage.segments.length, 6)
  assert.ok(passage.phrases.length >= 6)
  assert.ok(passage.structures.length >= 3)
  assert.equal(passage.progress.status, 'new')
  assert.equal(passage.progress.lastScore, null)
  assert.equal(passage.draft.text, '')
  assert.equal(translation.getTranslationPassage('missing-passage'), null)
})

test('翻译进度、草稿与自评分独立保存', () => {
  resetFiles()

  const first = translation.updateTranslationProgress('cet6-rural-tourism', { status: 'mastered', star: true })
  assert.equal(first.status, 'mastered')
  assert.equal(first.star, true)
  assert.equal(first.lastScore, null)
  assert.equal(first.attempts, 0)

  const text = 'Rural tourism has developed rapidly in China in recent years.'
  const draft = translation.saveTranslationDraft('cet6-rural-tourism', text)
  assert.equal(draft.wordCount, 10)
  assert.ok(draft.updatedAt)
  assert.equal(translation.getTranslationPassage('cet6-rural-tourism').draft.wordCount, 10)

  const scored = translation.updateTranslationProgress('cet6-rural-tourism', { score: 85 })
  assert.equal(scored.attempts, 1)
  assert.equal(scored.lastScore, 85)
  assert.equal(scored.status, 'mastered')

  const stats = translation.translationStats()
  assert.equal(stats.total, 13)
  assert.equal(stats.new, 12)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)
  assert.equal(stats.attempts, 1)
  assert.equal(stats.avgScore, 85)

  const starred = translation.listTranslationPassages({ status: 'starred', pageSize: 200 })
  assert.deepEqual(starred.passages.map((item) => item.id), ['cet6-rural-tourism'])

  const cleared = translation.saveTranslationDraft('cet6-rural-tourism', '')
  assert.equal(cleared.text, '')
  assert.equal(translation.getTranslationPassage('cet6-rural-tourism').draft.text, '')

  assert.throws(() => translation.updateTranslationProgress('missing-passage', { status: 'learning' }), /不存在/)
  assert.throws(() => translation.updateTranslationProgress('cet6-rural-tourism', { status: 'bad' }), /不合法/)
  assert.throws(() => translation.updateTranslationProgress('cet6-rural-tourism', {}), /没有要更新的字段/)
  for (const bad of [null, '', false, -1, 101, 'abc']) {
    assert.throws(() => translation.updateTranslationProgress('cet6-rural-tourism', { score: bad }), /0–100/)
  }
  assert.throws(() => translation.saveTranslationDraft('cet6-rural-tourism', 42), /文本/)
  assert.throws(() => translation.saveTranslationDraft('cet6-rural-tourism', 'x'.repeat(20001)), /20000/)
})

test('状态更新不会把未练习段落写成 0 分，孤儿进度不污染统计', () => {
  resetFiles()

  const progress = translation.updateTranslationProgress('kaoyan-tcm', { status: 'mastered', star: true })
  assert.equal(progress.lastScore, null)
  assert.equal(progress.attempts, 0)

  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({
    ghost: { status: 'mastered', star: true, attempts: 9, lastScore: 100 },
    'kaoyan-tcm': { status: 'learning', star: false, attempts: 0, lastScore: null },
  }, null, 2))

  const stats = translation.translationStats()
  assert.equal(stats.total, 13)
  assert.equal(stats.new, 12)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.starred, 0)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  const row = translation.listTranslationPassages({ level: 'kaoyan', pageSize: 200 })
    .passages.find((item) => item.id === 'kaoyan-tcm')
  assert.equal(row.status, 'learning')
  assert.equal(row.lastScore, null)
})

test('命令行可查询翻译题库并保存译文与自评分', async () => {
  resetFiles()
  const { execFileSync } = await import('node:child_process')
  const TOOL = path.join(ROOT, 'tools', 'study.mjs')

  const stats = JSON.parse(execFileSync(process.execPath, [TOOL, 'translation-stats', '--json'], { encoding: 'utf8' }))
  assert.equal(stats.catalog.total, 13)

  const list = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'translation-passages', '--type', 'daily', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(list.total, 1)
  assert.equal(list.passages[0].id, 'cet4-food-delivery')

  const detail = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'translation-passage', '--id', 'cet4-tea-culture', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(detail.passage.segments.length, 6)
  assert.ok(detail.passage.reference.includes('hometown of tea'))

  const draft = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'translation-draft', '--id', 'cet4-tea-culture', '--text', 'China is the hometown of tea.', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(draft.draft.wordCount, 6)

  const scored = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'translation-progress', '--id', 'cet4-tea-culture', '--score', '80', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(scored.progress.lastScore, 80)
  assert.equal(scored.progress.attempts, 1)

  const cleared = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'translation-draft', '--id', 'cet4-tea-culture', '--clear', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(cleared.draft.text, '')

  for (const extra of [['--score'], ['--score', ''], ['--score', 'abc']]) {
    assert.throws(
      () => execFileSync(process.execPath, [
        TOOL, 'translation-progress', '--id', 'cet4-tea-culture', ...extra, '--json',
      ], { encoding: 'utf8', stdio: 'pipe' }),
      (e) => /0–100/.test(String(e?.stderr || '')),
      `命令行应拒绝非法分数：${JSON.stringify(extra)}`,
    )
  }

  assert.throws(
    () => execFileSync(process.execPath, [TOOL, 'translation-passage', '--id', 'missing-passage', '--json'], {
      encoding: 'utf8', stdio: 'pipe',
    }),
    (e) => /翻译段落不存在/.test(String(e?.stderr || '')),
  )
})

test('宿主接口可读取翻译题库、保存草稿并写入自评分', async () => {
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

  const list = await call('GET', '/dsh-study/api/translation/passages?level=cet4&type=culture&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.total, 2)
  assert.ok(list.body.passages.every((item) => item.level === 'cet4' && item.type === 'culture'))

  const detail = await call('GET', '/dsh-study/api/translation/passage?id=cet4-tea-culture')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.passage.segments.length, 6)
  assert.ok(detail.body.passage.reference.length > 100)

  const missing = await call('GET', '/dsh-study/api/translation/passage?id=missing-passage')
  assert.equal(missing.status, 404)

  const draft = await call('POST', '/dsh-study/api/translation/draft', {
    id: 'cet4-tea-culture',
    text: 'China is the hometown of tea.',
  })
  assert.equal(draft.status, 200)
  assert.equal(draft.body.draft.wordCount, 6)

  const marked = await call('POST', '/dsh-study/api/translation/progress', {
    id: 'cet4-tea-culture', score: 90,
  })
  assert.equal(marked.body.progress.lastScore, 90)
  assert.equal(marked.body.progress.status, 'learning')

  const bad = await call('POST', '/dsh-study/api/translation/progress', { id: 'cet4-tea-culture', score: 101 })
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /0–100/)

  const stats = await call('GET', '/dsh-study/api/translation/stats')
  assert.equal(stats.body.catalog.total, 13)
  assert.equal(stats.body.stats.learning, 1)
  assert.equal(stats.body.stats.avgScore, 90)

  const wrongMethod = await call('GET', '/dsh-study/api/translation/progress')
  assert.equal(wrongMethod.status, 405)
})

test('客户端注册翻译面板并渲染原文、译文、参考与逐句拆解', async () => {
  resetFiles()
  const draftText = 'China is the hometown of tea and tea drinking dates back thousands of years.'
  translation.saveTranslationDraft('cet4-tea-culture', draftText)

  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'translation'"), '模块路由应包含 translation')
  assert.ok(code.includes('exports.TranslationPanel'), '应导出 TranslationPanel')
  assert.ok(code.includes('ds-trans-src'), '翻译面板应展示中文原文')
  assert.ok(code.includes('ds-trans-ref'), '翻译面板应展示参考译文')
  assert.ok(code.includes('ds-trans-seg'), '翻译面板应展示逐句拆解')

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
  assert.equal(typeof mod.TranslationPanel, 'function')
  assert.doesNotThrow(() => mod.TranslationPanel())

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

  const passage = translation.getTranslationPassage('cet4-tea-culture')
  const seedValues = [
    translation.translationCatalog(),
    translation.translationStats(),
    translation.listTranslationPassages({ pageSize: 200 }).passages,
    13,
    '', '', '', '',
    '', '',
    'cet4-tea-culture',
    passage,
    false, false,
    '', '', '', 0,
    draftText,
    true,
    '85',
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
  assert.doesNotThrow(() => { tree = seeded.TranslationPanel() })
  assert.equal(seedIndex, seedValues.length, '翻译面板的初始状态数量应与测试预置一致')

  const grids = findNodes(tree, 'ds-read')
  assert.equal(grids.length, 1, '翻译两栏网格应只有一个')
  assert.equal(grids[0].children.length, 2, '翻译网格应只包含左侧列表与右侧详情')
  assert.match(String(grids[0].children[0].props.className), /ds-read-list/)
  assert.match(String(grids[0].children[1].props.className), /ds-read-detail/)

  assert.equal(findNodes(tree, 'ds-trans-src').length, 1, '应渲染中文原文')
  assert.equal(findNodes(tree, 'ds-trans-ref').length, 1, '展开状态应渲染参考译文')
  assert.equal(findNodes(tree, 'ds-trans-seg').length, 6, '应渲染 6 句拆解')
  assert.equal(findNodes(tree, 'ds-trans-phrase').length, passage.phrases.length, '应渲染表达清单')
  assert.equal(findNodes(tree, 'ds-write-textarea').length, 1, '译文草稿编辑器应只有一个')
  assert.equal(findNodes(tree, 'ds-write-textarea')[0].props.value, draftText)
  assert.equal(findNodes(tree, 'ds-read-item').length, 13, '左侧应渲染 13 段翻译')
  assert.ok(findNodes(tree, 'ds-read-title').some((node) => node.children.includes(passage.title)))
})