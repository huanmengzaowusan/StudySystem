import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-math-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const TOOL = path.join(ROOT, 'tools', 'study.mjs')

const mathdb = await import('../lib/mathdb.js')

function cli(...args) {
  const out = execFileSync(process.execPath, [TOOL, ...args, '--json'], {
    encoding: 'utf8',
    env: { ...process.env, DSH_HOME: TMP },
  })
  return JSON.parse(out)
}

test('高等数学数据完整：12 章 / 48 节，每节含公式、例题与易错点', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/math-basics.json'), 'utf8'))
  assert.equal(raw.id, 'math-basics')
  assert.equal(raw.chapters.length, 12)

  const chapterIds = new Set()
  let sectionCount = 0
  for (const chapter of raw.chapters) {
    assert.ok(chapter.id && !chapterIds.has(chapter.id), `章节 id 重复或缺失：${chapter.id}`)
    chapterIds.add(chapter.id)
    assert.ok(chapter.title)
    assert.ok(chapter.summary)
    assert.ok(['基础', '重点', '难点'].includes(chapter.level))
    assert.ok(chapter.sections.length >= 4, `${chapter.id} 小节数量不足`)

    const titles = new Set()
    for (const section of chapter.sections) {
      sectionCount += 1
      assert.ok(section.title && !titles.has(section.title), `小节标题重复：${section.title}`)
      titles.add(section.title)
      assert.ok(Array.isArray(section.body) && section.body.length >= 2, `${section.title} 缺少要点`)
      assert.ok(Array.isArray(section.formulas) && section.formulas.length >= 1, `${section.title} 缺少公式`)
      assert.ok(Array.isArray(section.examples) && section.examples.length >= 1, `${section.title} 缺少例题`)
      for (const example of section.examples) {
        assert.ok(example.question && example.answer, `${section.title} 例题缺少题干或答案`)
        assert.ok(Array.isArray(example.steps) && example.steps.length >= 1)
      }
      assert.ok(Array.isArray(section.exercises) && section.exercises.length === 3, `${section.title} 应含 3 道配套练习`)
      for (const exercise of section.exercises) {
        assert.ok(['基础', '提高', '综合'].includes(exercise.level), `${section.title} 练习难度不合法`)
        assert.ok(exercise.question, `${section.title} 练习缺少题干`)
        assert.ok(exercise.hint, `${section.title} 练习缺少提示`)
        assert.ok(exercise.answer, `${section.title} 练习缺少答案`)
      }
      assert.ok(Array.isArray(section.pitfalls) && section.pitfalls.length >= 1, `${section.title} 缺少易错点`)
    }
  }
  assert.equal(sectionCount, 48)

  const stats = mathdb.mathStats()
  assert.equal(stats.chapters, 12)
  assert.equal(stats.sections, 48)
  assert.equal(stats.exercises, 144)

  const all = mathdb.listMathExercises()
  assert.equal(all.length, 144)
  assert.equal(new Set(all.map((item) => item.id)).size, 144)
  assert.ok(all.every((item) => item.chapterId && item.sectionTitle && item.question && item.answer))
})

test('章节搜索覆盖公式与例题，章节详情返回完整字段', () => {
  const hit = mathdb.listMathChapters({ query: '洛必达' })
  assert.ok(hit.some((chapter) => chapter.id === 'mean-value'))

  const series = mathdb.listMathChapters({ query: '级数' })
  assert.ok(series.length >= 1)

  const spring = mathdb.listMathChapters({ query: '弹簧' })
  assert.ok(spring.some((chapter) => chapter.id === 'integral-application'))

  const chapter = mathdb.getMathChapter('limits')
  assert.equal(chapter.title, '第 1 章 · 函数与极限')
  assert.equal(chapter.sections.length, 4)
  const section = chapter.sections[0]
  assert.ok(Array.isArray(section.formulas))
  assert.ok(Array.isArray(section.examples))
  assert.equal(section.exercises.length, 3)
  assert.ok(Array.isArray(section.pitfalls))
  assert.equal(mathdb.getMathChapter('not-exists'), null)
})

