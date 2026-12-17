import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  listCourses, listChapters, getChapter, getKnowledge,
  listQuestions, getQuestion, search, stats, listPapers,
  validateNormalizedChapter,
} from '../lib/exam408/db.js'

test('课程目录包含 408 四门课程，正文覆盖 DS01~03 + CO/OS/NW 全部 17 章', () => {
  const courses = listCourses()
  assert.deepEqual(courses.map(x => x.id), ['DS', 'CO', 'OS', 'NW'])
  // 已录入正文的章节：DS01~03（3 章）+ CO01~06、OS01~05、NW01~06（17 章）
  assert.equal(stats().loaded_chapters, 20)
  assert.equal(stats().content_status, 'draft')
})

test('章节列表可按课程筛选并区分目录与已录入正文', () => {
  const ds = listChapters({ course: 'DS' })
  assert.ok(ds.length > 1)
  assert.equal(ds.find(x => x.id === 'DS01').content_available, true)
  assert.equal(ds.find(x => x.id === 'DS02').content_available, true)
  assert.equal(ds.find(x => x.id === 'DS03').content_available, true)
  assert.deepEqual(listChapters({ course: 'UNKNOWN' }), [])
})

test('章节详情和知识点详情支持有效及无效 ID', () => {
  const chapter = getChapter('DS01')
  assert.equal(chapter.chapter.id, 'DS01')
  assert.equal(getChapter('../curriculum'), null)
  assert.equal(getKnowledge('DS01-01-K01').title, '数据')
  assert.equal(getKnowledge('missing'), null)
})

test('归一化模型：新旧章节字段统一、引用校验通过', () => {
  const ds03 = getChapter('DS03')
  assert.equal(ds03.chapter.reviewStatus, 'draft', 'content_status 兼容为 reviewStatus')
  assert.ok(ds03.knowledge.every(item => item.reviewStatus === 'draft'))
  const validation = validateNormalizedChapter(ds03)
  assert.deepEqual(validation.errors, [], `DS03 结构校验应无错误：${validation.errors.join('; ')}`)
  // DS02 的推导过程统一成字符串数组
  const ds02 = getChapter('DS02')
  assert.ok(ds02.knowledge.every(item => Array.isArray(item.derivation)))
})

test('选项统一成 {key, text}：旧字符串与新对象两种写法都兼容', () => {
  const choice = listQuestions({ type: 'example', chapter: 'DS03' }).items
    .concat(listQuestions({ type: 'exercise', chapter: 'DS03' }).items)
    .find(item => (item.options || []).length)
  assert.ok(choice, 'DS03 应有带选项的题目')
  assert.ok(choice.options.every(option => typeof option.key === 'string' && typeof option.text === 'string'))
  const legacy = listQuestions({ type: 'exercise', chapter: 'DS01' }).items.find(item => (item.options || []).length)
  assert.ok(legacy, 'DS01 应有带选项的题目')
  assert.equal(legacy.options[0].key, 'A')
  assert.ok(legacy.options[0].text.length > 0)
})

test('例题与练习可筛选、分页和按 ID 查询', () => {
  const examples = listQuestions({ type: 'example', page: 1, pageSize: 2 })
  assert.equal(examples.total, 21)
  assert.equal(examples.items.length, 2)
  assert.equal(examples.totalPages, 11)
  assert.equal(listQuestions({ type: 'exercise' }).total, 44)
  assert.equal(listQuestions({ page: 0, pageSize: 1000 }).pageSize, 100)
  assert.equal(getQuestion('DS01-EX003').kind, 'example')
  assert.equal(getQuestion('no-such-question'), null)
})

test('搜索同时覆盖目录和已录入正文，并去重', () => {
  const result = search('复杂度')
  assert.ok(result.total > 0)
  assert.ok(result.items.some(x => x.type === 'knowledge'))
  assert.ok(result.items.some(x => x.type === 'knowledge_outline'))
  assert.equal(search('').total, 0)
})

