import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { EventEmitter } from 'node:events'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const TOOL = path.join(ROOT, 'tools', 'question.mjs')

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-question-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP
process.env.DSH_AI_ANSWER_WAIT_MS = '300' // AI 求助/抓题等待注入短超时，避免故意不写文件的用例挂 9 分钟

const { languageFor } = await import('../lib/competition/languages.js')
const { writeEntry, listNotebook, readNotebookFile, listSites, exportNotebookMarkdown } = await import('../lib/competition/notebook.js')
const { verifyCode, javaClassName } = await import('../lib/competition/verify.js')
const { readJob, writeJob, patchJob, listJobs, pruneJobs, summarizeJob } = await import('../lib/competition/jobs.js')
const { registerCompetition } = await import('../lib/competition/host.js')
const { saveProblem, readProblem, upsertProblems } = await import('../lib/competition/bank.js')

const CONFIG_FILE = path.join(TMP, 'question.config.json')
let clientTestApi = null

function writeCfg(patch) {
  let cur = {}
  try { cur = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) } catch {}
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ ...cur, ...patch }, null, 2), 'utf8')
}

writeCfg({
  language: 'C++17',
  compileCheck: true,
  model: { provider: 'test-provider', model: 'test-model' },
  problemTimeoutMin: 15,
  notebookDir: path.join(TMP, 'notebooks'),
})

// ── 宿主桩：把路由收集起来直接调用 ──────────────────────────────────────
const routes = new Map()
let promptImpl = async () => {}
const promptCalls = []
let _selectModelCalls = 0

const sessionController = {
  async create({ sessionId }) { return { sessionId: sessionId || 'created-session' } },
  async selectModel() { _selectModelCalls += 1 },
  async prompt(args) {
    promptCalls.push(args)
    return promptImpl(args)
  },
}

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
  sessionController,
}

registerCompetition(ctx)

function fakeReq(method, url, body, headers) {
  const req = new EventEmitter()
  req.method = method
  req.url = url
  req.headers = { host: '127.0.0.1:9999', ...(headers || {}) }
  if (body !== undefined && !req.headers['content-type']) {
    req.headers['content-type'] = 'application/json'
  }
  req.destroy = () => {}
  process.nextTick(() => {
    if (body !== undefined) req.emit('data', Buffer.from(body))
    req.emit('end')
  })
  return req
}

function fakeRes() {
  let resolve
  const done = new Promise((r) => { resolve = r })
  const res = {
    statusCode: 0,
    writeHead(status) { res.statusCode = status },
    end(body) { res.body = body; resolve() },
  }
  res.wait = () => done
  return res
}

async function call(method, url, body, { raw = false, headers } = {}) {
  const pathname = url.split('?')[0]
  const handler = routes.get(pathname)
  assert.ok(handler, `route not found: ${pathname}`)
  const payload = body === undefined ? undefined : raw ? String(body) : JSON.stringify(body)
  const req = fakeReq(method, url, payload, headers)
  const res = fakeRes()
  await handler(req, res)
  await res.wait()
  return { status: res.statusCode, json: res.body ? JSON.parse(res.body) : null }
}

async function waitFor(fn, timeout = 20000, interval = 50) {
  const started = Date.now()
  for (;;) {
    const value = await fn()
    if (value) return value
    if (Date.now() - started > timeout) throw new Error('waitFor 超时')
    await new Promise((r) => setTimeout(r, interval))
  }
}

function jobIdFromPrompt(text) {
  const m = String(text).match(/--job "([^"]+)"/)
  assert.ok(m, 'prompt 里应该有 --job')
  return m[1]
}

/** 模拟 AI 记录一题：直接读改写任务文件（与 CLI 的语义一致）。 */
function simulateRecord(jobId, title) {
  return patchJob(jobId, (job) => {
    const entries = Array.isArray(job.entries) ? job.entries.slice() : []
    const index = entries.length + 1
    entries.push({
      title,
      difficulty: job.difficulty || '简单',
      relDir: `mock/${index}`,
      codeRel: `mock/${index}/solution.cpp`,
      noteRel: `mock/${index}/note.md`,
      at: new Date().toISOString(),
    })
    const done = entries.length
    const now = new Date().toISOString()
    if (job.status === 'cancelled') return { entries, done, updatedAt: now }
    if (done >= Math.max(1, Number(job.count) || 1)) {
      return { entries, done, status: 'done', updatedAt: now, finishedAt: now }
    }
    return { entries, done, status: 'running', updatedAt: now }
  })
}

// ── 1. 语言映射 ─────────────────────────────────────────────────────────
test('语言白名单映射', () => {
  assert.equal(languageFor('C++17').ext, '.cpp')
  assert.equal(languageFor('c++20').label, 'C++20')
  assert.equal(languageFor('Python 3').ext, '.py')
  assert.equal(languageFor('python').label, 'Python 3')
  assert.equal(languageFor('Java').ext, '.java')
  assert.equal(languageFor('Rust'), null)
})

// ── 1b. 宿主编译检查：按语言分派、可降级、不抛错 ───────────────────────
test('编译检查按语言分派并安全降级', () => {
  assert.equal(javaClassName('public class TwoSum {}'), 'TwoSum')
  assert.equal(javaClassName('class Solution {}'), 'Solution')

  const noneDir = fs.mkdtempSync(path.join(TMP, 'verify-none-'))
  const none = verifyCode({ code: 'int main(){}', language: 'C++17' }, {
    hasCommand: () => false,
    run: () => { throw new Error('不应该执行') },
    makeDir: () => noneDir,
  })
  assert.equal(none.skipped, true)
  assert.match(none.message, /编译器/)
  assert.equal(fs.existsSync(noneDir), false, '临时目录应被清理')

  let cppCall = null
  const ok = verifyCode({ code: 'int main(){}', language: 'C++17' }, {
    hasCommand: (cmd) => cmd === 'g++',
    run: (cmd, args) => { cppCall = { cmd, args }; return { ok: true, output: '' } },
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'verify-ok-')),
  })
  assert.equal(ok.ok, true)
  assert.equal(ok.tool, 'g++')
  assert.equal(cppCall.cmd, 'g++')
  assert.deepEqual(cppCall.args.slice(0, 2), ['-std=c++17', '-c'])

  const bad = verifyCode({ code: 'if True print(1)', language: 'Python 3' }, {
    hasCommand: () => true,
    run: () => ({ ok: false, output: 'SyntaxError: invalid syntax' }),
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'verify-bad-')),
  })
  assert.equal(bad.ok, false)
  assert.match(bad.message, /SyntaxError/)

  let javaArgs = null
  const java = verifyCode({ code: 'public class TwoSum {}', language: 'Java' }, {
    hasCommand: () => true,
    run: (cmd, args) => { javaArgs = args; return { ok: true, output: '' } },
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'verify-java-')),
  })
  assert.equal(java.ok, true)
  assert.equal(java.tool, 'javac')
  assert.ok(javaArgs[javaArgs.length - 1].endsWith('TwoSum.java'), '文件名应与 public 类名一致')

  const empty = verifyCode({ code: '   ', language: 'C++17' })
  assert.equal(empty.ok, false)
})

