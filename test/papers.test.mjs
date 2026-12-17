import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EventEmitter } from 'node:events'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-papers-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const PROGRESS_FILE = path.join(TMP, 'study', 'papers-progress.json')
const CUSTOM_FILE = path.join(TMP, 'study', 'papers-custom.json')
const IMPORT_FILE = path.join(TMP, 'import-papers.json')
const IMPORT_DIR = path.join(TMP, 'import-dir')
const TEMPLATE_FILE = path.join(TMP, 'template-papers.json')

const papers = await import('../lib/english/papers.js')

function resetPapers() {
  fs.rmSync(PROGRESS_FILE, { force: true })
  fs.rmSync(CUSTOM_FILE, { force: true })
  fs.rmSync(IMPORT_FILE, { force: true })
  fs.rmSync(TEMPLATE_FILE, { force: true })
  fs.rmSync(IMPORT_DIR, { recursive: true, force: true })
  papers.reloadPapers()
}

test('套题库结构完整：三级分类、十四套题、每套 12 道阅读题', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/papers.json'), 'utf8'))
  assert.deepEqual(raw.categories.map((item) => item.id), ['cet4', 'cet6', 'kaoyan'])
  assert.equal(raw.papers.length, 14)

  const ids = new Set()
  for (const paper of raw.papers) {
    assert.ok(paper.id && !ids.has(paper.id), `套题 id 重复：${paper.id}`)
    ids.add(paper.id)
    assert.ok(['cet4', 'cet6', 'kaoyan'].includes(paper.category))
    assert.ok(paper.title)
    assert.equal(paper.kind, 'mock')
    assert.equal(paper.source, '原创模拟')
    assert.ok(paper.duration >= 30)
    assert.ok(Array.isArray(paper.passageIds) && paper.passageIds.length === 3)
    assert.ok(paper.writing && paper.writing.prompt)
    assert.ok(paper.writing.sample, `${paper.id} 缺少写作范文`)
    assert.ok(paper.translation && paper.translation.prompt)
    assert.ok(paper.translation.reference, `${paper.id} 缺少参考译文`)
    assert.ok(paper.minutes && paper.minutes.writing && paper.minutes.reading && paper.minutes.translation)
  }

  const catalog = papers.papersCatalog()
  assert.equal(catalog.total, 14)
  assert.equal(catalog.questionTotal, 168)
  assert.deepEqual(
    Object.fromEntries(catalog.categories.map((item) => [item.id, item.count])),
    { cet4: 10, cet6: 2, kaoyan: 2 },
  )
  assert.match(catalog.notice, /原创模拟/)
  assert.match(catalog.notice, /paper-import/)

  for (const summary of papers.listPapers({ pageSize: 200 }).papers) {
    assert.equal(summary.passageCount, 3)
    assert.equal(summary.questionCount, 12)
    assert.equal(summary.status, 'new')
    assert.equal(summary.lastScore, null)
    assert.equal(summary.star, false)
  }
})

test('套题支持分类、状态、搜索与分页，详情包含写作 / 阅读 / 翻译', () => {
  resetPapers()

  const cet4 = papers.listPapers({ category: 'cet4', pageSize: 200 })
  assert.equal(cet4.total, 10)
  assert.ok(cet4.papers.every((item) => item.category === 'cet4' && item.categoryName === '四级套题'))

  const searched = papers.listPapers({ query: '校园与成长', pageSize: 200 })
  assert.deepEqual(searched.papers.map((item) => item.id), ['cet4-set-a'])

  const promptSearch = papers.listPapers({ query: 'collecting proposals', pageSize: 200 })
  assert.deepEqual(promptSearch.papers.map((item) => item.id), ['cet4-set-a'])

  const paged = papers.listPapers({ page: 2, pageSize: 5 })
  assert.equal(paged.total, 14)
  assert.equal(paged.page, 2)
  assert.equal(paged.pages, 3)
  assert.equal(paged.papers.length, 5)

  const detail = papers.getPaper('cet4-set-a')
  assert.equal(detail.title, '四级套题 A · 校园与成长')
  assert.equal(detail.categoryName, '四级套题')
  assert.equal(detail.passages.length, 3)
  assert.equal(detail.questionCount, 12)
  assert.equal(detail.writing.minutes, 30)
  assert.equal(detail.reading.minutes, 40)
  assert.equal(detail.translation.minutes, 10)
  assert.equal(detail.passages[0].id, 'cet4-library')
  assert.equal(detail.passages[0].questionCount, 4)
  assert.equal(detail.passages[0].progress, undefined, '引用阅读文章时不应把阅读进度混入套题')
  assert.equal(detail.progress.status, 'new')
  assert.equal(detail.progress.lastScore, null)
  assert.equal(papers.getPaper('missing-set'), null)
})

