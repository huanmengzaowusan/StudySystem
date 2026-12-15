import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-bank-test-'))
process.env.DSH_HOME = TMP

const {
  safePid,
  normalizeSamples,
  saveProblem,
  readProblem,
  saveDraft,
  upsertProblems,
  readIndex,
  luoguProblemFrom,
  bankList,
  bankProblem,
} = await import('../lib/competition/bank.js')
const { judgeCode, runCustomCode, normalizeOutput } = await import('../lib/competition/judge.js')

// ── 1. pid 清洗与样例归一化 ─────────────────────────────────────────────
test('safePid 保留安全字符并替换其它字符', () => {
  assert.equal(safePid('P1001'), 'P1001')
  assert.equal(safePid('CF-1234A'), 'CF-1234A')
  assert.equal(safePid('a b/c d'), 'a_b_c_d')
  assert.equal(safePid(''), 'unknown')
  assert.equal(safePid(null), 'unknown')
})

test('normalizeSamples 兼容洛谷 / 通用两种格式并过滤空样例', () => {
  assert.deepEqual(normalizeSamples([{ input: '1 2', output: '3' }]), [{ input: '1 2', output: '3' }])
  assert.deepEqual(normalizeSamples([{ '0': 'in', '1': 'out' }]), [{ input: 'in', output: 'out' }])
  assert.deepEqual(normalizeSamples([['i', 'o']]), [{ input: 'i', output: 'o' }])
  assert.deepEqual(normalizeSamples([null, { input: '', output: '' }, { input: 'x', output: 'y' }]),
    [{ input: 'x', output: 'y' }])
  assert.deepEqual(normalizeSamples('not-array'), [])
})

// ── 2. 缓存读写：详情 / 草稿 / 索引 ─────────────────────────────────────
test('题目详情读写与草稿保留', () => {
  saveProblem('luogu', {
    pid: 'P1001', title: 'A+B Problem', difficulty: '入门', tags: ['模拟'],
    statement: '求 A+B', samples: [{ input: '1 2', output: '3' }],
  })
  const first = readProblem('luogu', 'P1001')
  assert.equal(first.title, 'A+B Problem')
  assert.deepEqual(first.samples, [{ input: '1 2', output: '3' }])

  // 再保存一次不带 draft 的数据，草稿不能被清掉
  saveDraft('luogu', 'P1001', 'int main(){}')
  saveProblem('luogu', { pid: 'P1001', title: 'A+B Problem', statement: '求 A+B' })
  const second = readProblem('luogu', 'P1001')
  assert.equal(second.draft, 'int main(){}')
  assert.equal(second.difficulty, '入门', '再次保存缺省字段时应保留旧值')
})

test('索引按 pid 去重合并', () => {
  upsertProblems('lanqiao', [
    { pid: 'L1', title: '第一题', difficulty: 'LV1', tags: ['模拟'] },
    { pid: 'L2', title: '第二题', difficulty: 'LV2', tags: [] },
  ])
  const { added } = upsertProblems('lanqiao', [
    { pid: 'L2', title: '第二题（改）', difficulty: 'LV2', tags: ['贪心'] },
    { pid: 'L3', title: '第三题', difficulty: 'LV3', tags: [] },
  ])
  assert.equal(added, 1, '只有 L3 是新题')
  const { problems } = readIndex('lanqiao')
  assert.equal(problems.length, 3)
  const l2 = problems.find((p) => p.pid === 'L2')
  assert.equal(l2.title, '第二题（改）')
  assert.deepEqual(l2.tags, ['贪心'])
})

