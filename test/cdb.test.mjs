import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-cdb-test-'))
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

test('编程语言是计算机科目下的首个模块，语言在模块内选择', () => {
  const list = subjects.listSubjects()
  assert.deepEqual(list.map((item) => item.id), ['computer', 'math', 'english', 'politics'])

  const subject = subjects.getSubject('computer')
  assert.ok(subject)
  assert.equal(subject.name, '计算机')
  assert.deepEqual(subject.modules.map((module) => module.id), ['programming', 'exam408', 'competition'])
  assert.deepEqual(subject.modules.map((module) => module.name), ['编程语言', '考研 408', '竞赛'])

  const programming = subjects.getModule('computer', 'programming')
  assert.ok(programming)
  assert.equal(programming.name, '编程语言')
  assert.match(programming.intro, /C\+\+/)
  // 语言不再作为独立模块出现在注册表里，改为进入「编程语言」后选择。
  assert.equal(subjects.getModule('computer', 'c-lang'), null)
  assert.equal(subjects.getSubject('programming'), null)
  assert.equal(subjects.defaultSubjectId(), 'english')
})

test('系统学习数据完整：章节、小节与示例代码', () => {
  const stats = cdb.cdbStats()
  assert.equal(stats.basics.chapters, 19)
  assert.equal(stats.basics.sections, 65)

  const chapters = cdb.listChapters()
  assert.equal(chapters.length, 19)
  assert.equal(new Set(chapters.map((item) => item.id)).size, 19)

  for (const item of chapters) {
    const chapter = cdb.getChapter(item.id)
    assert.ok(chapter, `${item.id} 应能读取`)
    assert.equal(chapter.sections.length, item.sectionCount)
    for (const section of chapter.sections) {
      assert.ok(section.title, `${item.id} 的小节标题不能为空`)
      assert.ok(section.body.length > 0, `${item.id} / ${section.title} 的要点不能为空`)
      assert.equal(typeof section.code, 'string')
    }
  }

  const pointer = cdb.listChapters({ query: '指针' })
  assert.ok(pointer.some((item) => item.id === 'pointers'))

  const modern = cdb.getChapter('modern-c')
  assert.ok(modern)
  assert.equal(modern.sections.length, 3)
  assert.match(modern.sections.map((item) => item.body.join('')).join(''), /C23/)
  assert.equal(cdb.getChapter('missing'), null)
})