test('配套练习可按章节、难度、关键词与数量筛选', () => {
  const limits = mathdb.listMathExercises({ chapter: 'limits' })
  assert.equal(limits.length, 12)
  assert.ok(limits.every((item) => item.chapterId === 'limits'))

  const advanced = mathdb.listMathExercises({ chapter: 'limits', level: '综合' })
  assert.equal(advanced.length, 4)
  assert.ok(advanced.every((item) => item.level === '综合'))

  const spring = mathdb.listMathExercises({ query: '弹簧' })
  assert.ok(spring.some((item) => item.chapterId === 'integral-application'))

  const limited = mathdb.listMathExercises({ chapter: 'series', limit: 2 })
  assert.equal(limited.length, 2)
  assert.ok(limited.every((item) => item.chapterId === 'series'))

  assert.deepEqual(mathdb.listMathExercises({ chapter: 'not-exists' }), [])
})

test('命令行可读取高等数学统计、章节列表与章节详情', () => {
  const stats = cli('math-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.chapters, 12)
  assert.equal(stats.stats.sections, 48)
  assert.equal(stats.stats.exercises, 144)

  const chapters = cli('math-chapters', '--q', '积分')
  assert.equal(chapters.ok, true)
  assert.ok(chapters.chapters.length >= 1)

  const chapter = cli('math-chapter', '--id', 'series')
  assert.equal(chapter.ok, true)
  assert.equal(chapter.chapter.id, 'series')
  assert.ok(chapter.chapter.sections[0].formulas.length >= 1)
  assert.equal(chapter.chapter.sections[0].exercises.length, 3)

  const exercises = cli('math-exercises', '--chapter', 'limits', '--level', '基础')
  assert.equal(exercises.ok, true)
  assert.equal(exercises.total, 4)
  assert.ok(exercises.exercises.every((item) => item.level === '基础'))
})

test('宿主接口可读取高等数学知识库', async () => {
  const { EventEmitter } = await import('node:events')
  const plugin = (await import('../lib/index.js')).default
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

  const stats = await call('GET', '/dsh-study/api/mathdb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.chapters, 12)
  assert.equal(stats.body.stats.sections, 48)
  assert.equal(stats.body.stats.exercises, 144)

  const list = await call('GET', '/dsh-study/api/mathdb/chapters?q=级数')
  assert.equal(list.status, 200)
  assert.ok(list.body.chapters.some((chapter) => chapter.id === 'series'))

  const detail = await call('GET', '/dsh-study/api/mathdb/chapter?id=limits')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.chapter.sections.length, 4)
  assert.ok(detail.body.chapter.sections[0].formulas.length >= 1)
  assert.equal(detail.body.chapter.sections[0].exercises.length, 3)

  const exercises = await call('GET', '/dsh-study/api/mathdb/exercises?chapter=series&limit=2')
  assert.equal(exercises.status, 200)
  assert.equal(exercises.body.total, 2)
  assert.equal(exercises.body.exercises.length, 2)
  assert.ok(exercises.body.exercises.every((item) => item.chapterId === 'series'))

  const missing = await call('GET', '/dsh-study/api/mathdb/chapter?id=nope')
  assert.equal(missing.status, 404)
})

test('客户端注册高等数学面板并导出组件', async () => {
  const code = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'higher-math'"), '模块路由应包含 higher-math')
  assert.ok(code.includes('/mathdb'), '面板应使用 mathdb 接口')
  assert.ok(code.includes('配套练习'), '小节应渲染配套练习')
  assert.ok(code.includes('查看答案'), '练习题应支持展开答案')
  assert.ok(code.includes('exports.MathPanel'), '应导出 MathPanel')

  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load(entry) {
        captured = entry
        return entry
      },
    },
  }
  await import('../lib/client.js')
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
  assert.equal(typeof mod.MathPanel, 'function')
  assert.doesNotThrow(() => mod.MathPanel())
})