// ── 3. 洛谷题面归一化 ───────────────────────────────────────────────────
test('luoguProblemFrom 解析改版后的内嵌数据（content 题面 / name 标题 / 数组样例）', () => {
  // 2026 改版：/problem/<pid> 的 lentille-context 数据形状
  const raw = {
    data: {
      problem: {
        pid: 'P1001',
        name: 'A+B Problem',
        difficulty: 3,
        tags: [1, 2],                      // 改版后只剩数字 ID，解析不出名字就丢弃
        content: '# 题目背景\n\n输入两个数，输出和。',
        samples: [['1 2\n', '3\n']],
        hint: '直接加',
      },
    },
  }
  const p = luoguProblemFrom(raw)
  assert.equal(p.pid, 'P1001')
  assert.equal(p.title, 'A+B Problem')
  assert.equal(p.difficulty, '普及/提高−')
  assert.deepEqual(p.tags, [])
  assert.equal(p.statement, '# 题目背景\n\n输入两个数，输出和。')
  assert.deepEqual(p.samples, [{ input: '1 2\n', output: '3\n' }])
  assert.equal(luoguProblemFrom({}), null)
})

// ── 4. 列表：两站远程(mock fetch)与缓存回退 ───────────────────────────
test('bankList 蓝桥远程失败回退缓存并带警告', async () => {
  upsertProblems('lanqiao', [
    { pid: 'L1', title: '爬楼梯', difficulty: 'LV1', tags: [] },
    { pid: 'L2', title: '背包问题', difficulty: 'LV2', tags: ['背包'] },
    { pid: 'L3', title: '背包变形', difficulty: 'LV3', tags: [] },
  ])
  const original = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => '' })
  try {
    const byDiff = await bankList({ site: 'lanqiao', difficulty: 'LV2' })
    assert.equal(byDiff.mode, 'cache')
    assert.equal(byDiff.total, 1)
    assert.equal(byDiff.problems[0].pid, 'L2')
    assert.match(byDiff.warning, /503/)

    const byKw = await bankList({ site: 'lanqiao', keyword: '背包' })
    assert.equal(byKw.total, 2)

    const page2 = await bankList({ site: 'lanqiao', pageSize: 10, page: 2 })
    assert.equal(page2.problems.length, 0, '只有 3 题，第二页为空')
  } finally {
    globalThis.fetch = original
  }
})

const realFetch = globalThis.fetch

test('bankList 蓝桥直连成功：难度/搜索映射、落缓存、mode=remote', async () => {
  let requested = ''
  globalThis.fetch = async (url) => {
    requested = String(url)
    return {
      ok: true, status: 200,
      text: async () => JSON.stringify({
        count: 2,
        results: [
          { id: 504, name: '单词分析', difficulty_level: 8, tags: ['蓝桥杯', '模拟'] },
          { id: 502, name: '成绩统计', difficulty_level: 2, tags: [] },
        ],
      }),
    }
  }
  try {
    const res = await bankList({ site: 'lanqiao', page: 1, difficulty: 'LV8', keyword: '单词', cookie: 'session=abc' })
    assert.equal(res.mode, 'remote')
    assert.equal(res.total, 2)
    assert.equal(res.problems[0].pid, '504')
    assert.equal(res.problems[0].difficulty, 'LV8')
    assert.deepEqual(res.problems[0].tags, ['蓝桥杯', '模拟'])
    assert.match(requested, /difficulty_level=8/)
    assert.match(requested, /name=/)
    assert.ok(readIndex('lanqiao').problems.some((p) => p.pid === '504'))
  } finally {
    globalThis.fetch = realFetch
  }
})