// ── 2. 分词器：块注释不丢字符 ───────────────────────────────────────────
test('C++ 分词器保留 /* 且跨行不丢字符', async () => {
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
  const { nbTokenizeLine } = mod.__test
  clientTestApi = mod.__test

  const single = nbTokenizeLine('/* foo */ int x;', false)
  assert.equal(single.tokens.map((t) => t.text).join(''), '/* foo */ int x;')
  assert.ok(single.tokens.some((t) => t.type === 'comment' && t.text === '/*'))

  const a = nbTokenizeLine('int a; /* start', false)
  const b = nbTokenizeLine('middle', a.blockComment)
  const c = nbTokenizeLine('end */ int b;', b.blockComment)
  const joined = [...a.tokens, ...b.tokens, ...c.tokens].map((t) => t.text).join('')
  assert.equal(joined, 'int a; /* startmiddleend */ int b;')

  // 冒烟：空数据下两个页面都能走完一次渲染，UI 改动不引入未定义引用
  assert.doesNotThrow(() => mod.QuestionSection())
  assert.doesNotThrow(() => mod.NotebookPage())
})

// ── 2a. Java / Python 高亮分词 ──────────────────────────────────────────
test('Java 与 Python 分词器保留原文并识别关键字', () => {
  const { nbHighlightJava, nbHighlightPython, nbTokenizePythonLine } = clientTestApi

  const java = nbHighlightJava('public class A { String s = "//x"; /* c */ }')
  const javaText = java.flat().map((t) => t.text).join('')
  assert.equal(javaText, 'public class A { String s = "//x"; /* c */ }')
  assert.ok(java[0].some((t) => t.type === 'keyword' && t.text === 'public'))
  assert.ok(java[0].some((t) => t.type === 'string' && t.text === '"//x"'), '字符串里的 // 不能当注释')
  assert.equal(java[0].filter((t) => t.type === 'comment').map((t) => t.text).join(''), '/* c */')

  const py = nbHighlightPython('def f():\n    return "a#b"  # ok')
  assert.deepEqual(py.map((row) => row.map((t) => t.text).join('')), ['def f():', '    return "a#b"  # ok'])
  assert.ok(py[0].some((t) => t.type === 'keyword' && t.text === 'def'))
  assert.ok(py[1].some((t) => t.type === 'keyword' && t.text === 'return'))
  assert.ok(py[1].some((t) => t.type === 'string' && t.text === '"a#b"'), '字符串里的 # 不能当注释')
  assert.ok(py[1].some((t) => t.type === 'comment' && t.text === '# ok'))

  // 跨行三引号：中间行整体按字符串处理，结束行回到正常分词
  const a = nbTokenizePythonLine('s = """abc', { triple: '' })
  const b = nbTokenizePythonLine('still inside', { triple: a.triple })
  const c = nbTokenizePythonLine('end""" + x', { triple: b.triple })
  assert.equal(a.triple, '"""')
  assert.equal(b.triple, '"""')
  assert.equal(c.triple, '')
  const joined = [...a.tokens, ...b.tokens, ...c.tokens].map((t) => t.text).join('')
  assert.equal(joined, 's = """abcstill insideend""" + x')
  assert.ok(b.tokens.every((t) => t.type === 'string'))
})

// ── 2b. 笔记筛选 + 搜索组合 ─────────────────────────────────────────────
test('笔记筛选与关键词搜索可叠加', () => {
  const { nbFilterProblems } = clientTestApi
  const problems = [
    { title: '两数之和', tags: ['哈希表'], difficulty: '简单' },
    { title: '最长回文子串', tags: ['双指针'], difficulty: '中等' },
    { title: '接雨水', tags: ['双指针'], difficulty: '困难' },
  ]
  const base = { filter: '全部', groupMode: 'difficulty', cat: null, query: '' }

  assert.equal(nbFilterProblems(problems, base).length, 3)
  assert.equal(nbFilterProblems(problems, { ...base, filter: '简单' }).length, 1)
  assert.equal(nbFilterProblems(problems, { ...base, query: '双指针' }).length, 2)
  assert.equal(nbFilterProblems(problems, { ...base, query: ' 接雨 ' }).length, 1)
  assert.equal(nbFilterProblems(problems, { ...base, query: '困难' }).length, 1)
  assert.equal(nbFilterProblems(problems, { ...base, query: '不存在' }).length, 0)

  assert.equal(nbFilterProblems(problems, { ...base, groupMode: 'tags', filter: '哈希表' }).length, 1)
  assert.equal(nbFilterProblems(problems, { ...base, groupMode: 'tags', cat: '算法数学' }).length, 2)
  assert.equal(nbFilterProblems(problems, { ...base, groupMode: 'tags', cat: '数据结构' }).length, 1)
  assert.equal(nbFilterProblems(problems, { ...base, groupMode: 'tags', cat: '算法数学', query: '中等' }).length, 1)
})

// ── 3. 笔记本：按语言写扩展名 / 围栏 / codeFile ──────────────────────────
test('笔记本按语言写入 solution.<ext>', () => {
  const cfg = { notebookDir: path.join(TMP, 'nb-unit') }
  const py = writeEntry({
    site: 'https://leetcode.cn/',
    difficulty: '简单',
    title: '两数之和',
    tags: ['哈希表'],
    code: 'print(1)',
    language: 'Python 3',
  }, cfg)
  assert.ok(py.codeRel.endsWith('/solution.py'), 'codeRel 应该是 solution.py')
  assert.equal(py.codeFile, 'solution.py')

  const list = listNotebook(cfg, 'https://leetcode.cn/')
  assert.equal(list.totals, 1)
  assert.equal(list.groups[0].entries[0].codeFile, 'solution.py')

  const code = readNotebookFile(cfg, py.codeRel)
  assert.equal(code.ext, '.py')
  const note = readNotebookFile(cfg, py.noteRel)
  assert.ok(note.content.includes('```python'))

  assert.throws(() => readNotebookFile(cfg, '../outside.md'), /路径无效|路径越界/)
})

