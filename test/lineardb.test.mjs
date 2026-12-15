import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-linear-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const TOOL = path.join(ROOT, 'tools', 'study.mjs')

const lineardb = await import('../lib/math/lineardb.js')

function cli(...args) {
  const out = execFileSync(process.execPath, [TOOL, ...args, '--json'], {
    encoding: 'utf8',
    env: { ...process.env, DSH_HOME: TMP },
  })
  return JSON.parse(out)
}

test('线性代数数据完整：6 章 / 30 节，按第七版目录组织，每节含知识点、公式、例题、练习与易错点', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/linear-algebra.json'), 'utf8'))
  assert.equal(raw.id, 'linear-algebra')
  assert.equal(raw.chapters.length, 6)

  const chapterIds = new Set()
  let sectionCount = 0
  let exerciseCount = 0
  for (const chapter of raw.chapters) {
    assert.ok(chapter.id && !chapterIds.has(chapter.id), `章节 id 重复或缺失：${chapter.id}`)
    chapterIds.add(chapter.id)
    assert.ok(chapter.title)
    assert.ok(chapter.summary)
    assert.ok(['基础', '重点', '难点'].includes(chapter.level))
    assert.ok(Array.isArray(chapter.outline) && chapter.outline.length >= 4, `${chapter.id} 缺少知识框架`)
    assert.ok(Array.isArray(chapter.examPoints) && chapter.examPoints.length >= 3, `${chapter.id} 缺少常见考点`)
    assert.ok(chapter.sections.length >= 3, `${chapter.id} 小节数量不足`)

    const titles = new Set()
    for (const section of chapter.sections) {
      sectionCount += 1
      assert.ok(section.title && !titles.has(section.title), `小节标题重复：${section.title}`)
      titles.add(section.title)
      assert.ok(Array.isArray(section.body) && section.body.length >= 4, `${section.title} 缺少要点`)
      assert.ok(Array.isArray(section.knowledge) && section.knowledge.length >= 5, `${section.title} 缺少知识点`)
      assert.ok(section.knowledge.every((item) => typeof item === 'string' && item.trim()), `${section.title} 知识点存在空条目`)
      assert.ok(Array.isArray(section.formulas) && section.formulas.length >= 4, `${section.title} 缺少公式`)
      assert.ok(Array.isArray(section.examples) && section.examples.length >= 1, `${section.title} 缺少例题`)
      for (const example of section.examples) {
        assert.ok(example.question && example.answer, `${section.title} 例题缺少题干或答案`)
        assert.ok(Array.isArray(example.steps) && example.steps.length >= 1)
      }
      assert.ok(Array.isArray(section.exercises) && section.exercises.length === 3, `${section.title} 应含 3 道配套练习`)
      exerciseCount += section.exercises.length
      for (const exercise of section.exercises) {
        assert.ok(['基础', '提高', '综合'].includes(exercise.level), `${section.title} 练习难度不合法`)
        assert.ok(exercise.question, `${section.title} 练习缺少题干`)
        assert.ok(exercise.hint, `${section.title} 练习缺少提示`)
        assert.ok(exercise.answer, `${section.title} 练习缺少答案`)
        assert.ok(Array.isArray(exercise.analysis) && exercise.analysis.length >= 2, `${section.title} 练习缺少分步解析`)
      }
      assert.ok(Array.isArray(section.pitfalls) && section.pitfalls.length >= 1, `${section.title} 缺少易错点`)
    }
  }
  assert.equal(sectionCount, 30)
  assert.equal(exerciseCount, 90)
  assert.deepEqual(
    raw.chapters.map((chapter) => chapter.sections.length),
    [5, 5, 3, 5, 7, 5],
    '各章节数应与第七版目录一致',
  )
  assert.deepEqual(
    raw.chapters.map((chapter) => chapter.id),
    ['determinant', 'matrix', 'elementary-linear-system', 'vector-group', 'similarity-quadratic', 'linear-space'],
  )

  const stats = lineardb.linearStats()
  assert.equal(stats.chapters, 6)
  assert.equal(stats.sections, 30)
  assert.equal(stats.exercises, 90)

  const all = lineardb.listLinearExercises()
  assert.equal(all.length, 90)
  assert.equal(new Set(all.map((item) => item.id)).size, 90)
  assert.ok(all.every((item) => item.chapterId && item.sectionTitle && item.question && item.answer))
  assert.ok(
    all.every((item) => Array.isArray(item.analysis) && item.analysis.length >= 2),
    '配套练习详情应保留分步解析',
  )
  assert.ok(all.every((item) => item.type && item.source), '配套练习详情应保留题型与来源')
})