test('题目数据完整，难度筛选与搜索可用', () => {
  const all = cdb.listProblems({ pageSize: 200 })
  assert.equal(all.total, 228)
  assert.equal(new Set(all.problems.map((item) => item.id)).size, 200)

  const counts = {}
  for (const item of all.problems) counts[item.difficulty] = (counts[item.difficulty] || 0) + 1
  assert.deepEqual(counts, { 入门: 50, 简单: 80, 中等: 70 })

  const chapterIds = new Set(cdb.listChapters().map((item) => item.id))
  const knowledgeValues = new Set()
  for (const item of all.problems) {
    const problem = cdb.getProblem(item.id)
    assert.ok(problem, `${item.id} 应能读取`)
    assert.ok(['入门', '简单', '中等'].includes(problem.difficulty))
    assert.equal(typeof problem.knowledge, 'string', `${item.id} 只能有一个知识点`)
    assert.ok(problem.knowledge.length > 0, `${item.id} 缺少知识点`)
    assert.ok(
      problem.knowledge === 'other' || chapterIds.has(problem.knowledge),
      `${item.id} 的知识点必须来自学习目录或归入「其他」：${problem.knowledge}`,
    )
    assert.ok(problem.knowledgeName, `${item.id} 应有知识点名称`)
    knowledgeValues.add(problem.knowledge)
    assert.ok(problem.code.includes('int main'), `${item.id} 应有完整 main 函数`)
    assert.ok(problem.explain.length > 0, `${item.id} 应有解析`)
  }
  assert.ok(knowledgeValues.has('other'), '目录外的题目应归入「其他」')

  const easy = cdb.listProblems({ difficulty: '简单', pageSize: 200 })
  assert.ok(easy.total > 0)
  assert.ok(easy.problems.every((item) => item.difficulty === '简单'))

  const search = cdb.listProblems({ query: '排序', pageSize: 200 })
  assert.ok(search.total > 0)
  assert.ok(search.problems.some((item) => item.title.includes('排序')))

  const points = cdb.listKnowledgePoints()
  assert.ok(points.length > 0)
  assert.equal(new Set(points.map((item) => item.id)).size, points.length)
  assert.equal(points[points.length - 1].id, 'other')
  assert.equal(points[points.length - 1].name, '其他')
  assert.equal(points.reduce((sum, item) => sum + item.count, 0), 228)
  for (const point of points.slice(0, -1)) {
    assert.ok(chapterIds.has(point.id), `知识点必须来自学习目录：${point.id}`)
    assert.equal(point.title, cdb.getChapter(point.id).title)
  }

  const linked = cdb.listProblems({ knowledge: 'linkedlist', pageSize: 200 })
  assert.ok(linked.total > 0)
  assert.ok(linked.problems.every((item) => item.knowledge === 'linkedlist'))

  const others = cdb.listProblems({ knowledge: 'other', pageSize: 200 })
  assert.ok(others.total > 0)
  assert.ok(others.problems.every((item) => item.knowledge === 'other'))

  const paged = cdb.listProblems({ page: 2, pageSize: 5 })
  assert.equal(paged.page, 2)
  assert.equal(paged.problems.length, 5)
  assert.equal(cdb.getProblem('missing'), null)
})

test('题目进度可标记、收藏并清理', () => {
  cdb.updateProblemProgress('p-bubble', { status: 'done', star: true })
  const stats = cdb.cdbStats()
  assert.equal(stats.problems.done, 1)
  assert.equal(stats.problems.starred, 1)

  let problem = cdb.getProblem('p-bubble')
  assert.equal(problem.progress.status, 'done')
  assert.equal(problem.progress.star, true)

  cdb.updateProblemProgress('p-bubble', { status: 'todo' })
  problem = cdb.getProblem('p-bubble')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(problem.progress.star, true, '只改状态时保留收藏')

  cdb.updateProblemProgress('p-bubble', { star: false })
  problem = cdb.getProblem('p-bubble')
  assert.equal(problem.progress.status, 'todo')
  assert.equal(problem.progress.star, false)
  assert.equal(cdb.readCProgress()['p-bubble'], undefined, '回到默认状态时不保留记录')

  assert.throws(() => cdb.updateProblemProgress('p-bubble', { status: 'unknown' }), /状态不合法/)
  assert.throws(() => cdb.updateProblemProgress('missing', { status: 'done' }), /题目不存在/)
})

test('库函数数据完整，支持按头文件筛选与搜索', () => {
  const stats = cdb.cdbStats()
  assert.equal(stats.library.headers, 12)
  assert.equal(stats.library.functions, 95)

  const headers = cdb.listHeaders()
  assert.equal(headers.length, 12)
  assert.equal(new Set(headers.map((item) => item.id)).size, 12)

  const printf = cdb.listFunctions({ query: 'printf', pageSize: 200 })
  assert.ok(printf.total > 0)
  assert.ok(printf.functions.some((item) => item.name === 'printf'))

  const stringFns = cdb.listFunctions({ header: 'string', pageSize: 200 })
  assert.ok(stringFns.total > 0)
  assert.ok(stringFns.functions.every((item) => item.headerId === 'string'))

  const fn = cdb.getFunction('printf')
  assert.ok(fn)
  assert.match(fn.prototype, /printf/)
  assert.equal(fn.headerId, 'stdio')
  assert.equal(cdb.getFunction('printf', 'string'), null)
  assert.equal(cdb.getFunction('missing'), null)
})