// ── 3b. 站点枚举 + Markdown 导出 + 异常难度标签不越界 ──────────────────
test('站点枚举与 Markdown 导出', () => {
  const cfg = { notebookDir: path.join(TMP, 'nb-export') }
  writeEntry({
    site: 'https://www.luogu.com.cn/',
    difficulty: '普及',
    title: 'A+B',
    tags: ['模拟'],
    code: 'int main() { return 0; }',
    problem: '输入两个整数，输出它们的和。',
    thinking: '直接相加即可。',
    passed: '样例通过',
    language: 'C++17',
    verify: { ok: true, tool: 'g++', message: '编译检查通过' },
  }, cfg)
  writeEntry({
    site: 'https://leetcode.cn/',
    difficulty: '简单',
    title: '两数之和',
    tags: ['哈希表'],
    code: 'print(1)',
    problem: '题目原文',
    thinking: '用哈希表。',
    language: 'Python 3',
  }, cfg)

  const sites = listSites(cfg)
  assert.equal(sites.ok, true)
  assert.equal(sites.sites.length, 2)
  assert.equal(sites.sites.find((s) => s.slug === 'luogu').totals, 1)
  assert.equal(sites.sites.find((s) => s.slug === 'leetcode').totals, 1)

  const md = exportNotebookMarkdown(cfg, 'luogu')
  assert.equal(md.ok, true)
  assert.match(md.filename, /笔记\.md$/)
  assert.match(md.content, /A\+B/)
  assert.match(md.content, /输入两个整数/)
  assert.match(md.content, /编译检查：通过/)
  assert.match(md.content, /int main/)

  assert.equal(exportNotebookMarkdown(cfg, 'missing-site').ok, false)
  assert.equal(exportNotebookMarkdown(cfg, '../').ok, false, '非法站点标识应被拒绝')

  // 手工塞入恶意难度标签：不允许跳出站点目录
  const siteFile = path.join(TMP, 'nb-export', 'luogu', 'site.json')
  const site = JSON.parse(fs.readFileSync(siteFile, 'utf8'))
  site.tiers = ['..', '../../']
  fs.writeFileSync(siteFile, JSON.stringify(site), 'utf8')
  const list = listNotebook(cfg, 'https://www.luogu.com.cn/')
  assert.equal(list.ok, true)
  assert.equal(list.totals, 1, '真实记录不受恶意难度影响')
})

// ── 3c. 接口不回传绝对路径 ──────────────────────────────────────────────
test('笔记本与站点接口只回传短标签', async () => {
  const notebook = await call('GET', '/dsh-question/api/notebook?site=luogu')
  assert.equal(notebook.status, 200)
  assert.equal(notebook.json.root, undefined, '不应回传绝对路径')
  assert.ok(notebook.json.rootLabel)

  const sites = await call('GET', '/dsh-question/api/sites')
  assert.equal(sites.status, 200)
  assert.equal(sites.json.root, undefined, '不应回传绝对路径')
  assert.ok(sites.json.rootLabel)
})

// ── 3d. 自刷笔记目录：未配置提示、配置校验与路径越界 ────────────────────
test('自刷笔记目录支持配置并拒绝越界路径', async () => {
  const dir = path.join(TMP, 'self-src')
  fs.mkdirSync(path.join(dir, '入门'), { recursive: true })
  fs.writeFileSync(path.join(dir, '入门', 'a.cpp'), 'int main() { return 0; }', 'utf8')

  writeCfg({ selfNotesDir: '' })
  let res = await call('GET', '/dsh-question/api/self/list')
  assert.equal(res.json.configured, false, '未配置时应明确返回 configured=false')
  assert.equal(res.json.root, undefined)

  const relative = await call('POST', '/dsh-question/api/settings', { config: { selfNotesDir: 'relative/dir' } })
  assert.equal(relative.status, 400)

  const missing = await call('POST', '/dsh-question/api/settings', { config: { selfNotesDir: path.join(TMP, 'missing-self') } })
  assert.equal(missing.status, 400)

  const saved = await call('POST', '/dsh-question/api/settings', { config: { selfNotesDir: dir } })
  assert.equal(saved.status, 200)

  res = await call('GET', '/dsh-question/api/self/list')
  assert.equal(res.json.configured, true)
  assert.equal(res.json.total, 1)
  assert.equal(res.json.root, undefined, '不应回传绝对路径')
  assert.equal(res.json.rootLabel, 'self-src')
  assert.equal(res.json.difficulties[0].name, '入门')

  const file = await call('GET', `/dsh-question/api/self/file?path=${encodeURIComponent('入门/a.cpp')}`)
  assert.equal(file.status, 200)
  assert.match(file.json.content, /int main/)

  const bad = await call('GET', `/dsh-question/api/self/file?path=${encodeURIComponent('../outside.cpp')}`)
  assert.equal(bad.status, 400)
})

// ── 4. CLI：site 以 job 为准、记录后清理临时 JSON ────────────────────────
test('CLI record 使用任务站点并清理输入 JSON', () => {
  const jobId = 'job-cli-0001'
  const work = path.join(TMP, 'question-work')
  fs.mkdirSync(work, { recursive: true })
  writeJob({
    id: jobId,
    at: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'running',
    count: 1,
    done: 0,
    entries: [],
    site: 'https://www.luogu.com.cn/',
    siteName: '洛谷',
    difficulty: '普及',
  })
  const input = path.join(work, `${jobId}-1.json`)
  fs.writeFileSync(input, JSON.stringify({
    site: 'https://leetcode.cn/',
    difficulty: '简单',
    title: 'A+B',
    code: 'int main() { return 0; }',
    language: 'C++17',
  }), 'utf8')

  execFileSync(process.execPath, [TOOL, 'record', '--job', jobId, '--json', input], {
    env: { ...process.env, DSH_HOME: TMP },
    encoding: 'utf8',
  })

  const job = readJob(jobId)
  assert.equal(job.status, 'done')
  assert.equal(job.entries.length, 1)
  assert.equal(fs.existsSync(input), false, '临时 JSON 应该被清理')

  const luogu = listNotebook({ notebookDir: path.join(TMP, 'notebooks') }, 'https://www.luogu.com.cn/')
  assert.equal(luogu.totals, 1, '题目应归到 job 指定的洛谷')
  const leetcode = listNotebook({ notebookDir: path.join(TMP, 'notebooks') }, 'https://leetcode.cn/')
  assert.equal(leetcode.totals, 0, '不应被 data.site 带到 LeetCode')
})

// ── 4b. CLI：已取消任务不会被记录过程改回运行中 ──────────────────────────
test('CLI 记录不会复活已取消的任务', () => {
  const jobId = 'job-cli-0002'
  const work = path.join(TMP, 'question-work')
  fs.mkdirSync(work, { recursive: true })
  writeJob({
    id: jobId,
    at: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'cancelled',
    count: 2,
    done: 0,
    entries: [],
    site: 'https://codeforces.com/',
    siteName: 'Codeforces',
    difficulty: '800-1100',
    error: '已手动取消',
  })
  const input = path.join(work, `${jobId}-1.json`)
  fs.writeFileSync(input, JSON.stringify({
    site: 'https://codeforces.com/',
    difficulty: '800-1100',
    title: 'Cancelled-One',
    code: 'int main() { return 0; }',
  }), 'utf8')

  execFileSync(process.execPath, [TOOL, 'record', '--job', jobId, '--json', input], {
    env: { ...process.env, DSH_HOME: TMP },
    encoding: 'utf8',
  })
  const job = readJob(jobId)
  assert.equal(job.status, 'cancelled')
  assert.equal(job.done, 1)
  assert.equal(job.entries.length, 1)
})

