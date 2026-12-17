import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-exercise-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const TOOL = path.join(ROOT, 'tools', 'study.mjs')

const mathdb = await import('../lib/math/mathdb.js')
const lineardb = await import('../lib/math/lineardb.js')

function cli(...args) {
  const out = execFileSync(process.execPath, [TOOL, ...args, '--json'], {
    encoding: 'utf8',
    env: { ...process.env, DSH_HOME: TMP },
  })
  return JSON.parse(out)
}

test('题库数据：章节练习 + 教材参考题全部带题型、来源与分步解析', () => {
  for (const [file, bankCount, sectionCount] of [
    ['math-basics.json', 144, 144],
    ['linear-algebra.json', 90, 90],
  ]) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data', file), 'utf8'))
    assert.equal(raw.problemBank.length, bankCount, `${file} 题库数量`)
    const ids = new Set()
    let sections = 0
    for (const sectionChapter of raw.chapters) {
      for (const section of sectionChapter.sections) {
        for (const exercise of section.exercises) {
          sections += 1
          assert.ok(exercise.type, `${file} 章节练习缺少题型`)
          assert.ok(exercise.source, `${file} 章节练习缺少来源`)
          assert.ok(Array.isArray(exercise.tags) && exercise.tags.length)
          assert.ok(
            Array.isArray(exercise.analysis) && exercise.analysis.length >= 2,
            `${file} 章节练习缺少分步解析：${exercise.question}`,
          )
          assert.ok(exercise.analysis.every((step) => typeof step === 'string' && step.trim()))
        }
      }
    }
    assert.equal(sections, sectionCount, `${file} 章节练习数量`)
    for (const item of raw.problemBank) {
      assert.ok(item.id && !ids.has(item.id), `${file} 题库 id 重复：${item.id}`)
      ids.add(item.id)
      assert.ok(item.chapterId && item.chapterTitle)
      assert.ok(['基础', '提高', '综合'].includes(item.level))
      assert.ok(item.type && item.source)
      assert.ok(item.question && item.hint && item.answer)
      assert.ok(Array.isArray(item.tags) && item.tags.length)
      assert.ok(
        Array.isArray(item.analysis) && item.analysis.length >= 2,
        `${file} 教材参考题缺少分步解析：${item.id}`,
      )
      assert.ok(item.analysis.every((step) => typeof step === 'string' && step.trim()))
    }
  }
})

test('高等数学题库：288 题，支持章节 / 难度 / 题型 / 状态筛选', () => {
  const stats = mathdb.mathProblemStats()
  assert.equal(stats.total, 288)
  assert.equal(stats.chapters, 12)
  assert.equal(stats.sections, 48)
  assert.equal(stats.byLevel['基础'], 96)

  const limits = mathdb.listMathProblems({ chapter: 'limits' })
  assert.equal(limits.total, 24)
  assert.ok(limits.problems.every((item) => item.chapterId === 'limits'))

  const bankOnly = mathdb.listMathProblems({ chapter: 'limits', query: '同济第八版' })
  assert.equal(bankOnly.total, 12)

  const advanced = mathdb.listMathProblems({ chapter: 'limits', level: '提高' })
  assert.equal(advanced.total, 9)
  assert.ok(advanced.problems.every((item) => item.level === '提高'))

  const proofs = mathdb.listMathProblems({ type: '证明' })
  assert.ok(proofs.total >= 1)
  assert.ok(proofs.problems.every((item) => item.type === '证明'))

  const detail = mathdb.getMathProblem('limits-t1')
  assert.equal(detail.chapterId, 'limits')
  assert.ok(detail.question.includes('sin3x'))
  assert.ok(detail.answer.includes('3'))
  assert.ok(Array.isArray(detail.analysis) && detail.analysis.length >= 2)
  assert.ok(detail.analysis.some((step) => step.includes('极限')))
  assert.equal(detail.progress.status, 'todo')

  const sectionDetail = mathdb.getMathProblem('limits-s2-e1')
  assert.ok(Array.isArray(sectionDetail.analysis) && sectionDetail.analysis.length >= 2)

  assert.equal(mathdb.getMathProblem('not-exists'), null)
})

test('线性代数题库：180 题，题量与章节分布一致', () => {
  const stats = lineardb.linearProblemStats()
  assert.equal(stats.total, 180)
  assert.equal(stats.chapters, 6)
  assert.equal(stats.sections, 30)

  const matrix = lineardb.listLinearProblems({ chapter: 'matrix' })
  assert.equal(matrix.total, 30)

  const detail = lineardb.getLinearProblem('matrix-t4')
  assert.ok(detail.question.includes('AX=B'))
  assert.ok(detail.answer.includes('X='))

  const facets = lineardb.linearProblemFacets()
  assert.equal(facets.chapters.length, 6)
  assert.ok(facets.types.some((item) => item.name === '证明'))
})

