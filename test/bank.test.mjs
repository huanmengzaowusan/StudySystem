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
  fetchLanqiaoMeta,
  lanqiaoSamplesFromStatement,
  bankImage,
  validateImageUrl,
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

test('lanqiaoSamplesFromStatement 兼容蓝桥题面的四种样例排版', () => {
  // ① 标题式：### 样例输入 + ```text（蓝桥 2026 真题常见，旧解析器漏抓）
  assert.deepEqual(
    lanqiaoSamplesFromStatement('### 样例输入\n\n```text\n3\n75 3\n```\n\n### 样例输出\n\n```text\n20 25\n```\n'),
    [{ input: '3\n75 3', output: '20 25' }])
  // ② 引用式：>输入 + ```txt（旧解析器唯一支持的写法）
  assert.deepEqual(
    lanqiaoSamplesFromStatement('>输入\n```txt\n1 2\n```\n>输出\n```txt\n3\n```\n'),
    [{ input: '1 2', output: '3' }])
  // ③ 无前缀带序号：输入样例 1：
  assert.deepEqual(
    lanqiaoSamplesFromStatement('输入样例 1：\n```\nabc\n```\n输出样例 1：\n```\n1\n```\n'),
    [{ input: 'abc', output: '1' }])
  // ④ 加粗式：**输入样例**
  assert.deepEqual(
    lanqiaoSamplesFromStatement('**输入样例**\n```\n1 2\n```\n**输出样例**\n```\n3\n```\n'),
    [{ input: '1 2', output: '3' }])
})

test('lanqiaoSamplesFromStatement 不把输入描述 / 输入格式误抓成样例', () => {
  assert.deepEqual(lanqiaoSamplesFromStatement('### 输入描述\n\n一行两个整数\n\n### 输出描述\n\n一行一个整数\n'), [])
  assert.deepEqual(lanqiaoSamplesFromStatement('### 输入格式\n\n第一行一个整数 N\n\n### 输出格式\n\n输出答案\n'), [])
  assert.deepEqual(lanqiaoSamplesFromStatement(''), [])
})

test('bankProblem 读旧缓存时从题面补抽漏掉的样例并回写', async () => {
  // 模拟旧版解析器留下的坏缓存：题面完整、样例 0 组
  saveProblem('lanqiao', {
    pid: '3501', title: '冶炼金属', difficulty: 'LV5',
    statement: '### 输入描述\n\nN\n\n### 样例输入\n\n```text\n75 3\n```\n\n### 样例输出\n\n```text\n25\n```\n',
    samples: [],
  })
  assert.deepEqual(readProblem('lanqiao', '3501').samples, [])
  const res = await bankProblem({ site: 'lanqiao', pid: '3501' })
  assert.equal(res.cached, true)
  assert.deepEqual(res.problem.samples, [{ input: '75 3', output: '25' }])
  assert.deepEqual(readProblem('lanqiao', '3501').samples, [{ input: '75 3', output: '25' }], '补抽结果要回写缓存')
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

test('bankList 蓝桥分类与知识点筛选映射到官方参数，缓存回退支持 tag', async () => {
  let requested = ''
  globalThis.fetch = async (url) => {
    requested = String(url)
    return {
      ok: true, status: 200,
      text: async () => JSON.stringify({ count: 1, results: [{ id: 5888, name: '摆玩具', difficulty_level: 8, tags: ['动态规划'] }] }),
    }
  }
  try {
    const res = await bankList({ site: 'lanqiao', page: 1, tag: '动态规划', category: '1.15', cookie: 'session=abc' })
    assert.equal(res.mode, 'remote')
    assert.equal(res.problems[0].pid, '5888')
    assert.match(requested, /tags=/)
    assert.match(requested, /first_category_id=1/)
    assert.match(requested, /second_category_id=15/)

    // 一级分类不带二级
    await bankList({ site: 'lanqiao', page: 1, category: '2' })
    assert.doesNotMatch(requested, /second_category_id/)
    assert.match(requested, /first_category_id=2/)
  } finally {
    globalThis.fetch = realFetch
  }

  // 远程失败回退缓存：按知识点过滤缓存题目
  globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => 'oops' })
  try {
    upsertProblems('lanqiao', [
      { pid: 'T1', title: '爬山', difficulty: 'LV2', tags: ['二分'] },
      { pid: 'T2', title: '背包', difficulty: 'LV3', tags: ['动态规划'] },
    ])
    const cached = await bankList({ site: 'lanqiao', tag: '二分' })
    assert.equal(cached.mode, 'cache')
    assert.equal(cached.total, 1)
    assert.equal(cached.problems[0].pid, 'T1')
  } finally {
    globalThis.fetch = realFetch
  }
})