// ── 4c. CLI：任务语言优先于 AI 填写的语言 ────────────────────────────────
test('CLI 以任务快照语言落盘', () => {
  const jobId = 'job-cli-lang-01'
  const work = path.join(TMP, 'question-work')
  fs.mkdirSync(work, { recursive: true })
  writeJob({
    id: jobId,
    at: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'running',
    count: 1,
    done: 0,
    entries: [],
    site: 'https://leetcode.cn/',
    siteName: 'LeetCode',
    difficulty: '简单',
    language: 'Python 3',
  })
  const input = path.join(work, `${jobId}-1.json`)
  // AI 把 language 写成了 C++17，但任务创建时快照的是 Python 3
  fs.writeFileSync(input, JSON.stringify({
    difficulty: '简单',
    title: '求和',
    code: 'print(1 + 1)',
    language: 'C++17',
  }), 'utf8')

  execFileSync(process.execPath, [TOOL, 'record', '--job', jobId, '--json', input], {
    env: { ...process.env, DSH_HOME: TMP },
    encoding: 'utf8',
  })
  const job = readJob(jobId)
  assert.equal(job.status, 'done')
  assert.ok(job.entries[0].codeRel.endsWith('/solution.py'), '应按任务语言写成 solution.py')
  assert.ok(!job.entries[0].codeRel.endsWith('solution.cpp'))
})

// ── 5. 编排器：逐题投递，全部记录后 done ────────────────────────────────
test('编排器逐题投递并在全部记录后完成', async () => {
  writeCfg({ problemTimeoutMin: 0.05, language: 'C++17' })
  promptCalls.length = 0
  promptImpl = async ({ content }) => {
    const text = content[0].text
    const id = jobIdFromPrompt(text)
    assert.match(text, /本次只解这一道题/)
    simulateRecord(id, '题' + (promptCalls.length))
  }

  const res = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '简单',
    count: 3,
  })
  assert.equal(res.status, 200)
  assert.ok(res.json.jobId)

  const job = await waitFor(() => {
    const j = readJob(res.json.jobId)
    return j && j.status === 'done' ? j : null
  })
  assert.equal(job.entries.length, 3)
  assert.equal(promptCalls.length, 3)
  assert.equal(job.error, '')
})

// ── 6. 真实 CLI 链路：编排器 + record（跨进程锁） ────────────────────────
test('编排器配合真实 CLI 记录，跨进程不丢进度', async () => {
  writeCfg({ problemTimeoutMin: 0.05, language: 'C++17', notebookDir: path.join(TMP, 'notebooks') })
  promptCalls.length = 0
  let seq = 0
  promptImpl = async ({ content }) => {
    const text = content[0].text
    const jobId = jobIdFromPrompt(text)
    const jsonPath = String(text.match(/--json "([^"]+)"/)[1])
    seq += 1
    fs.writeFileSync(jsonPath, JSON.stringify({
      site: 'https://www.acwing.com/',
      difficulty: '简单',
      title: '集成题' + seq,
      tags: ['模拟'],
      problem: '题目链接',
      code: 'int main() { return 0; }',
      thinking: '模拟一下',
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
      sample: 'ok',
      passed: '样例通过',
      language: 'C++17',
    }), 'utf8')
    execFileSync(process.execPath, [TOOL, 'record', '--job', jobId, '--json', jsonPath], {
      env: { ...process.env, DSH_HOME: TMP },
      encoding: 'utf8',
    })
  }

  const res = await call('POST', '/dsh-question/api/solve', {
    url: 'https://www.acwing.com/',
    difficulty: '简单',
    count: 2,
  })
  assert.equal(res.status, 200)
  const job = await waitFor(() => {
    const j = readJob(res.json.jobId)
    return j && j.status === 'done' ? j : null
  })
  assert.equal(job.entries.length, 2)
  assert.equal(promptCalls.length, 2)

  const nb = listNotebook({ notebookDir: path.join(TMP, 'notebooks') }, 'https://www.acwing.com/')
  assert.equal(nb.totals, 2)
  assert.ok(nb.groups[0].entries.every((entry) => entry.codeFile === 'solution.cpp'))
})

// ── 7. 超时：两次尝试后 failed，不会永远 running ─────────────────────────
test('单题超时重试后任务标记失败', async () => {
  writeCfg({ problemTimeoutMin: 0.02, language: 'C++17' })
  promptCalls.length = 0
  promptImpl = async () => { /* 故意不记录 */ }

  const res = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '中等',
    count: 1,
  })
  assert.equal(res.status, 200)

  const job = await waitFor(() => {
    const j = readJob(res.json.jobId)
    return j && j.status === 'failed' ? j : null
  }, 15000)
  assert.equal(promptCalls.length, 2, '应该重试一次')
  assert.match(job.error, /第 1 题/)
})

// ── 7. 取消：停止后续投递 ────────────────────────────────────────────────
test('取消任务后不再投递下一道', async () => {
  writeCfg({ problemTimeoutMin: 15, language: 'C++17' })
  promptCalls.length = 0
  promptImpl = async () => { /* 不记录，保持 running */ }

  const res = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '困难',
    count: 2,
  })
  assert.equal(res.status, 200)
  await waitFor(() => promptCalls.length >= 1)

  const cancel = await call('POST', '/dsh-question/api/job/cancel', { id: res.json.jobId })
  assert.equal(cancel.status, 200)
  assert.equal(cancel.json.job.status, 'cancelled')

  await new Promise((r) => setTimeout(r, 1200))
  assert.equal(promptCalls.length, 1, '取消后不应再投递')
  await waitFor(() => readJob(res.json.jobId)?.status === 'cancelled')
})

// ── 7b. 续跑：从已记录条目之后继续 ──────────────────────────────────────
test('失败任务可以接着刷剩余题目', async () => {
  writeCfg({ problemTimeoutMin: 15, language: 'C++17' })
  promptCalls.length = 0
  const jobId = 'job-resume-0001'
  writeJob({
    id: jobId,
    at: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'failed',
    count: 3,
    done: 1,
    entries: [{
      title: '已完成的题',
      difficulty: '简单',
      relDir: 'mock/1',
      codeRel: 'mock/1/solution.cpp',
      noteRel: 'mock/1/note.md',
      at: new Date().toISOString(),
    }],
    site: 'https://leetcode.cn/',
    siteName: 'LeetCode',
    difficulty: '简单',
    error: '第 2 题超时',
    language: 'C++17',
  })
  promptImpl = async ({ content }) => {
    const text = content[0].text
    const id = jobIdFromPrompt(text)
    simulateRecord(id, '续跑题' + promptCalls.length)
  }

  const res = await call('POST', '/dsh-question/api/job/resume', { id: jobId })
  assert.equal(res.status, 200)
  // 编排器同步启动时就会把状态推进到 running，这里只要求任务重新进入活动状态
  assert.ok(['queued', 'running'].includes(res.json.job.status), `实际状态：${res.json.job.status}`)

  const job = await waitFor(() => {
    const j = readJob(jobId)
    return j && j.status === 'done' ? j : null
  }, 20000)
  assert.equal(job.entries.length, 3)
  assert.equal(promptCalls.length, 2, '只补剩下的 2 道')
  assert.match(promptCalls[0].content[0].text, /第 2 \/ 3 道题/, '应从第 2 题继续')

  const again = await call('POST', '/dsh-question/api/job/resume', { id: jobId })
  assert.equal(again.status, 409, '已完成的任务不能续跑')
})

