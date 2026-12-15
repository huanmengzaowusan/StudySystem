import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-politics-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const TOOL = path.join(ROOT, 'tools', 'study.mjs')

const politicsdb = await import('../lib/politics/politicsdb.js')

function cli(...args) {
  const out = execFileSync(process.execPath, [TOOL, ...args, '--json'], {
    encoding: 'utf8',
    env: { ...process.env, DSH_HOME: TMP },
  })
  return JSON.parse(out)
}

test('习概数据完整：导论 + 17 章 / 62 个专题 / 124 道课后思考', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/politics.json'), 'utf8'))
  assert.equal(raw.id, 'xigai')
  assert.equal(raw.chapters.length, 18)
  assert.equal(raw.chapters[0].id, 'introduction')
  assert.ok(Array.isArray(raw.sources) && raw.sources.length >= 3, '应记录公开资料来源')

  const chapterIds = new Set()
  let sectionCount = 0
  let exerciseCount = 0
  for (const chapter of raw.chapters) {
    assert.ok(chapter.id && !chapterIds.has(chapter.id), `章节 id 重复或缺失：${chapter.id}`)
    chapterIds.add(chapter.id)
    assert.ok(chapter.title)
    assert.ok(chapter.summary)
    assert.ok(['总论', '核心', '重点'].includes(chapter.level), `${chapter.id} 难度不合法`)
    assert.ok(Array.isArray(chapter.outline) && chapter.outline.length >= 4, `${chapter.id} 缺少本章知识框架`)
    assert.ok(Array.isArray(chapter.examPoints) && chapter.examPoints.length >= 3, `${chapter.id} 缺少常见考点`)
    assert.ok(chapter.sections.length >= 2, `${chapter.id} 学习专题数量不足`)

    const titles = new Set()
    for (const section of chapter.sections) {
      sectionCount += 1
      assert.ok(section.title && !titles.has(section.title), `专题标题重复：${section.title}`)
      titles.add(section.title)
      assert.ok(Array.isArray(section.body) && section.body.length >= 3, `${section.title} 缺少学习要点`)
      assert.ok(Array.isArray(section.keypoints) && section.keypoints.length >= 2, `${section.title} 缺少核心表述`)
      assert.ok(Array.isArray(section.examples) && section.examples.length >= 1, `${section.title} 缺少材料分析`)
      for (const example of section.examples) {
        assert.ok(example.question && example.answer, `${section.title} 材料分析缺少题干或答案`)
        assert.ok(Array.isArray(example.steps) && example.steps.length >= 1)
      }
      assert.ok(Array.isArray(section.exercises) && section.exercises.length === 2, `${section.title} 应含 2 道课后思考`)
      exerciseCount += section.exercises.length
      for (const exercise of section.exercises) {
        assert.ok(['基础', '提高', '综合'].includes(exercise.level), `${section.title} 练习难度不合法`)
        assert.ok(exercise.question, `${section.title} 练习缺少题干`)
        assert.ok(exercise.hint, `${section.title} 练习缺少提示`)
        assert.ok(exercise.answer, `${section.title} 练习缺少答案`)
      }
      assert.ok(Array.isArray(section.pitfalls) && section.pitfalls.length >= 1, `${section.title} 缺少易错点`)
    }
  }
  assert.equal(sectionCount, 62)
  assert.equal(exerciseCount, 124)

  const stats = politicsdb.politicsStats()
  assert.equal(stats.chapters, 18)
  assert.equal(stats.sections, 62)
  assert.equal(stats.exercises, 124)

  const all = politicsdb.listPoliticsExercises()
  assert.equal(all.length, 124)
  assert.equal(new Set(all.map((item) => item.id)).size, 124)
  assert.ok(all.every((item) => item.chapterId && item.sectionTitle && item.question && item.answer))
})

test('习概章节支持搜索，详情返回完整字段', () => {
  const modernization = politicsdb.listPoliticsChapters({ query: '中国式现代化' })
  assert.ok(modernization.some((chapter) => chapter.id === 'chinese-modernization'))

  const democracy = politicsdb.listPoliticsChapters({ query: '全过程人民民主' })
  assert.ok(democracy.some((chapter) => chapter.id === 'whole-process-democracy'))

  const security = politicsdb.listPoliticsExercises({ query: '总体国家安全观' })
  assert.ok(security.some((item) => item.chapterId === 'national-security'))

  const chapter = politicsdb.getPoliticsChapter('education-science-talent')
  assert.equal(chapter.title, '第 7 章 · 社会主义现代化建设的教育、科技、人才战略')
  assert.equal(chapter.sections.length, 4)
  assert.ok(chapter.outline.some((item) => item.includes('教育强国')))
  assert.ok(chapter.examPoints.some((item) => item.includes('科技自立自强')))
  const section = chapter.sections[0]
  assert.ok(Array.isArray(section.keypoints))
  assert.ok(Array.isArray(section.examples))
  assert.equal(section.exercises.length, 2)
  assert.ok(Array.isArray(section.pitfalls))
  assert.equal(politicsdb.getPoliticsChapter('not-exists'), null)
})

