import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-css-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const TOOL = path.join(ROOT, 'tools', 'study.mjs')

const subjects = await import('../lib/core/subjects.js')
const cdb = await import('../lib/computer/cdb.js')

function cli(...args) {
  const out = execFileSync(process.execPath, [TOOL, ...args, '--json'], {
    encoding: 'utf8',
    env: { ...process.env, DSH_HOME: TMP },
  })
  return JSON.parse(out)
}

test('CSS 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(
    subject.modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /CSS/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'css'), null)
})

test('CSS 系统学习数据完整：12 章 / 36 节', () => {
  const stats = cdb.cssdbStats()
  assert.equal(stats.basics.chapters, 12)
  assert.equal(stats.basics.sections, 36)
  assert.equal(stats.basics.knowledge, 144)
  assert.equal(stats.basics.exercises, 72)
  assert.equal(stats.basics.points, 252)

  const chapters = cdb.listCssChapters()
  assert.equal(chapters.length, 12)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 12)

  for (const item of chapters) {
    const chapter = cdb.getCssChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.ok(section.knowledge.length > 0, `${section.title} 的知识点不能为空`)
      assert.ok(section.pitfalls.length > 0, `${section.title} 的易错点不能为空`)
      assert.equal(typeof section.code, 'string')
      assert.ok(section.code.trim().length > 0, `${section.title} 的示例代码不能为空`)
    }
  }

  const layout = cdb.listCssChapters({ query: '布局' })
  assert.ok(layout.some((item) => item.id === 'css-flex'))

  const flex = cdb.getCssChapter('css-flex')
  assert.ok(flex)
  assert.equal(flex.sections.length, 3)
  assert.equal(cdb.getCssChapter('missing'), null)
})

test('CSS 每章都有知识框架、考点与足量知识点', () => {
  const summaries = cdb.listCssChapters()
  assert.equal(summaries.length, 12)
  for (const summary of summaries) {
    assert.ok(summary.outline.length >= 4, `${summary.title} 缺少知识框架`)
    assert.ok(summary.examPoints.length >= 4, `${summary.title} 缺少常见考点`)
    assert.ok(summary.knowledgeCount >= summary.sectionCount * 3, `${summary.title} 知识点不足`)
    assert.ok(summary.pointCount >= summary.sectionCount * 6, `${summary.title} 知识要点不足`)
    assert.ok(summary.exerciseCount >= summary.sectionCount, `${summary.title} 练习不足`)

    const chapter = cdb.getCssChapter(summary.id)
    assert.equal(chapter.sections.length, summary.sectionCount)
    assert.deepEqual(chapter.outline, summary.outline)
    assert.deepEqual(chapter.examPoints, summary.examPoints)
    for (const section of chapter.sections) {
      assert.ok(section.knowledge.length >= 3, `${summary.title} / ${section.title} 知识点不足`)
      assert.ok(section.pitfalls.length >= 2, `${summary.title} / ${section.title} 易错点不足`)
      assert.ok(section.exercises.length >= 1, `${summary.title} / ${section.title} 练习不足`)
    }
  }
})

test('CSS 题目每题只对应一个知识点，难度筛选与搜索可用', () => {
  const stats = cdb.cssdbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 8, 简单: 8, 中等: 8 })

  const all = cdb.listCssProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  const chapterIds = new Set(cdb.listCssChapters().map((item) => item.id))
  for (const item of all.problems) {
    const problem = cdb.getCssProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.equal(typeof problem.knowledge, 'string')
    assert.ok(problem.knowledge, `${item.id} 应有 knowledge`)
    assert.ok(chapterIds.has(problem.knowledge), `${item.id} 的 knowledge 应来自系统学习目录`)
    assert.ok(problem.knowledgeName, `${item.id} 应有 knowledgeName`)
    assert.ok(problem.code.trim().length > 0, `${item.id} 应有参考代码`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listCssProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listCssProblems({ query: '居中', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('居中')))

  const byTag = cdb.listCssProblems({ tag: 'flex', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('flex')))

  const byKnowledge = cdb.listCssProblems({ knowledge: 'css-flex', pageSize: 200 })
  assert.equal(byKnowledge.total, 2)
  assert.ok(byKnowledge.problems.every((item) => item.knowledge === 'css-flex'))
})

test('CSS 知识点分类与系统学习章节一一对应', () => {
  const points = cdb.listCssKnowledgePoints()
  assert.equal(points.length, 12)
  assert.equal(new Set(points.map((item) => item.id)).size, 12)
  assert.equal(points.reduce((sum, item) => sum + item.count, 0), 24)
  assert.ok(points.every((item) => item.id !== 'other'))
  assert.ok(points.every((item) => item.count === 2))
  assert.ok(points.every((item) => item.name && item.title && item.name !== item.title))
})

