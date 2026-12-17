import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-godb-test-'))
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

test('Go 已并入计算机科目的编程语言模块', () => {
  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.deepEqual(
    subject.modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /Go/)

  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'go-lang'), null)
})

test('Go 系统学习数据完整：13 章 / 39 节', () => {
  const stats = cdb.godbStats()
  assert.equal(stats.basics.chapters, 13)
  assert.equal(stats.basics.sections, 39)

  const chapters = cdb.listGoChapters()
  assert.equal(chapters.length, 13)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 13)

  for (const item of chapters) {
    const chapter = cdb.getGoChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.equal(typeof section.code, 'string')
      assert.ok(section.code.trim().length > 0, `${section.title} 的示例代码不能为空`)
      assert.match(section.code, /package main/, `${section.title} 的示例应是完整程序`)
      assert.match(section.code, /func main\(/, `${section.title} 的示例应有 main 函数`)
    }
  }

  const generics = cdb.listGoChapters({ query: '泛型' })
  assert.ok(generics.some((item) => item.id === 'generics'))

  const modern = cdb.getGoChapter('modern')
  assert.ok(modern)
  assert.equal(modern.sections.length, 3)
  assert.match(modern.sections.map((item) => item.body.join('')).join(''), /range over func/)
  assert.equal(cdb.getGoChapter('missing'), null)
})

test('Go 题目数据完整，难度筛选与搜索可用', () => {
  const stats = cdb.godbStats()
  assert.equal(stats.problems.total, 24)
  assert.deepEqual(stats.problems.byDifficulty, { 入门: 6, 简单: 10, 中等: 8 })

  const all = cdb.listGoProblems({ pageSize: 200 })
  assert.equal(all.total, 24)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 24)

  for (const item of all.problems) {
    const problem = cdb.getGoProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.match(problem.code, /package main/, `${item.id} 应是完整程序`)
    assert.match(problem.code, /func main/, `${item.id} 应有 main 函数`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }

  const medium = cdb.listGoProblems({ difficulty: '中等', pageSize: 200 })
  assert.equal(medium.total, 8)
  assert.ok(medium.problems.every((item) => item.difficulty === '中等'))

  const search = cdb.listGoProblems({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('排序')))

  const byTag = cdb.listGoProblems({ tag: 'channel', pageSize: 200 })
  assert.ok(byTag.total > 0)
  assert.ok(byTag.problems.every((item) => item.tags.includes('channel')))
})

test('Go 题目进度独立存储，不影响 C / C++ / Python / Java', () => {
  cdb.updateGoProblemProgress('go-hello', { status: 'done', star: true })
  const stats = cdb.godbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getGoProblem('go-hello')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  assert.equal(cdb.cdbStats().problems.done, 0)
  assert.equal(cdb.cppdbStats().problems.done, 0)
  assert.equal(cdb.pydbStats().problems.done, 0)
  assert.equal(cdb.javadbStats().problems.done, 0)
  assert.equal(cdb.getProblem('p-hello').progress.status, 'todo')
  assert.equal(cdb.getCppProblem('cpp-hello').progress.status, 'todo')
  assert.equal(cdb.getPyProblem('py-hello').progress.status, 'todo')
  assert.equal(cdb.getJavaProblem('java-hello').progress.status, 'todo')

  cdb.updateGoProblemProgress('go-hello', { status: 'todo', star: false })
  problem = cdb.getGoProblem('go-hello')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(cdb.readGoProgress()['go-hello'], undefined)

  assert.throws(() => cdb.updateGoProblemProgress('go-hello', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateGoProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('Go 标准库速查按分类分组并可筛选', () => {
  const stats = cdb.godbStats()
  assert.equal(stats.library.headers, 8)
  assert.equal(stats.library.functions, 48)

  const headers = cdb.listGoHeaders()
  assert.equal(headers.length, 8)
  assert.deepEqual(
    headers.map((item) => item.id),
    ['fmt', 'strings', 'strconv', 'slices', 'maps', 'osio', 'time', 'sync'],
  )
  assert.ok(headers.every((item) => item.count === 6))

  const slices = cdb.listGoFunctions({ header: 'slices', pageSize: 200 })
  assert.equal(slices.total, 6)
  assert.ok(slices.functions.every((item) => item.headerId === 'slices'))

  const search = cdb.listGoFunctions({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)

  const fn = cdb.getGoFunction('strings.Split', 'strings')
  assert.ok(fn)
  assert.equal(fn.headerId, 'strings')
  assert.match(fn.prototype, /func Split/)
  assert.equal(cdb.getGoFunction('strings.Split', 'fmt'), null)
  assert.equal(cdb.getGoFunction('missing'), null)
})

test('命令行入口可查询 Go 数据库并更新题目进度', () => {
  const stats = cli('go-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 13)
  assert.equal(stats.stats.problems.total, 24)
  assert.equal(stats.stats.library.functions, 48)

  const chapter = cli('go-chapter', '--id', 'concurrency')
  assert.equal(chapter.chapter.id, 'concurrency')
  assert.ok(chapter.chapter.sections.length > 0)

  const problem = cli('go-problem', '--id', 'go-sort-structs')
  assert.equal(problem.problem.id, 'go-sort-structs')
  assert.match(problem.problem.code, /sort\.Slice/)

  const fn = cli('go-function', '--name', 'strings.Split', '--header', 'strings')
  assert.equal(fn.function.name, 'strings.Split')

  const marked = cli('go-progress', '--id', 'go-hello', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('go-progress', '--id', 'go-hello', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 Go 数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/godb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 13)
  assert.equal(stats.body.stats.problems.total, 24)

  const chapters = await call('GET', '/dsh-study/api/godb/chapters?q=%E6%B3%9B%E5%9E%8B')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'generics'))

  const chapter = await call('GET', '/dsh-study/api/godb/chapter?id=concurrency')
  assert.equal(chapter.body.chapter.id, 'concurrency')

  const problems = await call('GET', '/dsh-study/api/godb/problems?difficulty=%E4%B8%AD%E7%AD%89')
  assert.equal(problems.body.total, 8)

  const problem = await call('GET', '/dsh-study/api/godb/problem?id=go-sort-structs')
  assert.match(problem.body.problem.code, /sort\.Slice/)

  const headers = await call('GET', '/dsh-study/api/godb/headers')
  assert.equal(headers.body.headers.length, 8)

  const functions = await call('GET', '/dsh-study/api/godb/functions?q=strings')
  assert.ok(functions.body.functions.some((item) => item.name === 'strings.Split'))

  const fn = await call('GET', '/dsh-study/api/godb/function?name=strings.Split&header=strings')
  assert.equal(fn.body.function.name, 'strings.Split')

  const marked = await call('POST', '/dsh-study/api/godb/problem/progress', { id: 'go-hello', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/godb/problem/progress', { id: 'go-hello', status: 'todo' })
})

test('客户端注册 Go 面板', async () => {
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
  assert.equal(typeof mod.GoLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.GoLanguagePanel({ moduleId: 'go-lang' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.GoLanguagePanel({ moduleId: 'go-lang', initialTab: tab }))
  }
})