test('习概课后思考可按章节、难度、关键词与数量筛选', () => {
  const law = politicsdb.listPoliticsExercises({ chapter: 'rule-of-law' })
  assert.equal(law.length, 6)
  assert.ok(law.every((item) => item.chapterId === 'rule-of-law'))

  const advanced = politicsdb.listPoliticsExercises({ chapter: 'rule-of-law', level: '提高' })
  assert.equal(advanced.length, 2)
  assert.ok(advanced.every((item) => item.level === '提高'))

  const limited = politicsdb.listPoliticsExercises({ chapter: 'new-era', limit: 2 })
  assert.equal(limited.length, 2)
  assert.ok(limited.every((item) => item.chapterId === 'new-era'))

  assert.deepEqual(politicsdb.listPoliticsExercises({ chapter: 'not-exists' }), [])
})

test('命令行可读取习概统计、章节、详情与课后思考', () => {
  const stats = cli('xg-stats')
  assert.equal(stats.ok, true)
  assert.equal(stats.stats.chapters, 18)
  assert.equal(stats.stats.sections, 62)
  assert.equal(stats.stats.exercises, 124)

  const chapters = cli('xg-chapters', '--q', '共同富裕')
  assert.equal(chapters.ok, true)
  assert.ok(chapters.chapters.length >= 1)

  const chapter = cli('xg-chapter', '--id', 'introduction')
  assert.equal(chapter.ok, true)
  assert.equal(chapter.chapter.id, 'introduction')
  assert.ok(chapter.chapter.outline.length >= 4)
  assert.ok(chapter.chapter.examPoints.length >= 3)
  assert.equal(chapter.chapter.sections[0].exercises.length, 2)

  const exercises = cli('xg-exercises', '--chapter', 'chinese-modernization', '--level', '基础')
  assert.equal(exercises.ok, true)
  assert.equal(exercises.total, 3)
  assert.ok(exercises.exercises.every((item) => item.level === '基础'))
})

test('宿主接口可读取习概知识库', async () => {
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

  const stats = await call('GET', '/dsh-study/api/politicsdb/stats')
  assert.equal(stats.status, 200)
  assert.equal(stats.body.stats.chapters, 18)
  assert.equal(stats.body.stats.sections, 62)
  assert.equal(stats.body.stats.exercises, 124)
  assert.ok(stats.body.sources.length >= 3)

  const list = await call('GET', '/dsh-study/api/politicsdb/chapters?q=生态文明')
  assert.equal(list.status, 200)
  assert.ok(list.body.chapters.some((chapter) => chapter.id === 'ecological-civilization'))

  const detail = await call('GET', '/dsh-study/api/politicsdb/chapter?id=introduction')
  assert.equal(detail.status, 200)
  assert.equal(detail.body.chapter.sections.length, 6)
  assert.ok(detail.body.chapter.outline.length >= 4)
  assert.ok(detail.body.chapter.examPoints.length >= 3)
  assert.equal(detail.body.chapter.sections[0].exercises.length, 2)

  const exercises = await call('GET', '/dsh-study/api/politicsdb/exercises?chapter=party-leadership&limit=2')
  assert.equal(exercises.status, 200)
  assert.equal(exercises.body.total, 2)
  assert.ok(exercises.body.exercises.every((item) => item.chapterId === 'party-leadership'))

  const missing = await call('GET', '/dsh-study/api/politicsdb/chapter?id=nope')
  assert.equal(missing.status, 404)
})

test('客户端注册习概面板并导出组件', async () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'xi-gai'"), '模块路由应包含 xi-gai')
  assert.ok(code.includes('/politicsdb'), '面板应使用 politicsdb 接口')
  assert.ok(code.includes('核心表述'), '专题应渲染核心表述')
  assert.ok(code.includes('材料分析'), '专题应渲染材料分析')
  assert.ok(code.includes('课后思考'), '专题应渲染课后思考')
  assert.ok(code.includes('exports.XiGaiPanel'), '应导出 XiGaiPanel')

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
  assert.equal(typeof mod.XiGaiPanel, 'function')
  assert.doesNotThrow(() => mod.XiGaiPanel())
  assert.doesNotThrow(() => mod.MathPanel({ moduleId: 'xi-gai', subject: 'politics', apiBase: '/politicsdb' }))
})

test('习概科目排在大学英语之后', async () => {
  const { listSubjects } = await import('../lib/core/subjects.js')
  const ids = listSubjects().map((subject) => subject.id)
  assert.equal(ids.indexOf('politics'), ids.indexOf('english') + 1)
  const politics = listSubjects().find((subject) => subject.id === 'politics')
  assert.equal(politics.name, '大学政治')
  assert.equal(politics.modules.length, 1)
  assert.equal(politics.modules[0].id, 'xi-gai')
  assert.equal(politics.modules[0].name, '习概')
})
