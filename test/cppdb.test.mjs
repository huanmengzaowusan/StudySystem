import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-cppdb-test-'))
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

test('C++ 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(subject.modules.map((module) => module.id), ['programming', 'exam408', 'competition'])

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /C\+\+/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'cpp-lang'), null)
})

test('C++ 系统学习数据完整：13 章 / 39 节', () => {
  const stats = cdb.cppdbStats()
  assert.equal(stats.basics.chapters, 13)
  assert.equal(stats.basics.sections, 39)

  const chapters = cdb.listCppChapters()
  assert.equal(chapters.length, 13)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 13)

  for (const item of chapters) {
    const chapter = cdb.getCppChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.equal(typeof section.code, 'string')
      assert.match(section.code, /#include/, `${section.title} 的示例应包含头文件`)
    }
  }

  const classes = cdb.listCppChapters({ query: '类' })
  assert.ok(classes.some((item) => item.id === 'classes'))

  const modern = cdb.getCppChapter('concurrency-modern')
  assert.ok(modern)
  assert.equal(modern.sections.length, 3)
  assert.match(modern.sections.map((item) => item.body.join('')).join(''), /C\+\+23/)
  assert.equal(cdb.getCppChapter('missing'), null)
})

test('C++ 题目数据完整，难度筛选与搜索可用', () => {
  const stats = cdb.cppdbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 6, 简单: 10, 中等: 8 })

  const all = cdb.listCppProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  for (const item of all.problems) {
    const problem = cdb.getCppProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.ok(problem.code.includes('int main'), `${item.id} 应有完整 main 函数`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listCppProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listCppProblems({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('排序')))

  const byTag = cdb.listCppProblems({ tag: 'lambda', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('lambda')))
})

test('C++ 题目进度独立存储，不影响 C 语言', () => {
  cdb.updateCppProblemProgress('cpp-hello', { status: 'done', star: true })
  const stats = cdb.cppdbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getCppProblem('cpp-hello')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  // C 语言的进度文件不受影响。
  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.getProblem('p-hello').progress.status, 'todo')

  cdb.updateCppProblemProgress('cpp-hello', { status: 'todo', star: false })
  problem = cdb.getCppProblem('cpp-hello')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readCppProgress()['cpp-hello'], undefined)

  assert.throws(() => cdb.updateCppProblemProgress('cpp-hello', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateCppProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('C++ 标准库速查按头文件分组并可筛选', () => {
  const stats = cdb.cppdbStats()
  assert.equal(stats.library.headers, 31)
  assert.equal(stats.library.functions, 235)

  const headers = cdb.listCppHeaders()
  assert.equal(headers.length, 31)
  assert.deepEqual(
    headers.map((item) => item.id),
    [
      'iostream', 'iomanip', 'string', 'cctype', 'cstring', 'cstdio', 'cmath', 'climits',
      'vector', 'deque', 'list', 'stack', 'queue', 'priority_queue',
      'map', 'unordered_map', 'set', 'unordered_set', 'multiset', 'bitset',
      'iterator', 'algorithm', 'numeric', 'utility', 'tuple', 'functional',
      'memory', 'thread', 'mutex', 'stdexcept', 'fstream',
    ],
  )
  assert.ok(headers.every((item) => item.count >= 4 && item.summary))

  const algorithm = cdb.listCppFunctions({ header: 'algorithm', pageSize: 200 })
  assert.equal(algorithm.total, 21)
  assert.ok(algorithm.functions.every((item) => item.headerId === 'algorithm'))

  const search = cdb.listCppFunctions({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getCppFunction('sort', 'algorithm')
  assert.ok(fn)
  assert.equal(fn.headerId, 'algorithm')
  assert.match(fn.prototype, /sort/)
  assert.equal(cdb.getCppFunction('sort', 'vector'), null)
  assert.equal(cdb.getCppFunction('missing'), null)
})

test('命令行入口可查询 C++ 数据库并更新题目进度', () => {
  const stats = cli('cpp-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 13)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 235)

  const chapter = cli('cpp-chapter', '--id', 'classes')
  assert.equal(chapter.chapter.id, 'classes')
  assert.ok(chapter.chapter.sections.length > 0)

  const problem = cli('cpp-problem', '--id', 'cpp-sort-array')
  assert.equal(problem.problem.id, 'cpp-sort-array')
  assert.match(problem.problem.code, /int main/)

  const fn = cli('cpp-function', '--name', 'sort', '--header', 'algorithm')
  assert.equal(fn.function.name, 'sort')

  const marked = cli('cpp-progress', '--id', 'cpp-hello', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('cpp-progress', '--id', 'cpp-hello', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 C++ 数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/cppdb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 13)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/cppdb/chapters?q=%E7%B1%BB')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'classes'))

  const chapter = await call('GET', '/dsh-study/api/cppdb/chapter?id=classes')
  assert.equal(chapter.body.chapter.id, 'classes')

  const problems = await call('GET', '/dsh-study/api/cppdb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)

  const problem = await call('GET', '/dsh-study/api/cppdb/problem?id=cpp-sort-array')
  assert.match(problem.body.problem.code, /int main/)

  const headers = await call('GET', '/dsh-study/api/cppdb/headers')
  assert.equal(headers.body.headers.length, 31)

  const functions = await call('GET', '/dsh-study/api/cppdb/functions?q=sort')
  assert.ok(functions.body.functions.some((item) => item.name === 'sort'))

  const fn = await call('GET', '/dsh-study/api/cppdb/function?name=sort&header=algorithm')
  assert.equal(fn.body.function.name, 'sort')

  const marked = await call('POST', '/dsh-study/api/cppdb/problem/progress', { id: 'cpp-hello', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/cppdb/problem/progress', { id: 'cpp-hello', status: 'todo' })
})

test('客户端注册 C++ 面板', async () => {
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
  assert.equal(typeof mod.CppLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.CppLanguagePanel({ moduleId: 'cpp-lang' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.CppLanguagePanel({ moduleId: 'cpp-lang', initialTab: tab }))
  }
})