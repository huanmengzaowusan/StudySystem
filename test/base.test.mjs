import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-base-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
void HERE

const base = await import('../lib/english/base.js')
const listening = await import('../lib/english/listening.js')
const reading = await import('../lib/english/reading.js')
const papers = await import('../lib/english/papers.js')

// ── createDataLoader：解析一次缓存 + mtime 失效 + 手动 clear ──────────

test('createDataLoader 缓存解析结果并在 mtime 变化后重新解析', () => {
  const file = path.join(TMP, 'loader-fixture.json')
  fs.writeFileSync(file, JSON.stringify({ v: 1 }))
  let parses = 0
  const loader = base.createDataLoader({
    watch: [file],
    parse: () => {
      parses += 1
      return JSON.parse(fs.readFileSync(file, 'utf8'))
    },
  })

  assert.equal(loader.load().v, 1)
  assert.equal(loader.load().v, 1)
  assert.equal(parses, 1, 'mtime 未变时不应重新解析')

  fs.utimesSync(file, new Date(Date.now() + 2000), new Date(Date.now() + 2000))
  assert.equal(loader.load().v, 1)
  assert.equal(parses, 2, 'mtime 变化后应重新解析（编辑 JSON 免重启生效）')

  loader.clear()
  loader.load()
  assert.equal(parses, 3, 'clear 后应重新解析')
})

test('createDataLoader 在数据被编辑后返回新内容', () => {
  const file = path.join(TMP, 'loader-content.json')
  fs.writeFileSync(file, JSON.stringify({ v: 1 }))
  const loader = base.createDataLoader({ watch: [file], parse: () => JSON.parse(fs.readFileSync(file, 'utf8')) })
  assert.equal(loader.load().v, 1)
  fs.writeFileSync(file, JSON.stringify({ v: 2 }))
  assert.equal(loader.load().v, 2, '内容变化后下次 load 应返回新数据')
})

test('createDataLoader 对缺失文件给出 missing 指纹且不崩溃', () => {
  const missing = path.join(TMP, 'not-exist.json')
  let parses = 0
  const loader = base.createDataLoader({
    watch: [missing],
    parse: () => {
      parses += 1
      return { ok: true }
    },
  })
  assert.deepEqual(loader.load(), { ok: true })
  assert.deepEqual(loader.load(), { ok: true })
  assert.equal(parses, 1)
})

// ── 作答归一化与算分 ─────────────────────────────────────────────────

test('normalizePicks 校验作答键与选项越界', () => {
  const optionCountOf = (index) => (index === 0 ? 4 : 2)
  assert.deepEqual(base.normalizePicks({ 0: 2, '1': 1 }, 2, optionCountOf), [2, 1])
  assert.deepEqual(base.normalizePicks({}, 2, optionCountOf), [null, null], '未作答的题为 null')
  assert.deepEqual(base.normalizePicks({ 0: 2.7 }, 1, optionCountOf), [2], '选项序号截断为整数')
  assert.throws(() => base.normalizePicks(null, 2, optionCountOf), /作答格式/)
  assert.throws(() => base.normalizePicks([], 2, optionCountOf), /作答格式/)
  assert.throws(() => base.normalizePicks({ 5: 0 }, 2, optionCountOf), /题目序号不合法/)
  assert.throws(() => base.normalizePicks({ '-1': 0 }, 2, optionCountOf), /题目序号不合法/)
  assert.throws(() => base.normalizePicks({ 0: 4 }, 1, optionCountOf), /选项序号不合法/)
  assert.throws(() => base.normalizePicks({ 0: 'x' }, 1, optionCountOf), /选项序号不合法/)
})

test('scoreOf 四舍五入到 0–100', () => {
  assert.equal(base.scoreOf(1, 3), 33)
  assert.equal(base.scoreOf(2, 3), 67)
  assert.equal(base.scoreOf(3, 3), 100)
  assert.equal(base.scoreOf(0, 3), 0)
  assert.equal(base.scoreOf(0, 0), 0)
})

// ── createProgressStore：校验、默认态清理、原子写 ─────────────────────