// ── 8. 单飞：运行中再开任务返回 409 ──────────────────────────────────────
test('运行中重复开始任务返回 409', async () => {
  writeCfg({ problemTimeoutMin: 15, language: 'C++17' })
  promptCalls.length = 0
  promptImpl = async () => { /* 不记录 */ }

  const first = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '简单',
    count: 1,
  })
  assert.equal(first.status, 200)

  const second = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '简单',
    count: 1,
  })
  assert.equal(second.status, 409)
  assert.equal(second.json.job.id, first.json.jobId)

  await call('POST', '/dsh-question/api/job/cancel', { id: first.json.jobId })
  await waitFor(() => readJob(first.json.jobId)?.status === 'cancelled')
})

// ── 8b. 重启恢复：遗留的运行中任务启动时被标记失败 ──────────────────────
test('插件启动时把遗留的运行中任务标记为失败', () => {
  const jobId = 'job-orphan-01'
  writeJob({
    id: jobId,
    at: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'running',
    count: 1,
    done: 0,
    entries: [],
    site: 'https://leetcode.cn/',
    siteName: 'LeetCode',
    difficulty: '简单',
  })
  // 顺带验证启动时会清掉过期的临时 JSON
  const staleDir = path.join(TMP, 'question-work')
  fs.mkdirSync(staleDir, { recursive: true })
  const staleFile = path.join(staleDir, 'stale-job-01-1.json')
  const freshFile = path.join(staleDir, 'fresh-job-01-1.json')
  fs.writeFileSync(staleFile, '{}', 'utf8')
  fs.writeFileSync(freshFile, '{}', 'utf8')
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  fs.utimesSync(staleFile, twoDaysAgo, twoDaysAgo)

  const freshRoutes = new Map()
  registerCompetition({
    effect(fn) { const d = fn(); return () => { try { d && d() } catch {} } },
    get(name) { return name === 'connection' ? connection : undefined },
    connection,
    webServer: {
      register(registration) {
        freshRoutes.set(registration.path, registration.handler)
        return () => freshRoutes.delete(registration.path)
      },
    },
    sessionController,
  })
  const job = readJob(jobId)
  assert.equal(job.status, 'failed')
  assert.match(job.error, /任务已中断/)

  assert.equal(fs.existsSync(staleFile), false, '过期临时 JSON 应被清理')
  assert.equal(fs.existsSync(freshFile), true, '新的临时 JSON 不能被误删')
  fs.rmSync(freshFile, { force: true })
})

// ── 8b2. 创建任务时快照语言 ─────────────────────────────────────────────
test('创建任务时快照语言，之后改设置不影响本次任务', async () => {
  writeCfg({ language: 'Python 3', problemTimeoutMin: 15 })
  promptCalls.length = 0
  promptImpl = async () => { /* 不记录 */ }

  const res = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '简单',
    count: 1,
  })
  assert.equal(res.status, 200)
  const job = readJob(res.json.jobId)
  assert.equal(job.language, 'Python 3')

  await waitFor(() => promptCalls.length >= 1)
  assert.match(promptCalls[0].content[0].text, /Python 3/, '提示词应使用任务快照语言')

  // 中途改成 Java，不应影响这个任务已有的语言快照
  writeCfg({ language: 'Java' })
  assert.equal(readJob(res.json.jobId).language, 'Python 3')

  await call('POST', '/dsh-question/api/job/cancel', { id: res.json.jobId })
  await waitFor(() => readJob(res.json.jobId)?.status === 'cancelled')
  writeCfg({ language: 'C++17' })
})

// ── 8c. pruneJobs：无论多老，进行中的任务都不删 ─────────────────────────
test('pruneJobs 保留进行中的任务', () => {
  const jobsDir = path.join(TMP, 'question-jobs')
  const make = (id, status) => {
    const file = path.join(jobsDir, id + '.json')
    writeJob({
      id,
      at: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status,
      count: 1,
      done: 0,
      entries: [],
    })
    const old = new Date(Date.now() - 60 * 60 * 1000)
    fs.utimesSync(file, old, old)
    return file
  }
  const activeFile = make('job-prune-active1', 'running')
  const failedFile = make('job-prune-oldfail', 'failed')

  pruneJobs(0)

  assert.equal(fs.existsSync(activeFile), true, '进行中的任务应保留')
  assert.equal(fs.existsSync(failedFile), false, '已结束的旧任务应清理')
  patchJob('job-prune-active1', { status: 'cancelled' })
})

// ── 9. 设置 / 输入校验 ───────────────────────────────────────────────────
test('设置与请求体校验', async () => {
  const badLang = await call('POST', '/dsh-question/api/settings', { config: { language: 'Rust' } })
  assert.equal(badLang.status, 400)

  const relativeDir = await call('POST', '/dsh-question/api/settings', { config: { notebookDir: 'relative/notebook' } })
  assert.equal(relativeDir.status, 400)

  const rootDir = await call('POST', '/dsh-question/api/settings', { config: { notebookDir: path.parse(TMP).root } })
  assert.equal(rootDir.status, 400)

  const filePath = path.join(TMP, 'not-a-dir.txt')
  fs.writeFileSync(filePath, 'x', 'utf8')
  const fileDir = await call('POST', '/dsh-question/api/settings', { config: { notebookDir: filePath } })
  assert.equal(fileDir.status, 400, '笔记本目录不能是文件')

  const ok = await call('POST', '/dsh-question/api/settings', {
    config: { language: 'Python 3', problemTimeoutMin: 0.001, notebookDir: path.join(TMP, 'nb2') },
  })
  assert.equal(ok.status, 200)
  assert.equal(ok.json.config.language, 'Python 3')
  assert.equal(ok.json.config.problemTimeoutMin, 1, '设置接口最小 1 分钟')

  // lastSite 被前端整包回传，脏字段应被收敛，不能影响下次打开
  const dirty = await call('POST', '/dsh-question/api/settings', {
    config: { lastSite: { url: 123, name: { a: 1 }, tiers: ['简单', null, ' 中等  '] } },
  })
  assert.equal(dirty.status, 200)
  assert.deepEqual(dirty.json.config.lastSite, { url: '', name: '', tiers: ['简单', '中等'] })

  const restore = await call('POST', '/dsh-question/api/settings', {
    config: { language: 'C++17', problemTimeoutMin: 15 },
  })
  assert.equal(restore.status, 200)

  const badJson = await call('POST', '/dsh-question/api/solve', 'not-json', { raw: true })
  assert.equal(badJson.status, 400)

  const nothing = await call('POST', '/dsh-question/api/solve', { count: 2 })
  assert.equal(nothing.status, 400)

  const tooBig = await call('POST', '/dsh-question/api/solve', 'x'.repeat(2_100_000), { raw: true })
  assert.equal(tooBig.status, 413)

  const badCount = await call('POST', '/dsh-question/api/solve', {
    url: 'https://leetcode.cn/',
    difficulty: '简单',
    count: 99,
  })
  assert.equal(badCount.status, 200)
  const created = readJob(badCount.json.jobId)
  assert.equal(created.count, 20, '数量上限 20')
  await call('POST', '/dsh-question/api/job/cancel', { id: badCount.json.jobId })
  await waitFor(() => readJob(badCount.json.jobId)?.status === 'cancelled')
})

