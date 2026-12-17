import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pydb-test-'))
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

test('Python 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(
    subject.modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /Python/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'py-lang'), null)
})

test('Python 系统学习数据完整：13 章 / 39 节', () => {
  const stats = cdb.pydbStats()
  assert.equal(stats.basics.chapters, 13)
  assert.equal(stats.basics.sections, 39)

  const chapters = cdb.listPyChapters()
  assert.equal(chapters.length, 13)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 13)

  for (const item of chapters) {
    const chapter = cdb.getPyChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.equal(typeof section.code, 'string')
      assert.ok(section.code.trim().length > 0, `${section.title} 的示例代码不能为空`)
      assert.ok(!section.code.includes('\\\\'), `${section.title} 的示例含转义异常`)
    }
  }

  const modern = cdb.getPyChapter('advanced')
  assert.ok(modern)
  assert.equal(modern.sections.length, 3)
  assert.match(modern.sections.map((item) => item.body.join('')).join(''), /模式匹配/)

  const oop = cdb.listPyChapters({ query: '类' })
  assert.ok(oop.some((item) => item.id === 'oop'))
  assert.equal(cdb.getPyChapter('missing'), null)
})

test('Python 题目数据完整，难度筛选与搜索可用', () => {
  const stats = cdb.pydbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 6, 简单: 10, 中等: 8 })

  const all = cdb.listPyProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  for (const item of all.problems) {
    const problem = cdb.getPyProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.ok(problem.code.includes('print('), `${item.id} 应有输出语句`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listPyProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listPyProblems({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('排序')))

  const byTag = cdb.listPyProblems({ tag: 'lambda', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('lambda')))
})

test('Python 题目进度独立存储，不影响 C / C++', () => {
  cdb.updatePyProblemProgress('py-hello', { status: 'done', star: true })
  const stats = cdb.pydbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getPyProblem('py-hello')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.cppdbStats().problems.done, 0)
  assert.equal(cdb.getProblem('p-hello').progress.status, 'todo')
  assert.equal(cdb.getCppProblem('cpp-hello').progress.status, 'todo')

  cdb.updatePyProblemProgress('py-hello', { status: 'todo', star: false })
  problem = cdb.getPyProblem('py-hello')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readPyProgress()['py-hello'], undefined)

  assert.throws(() => cdb.updatePyProblemProgress('py-hello', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updatePyProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('Python 标准库速查按模块分组并可筛选', () => {
  const stats = cdb.pydbStats()
  assert.equal(stats.library.headers, 8)
  assert.equal(stats.library.functions, 48)

  const headers = cdb.listPyHeaders()
  assert.equal(headers.length, 8)
  assert.deepEqual(
    headers.map((item) => item.id),
    ['builtins', 'str', 'list', 'dict', 'set', 'collections', 'itertools', 'functools'],
  )
  assert.ok(headers.every((item) => item.count === 6))

  const itertools = cdb.listPyFunctions({ header: 'itertools', pageSize: 200 })
  assert.equal(itertools.total, 6)
  assert.ok(itertools.functions.every((item) => item.headerId === 'itertools'))

  const search = cdb.listPyFunctions({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getPyFunction('sorted', 'builtins')
  assert.ok(fn)
  assert.equal(fn.headerId, 'builtins')
  assert.match(fn.prototype, /sorted/)
  assert.equal(cdb.getPyFunction('sorted', 'list'), null)
  assert.equal(cdb.getPyFunction('missing'), null)
})

test('命令行入口可查询 Python 数据库并更新题目进度', () => {
  const stats = cli('py-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 13)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 48)

  const chapter = cli('py-chapter', '--id', 'oop')
  assert.equal(chapter.chapter.id, 'oop')
  assert.ok(chapter.chapter.sections.length > 0)

  const problem = cli('py-problem', '--id', 'py-sort')
  assert.equal(problem.problem.id, 'py-sort')
  assert.match(problem.problem.code, /sorted/)

  const fn = cli('py-function', '--name', 'sorted', '--header', 'builtins')
  assert.equal(fn.function.name, 'sorted')

  const marked = cli('py-progress', '--id', 'py-hello', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('py-progress', '--id', 'py-hello', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 Python 数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/pydb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 13)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/pydb/chapters?q=%E7%B1%BB')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'oop'))

  const chapter = await call('GET', '/dsh-study/api/pydb/chapter?id=oop')
  assert.equal(chapter.body.chapter.id, 'oop')

  const problems = await call('GET', '/dsh-study/api/pydb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)

  const problem = await call('GET', '/dsh-study/api/pydb/problem?id=py-sort')
  assert.match(problem.body.problem.code, /sorted/)

  const headers = await call('GET', '/dsh-study/api/pydb/headers')
  assert.equal(headers.body.headers.length, 8)

  const functions = await call('GET', '/dsh-study/api/pydb/functions?q=sorted')
  assert.ok(functions.body.functions.some((item) => item.name === 'sorted'))

  const fn = await call('GET', '/dsh-study/api/pydb/function?name=sorted&header=builtins')
  assert.equal(fn.body.function.name, 'sorted')

  const marked = await call('POST', '/dsh-study/api/pydb/problem/progress', { id: 'py-hello', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/pydb/problem/progress', { id: 'py-hello', status: 'todo' })
})

test('客户端注册 Python 面板', async () => {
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
  assert.equal(typeof mod.PyLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.PyLanguagePanel({ moduleId: 'py-lang' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.PyLanguagePanel({ moduleId: 'py-lang', initialTab: tab }))
  }
})