test('线性代数章节支持搜索，详情返回完整字段', () => {
  const eigen = lineardb.listLinearChapters({ query: '特征值' })
  assert.ok(eigen.some((chapter) => chapter.id === 'similarity-quadratic'))

  const inverse = lineardb.listLinearExercises({ query: '逆矩阵' })
  assert.ok(inverse.some((item) => item.chapterId === 'matrix'))

  const similarity = lineardb.getLinearChapter('similarity-quadratic')
  assert.equal(similarity.sections.length, 7)
  assert.equal(similarity.sections[0].title, '5.1 向量的内积、长度及正交性')
  assert.equal(similarity.sections[6].title, '5.7 正定二次型')

  const space = lineardb.getLinearChapter('linear-space')
  assert.equal(space.sections.length, 5)
  assert.equal(space.sections[0].title, '6.1 线性空间的定义与性质')
  assert.equal(space.sections[4].title, '6.5 线性变换的矩阵表示式')

  const chapter = lineardb.getLinearChapter('determinant')
  assert.equal(chapter.title, '第 1 章 · 行列式')
  assert.equal(chapter.sections.length, 5)
  assert.ok(chapter.outline.some((item) => item.includes('范德蒙德')))
  assert.ok(chapter.examPoints.some((item) => item.includes('行列式')))
  const section = chapter.sections[0]
  assert.ok(Array.isArray(section.knowledge) && section.knowledge.length >= 5)
  assert.ok(Array.isArray(section.formulas))
  assert.ok(Array.isArray(section.examples))
  assert.equal(section.exercises.length, 3)
  assert.ok(Array.isArray(section.exercises[0].analysis) && section.exercises[0].analysis.length >= 2)
  assert.ok(section.exercises[0].type)
  assert.ok(Array.isArray(section.pitfalls))
  assert.equal(lineardb.getLinearChapter('not-exists'), null)
})

test('线性代数练习可按章节、难度、关键词与数量筛选', () => {
  const determinant = lineardb.listLinearExercises({ chapter: 'determinant' })
  assert.equal(determinant.length, 15)
  assert.ok(determinant.every((item) => item.chapterId === 'determinant'))

  const advanced = lineardb.listLinearExercises({ chapter: 'determinant', level: '综合' })
  assert.equal(advanced.length, 5)
  assert.ok(advanced.every((item) => item.level === '综合'))

  const limited = lineardb.listLinearExercises({ chapter: 'matrix', limit: 2 })
  assert.equal(limited.length, 2)
  assert.ok(limited.every((item) => item.chapterId === 'matrix'))

  assert.deepEqual(lineardb.listLinearExercises({ chapter: 'not-exists' }), [])
})