test('CSS 练习进度独立存储，不影响其他语言', () => {
  cdb.updateCssProblemProgress('css-flex-center', { status: 'done', star: true })
  const stats = cdb.cssdbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getCssProblem('css-flex-center')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.cppdbStats().problems.done, 0)
  assert.equal(cdb.pydbStats().problems.done, 0)
  assert.equal(cdb.javadbStats().problems.done, 0)
  assert.equal(cdb.godbStats().problems.done, 0)
  assert.equal(cdb.mysqldbStats().problems.done, 0)
  assert.equal(cdb.htmldbStats().problems.done, 0)

  cdb.updateCssProblemProgress('css-flex-center', { status: 'todo', star: false })
  problem = cdb.getCssProblem('css-flex-center')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readCssProgress()['css-flex-center'], undefined)

  assert.throws(() => cdb.updateCssProblemProgress('css-flex-center', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateCssProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('CSS 属性速查按分类分组并可筛选', () => {
  const stats = cdb.cssdbStats()
  assert.equal(stats.library.headers, 8)
  assert.equal(stats.library.functions, 48)

  const headers = cdb.listCssHeaders()
  assert.equal(headers.length, 8)
  assert.deepEqual(
    headers.map((item) => item.id),
    ['syntax', 'selectors', 'box', 'color', 'typography', 'layout', 'motion', 'modern'],
  )
  assert.ok(headers.every((item) => item.count === 6))

  const color = cdb.listCssFunctions({ header: 'color', pageSize: 200 })
  assert.equal(color.total, 6)
  assert.ok(color.functions.every((item) => item.headerId === 'color'))

  const search = cdb.listCssFunctions({ query: '渐变', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getCssFunction('linear-gradient', 'color')
  assert.ok(fn)
  assert.equal(fn.headerId, 'color')
  assert.match(fn.prototype, /linear-gradient/)
  assert.equal(cdb.getCssFunction('linear-gradient', 'box'), null)
  assert.equal(cdb.getCssFunction('missing'), null)
})

test('命令行入口可查询 CSS 数据库并更新题目进度', () => {
  const stats = cli('css-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 12)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 48)

  const chapter = cli('css-chapter', '--id', 'css-flex')
  assert.equal(chapter.chapter.id, 'css-flex')
  assert.ok(chapter.chapter.sections.length > 0)

  const problems = cli('css-problems', '--knowledge', 'css-flex')
  assert.equal(problems.total, 2)
  assert.ok(problems.problems.every((item) => item.knowledgeName === 'Flexbox 布局'))

  const problem = cli('css-problem', '--id', 'css-flex-center')
  assert.equal(problem.problem.id, 'css-flex-center')
  assert.match(problem.problem.code, /display: flex/)
  assert.equal(problem.problem.knowledgeName, 'Flexbox 布局')

  const fn = cli('css-function', '--name', 'linear-gradient', '--header', 'color')
  assert.equal(fn.function.name, 'linear-gradient')

  const marked = cli('css-progress', '--id', 'css-flex-center', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('css-progress', '--id', 'css-flex-center', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 CSS 数据库', async () => {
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
    if (body !== undefined) req.headers['content-type'] = 'application/json'
    const res = {
      statusCode: 200,
      headers: {},
      writeHead(code, headers) { this.statusCode = code; Object.assign(this.headers, headers || {}) },
      end(raw) {
        try { resolve({ status: this.statusCode, body: raw ? JSON.parse(raw) : null }) } catch (e) { reject(e) }
      },
      destroy() {},
    }
    const handler = routes.get(url.split('?')[0])
    assert.ok(handler, `路由未注册：${url}`)
    Promise.resolve(handler(req, res)).catch(reject)
    if (body !== undefined) {
      req.emit('data', Buffer.from(JSON.stringify(body)))
      req.emit('end')
    }
  })

  const stats = await call('GET', '/dsh-study/api/cssdb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 12)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/cssdb/chapters?q=%E5%B8%83%E5%B1%80')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'css-flex'))

  const chapter = await call('GET', '/dsh-study/api/cssdb/chapter?id=css-flex')
  assert.equal(chapter.body.chapter.id, 'css-flex')

  const problems = await call('GET', '/dsh-study/api/cssdb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)
  assert.equal(problems.body.knowledgePoints.length, 12)

  const byKnowledge = await call('GET', '/dsh-study/api/cssdb/problems?knowledge=css-flex')
  assert.equal(byKnowledge.body.total, 2)

  const problem = await call('GET', '/dsh-study/api/cssdb/problem?id=css-flex-center')
  assert.match(problem.body.problem.code, /display: flex/)

  const headers = await call('GET', '/dsh-study/api/cssdb/headers')
  assert.equal(headers.body.headers.length, 8)

  const functions = await call('GET', '/dsh-study/api/cssdb/functions?q=%E6%B8%90%E5%8F%98')
  assert.ok(functions.body.functions.some((item) => item.name === 'linear-gradient'))

  const fn = await call('GET', '/dsh-study/api/cssdb/function?name=linear-gradient&header=color')
  assert.equal(fn.body.function.name, 'linear-gradient')

  const marked = await call('POST', '/dsh-study/api/cssdb/problem/progress', { id: 'css-flex-center', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/cssdb/problem/progress', { id: 'css-flex-center', status: 'todo' })
})

test('客户端注册 CSS 面板', async () => {
  let captured = null
  globalThis.window = { __ModuleLoader__: { load: (def) => { captured = def } } }
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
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
  assert.equal(typeof mod.CssLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.CssLanguagePanel({ moduleId: 'css' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.CssLanguagePanel({ moduleId: 'css', initialTab: tab }))
  }
})