// ── 9b. 恢复默认设置 ─────────────────────────────────────────────────────
test('恢复默认设置会整体覆盖配置', async () => {
  const res = await call('POST', '/dsh-question/api/settings', { reset: true })
  assert.equal(res.status, 200)
  assert.equal(res.json.config.language, 'C++17')
  assert.equal(res.json.config.compileCheck, true)
  assert.equal(res.json.config.problemTimeoutMin, 15)
  assert.equal(res.json.config.notebookDir, '')
  assert.deepEqual(res.json.config.model, { provider: 'deepseek-account', model: 'deepseek-chat' })
  assert.deepEqual(res.json.config.lastSite, { url: '', name: '', tiers: [] })

  const onDisk = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
  assert.equal(onDisk.language, 'C++17', '恢复默认要写入磁盘')
  assert.equal(onDisk.notebookDir, '')

  // 还原测试环境配置，避免影响后续用例
  writeCfg({
    language: 'C++17',
    compileCheck: true,
    model: { provider: 'test-provider', model: 'test-model' },
    problemTimeoutMin: 15,
    notebookDir: path.join(TMP, 'notebooks'),
    lastSite: { url: '', name: '', tiers: [] },
  })
})

// ── 9c. 站点枚举 / 导出接口 ─────────────────────────────────────────────
test('站点枚举与导出接口可用', async () => {
  const sites = await call('GET', '/dsh-question/api/sites')
  assert.equal(sites.status, 200)
  assert.ok(Array.isArray(sites.json.sites))
  const luogu = sites.json.sites.find((s) => s.slug === 'luogu')
  assert.ok(luogu, '应该能枚举到洛谷笔记本')
  assert.ok(luogu.totals >= 1)

  const exp = await call('GET', '/dsh-question/api/export?site=luogu')
  assert.equal(exp.status, 200)
  assert.match(exp.json.filename, /笔记\.md$/)
  assert.match(exp.json.content, /刷题笔记本/)

  const bad = await call('GET', '/dsh-question/api/export?site=not-exist')
  assert.equal(bad.status, 400)

  const post = await call('POST', '/dsh-question/api/sites', {})
  assert.equal(post.status, 405)
})

// ── 10. 任务列表 / 最近任务 ──────────────────────────────────────────────
test('任务列表接口返回最近任务', async () => {
  const res = await call('GET', '/dsh-question/api/jobs?limit=5')
  assert.equal(res.status, 200)
  assert.ok(Array.isArray(res.json.jobs))
  assert.ok(res.json.jobs.length > 0)
  assert.ok(res.json.jobs.every((job) => typeof job.id === 'string'))
  assert.ok(listJobs(5).length > 0)
})

// ── 10b. 任务摘要包含逐题进度与语言快照 ────────────────────────────────
test('summarizeJob 暴露 slot / attempt / language', () => {
  const summary = summarizeJob({
    id: 'job-sum-0001',
    status: 'running',
    count: 3,
    done: 1,
    slot: 2,
    attempt: 2,
    language: 'Python 3',
    difficulty: '简单',
    entries: [{ title: '第一题' }],
    error: '',
  })
  assert.equal(summary.status, 'running')
  assert.equal(summary.count, 3)
  assert.equal(summary.done, 1)
  assert.equal(summary.slot, 2)
  assert.equal(summary.attempt, 2)
  assert.equal(summary.language, 'Python 3')
  assert.deepEqual(summary.entries, [{ title: '第一题' }])
})

// ── 11. 跨站请求拦截 ─────────────────────────────────────────────────────
test('跨站 Origin 请求被拒绝', async () => {
  const evil = await call('GET', '/dsh-question/api/jobs', undefined, {
    headers: { origin: 'https://evil.example' },
  })
  assert.equal(evil.status, 403)
  assert.match(evil.json.error, /跨站/)

  const same = await call('GET', '/dsh-question/api/jobs', undefined, {
    headers: { origin: 'http://127.0.0.1:9999' },
  })
  assert.equal(same.status, 200)

  // 没有 Origin 的本地客户端（curl / CLI / 插件自身）照常放行
  const none = await call('GET', '/dsh-question/api/jobs')
  assert.equal(none.status, 200)
})

// ── 12. 刷题工作台：题库 / 评测 / AI 求助 / AI 抓题 ──────────────────────
test('题库接口：meta / 蓝桥缓存列表 / 详情', async () => {
  const meta = await call('GET', '/dsh-question/api/bank/meta')
  assert.equal(meta.status, 200)
  assert.ok(meta.json.sites.some((s) => s.id === 'luogu' && s.mode === 'remote'))
  assert.ok(meta.json.sites.some((s) => s.id === 'lanqiao' && s.mode === 'remote'))
  assert.ok(Array.isArray(meta.json.luoguDifficulty) && meta.json.luoguDifficulty.length === 9)

  upsertProblems('lanqiao', [{ pid: 'LT1', title: '区间和', difficulty: 'LV2', tags: [] }])
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => '' })
  let list
  try {
    list = await call('GET', '/dsh-question/api/bank/list?site=lanqiao&difficulty=LV2')
  } finally {
    globalThis.fetch = originalFetch
  }
  assert.equal(list.status, 200)
  assert.equal(list.json.mode, 'cache')
  assert.equal(list.json.total, 1)
  assert.equal(list.json.problems[0].pid, 'LT1')

  saveProblem('lanqiao', { pid: 'LT1', title: '区间和', statement: '题面', samples: [{ input: '1', output: '1' }] })
  const problem = await call('GET', '/dsh-question/api/bank/problem?site=lanqiao&pid=LT1')
  assert.equal(problem.status, 200)
  assert.equal(problem.json.problem.title, '区间和')

  const missing = await call('GET', '/dsh-question/api/bank/problem?site=lanqiao&pid=NOPE')
  assert.equal(missing.status, 400)

  const noPid = await call('GET', '/dsh-question/api/bank/problem?site=lanqiao')
  assert.equal(noPid.status, 400)
})