test('createProgressStore 更新、清理默认态并校验字段', () => {
  const file = path.join(TMP, 'study', 'store-test.json')
  fs.rmSync(file, { force: true })
  const store = base.createProgressStore({
    file,
    entryFields: ['attempts', 'lastScore'],
  })

  // exists 校验
  assert.throws(() => store.update('ghost', { star: true }, {
    exists: () => false,
    notFoundMessage: '条目不存在：',
  }), /条目不存在：ghost/)

  // 状态不合法
  assert.throws(() => store.update('a', { status: 'done' }, { exists: () => true }), /状态不合法/)

  // 没有要更新的字段
  assert.throws(() => store.update('a', {}, { exists: () => true }), /没有要更新的字段/)

  // 分数非法报错（validate 抛出）
  assert.throws(() => store.update('a', { score: 120 }, {
    exists: () => true,
    validate: (patch) => {
      const extra = {}
      if (patch.score !== undefined) {
        const value = base.inputScore(patch.score)
        if (value === null) throw new Error('分数需在 0–100 之间')
        extra.score = value
      }
      return extra
    },
  }), /分数需在 0–100 之间/)

  // 正常写入：带分数 → attempts + lastScore + 状态推进
  const saved = store.update('a', { score: 75 }, {
    exists: () => true,
    validate: (patch) => {
      const extra = {}
      if (patch.score !== undefined) extra.score = base.inputScore(patch.score)
      return extra
    },
    apply: (next, extra) => {
      if (extra.score !== undefined) {
        next.attempts += 1
        next.lastScore = extra.score
        if (next.status === 'new') next.status = 'learning'
      }
    },
  })
  assert.equal(saved.status, 'learning')
  assert.equal(saved.attempts, 1)
  assert.equal(saved.lastScore, 75)

  // 回到默认态时记录被删除：仅设置过 star 的条目取消收藏后应清掉
  store.update('b', { star: true }, { exists: () => true })
  store.update('b', { star: false }, { exists: () => true })
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
  assert.equal(raw.b, undefined, '回到默认态后不应残留记录')

  // 但有作答历史的条目不算默认态（保留答题历史），status 复位后记录仍在
  store.update('a', { status: 'new' }, { exists: () => true })
  const rawA = JSON.parse(fs.readFileSync(file, 'utf8'))
  assert.equal(rawA.a.status, 'new')
  assert.equal(rawA.a.attempts, 1, '有作答历史时不应清理记录')
})

// ── 服务端判分：听力 / 阅读 / 套题 ───────────────────────────────────

function firstListening() {
  return listening.listMaterials({ pageSize: 200 }).materials[0]
}

test('gradeListening 比对答案、算分并写入进度', () => {
  fs.rmSync(path.join(TMP, 'study', 'listening-progress.json'), { force: true })
  const material = listening.getMaterial(firstListening().id)
  const questions = material.questions
  assert.ok(questions.length >= 2)

  // 全对 → 100 分
  const allRight = {}
  questions.forEach((question, index) => { allRight[index] = question.answer })
  let result = listening.gradeListening(material.id, allRight)
  assert.equal(result.score, 100)
  assert.equal(result.correctCount, questions.length)
  assert.equal(result.total, questions.length)
  assert.ok(result.results.every((row) => row.correct === true))
  assert.equal(result.progress.attempts, 1)
  assert.equal(result.progress.lastScore, 100)
  assert.equal(result.progress.status, 'learning')

  // 全错 → 0 分；attempts 累加
  const allWrong = {}
  questions.forEach((question, index) => { allWrong[index] = (question.answer + 1) % question.options.length })
  result = listening.gradeListening(material.id, allWrong)
  assert.equal(result.score, 0)
  assert.equal(result.correctCount, 0)
  assert.equal(result.progress.attempts, 2)

  // 非法作答直接报错，不写进度
  assert.throws(() => listening.gradeListening(material.id, { 99: 0 }), /题目序号不合法/)
  assert.throws(() => listening.gradeListening('ghost', allRight), /听力材料不存在/)

  // 进度文件确实落盘
  const raw = JSON.parse(fs.readFileSync(path.join(TMP, 'study', 'listening-progress.json'), 'utf8'))
  assert.equal(raw[material.id].attempts, 2)
})

