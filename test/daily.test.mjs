import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-daily-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const daily = await import('../lib/core/daily.js')
const activity = await import('../lib/core/activity.js')
const vocab = await import('../lib/english/vocab.js')

test('今日队列混合复习与新内容，条目自带作答所需内容', () => {
  const result = daily.todayQueue({ limit: 12 })
  assert.equal(result.items.length, 12)
  assert.ok(result.items.some((item) => item.kind === 'word'))
  assert.ok(result.items.some((item) => item.kind === 'question'))
  assert.ok(result.items.some((item) => item.source === 'new'))
  for (const item of result.items) {
    assert.ok(item.key, '条目必须有 key')
    assert.ok(['word', 'question'].includes(item.kind))
    assert.ok(item.title, '条目必须有标题')
    if (item.kind === 'word') {
      assert.ok(Array.isArray(item.meanings), '词卡必须带释义供翻面对照')
      assert.ok(item.phonetic !== undefined)
    } else {
      assert.ok(item.options.length >= 2)
      assert.ok(item.stem && item.explain !== undefined)
    }
  }
  assert.equal(result.engagement.today.day, result.day)
})

test('词汇作答会更新掌握状态、复习间隔与当天统计', () => {
  const queue = daily.todayQueue({ limit: 12 })
  const item = queue.items.find((row) => row.kind === 'word')
  const before = vocab.wordProgress('cet4', item.title)
  const result = daily.answerToday({ key: item.key, outcome: 'known' })

  assert.equal(result.result.kind, 'word')
  assert.equal(result.result.correct, true)
  assert.equal(result.result.status, 'mastered')
  assert.equal(result.result.box, 2, '答对后进入 3 天间隔档')
  assert.match(result.result.dueAt, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(result.stats.answered, 1)
  assert.equal(result.stats.newWords, before.status === 'new' ? 1 : 0)
  assert.equal(vocab.wordProgress('cet4', item.title).status, 'mastered')

  const events = activity.readActivityEvents({ days: 1 })
  assert.ok(events.some((event) => event.title === item.title && event.status === 'mastered'),
    '作答必须写入活动事件流')
  assert.ok(result.engagement.today.actions >= 1)
})

test('答错的阅读题会进入错题库并回退到第 1 天', () => {
  const queue = daily.todayQueue({ limit: 12 })
  const item = queue.items.find((row) => row.kind === 'question')
  const wrong = (item.answer + 1) % item.options.length
  const result = daily.answerToday({ key: item.key, answer: wrong, errorType: 'careless' })

  assert.equal(result.result.correct, false)
  assert.equal(result.result.picked, wrong)
  assert.equal(result.result.answer, item.answer)
  assert.equal(result.result.box, 1)
  assert.equal(result.result.lapses, 1)
  assert.equal(result.result.errorType, 'careless')
  assert.equal(result.stats.answered, 2, '叠加前一条词汇作答')
  assert.equal(result.stats.correct, 1)

  const saved = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'daily-progress.json'), 'utf8'))
  assert.equal(saved.reviews[item.key].kind, 'question')
  assert.equal(saved.reviews[item.key].lapses, 1)
  assert.ok(saved.mistakes?.[item.key], '答错必须写入错题库')
  assert.equal(saved.mistakes[item.key].errorType, 'careless')
  assert.equal(saved.mistakes[item.key].count, 1)
  assert.equal(saved.mistakes[item.key].resolvedAt, null)
})

test('答错后可以补报 / 修改错因，非法类型会被拒绝', () => {
  const saved = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'daily-progress.json'), 'utf8'))
  const key = Object.keys(saved.mistakes || {}).find((name) => name.startsWith('question:'))
  assert.ok(key, '应存在待归类的错题')

  const reported = daily.reportMistakeType({ key, errorType: 'grammar' })
  assert.equal(reported.errorType, 'grammar')
  assert.equal(reported.label, '语法错')

  assert.throws(() => daily.reportMistakeType({ key, errorType: 'nonsense' }), /错误类型/)
  assert.throws(() => daily.reportMistakeType({ key: 'question:none:none', errorType: 'locate' }), /错题/)
})

test('今天刚错的题下一轮出同知识点变式题，答对后错题自动解决', () => {
  const before = daily.reviewStats({ days: 7 }).unresolvedMistakes
  assert.ok(before >= 1, '应存在未解决的错题')

  const saved = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'daily-progress.json'), 'utf8'))
  const unresolved = Object.keys(saved.mistakes || {}).filter((name) => !saved.mistakes[name].resolvedAt)
  const target = unresolved[0]
  assert.ok(target, '应有未解决的错题')

  const redo = daily.todayQueue({ limit: 12 }).items.find((row) => row.key === target)
  assert.ok(redo, '未解决的错题应回到队列')
  assert.equal(redo.variant, true, '未解决错题应出变式题')
  assert.ok(redo.variantScope, '变式题应标注来源范围')
  assert.ok(redo.variantId && (redo.variantId !== redo.questionId || redo.variantPassageId !== redo.passageId),
    '变式题应是另一道题（题目 id 只在文章内唯一）')
  assert.ok(redo.stem && redo.options.length >= 2)

  const solved = daily.answerToday({ key: target, answer: redo.answer, variantId: redo.variantId })
  assert.equal(solved.result.correct, true)

  const after = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'daily-progress.json'), 'utf8'))
  assert.ok(after.mistakes[target].resolvedAt, '答对变式题后错题应标记解决')

  const stats = daily.reviewStats({ days: 7 })
  assert.equal(stats.unresolvedMistakes, before - 1)
  assert.equal(stats.trend.length, 7)
})

