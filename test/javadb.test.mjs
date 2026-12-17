import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-javadb-test-'))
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

test('Java 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(
    subject.modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /Java/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'java-lang'), null)
})

test('Java 系统学习数据完整：13 章 / 39 节', () => {
  const stats = cdb.javadbStats()
  assert.equal(stats.basics.chapters, 13)
  assert.equal(stats.basics.sections, 39)

  const chapters = cdb.listJavaChapters()
  assert.equal(chapters.length, 13)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 13)

  for (const item of chapters) {
    const chapter = cdb.getJavaChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.equal(typeof section.code, 'string')
      assert.ok(section.code.trim().length > 0, `${section.title} 的示例代码不能为空`)
      assert.ok(/[;{}]/.test(section.code), `${section.title} 的示例应包含 Java 语句`)
    }
  }

  const generics = cdb.listJavaChapters({ query: '泛型' })
  assert.ok(generics.some((item) => item.id === 'generics'))

  const modern = cdb.getJavaChapter('modern-java')
  assert.ok(modern)
  assert.equal(modern.sections.length, 3)
  assert.match(modern.sections.map((item) => item.body.join('')).join(''), /虚拟线程/)
  assert.equal(cdb.getJavaChapter('missing'), null)
})

test('Java 题目数据完整，难度筛选与搜索可用', () => {
  const stats = cdb.javadbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 6, 简单: 10, 中等: 8 })

  const all = cdb.listJavaProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  for (const item of all.problems) {
    const problem = cdb.getJavaProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.match(problem.code, /public class Main/, `${item.id} 应是完整类`)
    assert.match(problem.code, /public static void main/, `${item.id} 应有 main 方法`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listJavaProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listJavaProblems({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('排序')))

  const byTag = cdb.listJavaProblems({ tag: 'lambda', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('lambda')))
})

test('Java 题目进度独立存储，不影响 C / C++ / Python', () => {
  cdb.updateJavaProblemProgress('java-hello', { status: 'done', star: true })
  const stats = cdb.javadbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getJavaProblem('java-hello')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.cppdbStats().problems.done, 0)
  assert.equal(cdb.pydbStats().problems.done, 0)
  assert.equal(cdb.getProblem('p-hello').progress.status, 'todo')
  assert.equal(cdb.getCppProblem('cpp-hello').progress.status, 'todo')
  assert.equal(cdb.getPyProblem('py-hello').progress.status, 'todo')

  cdb.updateJavaProblemProgress('java-hello', { status: 'todo', star: false })
  problem = cdb.getJavaProblem('java-hello')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readJavaProgress()['java-hello'], undefined)

  assert.throws(() => cdb.updateJavaProblemProgress('java-hello', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateJavaProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('Java 标准库速查按分类分组并可筛选', () => {
  const stats = cdb.javadbStats()
  assert.equal(stats.library.headers, 8)
  assert.equal(stats.library.functions, 48)

  const headers = cdb.listJavaHeaders()
  assert.equal(headers.length, 8)
  assert.deepEqual(
    headers.map((item) => item.id),
    ['lang', 'collections', 'stream', 'text', 'io', 'time', 'concurrent', 'utils'],
  )
  assert.ok(headers.every((item) => item.count === 6))

  const stream = cdb.listJavaFunctions({ header: 'stream', pageSize: 200 })
  assert.equal(stream.total, 6)
  assert.ok(stream.functions.every((item) => item.headerId === 'stream'))

  const search = cdb.listJavaFunctions({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getJavaFunction('Collections', 'collections')
  assert.ok(fn)
  assert.equal(fn.headerId, 'collections')
  assert.match(fn.prototype, /Collections/)
  assert.equal(cdb.getJavaFunction('Collections', 'lang'), null)
  assert.equal(cdb.getJavaFunction('missing'), null)
})

test('命令行入口可查询 Java 数据库并更新题目进度', () => {
  const stats = cli('java-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 13)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 48)

  const chapter = cli('java-chapter', '--id', 'generics')
  assert.equal(chapter.chapter.id, 'generics')
  assert.ok(chapter.chapter.sections.length > 0)

  const problem = cli('java-problem', '--id', 'java-sort')
  assert.equal(problem.problem.id, 'java-sort')
  assert.match(problem.problem.code, /Arrays\.sort/)

  const fn = cli('java-function', '--name', 'Collections', '--header', 'collections')
  assert.equal(fn.function.name, 'Collections')

  const marked = cli('java-progress', '--id', 'java-hello', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('java-progress', '--id', 'java-hello', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 Java 数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/javadb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 13)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/javadb/chapters?q=%E6%B3%9B%E5%9E%8B')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'generics'))

  const chapter = await call('GET', '/dsh-study/api/javadb/chapter?id=generics')
  assert.equal(chapter.body.chapter.id, 'generics')

  const problems = await call('GET', '/dsh-study/api/javadb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)

  const problem = await call('GET', '/dsh-study/api/javadb/problem?id=java-sort')
  assert.match(problem.body.problem.code, /Arrays\.sort/)

  const headers = await call('GET', '/dsh-study/api/javadb/headers')
  assert.equal(headers.body.headers.length, 8)

  const functions = await call('GET', '/dsh-study/api/javadb/functions?q=Stream')
  assert.ok(functions.body.functions.some((item) => item.name === 'Stream'))

  const fn = await call('GET', '/dsh-study/api/javadb/function?name=Collections&header=collections')
  assert.equal(fn.body.function.name, 'Collections')

  const marked = await call('POST', '/dsh-study/api/javadb/problem/progress', { id: 'java-hello', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/javadb/problem/progress', { id: 'java-hello', status: 'todo' })
})

test('客户端注册 Java 面板', async () => {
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
  assert.equal(typeof mod.JavaLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.JavaLanguagePanel({ moduleId: 'java-lang' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.JavaLanguagePanel({ moduleId: 'java-lang', initialTab: tab }))
  }
})