test('gradeReading 比对答案并写进度', () => {
  fs.rmSync(path.join(TMP, 'study', 'reading-progress.json'), { force: true })
  const passage = reading.getPassage(reading.listPassages({ pageSize: 200 }).passages[0].id)
  const questions = passage.questions
  const half = {}
  questions.forEach((question, index) => {
    half[index] = index % 2 === 0 ? question.answer : (question.answer + 1) % question.options.length
  })
  const result = reading.gradeReading(passage.id, half)
  const expected = questions.filter((question, index) => index % 2 === 0).length
  assert.equal(result.correctCount, expected)
  assert.equal(result.score, Math.round((expected / questions.length) * 100))
  assert.ok(result.results.every((row, index) => row.correct === (index % 2 === 0)))
  assert.equal(result.progress.attempts, 1)
  assert.throws(() => reading.gradeReading('ghost', half), /阅读文章不存在/)
})

test('gradePaper 按「文章id:题目id」判分并记录用时', () => {
  fs.rmSync(path.join(TMP, 'study', 'papers-progress.json'), { force: true })
  const paper = papers.getPaper(papers.listPapers({ pageSize: 200 }).papers[0].id)
  const allRight = {}
  for (const passage of paper.passages) {
    for (const question of passage.questions) {
      allRight[`${passage.id}:${question.id}`] = question.answer
    }
  }
  const result = papers.gradePaper(paper.id, allRight, { duration: 1200 })
  assert.equal(result.score, 100)
  assert.equal(result.correctCount, result.total)
  assert.equal(result.progress.attempts, 1)
  assert.equal(result.progress.lastScore, 100)
  assert.equal(result.progress.bestScore, 100)
  assert.equal(result.progress.lastDuration, 1200)

  // 未知题目键 / 越界选项报错
  assert.throws(() => papers.gradePaper(paper.id, { 'no-such:q1': 0 }), /题目键不合法/)
  const firstRow = paper.passages[0].questions[0]
  assert.throws(() => papers.gradePaper(paper.id, {
    [`${paper.passages[0].id}:${firstRow.id}`]: firstRow.options.length,
  }), /选项序号不合法/)
  assert.throws(() => papers.gradePaper(paper.id, 'not-an-object'), /作答格式/)
  assert.throws(() => papers.gradePaper('ghost', allRight), /套题不存在/)
})

// ── 宿主路由：三个 /grade 端点 ───────────────────────────────────────

test('宿主判分接口返回成绩明细并写进度', async () => {
  fs.rmSync(path.join(TMP, 'study', 'listening-progress.json'), { force: true })
  fs.rmSync(path.join(TMP, 'study', 'reading-progress.json'), { force: true })
  fs.rmSync(path.join(TMP, 'study', 'papers-progress.json'), { force: true })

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
      writeHead(status) { this.statusCode = status },
      end(payload) {
        try { resolve({ status: this.statusCode, body: JSON.parse(String(payload || '{}')) }) }
        catch (e) { reject(e) }
      },
    }
    const handler = routes.get(url.split('?')[0])
    if (!handler) { reject(new Error(`没有注册路由：${url}`)); return }
    handler(req, res).catch(reject)
    if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body)))
    req.emit('end')
  })

  // 听力判分
  const material = listening.getMaterial(firstListening().id)
  const right = {}
  material.questions.forEach((question, index) => { right[index] = question.answer })
  const graded = await call('POST', '/dsh-study/api/listening/grade', { id: material.id, answers: right })
  assert.equal(graded.status, 200)
  assert.equal(graded.body.ok, true)
  assert.equal(graded.body.score, 100)
  assert.equal(graded.body.correctCount, material.questions.length)
  assert.ok(Array.isArray(graded.body.results))
  assert.ok(graded.body.stats.attempts >= 1)

  // 阅读判分（包含非法作答的 400 路径）
  const passage = reading.getPassage(reading.listPassages({ pageSize: 200 }).passages[0].id)
  const bad = await call('POST', '/dsh-study/api/reading/grade', { id: passage.id, answers: { 999: 0 } })
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /题目序号不合法/)

  // 套题判分
  const paper = papers.getPaper(papers.listPapers({ pageSize: 200 }).papers[0].id)
  const paperAnswers = {}
  for (const p of paper.passages) {
    for (const question of p.questions) paperAnswers[`${p.id}:${question.id}`] = question.answer
  }
  const paperGraded = await call('POST', '/dsh-study/api/papers/grade', {
    id: paper.id,
    answers: paperAnswers,
    duration: 900,
  })
  assert.equal(paperGraded.body.score, 100)
  assert.equal(paperGraded.body.progress.lastDuration, 900)
  assert.ok(paperGraded.body.stats.bestScore >= 100)
})

