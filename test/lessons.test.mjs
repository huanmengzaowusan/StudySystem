import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-lessons-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const lessons = await import('../lib/core/lessons.js')
const activity = await import('../lib/core/activity.js')
const daily = await import('../lib/core/daily.js')

test('全部支持微课的书都能构建出微课列表', () => {
  const books = lessons.listLessonBooks()
  assert.equal(books.length, 11, '8 门语言 + 数学 / 线代 / 习概')
  const py = books.find((book) => book.id === 'py')
  assert.ok(py && py.total === 39, `Python 应有 39 节微课，实际 ${py?.total}`)
  assert.ok(py.minutes > 0)
  for (const book of books) {
    assert.ok(book.total > 0, `${book.id} 不能是空的`)
    assert.equal(book.done, 0)
    assert.ok(book.next, `${book.id} 应有下一节推荐`)
  }
})

test('每节微课自带分钟估算、开头诊断题与不超过 3 道即时测', () => {
  const plan = lessons.lessonPlan({ book: 'py' })
  assert.equal(plan.lessons.length, 39)
  for (const lesson of plan.lessons) {
    assert.match(lesson.id, /^py:[^:]+#\d+$/, '微课 id 必须是 书:章#节 格式')
    assert.ok(lesson.minutes >= 4 && lesson.minutes <= 10, `分钟估算应落在 4-10，实际 ${lesson.minutes}`)
    assert.ok(lesson.quizSize <= 3)
    assert.equal(typeof lesson.diagnostic, 'boolean')
  }
  const detail = lessons.getLesson({ book: 'py', id: plan.lessons[0].id })
  assert.ok(detail.diagnostic, '第一节应有课前诊断题')
  assert.ok(detail.diagnostic.prompt)
  assert.equal(detail.quiz.length, 3, '结尾即时测应有 3 道')
  assert.ok(detail.content.body.length >= 1, '微课必须带正文')
  assert.ok(detail.next, '第 1 节应有下一节')
  assert.equal(detail.prev, null)
  for (const item of detail.quiz) {
    assert.ok(item.prompt, '即时测必须有题目')
    assert.ok(['exercise', 'recall', 'pitfall', 'point'].includes(item.kind))
  }
})

test('路线图按 7 / 21 天均匀分桶，可切换且保留起始日', () => {
  const started = lessons.lessonPlan({ book: 'py', span: 7 })
  assert.equal(started.roadmap.span, 7)
  assert.equal(started.roadmap.currentDay, 1)
  const dayTotals = started.roadmap.days.map((day) => day.total)
  assert.equal(dayTotals.reduce((sum, value) => sum + value, 0), 39, '分桶必须覆盖全部微课')
  assert.ok(Math.max(...dayTotals) - Math.min(...dayTotals) <= 1, '分桶应尽量均匀')

  const switched = lessons.lessonPlan({ book: 'py', span: 21 })
  assert.equal(switched.roadmap.span, 21)
  assert.equal(switched.roadmap.startedAt, started.roadmap.startedAt, '切换跨度不重置起始日')
  assert.equal(switched.roadmap.days[0].total, 2, '21 天路线每天约 2 节')
})

test('完成微课会写入进度、活动事件与行为统计', () => {
  const before = daily.behaviorSummary({ days: 7 }).today.answered
  const done = lessons.finishLesson({
    book: 'py',
    id: 'py:start#0',
    results: [true, false, true],
    diagnostic: 'unknown',
  })
  assert.equal(done.stats.answered, 3)
  assert.equal(done.stats.correct, 2)
  assert.equal(done.progress.done, true)
  assert.equal(done.progress.diagnostic, 'unknown')

  const saved = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'lesson-progress.json'), 'utf8'))
  assert.deepEqual(saved.lessons['py:start#0'].results, [true, false, true])

  const events = activity.readActivityEvents({ days: 1 })
  assert.ok(events.some((event) => event.itemId === 'py:start#0#quiz-0' && event.score === 100))
  assert.ok(events.some((event) => event.itemId === 'py:start#0' && event.type === 'task'))

  const after = daily.behaviorSummary({ days: 7 }).today.answered
  assert.equal(after, before + 3, '即时测逐题计入当日作答数')

  const books = lessons.listLessonBooks()
  assert.equal(books.find((book) => book.id === 'py').done, 1)
  assert.equal(books.find((book) => book.id === 'py').next.id, 'py:start#1', '下一节应跳过已完成')
})

test('不支持的书与小节会被拒绝', () => {
  assert.throws(() => lessons.lessonPlan({ book: 'rust' }), /不支持的书/)
  assert.throws(() => lessons.getLesson({ book: 'py', id: 'py:none#0' }), /小节不存在/)
  assert.throws(() => lessons.getLesson({ book: 'py', id: 'garbage' }), /不合法/)
  assert.throws(() => lessons.finishLesson({ book: 'py', id: 'py:none#0', results: [] }), /小节不存在/)
})

test('宿主提供微课概览、列表、详情、提交与路线接口', async () => {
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
      writeHead(status) { this.statusCode = status },
      end(payload) {
        try { resolve({ status: this.statusCode, body: JSON.parse(String(payload || '{}')) }) }
        catch (error) { reject(error) }
      },
    }
    const handler = routes.get(url.split('?')[0])
    if (!handler) { reject(new Error(`没有注册路由：${url}`)); return }
    handler(req, res).catch(reject)
    if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body)))
    req.emit('end')
  })

  const overview = await call('GET', '/dsh-study/api/lessons')
  assert.equal(overview.status, 200)
  assert.equal(overview.body.books.length, 11)

  const plan = await call('GET', '/dsh-study/api/lessons/go?span=7')
  assert.equal(plan.status, 200)
  assert.ok(plan.body.lessons.length > 0)
  assert.equal(plan.body.roadmap.span, 7)

  const first = plan.body.lessons[0].id
  const detail = await call('GET', `/dsh-study/api/lessons/go/lesson?id=${encodeURIComponent(first)}`)
  assert.equal(detail.status, 200)
  assert.ok(detail.body.lesson.diagnostic)

  const done = await call('POST', '/dsh-study/api/lessons/go/progress', {
    id: first, results: [true, true], diagnostic: 'known',
  })
  assert.equal(done.status, 200)
  assert.equal(done.body.progress.done, true)

  const switched = await call('POST', '/dsh-study/api/lessons/roadmap', { book: 'go', span: 21 })
  assert.equal(switched.status, 200)
  assert.equal(switched.body.roadmap.span, 21)

  const badSpan = await call('POST', '/dsh-study/api/lessons/roadmap', { book: 'go', span: 9 })
  assert.equal(badSpan.status, 400)

  const missing = await call('GET', '/dsh-study/api/lessons/go/lesson?id=go:none#0')
  assert.equal(missing.status, 404)
})