test('套题进度记录状态、收藏、分数与用时', () => {
  resetPapers()

  const first = papers.updatePaperProgress('cet4-set-a', { score: 50, duration: 2100 })
  assert.equal(first.status, 'learning')
  assert.equal(first.attempts, 1)
  assert.equal(first.lastScore, 50)
  assert.equal(first.bestScore, 50)
  assert.equal(first.lastDuration, 2100)

  const second = papers.updatePaperProgress('cet4-set-a', { score: 100, duration: 1800 })
  assert.equal(second.attempts, 2)
  assert.equal(second.lastScore, 100)
  assert.equal(second.bestScore, 100)
  assert.equal(second.lastDuration, 1800)

  const third = papers.updatePaperProgress('cet4-set-a', { score: 75 })
  assert.equal(third.bestScore, 100)
  assert.equal(third.lastScore, 75)

  let stats = papers.papersStats()
  assert.equal(stats.total, 14)
  assert.equal(stats.questions, 168)
  assert.equal(stats.new, 13)
  assert.equal(stats.learning, 1)
  assert.equal(stats.attempts, 3)
  assert.equal(stats.avgScore, 75)
  assert.equal(stats.bestScore, 100)

  papers.updatePaperProgress('cet4-set-a', { status: 'mastered', star: true })
  stats = papers.papersStats()
  assert.equal(stats.learning, 0)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)

  const detail = papers.getPaper('cet4-set-a')
  assert.equal(detail.progress.status, 'mastered')
  assert.equal(detail.progress.star, true)
  assert.equal(detail.progress.bestScore, 100)

  assert.deepEqual(
    papers.listPapers({ status: 'starred', pageSize: 200 }).papers.map((item) => item.id),
    ['cet4-set-a'],
  )
  assert.equal(papers.listPapers({ status: 'learning', pageSize: 200 }).total, 0)

  assert.throws(() => papers.updatePaperProgress('missing-set', { status: 'learning' }), /不存在/)
  assert.throws(() => papers.updatePaperProgress('cet4-set-a', { status: 'bad' }), /不合法/)
  assert.throws(() => papers.updatePaperProgress('cet4-set-a', {}), /没有要更新的字段/)
  assert.throws(() => papers.updatePaperProgress('cet4-set-a', { score: 101 }), /0–100/)
  assert.throws(() => papers.updatePaperProgress('cet4-set-a', { duration: -1 }), /非负/)
  assert.throws(() => papers.updatePaperProgress('cet4-set-a', { duration: 'abc' }), /非负/)
})

test('仅改状态或收藏不会写成 0 分，孤儿进度不污染统计', () => {
  resetPapers()

  const progress = papers.updatePaperProgress('cet6-set-b', { status: 'mastered', star: true })
  assert.equal(progress.lastScore, null)
  assert.equal(progress.attempts, 0)

  const detail = papers.getPaper('cet6-set-b')
  assert.equal(detail.progress.lastScore, null)
  assert.equal(detail.progress.attempts, 0)

  papers.reloadPapers()
  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({
    ghost: { status: 'mastered', star: true, attempts: 9, lastScore: 100 },
    'cet4-set-a': { status: 'learning', star: false, attempts: 0, lastScore: null },
  }, null, 2))

  const stats = papers.papersStats()
  assert.equal(stats.total, 14)
  assert.equal(stats.new, 13)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.starred, 0)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)
  assert.equal(papers.getPaper('ghost'), null)
})

function customPayload() {
  return {
    categories: [{ id: 'real-cet4', name: '四级真题（自备）' }],
    papers: [{
      id: 'custom-real-set',
      category: 'real-cet4',
      title: '自备四级真题 2024 年 6 月',
      kind: 'real',
      year: 2024,
      month: 6,
      duration: 90,
      passages: [{
        id: 'custom-real-p1',
        title: 'A Short Test Passage',
        topic: '测试',
        paragraphs: ['This is a short passage used by the paper import test. It contains enough words to be counted.'],
        questions: [{
          id: 'q1',
          type: 'detail',
          typeName: '细节理解',
          stem: 'What is this passage for?',
          options: ['A test', 'A novel', 'A poem'],
          answer: 0,
          explain: '文中说明这是测试用文章。',
        }],
      }],
      writing: { prompt: 'Write a short essay about testing.', sample: 'Testing matters.', tips: ['写三段'] },
      translation: { prompt: '把这句话翻译成英文。', reference: 'Translate this sentence into English.', tips: ['注意时态'] },
    }],
  }
}