test('bankProblem 蓝桥缓存优先，未缓存时按登录态直连题面', async () => {
  globalThis.fetch = async () => ({
    ok: true, status: 200,
    text: async () => JSON.stringify({ code: 'not_authenticated', message: '身份认证信息未提供。' }),
  })
  try {
    await assert.rejects(() => bankProblem({ site: 'lanqiao', pid: '999' }), /身份认证|登录态/)
  } finally {
    globalThis.fetch = realFetch
  }

  globalThis.fetch = async (url) => {
    assert.match(String(url), /\/api\/v2\/problems\/999\//)
    return {
      ok: true, status: 200,
      text: async () => JSON.stringify({
        problem: {
          id: 999, name: '测试题', difficulty_level: 3, tags: ['模拟'],
          description: '题面正文', samples: [{ input: '1', output: '2' }],
        },
      }),
    }
  }
  try {
    const res = await bankProblem({ site: 'lanqiao', pid: '999', cookie: 'session=abc' })
    assert.equal(res.cached, false)
    assert.equal(res.problem.statement, '题面正文')
    assert.deepEqual(res.problem.samples, [{ input: '1', output: '2' }])
    const again = await bankProblem({ site: 'lanqiao', pid: '999' })
    assert.equal(again.cached, true)
  } finally {
    globalThis.fetch = realFetch
  }
})

test('bankProblem 蓝桥新版题面：oj.content Markdown 解析出题面与样例', async () => {
  // 2026 版接口把题面整体放在 problem.oj.content（Markdown），样例内嵌 ```txt 块。
  globalThis.fetch = async (url) => {
    assert.match(String(url), /\/api\/v2\/problems\/504\//)
    return {
      ok: true, status: 200,
      text: async () => JSON.stringify({
        id: 504, name: '单词分析', difficulty: 20, tags: ['蓝桥杯'],
        oj: {
          content: [
            '### 题目描述', '', '找一个单词里出现最多的字母。', '',
            '### 输入描述', '', '输入一行包含一个单词。', '',
            '### 输入输出样例', '', '#### 示例 1', '', '>输入', '```txt', 'lanqiao', '```', '>输出', '```txt', 'a', '2', '```',
            '#### 示例 2', '', '>输入', '```txt', 'longlong', '```', '>输出', '```txt', 'g', '3', '```',
          ].join('\n'),
          max_runtime: 1,
        },
      }),
    }
  }
  try {
    const res = await bankProblem({ site: 'lanqiao', pid: '504', cookie: 'session=abc' })
    assert.equal(res.cached, false)
    assert.equal(res.problem.title, '单词分析')
    assert.match(res.problem.statement, /题目描述/)
    assert.match(res.problem.statement, /输入一行包含一个单词/)
    assert.deepEqual(res.problem.samples, [
      { input: 'lanqiao', output: 'a\n2' },
      { input: 'longlong', output: 'g\n3' },
    ])
  } finally {
    globalThis.fetch = realFetch
  }
})

test('bankProblem 蓝桥未登录：报错带重新登录指引', async () => {
  globalThis.fetch = async () => ({
    ok: true, status: 200,
    text: async () => JSON.stringify({ code: 'not_authenticated', message: '身份认证信息未提供。' }),
  })
  try {
    await assert.rejects(
      () => bankProblem({ site: 'lanqiao', pid: '998' }),
      /设置 → 站点账号.*身份认证信息未提供/,
    )
  } finally {
    globalThis.fetch = realFetch
  }
})

const lentilleHtml = (data) => `<html><script id="lentille-context">${JSON.stringify(data)}</script></html>`

test('bankList 洛谷远程失败回退缓存并带警告', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 200, text: async () => '<html>SPA</html>' })
  try {
    const res = await bankList({ site: 'luogu', cookie: '__client_id=abc;' })
    assert.equal(res.mode, 'cache')
    assert.match(res.warning, /没有返回题目数据/)
    assert.equal(res.ok, true)
  } finally {
    globalThis.fetch = realFetch
  }
})

test('bankList 洛谷直连成功：解析内嵌数据、落缓存、mode=remote', async () => {
  globalThis.fetch = async () => ({
    ok: true, status: 200,
    text: async () => lentilleHtml({
      instance: 'main', template: 'problem.list',
      data: { problems: { perPage: 50, count: 2, result: [
        { pid: 'P1001', name: 'A+B Problem', difficulty: 1, tags: [2] },
        { pid: 'P1002', name: '[NOIP 2002 普及组] 过河卒', difficulty: 2, tags: [] },
      ] } },
    }),
  })
  try {
    const res = await bankList({ site: 'luogu', cookie: '' })
    assert.equal(res.mode, 'remote')
    assert.equal(res.total, 2)
    assert.equal(res.problems[0].title, 'A+B Problem')
    assert.equal(res.problems[0].difficulty, '入门')
    // 结果已落缓存，下次可直接读
    const cached = readIndex('luogu')
    assert.ok(cached.problems.some((p) => p.pid === 'P1002'))
  } finally {
    globalThis.fetch = realFetch
  }
})