test('fetchLanqiaoMeta 解析官方分类树与知识点标签', async () => {
  globalThis.fetch = async (url) => {
    const u = String(url)
    return {
      ok: true, status: 200,
      text: async () => u.includes('/categories/')
        ? JSON.stringify([{ id: 1, name: '算法', sub_cates: [{ id: 3, name: '蓝桥杯真题', first_category_id: 1 }, { id: '', name: '坏数据' }] }, { id: 2, name: '场景实战', sub_cates: [] }])
        : JSON.stringify(['动态规划', '二分', '']),
    }
  }
  try {
    const meta = await fetchLanqiaoMeta({ cookie: 'session=abc' })
    assert.equal(meta.categories.length, 2)
    assert.equal(meta.categories[0].name, '算法')
    assert.deepEqual(meta.categories[0].subs.map((s) => s.id), [3])
    assert.deepEqual(meta.tags, ['动态规划', '二分'])

    // 二次调用走缓存，不再发请求
    globalThis.fetch = async () => { throw new Error('should use cache') }
    const again = await fetchLanqiaoMeta({ cookie: '' })
    assert.equal(again.tags.length, 2)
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

    // 题面 LaTeX → 可读纯文本：缓存题面里残留的 $...$ / \leq / ^{} 不能再显示成代码字
    assert.equal(mod.latexToPlain('第一行包含一个整数 $n\\ (1 \\leq n \\leq 10^4)$。'),
      '第一行包含一个整数 n (1 ≤ n ≤ 10⁴)。')
    assert.equal(mod.latexToPlain('门牌号从 $1$ 到 $2020$，需要 $2$ 个字符 $1$。'),
      '门牌号从 1 到 2020，需要 2 个字符 1。')
    assert.equal(mod.latexToPlain('公式 $\\frac{a}{b} \\times \\alpha$ 与 $$x_{1}$$。'),
      '公式 a/b × α 与 x_1。')
    assert.match(mod.bankStatementClean('### 输入描述\n\n输入 $n$ 个数。\n\n### 输入输出样例\n\n略'),
      /输入 n 个数/)
    assert.ok(!mod.bankStatementClean('### 输入描述\n\n输入 $n$ 个数。').includes('$'),
      '清洗后的题面不能再残留 LaTeX 定界符')

    // 框架生成：每种语言都能给出干净的竞赛起手框架（不含 a+b 演示逻辑）
    for (const lang of ['C++17', 'C++20', 'Python 3', 'Java']) {
      const fw = mod.codeFramework(lang)
      assert.ok(fw && fw.length > 10, `${lang} 应有代码框架`)
      assert.ok(!/a \+ b/.test(fw), `${lang} 框架不应含演示代码`)
    }
    assert.match(mod.codeFramework('C++17'), /#include<bits\/stdc\+\+\.h>/)
    assert.match(mod.codeFramework('C++17'), /using namespace std/)
    assert.match(mod.codeFramework('C++17'), /int main\(\)/)
    assert.match(mod.codeFramework('C++17'), /return 0/)
    // Allman 风格：大括号独占一行，{ 后空一行（带 4 格缩进空格，光标可对齐），return 缩进 4 格
    assert.match(mod.codeFramework('C++17'), /int main\(\)\n\{\n {4}\n {4}return 0;\n\}/)

    // 空白行点击对齐：点击带缩进空格的空行 → 光标到缩进末尾；真空行不动
    const blc = mod.blankLineCaretCol
    const fw = mod.codeFramework('C++17')
    const brace = fw.indexOf('{\n')
    const blankPos = brace + 2 // 空行内
    assert.equal(blc(fw, blankPos), fw.indexOf('\n', blankPos), '点击缩进空行 → 光标对齐到行尾缩进位')
    assert.equal(blc('a\n\nb', 2), null, '真空行不强制移动光标')
    assert.equal(blc('a\n  \nb', 2), 4, '带空格空行点击 → 缩进末尾')
    assert.equal(blc('abc', 1), null, '非空白行不干预')
    assert.match(mod.codeFramework('Python 3'), /if __name__ == "__main__"/)
    assert.match(mod.codeFramework('Java'), /public class Main/)
    assert.equal(mod.codeFramework('C++20'), mod.codeFramework('C++17'), 'C++20 复用 C++ 框架')
    assert.equal(mod.codeFramework('未知语言'), mod.codeFramework('C++17'), '未知语言回退到 C++ 框架')

    // AI 提示消息解析：围栏代码块单独成段、正文与代码分离
    const segs = mod.helpSegments('看这里\n```cpp\nfor(int i=0;i<n;i++)\n```\n完事 `x <= y` 内联')
    assert.equal(segs.length, 3, '正文/代码/正文 三段')
    assert.equal(segs[0].type, 'text')
    assert.equal(segs[1].type, 'code')
    assert.equal(segs[1].lang, 'cpp')
    assert.equal(segs[1].content, 'for(int i=0;i<n;i++)')
    assert.equal(segs[2].type, 'text')
    assert.equal(mod.helpSegments('没有代码块的纯文本')[0].type, 'text', '无围栏时整体为正文')
    assert.equal(mod.helpSegments(null)[0].content, '', '空值容错')

    // 撤销/重做栈：程序化编辑也要可回退；新编辑截断 redo 分支；外部值变化吸收为新节点
    const h = mod.createCodeHistory('a')
    assert.equal(h.value, 'a')
    assert.equal(h.canUndo, false)
    h.commit('ab'); h.commit('abc')
    assert.equal(h.value, 'abc')
    assert.equal(h.canUndo, true)
    assert.equal(h.undo(), 'ab')
    assert.equal(h.undo(), 'a')
    assert.equal(h.canUndo, false)
    assert.equal(h.redo(), 'ab')
    assert.equal(h.redo(), 'abc')
    assert.equal(h.canRedo, false)
    h.undo()             // 回到 'ab'，此时有 redo 分支
    h.commit('abd')      // 新编辑应截断 redo 分支
    assert.equal(h.value, 'abd')
    assert.equal(h.canRedo, false, '新编辑后不能再 redo 到被丢弃的 abc')
    h.sync('external')   // 外部值变化（框架生成 / 切题）吸收为新节点
    assert.equal(h.value, 'external')
    assert.equal(h.canUndo, true)

    // 编辑器便捷输入：括号补齐 / 跨过闭合符 / 成对退格 / 空括号回车展开缩进块
    const src = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
    for (const marker of [
      'PAIRS = { "(": ")"',
      '"<": ">"',
      '">": "<"',
      'applyEdit(cur, start + 1)',
      'PAIRS[cur.slice(start - 1, start)] === cur.slice(start, start + 1)',
      'cur.slice(0, end) + "\\n" + inner + "\\n" + indent',
      '/^\\s*#\\s*(?:include|import)\\s*$/', // < 仅在 include 场景补齐
      'if (!isInclude) return;', // 比较/移位/模板场景的 < 一律不补齐
      '/^[ \\t]*$/.test(cur.slice(lineStart, start))', // } 自动对齐缩进
      'rows.map((row) => "  " + row)', // 多行 Tab 整块缩进
      // 题库列表：无限滚动 + 列标题排序 + 紧凑筛选
      'IntersectionObserver', // 滚动到底自动加载下一页
      'prev.problems, ...fresh]', // 翻页时按 pid 去重追加
      'arr.sort((a, b) => {', // 表头排序比较器
      'className: "dq-sort",', // 可点击排序列头
      '"dq-load-more"', // 加载更多按钮 / 全部加载完提示
      // 工作台：题面清洗 + 样例平铺
      'bankStatementClean', // 输入/输出描述与示例从题面裁掉
      '/^#{1,6}\\s*(?:输入输出示例|样例|示例)/', // 仅裁示例标题，输入/输出描述保留
      '样例 ${i + 1}', // 样例不再折叠，直接平铺展示（标签支持 name 回退序号）
      '"passRate", "solved"', // 题库表格最后一列：已通过标识
      '"通过率", "已通过"', // 表头文案
      'solved: (p) =>', // 已通过列接入排序
      '曾经交卷满分通过', // 满分标识提示
      '.dq-ide-err{', // 编译错误独立成块样式（多行报错不再堆成一行）
      "cm.includes(\"\\n\") ? h(\"pre\", { className: \"dq-ide-err\" }, cm) : null", // 多行报错按原始换行展示
      '.dq-help-codebox{', // AI 提示里的代码块独立成框样式
      'h(HelpMessageBody, { text: m.text })', // AI 回复按正文/代码块分段渲染
      // 框架生成：工作台与独立编译器均可一键填入竞赛代码框架
      '"框架生成"', // 按钮文案
      'codeFramework(language)', // 按当前语言生成框架
      'IDE_FRAMEWORKS', // 各语言框架常量
      '#include<bits/stdc++.h>', // C++ 竞赛起手框架
      // 撤销/重做 + Ctrl+滚轮字号
      'createCodeHistory(value)', // 自建撤销栈接入编辑器
      'toLowerCase() === "z"', // Ctrl+Z 撤销 / Ctrl+Shift+Z 重做
      'toLowerCase() === "y"', // Ctrl+Y 重做
      'addEventListener("wheel", onWheel, { passive: false })', // Ctrl+滚轮拦截浏览器缩放
      '--dq-ide-fs', // 字号 CSS 变量（三层同步）
      '--dq-ide-lh', // 行高 CSS 变量
      // 全模块题库表格化：学习笔记 / 自刷笔记 / AI刷题 均用 dq-table，点行进题
      '"dq-vars"', // 非 .dq 页面的主题变量包
      'dq-table tbody tr.is-active', // 表格选中行高亮
      '样例 ${i + 1}', // 样例标签：无 name 时回退序号（AI 补样例带 name 时显示来源名）
    ]) {
      assert.ok(src.includes(marker), `CodeEditor 应包含便捷输入逻辑：${marker}`)
    }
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

// ── 题面配图：URL 校验 / 代理缓存 / 分段渲染 ──────────────────────────────
test('validateImageUrl 只放行题库站点白名单的 https 图片', () => {
  assert.equal(validateImageUrl('https://doc.shiyanlou.com/courses/uid1580206-20210312-1615527941739'), 'https://doc.shiyanlou.com/courses/uid1580206-20210312-1615527941739')
  assert.equal(validateImageUrl('https://pic.lanqiao.cn/courses/aid1-2.png'), 'https://pic.lanqiao.cn/courses/aid1-2.png')
  assert.equal(validateImageUrl('https://www.lanqiao.cn/api/v2/problems/'), 'https://www.lanqiao.cn/api/v2/problems/')
  assert.equal(validateImageUrl('https://cdn.luogu.com.cn/upload/image_hosting/abc.png'), 'https://cdn.luogu.com.cn/upload/image_hosting/abc.png')
  assert.equal(validateImageUrl('http://doc.shiyanlou.com/a.png'), null)
  assert.equal(validateImageUrl('https://evil.example.com/a.png'), null)
  assert.equal(validateImageUrl('file:///etc/passwd'), null)
  assert.equal(validateImageUrl('not-a-url'), null)
  assert.equal(validateImageUrl(''), null)
})

test('bankImage 拒绝非白名单地址且不发起网络请求', async () => {
  await assert.rejects(() => bankImage('https://evil.example.com/a.png'), /白名单/)
})

// 加载构建产物 client.js（宿主注入 React），返回模块工厂实例 —— 用于测纯函数。
// 每次 new Function 重新执行 bundle，绕开 ESM import 缓存（load 只在模块顶层触发一次）。
async function loadClientMod() {
  const code = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  let captured = null
  const fakeWindow = { __ModuleLoader__: { load: (def) => { captured = def } } }
  const fakeLocalStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
  const React = {
    createElement: (...args) => args,
    useCallback: (fn) => fn,
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (value) => ({ current: value }),
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  }
  new Function('window', 'document', 'localStorage', 'navigator', code)(
    fakeWindow, undefined, fakeLocalStorage, undefined)
  if (!captured) throw new Error('client.js 应通过 ModuleLoader 注册')
  return captured.factory((name) => {
    if (name === 'react') return React
    throw new Error('unexpected require: ' + name)
  })
}

test('bankStatementSegments 抽出 Markdown 图片与「图片链接」写法并清洗文本', async () => {
  const mod = await loadClientMod()
  const md = '题干开头。\n\n![七段码数码管](https://doc.shiyanlou.com/x1)\n\n上图给出了图示。\n\n图片链接(https://pic.lanqiao.cn/x2)\n\n结尾文字。'
  const segs = mod.bankStatementSegments(md)
  assert.deepEqual(segs.map((x) => x.type), ['text', 'image', 'text', 'image', 'text'])
  assert.equal(segs[1].url, 'https://doc.shiyanlou.com/x1')
  assert.equal(segs[1].alt, '七段码数码管')
  assert.equal(segs[3].url, 'https://pic.lanqiao.cn/x2')
  assert.ok(segs[0].value.includes('题干开头'))
  assert.ok(segs[2].value.includes('上图给出了图示'))
  assert.ok(segs[4].value.includes('结尾文字'))
  assert.ok(!segs.some((x) => x.type === 'text' && x.value.includes('doc.shiyanlou')), '图片 URL 不应残留在文本段里')
})

test('bankStatementSegments 无图题面退化为单文本段（走原清洗管线）', async () => {
  const mod = await loadClientMod()
  const segs = mod.bankStatementSegments('### 题目描述\n\n求 $10^{4}$ 以内的质数个数。')
  assert.equal(segs.length, 1)
  assert.equal(segs[0].type, 'text')
  assert.ok(segs[0].value.includes('10⁴'))
  assert.ok(!segs[0].value.includes('$'))
})