// ── P2：答题历史与错题本 ─────────────────────────────────────────────

test('normalizeHistoryRecord 归一化并截断，appendHistory 保留最近 20 条', () => {
  const record = base.normalizeHistoryRecord({
    at: '2026-12-14T10:00:00.000Z',
    score: 80,
    correct: 4,
    total: 5,
    duration: 300,
    wrong: ['0', '2'],
    picks: [1, null, 0],
  })
  assert.equal(record.at, '2026-12-14T10:00:00.000Z')
  assert.equal(record.score, 80)
  assert.equal(record.duration, 300)
  assert.deepEqual(record.wrong, ['0', '2'])
  assert.deepEqual(record.picks, [1, null, 0])

  // 缺失字段兜底 + 非法输入返回 null
  assert.equal(base.normalizeHistoryRecord({ score: 50 }).total, 0)
  assert.equal(base.normalizeHistoryRecord(null), null)
  assert.equal(base.normalizeHistoryRecord('x'), null)

  // appendHistory 截断到最近 20 条
  let history = []
  for (let i = 0; i < 25; i += 1) history = base.appendHistory(history, { score: i })
  assert.equal(history.length, 20)
  assert.equal(history[19].score, 24, '保留的是最近 20 条')
})

test('gradeListening 落盘答题历史（含答错题号与作答），重做全对移出错题本', () => {
  fs.rmSync(path.join(TMP, 'study', 'listening-progress.json'), { force: true })
  const material = listening.getMaterial(firstListening().id)
  const questions = material.questions

  // 第一次：故意答错第一题
  const first = {}
  questions.forEach((question, index) => {
    first[index] = index === 0 ? (question.answer + 1) % question.options.length : question.answer
  })
  const wrongRun = listening.gradeListening(material.id, first)
  assert.equal(wrongRun.progress.history.length, 1)
  assert.equal(wrongRun.progress.history[0].wrong.length, 1)
  assert.deepEqual(wrongRun.progress.history[0].wrong, ['0'])
  assert.deepEqual(wrongRun.progress.history[0].picks, first[0] !== undefined ? wrongRun.progress.history[0].picks : [])
  assert.equal(base.latestWrongKeys(wrongRun.progress).length, 1)

  const mistakes = listening.listListeningMistakes()
  const entry = mistakes.find((item) => item.id === material.id)
  assert.ok(entry, '答错的材料应出现在错题本')
  assert.equal(entry.questions.length, 1)
  assert.equal(entry.questions[0].key, '0')
  assert.ok(entry.questions[0].stem, '错题应带题面')
  assert.ok(Array.isArray(entry.questions[0].options))
  assert.equal(entry.questions[0].picked, first[0], '应记录我当时的选择')

  // 重做全对 → 自动移出错题本
  const allRight = {}
  questions.forEach((question, index) => { allRight[index] = question.answer })
  listening.gradeListening(material.id, allRight)
  assert.equal(listening.listListeningMistakes().find((item) => item.id === material.id), undefined)
  // 历史保留两条（答错 + 重做），最近一条无错题
  const final = listening.getMaterial(material.id)
  assert.equal(final.progress.history.length, 2)
  assert.equal(base.latestWrongKeys(final.progress).length, 0)
})