test('命令行入口可查询数据库并更新题目进度', () => {
  const stats = cli('c-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.basics.chapters, 19)
  assert.equal(stats.stats.problems.total, 228)
  assert.equal(stats.stats.library.functions, 95)

  const chapter = cli('c-chapter', '--id', 'pointers')
  assert.equal(chapter.chapter.id, 'pointers')
  assert.ok(chapter.chapter.sections.length > 0)

  const problem = cli('c-problem', '--id', 'p-bubble')
  assert.equal(problem.problem.id, 'p-bubble')
  assert.match(problem.problem.code, /int main/)

  const linked = cli('c-problems', '--knowledge', 'linkedlist', '--pageSize', '200')
  assert.ok(linked.total > 0)
  assert.ok(linked.problems.every((item) => item.knowledge === 'linkedlist'))

  const fn = cli('c-function', '--name', 'printf')
  assert.equal(fn.function.name, 'printf')

  const marked = cli('c-progress', '--id', 'p-hello', '--status', 'done', '--star')
  assert.equal(marked.progress.status, 'done')
  assert.equal(marked.progress.star, true)
  cli('c-progress', '--id', 'p-hello', '--status', 'todo', '--unstar')
})

test('宿主接口可读取 C 语言数据库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/cdb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.basics.chapters, 19)

  const chapters = await call('GET', '/dsh-study/api/cdb/chapters?q=%E6%8C%87%E9%92%88')
  assert.ok(chapters.body.chapters.some((item) => item.id === 'pointers'))

  const chapter = await call('GET', '/dsh-study/api/cdb/chapter?id=pointers')
  assert.equal(chapter.body.chapter.id, 'pointers')

  const problems = await call('GET', '/dsh-study/api/cdb/problems?difficulty=%E7%AE%80%E5%8D%95')
  assert.ok(problems.body.total > 0)

  const tagged = await call('GET', `/dsh-study/api/cdb/problems?tag=${encodeURIComponent('链表')}`)
  assert.ok(tagged.body.total > 0)
  assert.ok(tagged.body.problems.every((item) => item.tags.includes('链表')))

  const points = await call('GET', '/dsh-study/api/cdb/problems')
  assert.ok(Array.isArray(points.body.knowledgePoints))
  assert.ok(points.body.knowledgePoints.length > 0)
  assert.equal(points.body.knowledgePoints.at(-1).id, 'other')
  assert.ok(points.body.knowledgePoints.every((item) => item.count > 0))

  const byKnowledge = await call('GET', '/dsh-study/api/cdb/problems?knowledge=linkedlist')
  assert.ok(byKnowledge.body.total > 0)
  assert.ok(byKnowledge.body.problems.every((item) => item.knowledge === 'linkedlist'))

  const problem = await call('GET', '/dsh-study/api/cdb/problem?id=p-bubble')
  assert.match(problem.body.problem.code, /int main/)

  const headers = await call('GET', '/dsh-study/api/cdb/headers')
  assert.equal(headers.body.headers.length, 12)

  const functions = await call('GET', '/dsh-study/api/cdb/functions?q=printf')
  assert.ok(functions.body.functions.some((item) => item.name === 'printf'))

  const fn = await call('GET', '/dsh-study/api/cdb/function?name=printf&header=stdio')
  assert.equal(fn.body.function.name, 'printf')

  const marked = await call('POST', '/dsh-study/api/cdb/problem/progress', { id: 'p-hello', status: 'done' })
  assert.equal(marked.body.progress.status, 'done')
  await call('POST', '/dsh-study/api/cdb/problem/progress', { id: 'p-hello', status: 'todo' })
})

test('客户端注册 C 语言面板', async () => {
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
  assert.equal(typeof mod.CLanguagePanel, 'function')
  assert.doesNotThrow(() => mod.CLanguagePanel({ moduleId: 'c-lang' }))
  for (const tab of ['basics', 'problems', 'library']) {
    assert.doesNotThrow(() => mod.CLanguagePanel({ moduleId: 'c-lang', initialTab: tab }))
  }
})