test('可导入本地套题 JSON，并在校验失败时恢复原数据', () => {
  resetPapers()
  fs.mkdirSync(path.dirname(IMPORT_FILE), { recursive: true })

  fs.writeFileSync(IMPORT_FILE, JSON.stringify(customPayload(), null, 2))
  const result = papers.importPapers(IMPORT_FILE)
  assert.equal(result.added, 1)
  assert.equal(result.replaced, 0)
  assert.ok(fs.existsSync(CUSTOM_FILE))

  const catalog = papers.papersCatalog()
  assert.equal(catalog.total, 15)
  assert.equal(catalog.custom.count, 1)
  assert.deepEqual(
    catalog.categories.map((item) => item.id),
    ['cet4', 'cet6', 'kaoyan', 'real-cet4'],
  )

  const imported = papers.getPaper('custom-real-set')
  assert.equal(imported.categoryName, '四级真题（自备）')
  assert.equal(imported.passageCount, 1)
  assert.equal(imported.questionCount, 1)
  assert.equal(imported.writing.sample, 'Testing matters.')
  assert.equal(imported.translation.reference, 'Translate this sentence into English.')
  assert.equal(imported.origin, 'custom')
  assert.equal(imported.progress.status, 'new')

  // 重复导入同一 id 应覆盖而不是新增。
  fs.writeFileSync(IMPORT_FILE, JSON.stringify(customPayload(), null, 2))
  const again = papers.importPapers(IMPORT_FILE)
  assert.equal(again.added, 0)
  assert.equal(again.replaced, 1)
  assert.equal(papers.papersCatalog().total, 15)

  // 引用不存在的阅读文章，校验失败后应恢复成上一份可用的数据。
  const bad = customPayload()
  bad.papers[0].id = 'broken-set'
  bad.papers[0].passages = undefined
  bad.papers[0].passageIds = ['missing-passage']
  fs.writeFileSync(IMPORT_FILE, JSON.stringify(bad, null, 2))
  assert.throws(() => papers.importPapers(IMPORT_FILE), /已恢复原数据/)

  const after = papers.papersCatalog()
  assert.equal(after.total, 15)
  assert.equal(after.custom.count, 1)
  assert.equal(after.custom.error, '')
  assert.ok(papers.getPaper('custom-real-set'))
  assert.equal(papers.getPaper('broken-set'), null)

  const empty = path.join(TMP, 'empty-papers.json')
  fs.writeFileSync(empty, JSON.stringify({ papers: [] }))
  assert.throws(() => papers.importPapers(empty), /没有套题/)
  assert.throws(() => papers.importPapers(''), /请提供/)
  assert.throws(() => papers.importPapers(path.join(TMP, 'missing-file.json')), /导入路径不存在/)

  // 目录导入：把多份 JSON 合并成一次导入，适合按年份存放真题。
  fs.mkdirSync(IMPORT_DIR, { recursive: true })
  const dirA = customPayload()
  dirA.papers[0].id = 'dir-a'
  dirA.papers[0].title = '目录套题 A'
  const dirB = customPayload()
  dirB.papers[0].id = 'dir-b'
  dirB.papers[0].title = '目录套题 B'
  fs.writeFileSync(path.join(IMPORT_DIR, '01-a.json'), JSON.stringify(dirA, null, 2))
  fs.writeFileSync(path.join(IMPORT_DIR, '02-b.json'), JSON.stringify(dirB, null, 2))

  const dirResult = papers.importPapers(IMPORT_DIR)
  assert.equal(dirResult.files, 2)
  assert.equal(dirResult.added, 2)
  assert.equal(dirResult.total, 17)
  assert.equal(papers.getPaper('dir-a').title, '目录套题 A')
  assert.equal(papers.getPaper('dir-b').title, '目录套题 B')

  const emptyDir = path.join(IMPORT_DIR, 'empty')
  fs.mkdirSync(emptyDir, { recursive: true })
  assert.throws(() => papers.importPapers(emptyDir), /没有 JSON 文件/)
})