test('bankProblem 洛谷缓存优先，未缓存时在线抓取入库', async () => {
  // 未缓存且远程失败（页面里没有数据）：报错
  globalThis.fetch = async () => ({ ok: false, status: 404, text: async () => '<html>missing</html>' })
  try {
    await assert.rejects(() => bankProblem({ site: 'luogu', pid: 'P99999' }), /没有返回题目数据/)
  } finally {
    globalThis.fetch = realFetch
  }

  const detail = {
    data: {
      problem: {
        pid: 'P8813', name: '[CSP-J 2022] 序列合并', difficulty: 4, tags: [5],
        content: '题面', samples: [['in', 'out']],
      },
    },
  }
  globalThis.fetch = async () => ({ ok: true, status: 200, text: async () => lentilleHtml(detail) })
  try {
    const res = await bankProblem({ site: 'luogu', pid: 'P8813', cookie: '__client_id=abc;' })
    assert.equal(res.cached, false)
    assert.equal(res.problem.title, '[CSP-J 2022] 序列合并')
    assert.deepEqual(res.problem.samples, [{ input: 'in', output: 'out' }])
    // 第二次读走缓存
    const again = await bankProblem({ site: 'luogu', pid: 'P8813', cookie: '' })
    assert.equal(again.cached, true)
  } finally {
    globalThis.fetch = realFetch
  }

  await assert.rejects(() => bankProblem({ site: 'luogu', pid: '../evil' }), /题目 ID 无效/)
  await assert.rejects(() => bankProblem({ site: 'lanqiao', pid: '../evil' }), /题目 ID 无效/)
})

// ── 5. 本地评测 ─────────────────────────────────────────────────────────
test('normalizeOutput 统一换行、去行尾空白与结尾空行', () => {
  assert.equal(normalizeOutput('3\r\n'), '3')
  assert.equal(normalizeOutput('3 \n\t\n'), '3')
  assert.equal(normalizeOutput('a  \nb\n\n\n'), 'a\nb')
  assert.equal(normalizeOutput(''), '')
  assert.equal(normalizeOutput('x'), normalizeOutput('x\n'))
})

const A_B = '#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b<<std::endl;}'
const A_B_WRONG = '#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a-b<<std::endl;}'
const A_B_BAD = '#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b<<'
const SAMPLES = [{ input: '1 2\n', output: '3\n' }, { input: '4 5\n', output: '9\n' }]

test('judgeCode 注入运行桩：逐测试点报告', () => {
  let compileCalls = 0
  const deps = {
    hasCommand: (cmd) => cmd === 'g++',
    run: (cmd, args, opts = {}) => {
      if (args.some((a) => String(a).endsWith('.cpp'))) { compileCalls += 1; return { status: 0, stdout: '', stderr: '' } }
      const [a, b] = String(opts.input).trim().split(/\s+/).map(Number)
      return { status: 0, stdout: `${a - b}\n`, stderr: '' }   // 故意算成 a-b
    },
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'judge-mock-')),
  }
  const report = judgeCode({ code: A_B, samples: SAMPLES, language: 'C++17' }, deps)
  assert.equal(compileCalls, 1, '只编译一次')
  assert.equal(report.compileOk, true)
  assert.equal(report.total, 2)
  assert.equal(report.passed, 0)
  assert.equal(report.ok, false)
  assert.equal(report.results[0].idx, 1)
  assert.equal(report.results[0].expected.trim(), '3')
  assert.equal(report.results[0].actual.trim(), '-1')
  assert.match(report.results[0].note, /不一致/)
})