test('模拟卷与评分细则资产可从 assessment 目录读取', () => {
  const { papers, rubrics } = listPapers()
  assert.deepEqual(papers.map(x => x.id).sort(),
    ['DS03-PAPER-BASIC-01', 'DS03-PAPER-COMPREHENSIVE-01', 'DS03-PAPER-REINFORCE-01'])
  assert.equal(rubrics.length, 3)
  for (const paper of papers) {
    const rubric = rubrics.find(x => x.paper_id === paper.id)
    assert.ok(rubric, `${paper.id} 缺少评分细则`)
    assert.equal(paper.question_ids.length, paper.scores.length)
    assert.equal(paper.question_ids.reduce((a, _, i) => a + paper.scores[i], 0), paper.total_score)
  }
})

test('宿主路由已注册 408 API 与学习记录 API，并返回真实数据', async () => {
  process.env.DSH_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-408-route-'))
  const { EventEmitter } = await import('node:events')
  const plugin = (await import('../index.js')).default
  const routes = new Map()
  const connection = { isTrusted: () => true, requestRejection: () => false }
  const ctx = {
    effect(fn) { const dispose = fn(); return () => { try { dispose?.() } catch {} } },
    get(name) { return name === 'connection' ? connection : undefined },
    connection,
    webServer: { register(registration) { routes.set(registration.path, registration.handler); return () => routes.delete(registration.path) } },
    sessionController: { async create({ sessionId } = {}) { return { sessionId: sessionId || 'test-session' } }, async selectModel() {}, async prompt() {} },
  }
  plugin.apply(ctx)
  const call = (url, method = 'GET', body = null) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = method; req.url = url; req.headers = { host: '127.0.0.1:1234', 'content-type': 'application/json', 'x-dsh-study-client': '1' }
    if (body) queueMicrotask(() => { req.emit('data', Buffer.from(JSON.stringify(body))); req.emit('end') })
    const res = {
      statusCode: 200,
      writeHead(code, headers) { this.statusCode = code; this.headers = headers },
      end(raw) { try { resolve({ status: this.statusCode, body: raw ? JSON.parse(raw) : null }) } catch (error) { reject(error) } },
    }
    const handler = routes.get(url.split('?')[0])
    assert.ok(handler, `路由未注册：${url}`)
    Promise.resolve(handler(req, res)).catch(reject)
  })
  const courses = await call('/dsh-study/api/exam408/courses')
  assert.equal(courses.status, 200)
  assert.equal(courses.body.courses.length, 4)
  const detail = await call('/dsh-study/api/exam408/chapter?id=DS01')
  assert.equal(detail.body.chapter.chapter.id, 'DS01')
  const secondChapter = await call('/dsh-study/api/exam408/chapter?id=DS02')
  assert.equal(secondChapter.status, 200)
  assert.equal(secondChapter.body.chapter.knowledge.length, 22)
  const thirdChapter = await call('/dsh-study/api/exam408/chapter?id=DS03')
  assert.equal(thirdChapter.status, 200)
  assert.equal(thirdChapter.body.chapter.knowledge.length, 22)
  const missing = await call('/dsh-study/api/exam408/chapter?id=DS99')
  assert.equal(missing.status, 404)
  const papers = await call('/dsh-study/api/exam408/papers')
  assert.equal(papers.status, 200)
  assert.equal(papers.body.papers.length, 3)
  const progress = await call('/dsh-study/api/exam408/progress')
  assert.equal(progress.status, 200)
  assert.equal(progress.body.summary.attempts, 0)
  const saved = await call('/dsh-study/api/exam408/progress/knowledge', 'POST', { id: 'DS01-01-K01', status: 'learning' })
  assert.equal(saved.status, 200)
  assert.equal(saved.body.item.status, 'learning')
  const attempt = await call('/dsh-study/api/exam408/progress/attempt', 'POST', { question_id: 'DS01-Q001', selected_answer: 'A' })
  assert.equal(attempt.status, 200)
  assert.equal(attempt.body.attempt.is_correct, false)
  const mistakes = await call('/dsh-study/api/exam408/mistakes')
  assert.equal(mistakes.body.mistakes.length, 1)
})