test('命令行支持套题查询、进度与导入', async () => {
  resetPapers()
  const { execFileSync } = await import('node:child_process')
  const TOOL = path.join(ROOT, 'tools', 'study.mjs')

  const stats = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-stats', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(stats.catalog.total, 14)
  assert.equal(stats.catalog.questionTotal, 168)

  const list = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-list', '--category', 'cet6', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(list.total, 2)
  assert.ok(list.papers.every((item) => item.category === 'cet6'))

  const detail = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-get', '--id', 'cet4-set-b', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(detail.paper.passageCount, 3)
  assert.equal(detail.paper.questionCount, 12)
  assert.ok(detail.paper.writing.prompt)
  assert.ok(detail.paper.translation.prompt)

  const ok = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-progress', '--id', 'cet4-set-b', '--score', '75', '--duration', '2100', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(ok.progress.lastScore, 75)
  assert.equal(ok.progress.lastDuration, 2100)
  assert.equal(ok.progress.attempts, 1)

  const starred = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-progress', '--id', 'cet4-set-b', '--star', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(starred.progress.star, true)
  assert.equal(starred.progress.lastScore, 75)

  assert.throws(
    () => execFileSync(process.execPath, [
      TOOL, 'paper-progress', '--id', 'cet4-set-b', '--score', '101', '--json',
    ], { encoding: 'utf8', stdio: 'pipe' }),
    (e) => /0–100/.test(String(e?.stderr || '')),
  )

  assert.throws(
    () => execFileSync(process.execPath, [
      TOOL, 'paper-get', '--id', 'missing-set', '--json',
    ], { encoding: 'utf8', stdio: 'pipe' }),
    (e) => /套题不存在/.test(String(e?.stderr || '')),
  )

  fs.mkdirSync(path.dirname(IMPORT_FILE), { recursive: true })
  fs.writeFileSync(IMPORT_FILE, JSON.stringify(customPayload(), null, 2))
  const imported = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-import', '--file', IMPORT_FILE, '--json',
  ], { encoding: 'utf8' }))
  assert.equal(imported.added, 1)
  assert.equal(imported.total, 15)

  const afterImport = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-list', '--q', '自备四级真题', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(afterImport.total, 1)
  assert.equal(afterImport.papers[0].id, 'custom-real-set')

  const finalStats = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-stats', '--json',
  ], { encoding: 'utf8' }))
  assert.equal(finalStats.stats.attempts, 1)
  assert.equal(finalStats.catalog.custom.count, 1)

  const template = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-template', '--out', TEMPLATE_FILE, '--json',
  ], { encoding: 'utf8' }))
  assert.equal(template.ok, true)
  assert.equal(template.path, TEMPLATE_FILE)
  assert.ok(fs.existsSync(TEMPLATE_FILE))

  const templateImport = JSON.parse(execFileSync(process.execPath, [
    TOOL, 'paper-import', '--file', TEMPLATE_FILE, '--json',
  ], { encoding: 'utf8' }))
  assert.equal(templateImport.added, 1)
  assert.equal(templateImport.total, 16)

  const realPaper = papers.getPaper('cet4-2024-06')
  assert.equal(realPaper.kind, 'real')
  assert.equal(realPaper.categoryName, '四级真题（自备）')
  assert.equal(realPaper.writing.minutes, 30)
  assert.equal(realPaper.reading.minutes, 40)
  assert.equal(realPaper.translation.minutes, 30)
  assert.equal(realPaper.questionCount, 2)
  assert.equal(realPaper.passages[0].questions[0].answer, 0)
})

test('宿主接口可读取套题、写入分数并返回统计', async () => {
  resetPapers()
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

  const list = await call('GET', '/dsh-study/api/papers/list?category=kaoyan&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.ok, true)
  assert.equal(list.body.total, 2)
  assert.ok(list.body.papers.every((item) => item.category === 'kaoyan'))

  const detail = await call('GET', '/dsh-study/api/papers/paper?id=cet4-set-a')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.paper.questionCount, 12)
  assert.equal(detail.body.paper.writing.minutes, 30)

  const missing = await call('GET', '/dsh-study/api/papers/paper?id=missing-set')
  assert.equal(missing.status, 404)
  assert.equal(missing.body.ok, false)

  const marked = await call('POST', '/dsh-study/api/papers/progress', {
    id: 'cet4-set-a', score: 50, duration: 2400,
  })
  assert.equal(marked.status, 200)
  assert.equal(marked.body.progress.status, 'learning')
  assert.equal(marked.body.progress.lastScore, 50)
  assert.equal(marked.body.progress.lastDuration, 2400)
  assert.ok(marked.body.stats.attempts >= 1)

  const starred = await call('POST', '/dsh-study/api/papers/progress', { id: 'cet4-set-a', star: true })
  assert.equal(starred.body.progress.star, true)
  assert.equal(starred.body.progress.lastScore, 50)

  const badScore = await call('POST', '/dsh-study/api/papers/progress', { id: 'cet4-set-a', score: 101 })
  assert.equal(badScore.status, 400)
  assert.match(badScore.body.error, /0–100/)

  const stats = await call('GET', '/dsh-study/api/papers/stats')
  assert.equal(stats.body.catalog.total, 14)
  assert.equal(stats.body.stats.learning, 1)
  assert.equal(stats.body.stats.avgScore, 50)

  const wrongMethod = await call('GET', '/dsh-study/api/papers/progress')
  assert.equal(wrongMethod.status, 405)
})