test('洛谷 Cookie 不回显、可更新、可清除', async () => {
  const set = await call('POST', '/dsh-question/api/settings', { config: { luoguCookie: '__client_id=abc; __uid=1;' } })
  assert.equal(set.status, 200)
  const got = await call('GET', '/dsh-question/api/settings')
  assert.equal(got.json.config.luoguCookie, '', '明文 Cookie 不回传')
  assert.equal(got.json.config.hasLuoguCookie, true)
  const onDisk = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
  assert.equal(onDisk.luoguCookie, '__client_id=abc; __uid=1;')

  // 前端整包回传时 Cookie 字段是空的：不能把已存的清掉
  await call('POST', '/dsh-question/api/settings', { config: { language: 'C++17' } })
  const still = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
  assert.equal(still.luoguCookie, '__client_id=abc; __uid=1;')

  const cleared = await call('POST', '/dsh-question/api/luogu/cookie', { clear: true })
  assert.equal(cleared.status, 200)
  assert.equal(cleared.json.hasCookie, false)
  const afterClear = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
  assert.equal(afterClear.luoguCookie, '')
  const gotAfter = await call('GET', '/dsh-question/api/settings')
  assert.equal(gotAfter.json.config.hasLuoguCookie, false)
})

test('评测接口：落草稿、返回逐测试点报告、参数校验', async () => {
  const gpp = (() => {
    try { execFileSync('g++', ['--version'], { timeout: 5000, stdio: 'ignore' }); return true } catch { return false }
  })()
  saveProblem('luogu', {
    pid: 'PJP1', title: '评测测试', statement: 'A+B',
    samples: [{ input: '1 2\n', output: '3\n' }, { input: '3 4\n', output: '7\n' }],
  })
  const code = '#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b<<std::endl;}'
  const res = await call('POST', '/dsh-question/api/bank/judge', { site: 'luogu', pid: 'PJP1', code })
  assert.equal(res.status, 200)
  assert.equal(readProblem('luogu', 'PJP1').draft, code, '评测前代码要落成草稿')
  if (gpp) {
    assert.equal(res.json.ok, true)
    assert.equal(res.json.passed, 2)
    const wrong = await call('POST', '/dsh-question/api/bank/judge', {
      site: 'luogu', pid: 'PJP1',
      code: '#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a-b<<std::endl;}',
    })
    assert.equal(wrong.status, 200)
    assert.equal(wrong.json.ok, false)
    assert.equal(wrong.json.results[0].pass, false)
    assert.equal(wrong.json.results[0].expected.trim(), '3')
    assert.equal(wrong.json.results[0].actual.trim(), '-1', '报告要带实际输出')
  } else {
    assert.equal(res.json.compileOk, false)
    assert.match(res.json.compileMessage, /编译器/)
  }

  const empty = await call('POST', '/dsh-question/api/bank/judge', { site: 'luogu', pid: 'PJP1', code: '  ' })
  assert.equal(empty.status, 400)
  const noProblem = await call('POST', '/dsh-question/api/bank/judge', { site: 'luogu', pid: 'P-NOPE', code: 'int main(){}' })
  assert.equal(noProblem.status, 404)
})

test('编译器接口：自测运行、交卷计分、提交历史与详情', async () => {
  const gpp = (() => {
    try { execFileSync('g++', ['--version'], { timeout: 5000, stdio: 'ignore' }); return true } catch { return false }
  })()
  saveProblem('luogu', {
    pid: 'PSUB1', title: '交卷测试', statement: 'A+B',
    samples: [{ input: '1 2\n', output: '3\n' }, { input: '4 5\n', output: '9\n' }],
  })
  const code = '#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b<<std::endl;}'

  const run = await call('POST', '/dsh-question/api/bank/run', { code, language: 'C++17', input: '1 2\n' })
  assert.equal(run.status, 200)
  if (gpp) {
    assert.equal(run.json.verdict, 'RUN_OK')
    assert.equal(run.json.stdout.trim(), '3')
  }

  const submit = await call('POST', '/dsh-question/api/bank/submit', { site: 'luogu', pid: 'PSUB1', code, language: 'C++17' })
  assert.equal(submit.status, 200)
  assert.equal(submit.json.submission.code, undefined, '列表/提交返回不带大段代码')
  if (gpp) {
    assert.equal(submit.json.score, 100)
    assert.equal(submit.json.verdict, 'AC')
    assert.equal(submit.json.best.accepted, true)
  }

  const list = await call('GET', '/dsh-question/api/bank/submissions?site=luogu&pid=PSUB1')
  assert.equal(list.status, 200)
  assert.equal(list.json.submissions.length, 1)
  const id = list.json.submissions[0].id
  const detail = await call('GET', `/dsh-question/api/bank/submission?site=luogu&pid=PSUB1&id=${id}`)
  assert.equal(detail.status, 200)
  assert.equal(detail.json.submission.pid, 'PSUB1')
  assert.ok(detail.json.submission.code.includes('int main'))
  const missing = await call('GET', '/dsh-question/api/bank/submission?site=luogu&pid=PSUB1&id=nope')
  assert.equal(missing.status, 404)

  const noProblem = await call('POST', '/dsh-question/api/bank/submit', { site: 'luogu', pid: 'P-NOPE', code })
  assert.equal(noProblem.status, 404)
})

test('AI 求助：hint 只给提示、solution 给题解、支持追问', async () => {
  saveProblem('luogu', { pid: 'PJP2', title: '求助测试', statement: '题面内容', samples: [{ input: '1', output: '1' }] })
  const written = []
  const writtenFiles = []
  const oldImpl = promptImpl
  promptImpl = async (args) => {
    const text = args.content?.[0]?.text || ''
    written.push(text)
    const m = text.match(/写入文件 "([^"]+)"/)
    assert.ok(m, 'prompt 里要有回答文件路径')
    writtenFiles.push(m[1])
    fs.writeFileSync(m[1], '## 提示\n想想前缀和', 'utf8')
    return {}
  }
  try {
    const hint = await call('POST', '/dsh-question/api/bank/assist', { site: 'luogu', pid: 'PJP2', mode: 'hint', code: 'int main(){}' })
    assert.equal(hint.status, 200)
    assert.equal(hint.json.mode, 'hint')
    assert.match(hint.json.text, /前缀和/)
    assert.match(written[0], /不要直接给出完整代码/)
    assert.match(written[0], /题面内容/)
    assert.ok(!fs.existsSync(writtenFiles[0]), '回答文件要清理')

    const sol = await call('POST', '/dsh-question/api/bank/assist', {
      site: 'luogu', pid: 'PJP2', mode: 'solution', code: '',
      question: '为什么不用二分？',
      history: [{ role: 'ai', text: '上次说了前缀和' }],
    })
    assert.equal(sol.status, 200)
    assert.match(written[1], /完整题解/)
    assert.match(written[1], /我的追问：为什么不用二分/)
    assert.match(written[1], /上次说了前缀和/)
  } finally {
    promptImpl = oldImpl
  }

  const noProblem = await call('POST', '/dsh-question/api/bank/assist', { site: 'luogu', pid: 'P-NOPE2', mode: 'hint' })
  assert.equal(noProblem.status, 404)
})