test('做题进度独立保存，并可按已做 / 收藏筛选', () => {
  const progress = mathdb.updateMathProblemProgress('series-t3', { status: 'done', star: true })
  assert.equal(progress.status, 'done')
  assert.equal(progress.star, true)

  const file = path.join(TMP, 'study', 'math-problem-progress.json')
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
  assert.equal(raw['series-t3'].status, 'done')

  assert.equal(mathdb.listMathProblems({ status: 'starred' }).total, 1)
  assert.equal(mathdb.listMathProblems({ status: 'done', chapter: 'series' }).total, 1)

  const cleared = mathdb.updateMathProblemProgress('series-t3', { status: 'todo', star: false })
  assert.equal(cleared.status, 'todo')
  assert.equal(mathdb.listMathProblems({ status: 'starred' }).total, 0)
  assert.throws(() => mathdb.updateMathProblemProgress('nope', { status: 'done' }), /不存在/)
  assert.throws(() => mathdb.updateMathProblemProgress('series-t3', { status: 'doing' }), /不合法/)
})

test('命令行可查询题库、题目详情与更新进度', () => {
  const list = cli('math-problems', '--chapter', 'limits', '--level', '基础')
  assert.equal(list.ok, true)
  assert.equal(list.total, 8)
  assert.equal(list.stats.total, 288)

  const one = cli('math-problem', '--id', 'limits-s1-e1')
  assert.equal(one.ok, true)
  assert.equal(one.problem.chapterId, 'limits')

  const updated = cli('la-progress', '--id', 'determinant-t1', '--status', 'done')
  assert.equal(updated.ok, true)
  assert.equal(updated.progress.status, 'done')

  const filtered = cli('la-problems', '--status', 'done')
  assert.equal(filtered.total, 1)
})

test('宿主接口提供习题列表、详情与进度写入', async () => {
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
      writeHead(status, headers) { this.statusCode = status; this.headers = headers || {} },
      end(payload) {
        try { resolve({ status: this.statusCode, body: JSON.parse(String(payload || '{}')) }) }
        catch (e) { reject(e) }
      },
    }
    const handler = routes.get(url.split('?')[0])
    if (!handler) { reject(new Error(`没有注册路由：${url}`)); return }
    handler(req, res, body).catch(reject)
    if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body)))
    req.emit('end')
  })

  const list = await call('GET', '/dsh-study/api/mathdb/problems?chapter=series&pageSize=5')
  assert.equal(list.status, 200)
  assert.equal(list.body.stats.total, 288)
  assert.equal(list.body.problems.length, 5)

  const detail = await call('GET', '/dsh-study/api/mathdb/problem?id=series-t3')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.problem.type, '计算')
  assert.ok(Array.isArray(detail.body.problem.analysis) && detail.body.problem.analysis.length >= 2)

  const missing = await call('GET', '/dsh-study/api/lineardb/problem?id=nope')
  assert.equal(missing.status, 404)

  const updated = await call('POST', '/dsh-study/api/lineardb/problem/progress', {
    id: 'similarity-quadratic-t4',
    status: 'done',
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.progress.status, 'done')
  assert.ok(updated.body.stats.done >= 1)

  const starred = await call('GET', '/dsh-study/api/lineardb/problems?status=done')
  assert.equal(starred.status, 200)
  assert.ok(starred.body.problems.some((item) => item.id === 'similarity-quadratic-t4'))
})

test('客户端提供独立习题页签和做题交互', () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes('function MathProblemsView'))
  assert.ok(code.includes('problemApiBase'))
  assert.ok(code.includes('ds-math-tabs'))
  assert.ok(code.includes('查看提示'))
  assert.ok(code.includes('查看答案'))
  assert.ok(code.includes('详细解析'))
  assert.ok(code.includes('ds-math-analysis'))
  assert.ok(code.includes('ds-math-step'))
  assert.ok(code.includes('problem.analysis'))
  assert.ok(code.includes('上一题'))
  assert.ok(code.includes('标记已做'))
  assert.ok(code.includes('HigherMathPanel'))
  assert.ok(/problemHint:\s*['"]章节练习 \+ 教材参考题['"]/.test(code), '习题页签不应硬编码题量')
  assert.equal(
    (code.match(/problemHint:\s*['"]章节练习 \+ 教材参考题['"]/g) || []).length,
    2,
    '高数与线代都应提供习题页签',
  )
})

test('客户端可渲染行列式与矩阵，而不是裸文本', () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes('function MathText'))
  assert.ok(code.includes('function MathMatrix'))
  assert.ok(code.includes('function parseLatexMatrix'))
  assert.ok(code.includes('function parsePipeMatrix'))
  assert.ok(code.includes('function parseMatrixShorthand'))
  assert.ok(code.includes('ds-matrix'))
  assert.ok(/display:\s*['"]inline-grid['"]/.test(code), '矩阵网格应有内联布局兜底')
  assert.ok(code.includes('is-vmatrix'))
  assert.ok(code.includes('vmatrix'))
  assert.ok(code.includes('h(MathText'))
  assert.ok(code.includes('if (el.textContent !== CSS) el.textContent = CSS'), '热更新时应覆盖旧样式标签')
  assert.ok(!code.includes('.ds-math-prob-item-q{font-size:12px;line-height:18px;color:var(--ds-text-2);display:-webkit-box'))
  assert.ok(code.includes('.ds-math-prob-item-q{display:block'))
})