test('客户端注册套题面板并导出组件', async () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(/moduleId\s*===\s*.papers./.test(code), '模块路由应包含 papers')
  assert.ok(/h\(.div.,\s*\{\s*className:\s*.ds-col.\s*\},\s*h\(ReadingPanel\),\s*h\(MistakeReviewCard,\s*\{\s*moduleId:\s*.reading.\s*\}\)\)/.test(code), '阅读分支应内嵌错题回顾卡片')
  assert.ok(/h\(.div.,\s*\{\s*className:\s*.ds-col.\s*\},\s*h\(PapersPanel\),\s*h\(MistakeReviewCard,\s*\{\s*moduleId:\s*.papers.\s*\}\)\)/.test(code), '套题分支应内嵌错题回顾卡片')
  assert.ok(/PapersPanel/.test(code), '应导出 PapersPanel')
  assert.ok(code.includes('ds-paper-timerbar'), '套题面板应提供整卷计时')
  assert.ok(code.includes('ds-paper-section'), '套题面板应分区展示写作 / 阅读 / 翻译')
  assert.ok(code.includes('paper-import'), '套题面板应在提示中说明导入方式')

  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load(entry) {
        captured = entry
        return entry
      },
    },
  }
  await import('../client.js?papers-test')
  assert.ok(captured, 'client.js 应该通过 ModuleLoader 注册')
  assert.equal(captured.id, 'dsh-study')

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
  assert.equal(typeof mod.PapersPanel, 'function')
  assert.doesNotThrow(() => mod.PapersPanel())

  // 用预置状态渲染完整套题，覆盖计时、写作 / 阅读 / 翻译与交卷得分分支。
  const fullPaper = papers.getPaper('cet4-set-a')
  const answers = {}
  for (const passage of fullPaper.passages) {
    for (const question of passage.questions) answers[`${passage.id}:${question.id}`] = question.answer
  }
  const seedValues = [
    papers.papersCatalog(),
    papers.papersStats(),
    papers.listPapers({ pageSize: 200 }).papers,
    6,
    '', '', '', '',
    'cet4-set-a',
    fullPaper,
    false, false,
    '', '', '', 0,
    answers,
    true,
    100,
    true,
    40,
    { writing: true, translation: true },
    'large',
  ]
  let seedIndex = 0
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
    if (Array.isArray(node)) {
      node.forEach((child) => findNodes(child, className, out))
      return out
    }
    const classes = String(node.props?.className || '').split(/\s+/)
    if (classes.includes(className)) out.push(node)
    node.children.forEach((child) => findNodes(child, className, out))
    return out
  }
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
  assert.doesNotThrow(() => { tree = seeded.PapersPanel() })
  assert.equal(seedIndex, seedValues.length, '套题面板的初始状态数量应与测试预置一致')

  // 回归：右侧详情卡必须留在两栏网格内，不能掉到列表下方。
  const grids = findNodes(tree, 'ds-paper')
  assert.equal(grids.length, 1, '套题两栏网格应只有一个')
  const grid = grids[0]
  assert.equal(grid.children.length, 2, '套题网格应只包含左侧列表和右侧详情两张卡片')
  assert.match(String(grid.children[0].props.className), /ds-paper-list/)
  assert.match(String(grid.children[1].props.className), /ds-paper-detail/)
  const details = findNodes(tree, 'ds-paper-detail')
  assert.equal(details.length, 1, '套题详情卡应只有一张')
  assert.ok(findNodes(grid, 'ds-paper-detail').includes(details[0]), '详情卡必须在两栏网格内')
  assert.equal(findNodes(grid.children[1], 'ds-read-q').length, 12, '右侧详情应渲染 12 道阅读题')
})