test('词汇答错也进错题库，标记错因后答对会解决', () => {
  const queue = daily.todayQueue({ limit: 12 })
  const item = queue.items.find((row) => row.kind === 'word')
  assert.ok(item, '队列里应有词条')

  const wrong = daily.answerToday({ key: item.key, outcome: 'unknown', errorType: 'alien' })
  assert.equal(wrong.result.correct, false)
  assert.equal(wrong.result.errorType, 'alien')

  const saved = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'daily-progress.json'), 'utf8'))
  assert.equal(saved.mistakes[item.key].errorType, 'alien')
  assert.equal(saved.mistakes[item.key].resolvedAt, null)

  const right = daily.answerToday({ key: item.key, outcome: 'known' })
  assert.equal(right.result.correct, true)
  const updated = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'daily-progress.json'), 'utf8'))
  assert.ok(updated.mistakes[item.key].resolvedAt, '词汇答对后错题应解决')
})

test('reviewStats 提供待复习、完成率与掌握趋势', () => {
  const stats = daily.reviewStats({ days: 7 })
  assert.ok(Number.isInteger(stats.dueTotal))
  assert.ok(stats.dueByKind && 'word' in stats.dueByKind && 'question' in stats.dueByKind)
  assert.ok(stats.completionRate >= 0 && stats.completionRate <= 100)
  assert.ok(Number.isInteger(stats.masteredWords))
  assert.equal(stats.trend.length, 7)
  for (const point of stats.trend) {
    assert.match(point.day, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(point.accuracy >= 0 && point.accuracy <= 100)
  }
})

test('到期条目会优先回到队列，未到期的不会重复出现', () => {
  const file = path.join(TMP, 'study', 'daily-progress.json')
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
  const key = Object.keys(saved.reviews).find((name) => name.startsWith('word:'))
  assert.ok(key, '应存在已作答的词条')

  const queue = daily.todayQueue({ limit: 12 })
  assert.ok(!queue.items.some((item) => item.key === key), '未到期条目不应出现在今日队列')

  saved.reviews[key].dueAt = activity.shiftDay(activity.dayKey(), -1)
  fs.writeFileSync(file, JSON.stringify(saved), 'utf8')
  const dueQueue = daily.todayQueue({ limit: 12 })
  const found = dueQueue.items.find((item) => item.key === key)
  assert.ok(found, '到期条目应排进队列')
  assert.equal(found.source, 'review')
})

test('行为统计只计真实动作，心跳时长不计入有效学习次数', () => {
  const before = daily.behaviorSummary({ days: 7 }).today.actions
  activity.recordActivityTime({ subject: 'english', module: 'vocabulary', seconds: 30 })
  assert.equal(daily.behaviorSummary({ days: 7 }).today.actions, before)
  activity.logActivity({ type: 'quiz', subject: 'english', module: 'grammar', itemId: 'quiz-1', title: '小测' })
  assert.equal(daily.behaviorSummary({ days: 7 }).today.actions, before + 1)
})

test('宿主提供今日队列、作答与行为统计接口', async () => {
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
      writeHead(status, headers) { this.statusCode = status; this.headers = headers || {} },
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

  const queue = await call('GET', '/dsh-study/api/today/queue?limit=8')
  assert.equal(queue.status, 200)
  assert.equal(queue.body.items.length, 8)
  assert.ok(queue.body.engagement.today)

  const word = queue.body.items.find((item) => item.kind === 'word')
  const answered = await call('POST', '/dsh-study/api/today/answer', { key: word.key, outcome: 'fuzzy' })
  assert.equal(answered.status, 200)
  assert.equal(answered.body.result.status, 'learning')
  assert.equal(answered.body.stats.answered >= 1, true)

  const mistake = await call('POST', '/dsh-study/api/today/mistake', { key: word.key, errorType: 'recall' })
  assert.equal(mistake.status, 200)
  assert.equal(mistake.body.errorType, 'recall')
  assert.equal(mistake.body.label, '见过想不起')

  const badMistake = await call('POST', '/dsh-study/api/today/mistake', { key: word.key, errorType: 'nope' })
  assert.equal(badMistake.status, 400)

  const bad = await call('POST', '/dsh-study/api/today/answer', { key: 'bad-key', outcome: 'known' })
  assert.equal(bad.status, 400)

  const wrongMethod = await call('POST', '/dsh-study/api/today/queue', {})
  assert.equal(wrongMethod.status, 405)

  const records = await call('GET', '/dsh-study/api/records?days=7')
  assert.equal(records.status, 200)
  assert.ok(records.body.engagement, '学习记录接口应返回行为统计')
  assert.ok(records.body.engagement.today.actions >= 1)
  assert.ok(records.body.review, '学习记录接口应返回复习队列统计')
  assert.ok('dueTotal' in records.body.review)
  assert.ok(Array.isArray(records.body.review.trend))
})
