import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-mysqldb-test-'))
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

test('MySQL 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(
    subject.modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /MySQL/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'mysql'), null)
})

test('MySQL 系统学习数据完整：12 章 / 36 节', () => {
  const stats = cdb.mysqldbStats()
  assert.equal(stats.basics.chapters, 12)
  assert.equal(stats.basics.sections, 36)
  assert.equal(stats.basics.knowledge, 144)
  assert.equal(stats.basics.exercises, 72)
  assert.equal(stats.basics.points, 252)

  const chapters = cdb.listMysqlChapters()
  assert.equal(chapters.length, 12)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 12)

  for (const item of chapters) {
    const chapter = cdb.getMysqlChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.ok(section.knowledge.length > 0, `${section.title} 的知识点不能为空`)
      assert.ok(section.pitfalls.length > 0, `${section.title} 的易错点不能为空`)
      assert.equal(typeof section.code, 'string')
      assert.ok(section.code.trim().length > 0, `${section.title} 的示例 SQL 不能为空`)
    }
  }

  const index = cdb.listMysqlChapters({ query: '索引' })
  assert.ok(index.some((item) => item.id === 'mysql-index'))

  const transaction = cdb.getMysqlChapter('mysql-transaction')
  assert.ok(transaction)
  assert.equal(transaction.sections.length, 3)
  assert.equal(cdb.getMysqlChapter('missing'), null)
})

test('MySQL 题目每题只对应一个知识点，难度筛选与搜索可用', () => {
  const stats = cdb.mysqldbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 8, 简单: 8, 中等: 8 })

  const all = cdb.listMysqlProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  const chapterIds = new Set(cdb.listMysqlChapters().map((item) => item.id))
  for (const item of all.problems) {
    const problem = cdb.getMysqlProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.equal(typeof problem.knowledge, 'string')
    assert.ok(problem.knowledge, `${item.id} 应有 knowledge`)
    assert.ok(chapterIds.has(problem.knowledge), `${item.id} 的 knowledge 应来自系统学习目录`)
    assert.ok(problem.knowledgeName, `${item.id} 应有 knowledgeName`)
    assert.ok(problem.code.trim().length > 0, `${item.id} 应有参考 SQL`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listMysqlProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listMysqlProblems({ query: '索引', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('索引')))

  const byTag = cdb.listMysqlProblems({ tag: 'EXPLAIN', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('EXPLAIN')))

  const byKnowledge = cdb.listMysqlProblems({ knowledge: 'mysql-index', pageSize: 200 })
  assert.equal(byKnowledge.total, 2)
  assert.ok(byKnowledge.problems.every((item) => item.knowledge === 'mysql-index'))
})

test('MySQL 知识点分类与系统学习章节一一对应', () => {
  const points = cdb.listMysqlKnowledgePoints()
  assert.equal(points.length, 12)
  assert.equal(new Set(points.map((item) => item.id)).size, 12)
  assert.equal(points.reduce((sum, item) => sum + item.count, 0), 24)
  assert.ok(points.every((item) => item.id !== 'other'))
  assert.ok(points.every((item) => item.count === 2))
  assert.ok(points.every((item) => item.name && item.title && item.name !== item.title))
})

