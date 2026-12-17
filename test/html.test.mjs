import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-html-test-'))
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

test('HTML 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(
    subject.modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /HTML/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'html'), null)
})

test('HTML 系统学习数据完整：12 章 / 36 节', () => {
  const stats = cdb.htmldbStats()
  assert.equal(stats.basics.chapters, 12)
  assert.equal(stats.basics.sections, 36)
  assert.equal(stats.basics.knowledge, 144)
  assert.equal(stats.basics.exercises, 72)
  assert.equal(stats.basics.points, 252)

  const chapters = cdb.listHtmlChapters()
  assert.equal(chapters.length, 12)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 12)

  for (const item of chapters) {
    const chapter = cdb.getHtmlChapter(item.id)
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

  const form = cdb.listHtmlChapters({ query: '表单' })
  assert.ok(form.some((item) => item.id === 'html-forms'))

  const links = cdb.getHtmlChapter('html-links')
  assert.ok(links)
  assert.equal(links.sections.length, 3)
  assert.equal(cdb.getHtmlChapter('missing'), null)
})

test('HTML 每章都有知识框架、考点与足量知识点', () => {
  const summaries = cdb.listHtmlChapters()
  assert.equal(summaries.length, 12)
  for (const summary of summaries) {
    assert.ok(summary.outline.length >= 4, `${summary.title} 缺少知识框架`)
    assert.ok(summary.examPoints.length >= 4, `${summary.title} 缺少常见考点`)
    assert.ok(summary.knowledgeCount >= summary.sectionCount * 3, `${summary.title} 知识点不足`)
    assert.ok(summary.pointCount >= summary.sectionCount * 6, `${summary.title} 知识要点不足`)
    assert.ok(summary.exerciseCount >= summary.sectionCount, `${summary.title} 练习不足`)

    const chapter = cdb.getHtmlChapter(summary.id)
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

test('HTML 题目每题只对应一个知识点，难度筛选与搜索可用', () => {
  const stats = cdb.htmldbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 8, 简单: 8, 中等: 8 })

  const all = cdb.listHtmlProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  const chapterIds = new Set(cdb.listHtmlChapters().map((item) => item.id))
  for (const item of all.problems) {
    const problem = cdb.getHtmlProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.equal(typeof problem.knowledge, 'string')
    assert.ok(problem.knowledge, `${item.id} 应有 knowledge`)
    assert.ok(chapterIds.has(problem.knowledge), `${item.id} 的 knowledge 应来自系统学习目录`)
    assert.ok(problem.knowledgeName, `${item.id} 应有 knowledgeName`)
    assert.ok(problem.code.trim().length > 0, `${item.id} 应有参考代码`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listHtmlProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listHtmlProblems({ query: '表格', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('表格')))

  const byTag = cdb.listHtmlProblems({ tag: '可访问性', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('可访问性')))

  const byKnowledge = cdb.listHtmlProblems({ knowledge: 'html-lists', pageSize: 200 })
  assert.equal(byKnowledge.total, 2)
  assert.ok(byKnowledge.problems.every((item) => item.knowledge === 'html-lists'))
})

test('HTML 知识点分类与系统学习章节一一对应', () => {
  const points = cdb.listHtmlKnowledgePoints()
  assert.equal(points.length, 12)
  assert.equal(new Set(points.map((item) => item.id)).size, 12)
  assert.equal(points.reduce((sum, item) => sum + item.count, 0), 24)
  assert.ok(points.every((item) => item.id !== 'other'))
  assert.ok(points.every((item) => item.count === 2))
  assert.ok(points.every((item) => item.name && item.title && item.name !== item.title))
})

test('HTML 练习进度独立存储，不影响其他语言', () => {
  cdb.updateHtmlProblemProgress('html-skeleton', { status: 'done', star: true })
  const stats = cdb.htmldbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getHtmlProblem('html-skeleton')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.cppdbStats().problems.done, 0)
  assert.equal(cdb.pydbStats().problems.done, 0)
  assert.equal(cdb.javadbStats().problems.done, 0)
  assert.equal(cdb.godbStats().problems.done, 0)
  assert.equal(cdb.mysqldbStats().problems.done, 0)

  cdb.updateHtmlProblemProgress('html-skeleton', { status: 'todo', star: false })
  problem = cdb.getHtmlProblem('html-skeleton')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readHtmlProgress()['html-skeleton'], undefined)

  assert.throws(() => cdb.updateHtmlProblemProgress('html-skeleton', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateHtmlProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('HTML 标签速查按分类分组并可筛选', () => {
  const stats = cdb.htmldbStats()
  assert.equal(stats.library.headers, 8)
  assert.equal(stats.library.functions, 48)

  const headers = cdb.listHtmlHeaders()
  assert.equal(headers.length, 8)
  assert.deepEqual(
    headers.map((item) => item.id),
    ['document', 'text', 'links', 'media', 'lists', 'forms', 'semantic', 'a11y'],
  )
  assert.ok(headers.every((item) => item.count === 6))

  const media = cdb.listHtmlFunctions({ header: 'media', pageSize: 200 })
  assert.equal(media.total, 6)
  assert.ok(media.functions.every((item) => item.headerId === 'media'))

  const search = cdb.listHtmlFunctions({ query: 'srcset', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getHtmlFunction('srcset', 'media')
  assert.ok(fn)
  assert.equal(fn.headerId, 'media')
  assert.match(fn.prototype, /srcset/)
  assert.equal(cdb.getHtmlFunction('srcset', 'text'), null)
  assert.equal(cdb.getHtmlFunction('missing'), null)
})

test('命令行入口可查询 HTML 数据库并更新题目进度', () => {
  const stats = cli('html-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 12)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 48)

  const chapter = cli('html-chapter', '--id', 'html-lists')
  assert.equal(chapter.chapter.id, 'html-lists')
  assert.ok(chapter.chapter.sections.length > 0)

  const problems = cli('html-problems', '--knowledge', 'html-lists')
  assert.equal(problems.total, 2)
  assert.ok(problems.problems.every((item) => item.knowledgeName === '列表、表格与分组'))

  const problem = cli('html-problem', '--id', 'html-table-span')
  assert.equal(problem.problem.id, 'html-table-span')
  assert.match(problem.problem.code, /colspan/)
  assert.equal(problem.problem.knowledgeName, '列表、表格与分组')

  const fn = cli('html-function', '--name', 'srcset', '--header', 'media')
  assert.equal(fn.function.name, 'srcset')

  const marked = cli('html-progress', '--id', 'html-skeleton', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('html-progress', '--id', 'html-skeleton', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 HTML 数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/htmldb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 12)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/htmldb/chapters?q=%E8%A1%A8%E5%8D%95')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'html-forms'))

  const chapter = await call('GET', '/dsh-study/api/htmldb/chapter?id=html-lists')
  assert.equal(chapter.body.chapter.id, 'html-lists')

  const problems = await call('GET', '/dsh-study/api/htmldb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)
  assert.equal(problems.body.knowledgePoints.length, 12)

  const byKnowledge = await call('GET', '/dsh-study/api/htmldb/problems?knowledge=html-lists')
  assert.equal(byKnowledge.body.total, 2)

  const problem = await call('GET', '/dsh-study/api/htmldb/problem?id=html-table-span')
  assert.match(problem.body.problem.code, /colspan/)

  const headers = await call('GET', '/dsh-study/api/htmldb/headers')
  assert.equal(headers.body.headers.length, 8)

  const functions = await call('GET', '/dsh-study/api/htmldb/functions?q=srcset')
  assert.ok(functions.body.functions.some((item) => item.name === 'srcset'))

  const fn = await call('GET', '/dsh-study/api/htmldb/function?name=srcset&header=media')
  assert.equal(fn.body.function.name, 'srcset')

  const marked = await call('POST', '/dsh-study/api/htmldb/problem/progress', { id: 'html-skeleton', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/htmldb/problem/progress', { id: 'html-skeleton', status: 'todo' })
})

test('客户端注册 HTML 面板', async () => {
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
  assert.equal(typeof mod.HtmlLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.HtmlLanguagePanel({ moduleId: 'html' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.HtmlLanguagePanel({ moduleId: 'html', initialTab: tab }))
  }
})