test('gradeReading / gradePaper 的历史与错题聚合', () => {
  fs.rmSync(path.join(TMP, 'study', 'reading-progress.json'), { force: true })
  fs.rmSync(path.join(TMP, 'study', 'papers-progress.json'), { force: true })

  // 阅读：答错偶数题
  const passage = reading.getPassage(reading.listPassages({ pageSize: 200 }).passages[0].id)
  const half = {}
  passage.questions.forEach((question, index) => {
    half[index] = index % 2 === 0 ? (question.answer + 1) % question.options.length : question.answer
  })
  reading.gradeReading(passage.id, half)
  const readingMistakes = reading.listReadingMistakes()
  const readingEntry = readingMistakes.find((item) => item.id === passage.id)
  assert.ok(readingEntry)
  assert.equal(readingEntry.questions.length, passage.questions.filter((_, index) => index % 2 === 0).length)
  assert.ok(readingEntry.questions[0].stem, '阅读错题应带题干')

  // 套题：答错第一篇第一题
  const paper = papers.getPaper(papers.listPapers({ pageSize: 200 }).papers[0].id)
  const answers = {}
  let flipped = false
  for (const p of paper.passages) {
    for (const question of p.questions) {
      if (!flipped) {
        answers[`${p.id}:${question.id}`] = (question.answer + 1) % question.options.length
        flipped = true
        continue
      }
      answers[`${p.id}:${question.id}`] = question.answer
    }
  }
  const wrongKey = Object.keys(answers)[0]
  papers.gradePaper(paper.id, answers, { duration: 600 })
  const paperMistakes = papers.listPaperMistakes()
  const paperEntry = paperMistakes.find((item) => item.id === paper.id)
  assert.ok(paperEntry)
  assert.equal(paperEntry.questions.length, 1)
  assert.equal(paperEntry.questions[0].key, wrongKey)
  assert.ok(paperEntry.questions[0].passageTitle, '套题错题应带文章标题')
  assert.equal(paperEntry.questions[0].picked, answers[wrongKey])
})

test('错题本聚合接口返回三个模块的数据', async () => {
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

  const call = (url) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = 'GET'
    req.url = url
    req.headers = { host: '127.0.0.1:1234' }
    const res = {
      statusCode: 200,
      writeHead(status) { this.statusCode = status },
      end(payload) { resolve({ status: this.statusCode, body: JSON.parse(String(payload || '{}')) }) },
    }
    const handler = routes.get(url.split('?')[0])
    if (!handler) { reject(new Error(`没有注册路由：${url}`)); return }
    handler(req, res).catch(reject)
    req.emit('end')
  })

  const all = await call('/dsh-study/api/mistakes')
  assert.equal(all.status, 200)
  assert.ok(Array.isArray(all.body.listening))
  assert.ok(Array.isArray(all.body.reading))
  assert.ok(Array.isArray(all.body.papers))

  const filtered = await call('/dsh-study/api/mistakes?module=listening')
  assert.equal(filtered.body.reading, undefined, '按模块过滤时不应返回其他模块')
})

test('audioPrune 按库与口音清理缓存文件', async () => {
  const audio = await import('../lib/english/audio.js')
  // audioCachePath 校验词必须真实存在于词库，取词库里第一个词来构造缓存路径
  const book = audio.audioWords('cet4')[0]?.w || 'apple'
  const dirOf = (accent) => path.dirname(audio.audioCachePath('cet4', book, accent))
  for (const accent of ['us', 'uk']) {
    fs.mkdirSync(dirOf(accent), { recursive: true })
    fs.writeFileSync(path.join(dirOf(accent), `${book.toLowerCase()}.mp3`), Buffer.alloc(1024))
  }
  const usOnly = audio.audioPrune({ book: 'cet4', accent: 'us' })
  assert.equal(usOnly.files, 1, '只清理 us 口音')
  assert.equal(usOnly.bytes, 1024)
  const rest = audio.audioPrune({ book: 'cet4' })
  assert.equal(rest.files, 1, '剩余 uk 口音的缓存')
  assert.throws(() => audio.audioPrune({ book: 'ghost' }), /未知音频库/)
  assert.throws(() => audio.audioPrune({ accent: 'jp' }), /口音只支持/)
})