test('命令行可读取线性代数统计、章节、详情与练习', () => {
  const stats = cli('la-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.chapters, 6)
  assert.equal(stats.stats.sections, 30)
  assert.equal(stats.stats.exercises, 90)

  const chapters = cli('la-chapters', '--q', '矩阵')
  assert.equal(chapters.ok, true)
  assert.ok(chapters.chapters.length >= 1)

  const chapter = cli('la-chapter', '--id', 'determinant')
  assert.equal(chapter.ok, true)
  assert.equal(chapter.chapter.id, 'determinant')
  assert.ok(chapter.chapter.outline.length >= 4)
  assert.ok(chapter.chapter.examPoints.length >= 3)
  assert.equal(chapter.chapter.sections[0].exercises.length, 3)

  const exercises = cli('la-exercises', '--chapter', 'matrix', '--level', '基础')
  assert.equal(exercises.ok, true)
  assert.equal(exercises.total, 5)
  assert.ok(exercises.exercises.every((item) => item.level === '基础'))
})

test('宿主接口可读取线性代数知识库', async () => {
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

  const call = (method, url) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = method
    req.url = url
    req.headers = { host: '127.0.0.1:1234' }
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
    handler(req, res).catch(reject)
    req.emit('end')
  })

  const stats = await call('GET', '/dsh-study/api/lineardb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.chapters, 6)
  assert.equal(stats.body.stats.sections, 30)
  assert.equal(stats.body.stats.exercises, 90)

  const list = await call('GET', '/dsh-study/api/lineardb/chapters?q=二次型')
  assert.equal(list.status, 200)
  assert.ok(list.body.chapters.some((chapter) => chapter.id === 'similarity-quadratic'))

  const detail = await call('GET', '/dsh-study/api/lineardb/chapter?id=determinant')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.chapter.sections.length, 5)
  assert.ok(detail.body.chapter.outline.length >= 4)
  assert.ok(detail.body.chapter.examPoints.length >= 3)
  assert.ok(detail.body.chapter.sections[0].knowledge.length >= 5)
  assert.equal(detail.body.chapter.sections[0].exercises.length, 3)

  const exercises = await call('GET', '/dsh-study/api/lineardb/exercises?chapter=vector-group&limit=2')
  assert.equal(exercises.status, 200)
  assert.equal(exercises.body.total, 2)
  assert.ok(exercises.body.exercises.every((item) => item.chapterId === 'vector-group'))

  const missing = await call('GET', '/dsh-study/api/lineardb/chapter?id=nope')
  assert.equal(missing.status, 404)
})

test('客户端注册线性代数面板并导出组件', async () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'linear-algebra'"), '模块路由应包含 linear-algebra')
  assert.ok(code.includes('/lineardb'), '面板应使用 lineardb 接口')
  assert.ok(code.includes('配套练习'), '小节应渲染配套练习')
  assert.ok(code.includes('本章知识框架'), '章节应渲染知识框架')
  assert.ok(code.includes('常见考点'), '章节应渲染常见考点')
  assert.ok(code.includes('ds-knowledge-list'), '小节应渲染知识点区块')
  assert.ok(code.includes("knowledge: labels.knowledge || '知识点'"), '知识点标题应可配置')
  assert.ok(code.includes('ds-math-layout'), '学习任务应放在章节左侧的布局中')
  assert.ok(code.includes('ds-math-task-list'), '任务应使用左侧可滚动列表')
  assert.ok(code.includes('左侧列表可滚动'), '习题页应提示列表可滚动')
  assert.ok(
    code.includes('.ds-math-prob-item .ds-cdb-item-meta{white-space:normal'),
    '习题列表的章节来源应换行显示，不能被省略号截断',
  )
  assert.ok(
    code.includes('.ds-math-prob-source{flex:1 1 220px'),
    '习题详情来源应换行显示',
  )
  assert.ok(code.includes('exports.LinearAlgebraPanel'), '应导出 LinearAlgebraPanel')

  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load(entry) {
        captured = entry
        return entry
      },
    },
  }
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
  assert.equal(typeof mod.LinearAlgebraPanel, 'function')
  assert.doesNotThrow(() => mod.LinearAlgebraPanel())
  assert.doesNotThrow(() => mod.MathPanel({ moduleId: 'linear-algebra', apiBase: '/lineardb' }))
})