test('judgeCode 编译失败 / 空代码 / 无样例 / 不支持语言', () => {
  const deps = {
    hasCommand: () => true,
    run: () => ({ status: 1, stdout: '', stderr: 'error: expected ;' }),
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'judge-bad-')),
  }
  const bad = judgeCode({ code: A_B_BAD, samples: SAMPLES, language: 'C++17' }, deps)
  assert.equal(bad.compileOk, false)
  assert.match(bad.compileMessage, /expected ;/)
  assert.deepEqual(bad.results, [])

  const empty = judgeCode({ code: '  ', samples: SAMPLES, language: 'C++17' }, deps)
  assert.match(empty.compileMessage, /代码为空/)

  const noSample = judgeCode({ code: A_B, samples: [], language: 'C++17' }, deps)
  assert.match(noSample.compileMessage, /没有可用的样例/)

  const noTool = judgeCode({ code: A_B, samples: SAMPLES, language: 'C++17' }, {
    hasCommand: () => false, run: () => { throw new Error('不应执行') },
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'judge-notool-')),
  })
  assert.match(noTool.compileMessage, /编译器/)

  const javaBad = judgeCode({ code: 'public class Main {', samples: SAMPLES, language: 'Java' }, deps)
  assert.equal(javaBad.compileOk, false)
  assert.match(javaBad.compileMessage, /expected ;/, 'Java 编译错误要原样回传')

  const javaDeps = {
    hasCommand: () => true,
    run: (cmd, args, opts = {}) => cmd === 'javac'
      ? { status: 0, stdout: '', stderr: '' }
      : { status: 0, stdout: opts.input === '1 2\n' ? '3\n' : '9\n', stderr: '' },
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'judge-java-')),
  }
  const java = judgeCode({
    code: 'public class Main { public static void main(String[] a){} }',
    samples: SAMPLES,
    language: 'Java',
  }, javaDeps)
  assert.equal(java.compileOk, true)
  assert.equal(java.ok, true)
  assert.equal(java.tool, 'javac')
})

test('judgeCode 真实 g++：A+B 全对 / 有错 / 超时报告', { skip: (() => {
  try { execFileSync('g++', ['--version'], { timeout: 5000, stdio: 'ignore' }); return false } catch { return '本机无 g++，跳过真实编译评测' }
})() }, () => {
  const good = judgeCode({ code: A_B, samples: SAMPLES, language: 'C++17' })
  assert.equal(good.ok, true, '正确代码应满分')
  assert.equal(good.compileOk, true)
  assert.equal(good.tool, 'g++')
  assert.equal(good.results[0].pass, true)

  const wrong = judgeCode({ code: A_B_WRONG, samples: SAMPLES, language: 'C++17' })
  assert.equal(wrong.ok, false)
  assert.equal(wrong.results[1].pass, false)
  assert.equal(wrong.results[1].expected.trim(), '9')
  assert.equal(wrong.results[1].actual.trim(), '-1')
  assert.equal(wrong.results.every((r) => r.input.length > 0), true, '报告要带输入数据')

  const bad = judgeCode({ code: A_B_BAD, samples: SAMPLES, language: 'C++17' })
  assert.equal(bad.compileOk, false)
  assert.ok(bad.compileMessage.length > 0)

  const loop = judgeCode({
    code: '#include <bits/stdc++.h>\nint main(){for(;;);}',
    samples: [{ input: '1', output: '1' }],
    language: 'C++17',
  }, { caseTimeoutMs: 1500 })
  assert.equal(loop.results[0].timeout, true, '死循环应判超时')
  assert.equal(loop.ok, false)
})