test('MySQL 题目进度独立存储，不影响其他语言', () => {
  cdb.updateMysqlProblemProgress('my-version', { status: 'done', star: true })
  const stats = cdb.mysqldbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getMysqlProblem('my-version')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.cppdbStats().problems.done, 0)
  assert.equal(cdb.pydbStats().problems.done, 0)
  assert.equal(cdb.javadbStats().problems.done, 0)
  assert.equal(cdb.godbStats().problems.done, 0)

  cdb.updateMysqlProblemProgress('my-version', { status: 'todo', star: false })
  problem = cdb.getMysqlProblem('my-version')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readMysqlProgress()['my-version'], undefined)

  assert.throws(() => cdb.updateMysqlProblemProgress('my-version', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateMysqlProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('MySQL 语法速查按分类分组并可筛选', () => {
  const stats = cdb.mysqldbStats()
  assert.equal(stats.library.headers, 8)
  assert.equal(stats.library.functions, 48)

  const headers = cdb.listMysqlHeaders()
  assert.equal(headers.length, 8)
  assert.deepEqual(
    headers.map((item) => item.id),
    ['query', 'join', 'aggregate', 'string', 'datetime', 'json', 'ddl', 'ops'],
  )
  assert.ok(headers.every((item) => item.count === 6))

  const ops = cdb.listMysqlFunctions({ header: 'ops', pageSize: 200 })
  assert.equal(ops.total, 6)
  assert.ok(ops.functions.every((item) => item.headerId === 'ops'))

  const search = cdb.listMysqlFunctions({ query: '索引', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getMysqlFunction('EXPLAIN', 'ops')
  assert.ok(fn)
  assert.equal(fn.headerId, 'ops')
  assert.match(fn.prototype, /EXPLAIN/)
  assert.equal(cdb.getMysqlFunction('EXPLAIN', 'query'), null)
  assert.equal(cdb.getMysqlFunction('missing'), null)
})

test('命令行入口可查询 MySQL 数据库并更新题目进度', () => {
  const stats = cli('mysql-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 12)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 48)

  const chapter = cli('mysql-chapter', '--id', 'mysql-index')
  assert.equal(chapter.chapter.id, 'mysql-index')
  assert.ok(chapter.chapter.sections.length > 0)

  const problems = cli('mysql-problems', '--knowledge', 'mysql-index')
  assert.equal(problems.total, 2)
  assert.ok(problems.problems.every((item) => item.knowledgeName === '索引与执行计划'))

  const problem = cli('mysql-problem', '--id', 'my-explain-query')
  assert.equal(problem.problem.id, 'my-explain-query')
  assert.match(problem.problem.code, /EXPLAIN/)
  assert.equal(problem.problem.knowledgeName, '索引与执行计划')

  const fn = cli('mysql-function', '--name', 'EXPLAIN', '--header', 'ops')
  assert.equal(fn.function.name, 'EXPLAIN')

  const marked = cli('mysql-progress', '--id', 'my-version', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('mysql-progress', '--id', 'my-version', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 MySQL 数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/mysqldb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 12)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/mysqldb/chapters?q=%E7%B4%A2%E5%BC%95')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'mysql-index'))

  const chapter = await call('GET', '/dsh-study/api/mysqldb/chapter?id=mysql-transaction')
  assert.equal(chapter.body.chapter.id, 'mysql-transaction')

  const problems = await call('GET', '/dsh-study/api/mysqldb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)
  assert.equal(problems.body.knowledgePoints.length, 12)

  const byKnowledge = await call('GET', '/dsh-study/api/mysqldb/problems?knowledge=mysql-index')
  assert.equal(byKnowledge.body.total, 2)

  const problem = await call('GET', '/dsh-study/api/mysqldb/problem?id=my-explain-query')
  assert.match(problem.body.problem.code, /EXPLAIN/)

  const headers = await call('GET', '/dsh-study/api/mysqldb/headers')
  assert.equal(headers.body.headers.length, 8)

  const functions = await call('GET', '/dsh-study/api/mysqldb/functions?q=EXPLAIN')
  assert.ok(functions.body.functions.some((item) => item.name === 'EXPLAIN'))

  const fn = await call('GET', '/dsh-study/api/mysqldb/function?name=EXPLAIN&header=ops')
  assert.equal(fn.body.function.name, 'EXPLAIN')

  const marked = await call('POST', '/dsh-study/api/mysqldb/problem/progress', { id: 'my-version', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/mysqldb/problem/progress', { id: 'my-version', status: 'todo' })
})

test('客户端注册 MySQL 面板', async () => {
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
  assert.equal(typeof mod.MysqlLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.MysqlLanguagePanel({ moduleId: 'mysql' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.MysqlLanguagePanel({ moduleId: 'mysql', initialTab: tab }))
  }
})