test('AI 抓题入库：解析 JSON（含围栏）并合并缓存', async () => {
  const payload = [
    { pid: 'LT10', title: '抓题一', difficulty: 'LV3', tags: ['贪心'], statement: '题面A', samples: [{ input: 'x', output: 'y' }] },
    { title: '抓题二', statement: '题面B', samples: [] },
  ]
  const oldImpl = promptImpl
  promptImpl = async (args) => {
    const text = args.content?.[0]?.text || ''
    const m = text.match(/写入文件 "([^"]+)"/)
    if (m) fs.writeFileSync(m[1], '```json\n' + JSON.stringify(payload) + '\n```', 'utf8')
    return {}
  }
  try {
    const res = await call('POST', '/dsh-question/api/bank/ingest', { site: 'lanqiao', difficulty: 'LV3', count: 2 })
    assert.equal(res.status, 200)
    assert.equal(res.json.added, 2)
    const originalFetch = globalThis.fetch
    globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => '' })
    let list
    try {
      list = await call('GET', '/dsh-question/api/bank/list?site=lanqiao')
    } finally {
      globalThis.fetch = originalFetch
    }
    const titles = list.json.problems.map((p) => p.title)
    assert.ok(titles.includes('抓题一'))
    assert.ok(titles.includes('抓题二'), '没有 pid 的题目要用标题兜底入库')
    const detail = await call('GET', '/dsh-question/api/bank/problem?site=lanqiao&pid=LT10')
    assert.deepEqual(detail.json.problem.samples, [{ input: 'x', output: 'y' }])
  } finally {
    promptImpl = oldImpl
  }

  // promptImpl 已还原：AI 不写文件 → 抓题报错
  const again = await call('POST', '/dsh-question/api/bank/ingest', { site: 'lanqiao', difficulty: 'LV3' })
  assert.equal(again.status, 500)
  const noDiff = await call('POST', '/dsh-question/api/bank/ingest', { site: 'lanqiao' })
  assert.equal(noDiff.status, 400)
})

test('AI 补样例：解析 JSON 并合并进题目缓存', async () => {
  const oldImpl = promptImpl
  promptImpl = async (args) => {
    const text = args.content?.[0]?.text || ''
    assert.match(text, /全部样例/)
    assert.match(text, /按题意推演/)
    assert.match(text, /AI推演/)
    assert.match(text, /PJP2/)
    const m = text.match(/写入文件 "([^"]+)"/)
    assert.ok(m, 'prompt 里要有回答文件路径')
    fs.writeFileSync(m[1], JSON.stringify([
      { name: '样例1', input: '2\n', output: '4\n' },
      { name: '样例2', input: '0\n', output: '0\n' },
      { name: 'AI推演1', input: '1000000007\n', output: '1000000007\n' },
      { name: 'AI推演2', input: '2  \n', output: '4\n' }, // 输入与样例1 重复（尾空白差异）→ 应被去重
    ]), 'utf8')
    return {}
  }
  try {
    const res = await call('POST', '/dsh-question/api/bank/samples', { site: 'luogu', pid: 'PJP2' })
    assert.equal(res.status, 200)
    assert.equal(res.json.samples.length, 3)
    assert.match(res.json.message, /页面样例 2 组 \+ AI 推演 1 组/)
    assert.equal(res.json.samples[0].input, '2\n')
    const detail = await call('GET', '/dsh-question/api/bank/problem?site=luogu&pid=PJP2')
    assert.equal(detail.json.problem.samples.length, 3)
    assert.equal(detail.json.problem.samples[0].input, '2\n')
    assert.equal(detail.json.problem.samples[2].name, 'AI推演1')
  } finally {
    promptImpl = oldImpl
  }
  // AI 不写文件 → 报错；缺 pid → 400
  const bad = await call('POST', '/dsh-question/api/bank/samples', { site: 'luogu', pid: 'PJP2' })
  assert.equal(bad.status, 500)
  const noPid = await call('POST', '/dsh-question/api/bank/samples', { site: 'luogu' })
  assert.equal(noPid.status, 400)
})

test('AI 补样例：结果填空题走「推演最终答案」专项提示并落一组空输入样例', async () => {
  saveProblem('lanqiao', { pid: 'LT20', title: '七段码', statement: '本题为主观题/填空题，……输出一行答案。', samples: [] })
  const oldImpl = promptImpl
  promptImpl = async (args) => {
    const text = args.content?.[0]?.text || ''
    assert.match(text, /结果填空题/)
    assert.match(text, /input 写空字符串/)
    assert.doesNotMatch(text, /写入 \[\]/) // 填空题不允许 AI 交空数组
    const m = text.match(/写入文件 "([^"]+)"/)
    assert.ok(m, 'prompt 里要有回答文件路径')
    fs.writeFileSync(m[1], JSON.stringify([
      { name: 'AI推演1', input: '', output: '80\n' },
    ]), 'utf8')
    return {}
  }
  try {
    const res = await call('POST', '/dsh-question/api/bank/samples', { site: 'lanqiao', pid: 'LT20' })
    assert.equal(res.status, 200)
    assert.equal(res.json.samples.length, 1)
    assert.equal(res.json.samples[0].input, '')
    assert.equal(res.json.samples[0].output, '80\n')
    const detail = await call('GET', '/dsh-question/api/bank/problem?site=lanqiao&pid=LT20')
    assert.equal(detail.json.problem.samples.length, 1)
    assert.equal(detail.json.problem.samples[0].output, '80\n')
  } finally {
    promptImpl = oldImpl
  }
  // 填空题 AI 交空数组 → 报错文案走填空题分支
  promptImpl = async (args) => {
    const text = args.content?.[0]?.text || ''
    const m = text.match(/写入文件 "([^"]+)"/)
    if (m) fs.writeFileSync(m[1], '[]', 'utf8')
    return {}
  }
  try {
    const empty = await call('POST', '/dsh-question/api/bank/samples', { site: 'lanqiao', pid: 'LT20' })
    assert.equal(empty.status, 500)
    assert.match(empty.json.error, /未能推演出这道填空题/)
  } finally {
    promptImpl = oldImpl
  }
})

test.after(() => {
  try { fs.rmSync(TMP, { recursive: true, force: true }) } catch {}
})