test('runCustomCode 用自定义 stdin 跑一次，返回输出与判定', () => {
  let runs = 0
  const deps = {
    hasCommand: (cmd) => cmd === 'python',
    run: (cmd, args, opts) => {
      if (!opts || typeof opts.input !== 'string') return { status: 0, stdout: '', stderr: '' }
      runs += 1
      return { status: 0, stdout: `echo:${String(opts.input).trim()}\n`, stderr: '' }
    },
    makeDir: () => fs.mkdtempSync(path.join(TMP, 'judge-custom-')),
  }
  const r = runCustomCode({ code: 'print(input())', language: 'Python 3', input: 'hello\n' }, deps)
  assert.equal(r.compileOk, true)
  assert.equal(r.verdict, 'RUN_OK')
  assert.equal(r.stdout.trim(), 'echo:hello')
  assert.equal(runs, 1, '自测只运行一次')

  const tle = runCustomCode({ code: 'x=1', language: 'Python 3', input: '' }, {
    ...deps, run: () => ({ status: -1, stdout: '', stderr: '', timedOut: true }),
  })
  assert.equal(tle.verdict, 'TLE')
  assert.equal(tle.timeout, true)
})

test('题库页残留 pid 时仍加载列表，并恢复题目详情', async () => {
  const prev = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
    fetch: globalThis.fetch,
    document: globalThis.document,
  }
  const calls = []
  let captured = null
  let stateIndex = 0
  let refIndex = 0
  const states = []
  const refs = []
  const effects = []
  const React = {
    createElement: (...args) => args,
    useCallback: (fn) => fn,
    useEffect: (fn) => { effects.push(fn) },
    useMemo: (fn) => fn(),
    useRef: (value) => {
      if (!(refIndex in refs)) refs[refIndex] = { current: value }
      return refs[refIndex++]
    },
    useState: (init) => {
      const i = stateIndex++
      if (!(i in states)) states[i] = typeof init === 'function' ? init() : init
      return [states[i], (next) => { states[i] = typeof next === 'function' ? next(states[i]) : next }]
    },
  }

  try {
    globalThis.window = { __ModuleLoader__: { load: (def) => { captured = def } } }
    globalThis.localStorage = {
      getItem: (key) => (key === 'dsh-question:bank:pid' ? 'P1001' : null),
      setItem: () => {},
      removeItem: () => {},
    }
    globalThis.document = undefined
    globalThis.fetch = async (url) => {
      const u = String(url)
      calls.push(u)
      const json = u.includes('/bank/problem')
        ? { ok: true, problem: { pid: 'P1001', title: 'A+B Problem', statement: '求 A+B' } }
        : u.includes('/bank/list')
          ? { ok: true, problems: [{ pid: 'P1001', title: 'A+B Problem' }], total: 1, page: 1, pageSize: 50 }
          : { ok: true, sites: [] }
      return { ok: true, status: 200, json: async () => json }
    }

    await import('../client.js')
    assert.ok(captured, 'client.js 应通过 ModuleLoader 注册')
    const mod = captured.factory((name) => {
      if (name === 'react') return React
      throw new Error('unexpected require: ' + name)
    })
    assert.equal(typeof mod.BankPage, 'function')
    assert.equal(typeof mod.__test.CodeEditor, 'function')
    assert.equal(typeof mod.__test.CodePlayground, 'function')
    const tokens = mod.__test.ideTokenize('int main() { // hi\n  return 0;\n}', 'C++17')
    assert.ok(tokens.some((line) => line.some((t) => t.k === 'kw' && t.t === 'int')))
    assert.ok(tokens.some((line) => line.some((t) => t.k === 'com' && t.t.includes('// hi'))))
    mod.BankPage()
    effects.forEach((fn) => fn())
    await new Promise((resolve) => setTimeout(resolve, 20))

    assert.ok(calls.some((u) => u.includes('/dsh-question/api/bank/list')),
      'pid 残留但题面未恢复时，列表必须照常加载，不能出现空白页')
    assert.ok(calls.some((u) => u.includes('/dsh-question/api/bank/problem')),
      'pid 残留时应尝试恢复工作台题目')
  } finally {
    globalThis.window = prev.window
    globalThis.localStorage = prev.localStorage
    globalThis.fetch = prev.fetch
    globalThis.document = prev.document
  }
})

test.after(() => {
  try { fs.rmSync(TMP, { recursive: true, force: true }) } catch {}
})
