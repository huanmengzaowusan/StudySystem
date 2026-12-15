/**
 * 本地评测 / 代码运行（刷题编译器）：编译用户代码 → 运行 → 判定输出。
 *
 * 与 verify.js 的区别：verify 只做编译检查，这里真正执行程序并逐测试点判定，
 * 产出「输入 / 期望输出 / 实际输出 / 判定」报告，方便用户改错。
 *
 * 两种入口：
 *   judgeCode     —— 提交测试 / 交卷：逐样例比对输出，返回得分报告。
 *   runCustomCode —— 自测运行：只跑用户给的 stdin，返回程序输出，不做对错判定。
 *
 * 判定规则：统一换行符后逐行去掉行尾空白、丢掉结尾空行再比较。
 * 支持 C++17/20/23、Python 3、Java（javac 要求 public 类名与文件名一致）。
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { languageOf } from './languages.js'
import { javaClassName } from './verify.js'

const DEFAULT_CASE_TIMEOUT_MS = 10_000
const MAX_REPORT_CHARS = 2000
const toolCache = new Map()

function hasCommand(cmd, args = ['--version']) {
  const key = `${cmd} ${args.join(' ')}`
  if (toolCache.has(key)) return toolCache.get(key)
  let ok = false
  try {
    const r = spawnSync(cmd, args, { timeout: 3000, windowsHide: true, encoding: 'utf8' })
    ok = !r.error && r.status === 0
  } catch {
    ok = false
  }
  toolCache.set(key, ok)
  return ok
}

/** 评测判定用的输出标准化：\r\n → \n、去行尾空白、去结尾空行。 */
export function normalizeOutput(text) {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n').map((line) => line.replace(/[ \t]+$/g, ''))
  while (lines.length && lines[lines.length - 1] === '') lines.pop()
  return lines.join('\n')
}

/** 报告展示截断：太长的输出只保留开头，避免界面被刷爆。 */
function clip(text) {
  const s = String(text ?? '')
  return s.length > MAX_REPORT_CHARS ? s.slice(0, MAX_REPORT_CHARS) + '…（截断）' : s
}

const clipLines = (text) => {
  const s = String(text ?? '').replace(/\r\n/g, '\n').trim()
  if (!s) return ''
  const lines = s.split('\n')
  const head = lines.slice(0, 20).join('\n')
  return head.length > MAX_REPORT_CHARS ? head.slice(0, MAX_REPORT_CHARS) + '…' : head
}

function defaultRun(cmd, args, { input = '', timeoutMs = DEFAULT_CASE_TIMEOUT_MS } = {}) {
  try {
    const r = spawnSync(cmd, args, {
      input,
      timeout: timeoutMs,
      windowsHide: true,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    if (r.error) {
      return { status: r.status ?? -1, stdout: '', stderr: clipLines(String(r.error.message || r.error)), timedOut: r.error.code === 'ETIMEDOUT' }
    }
    return {
      status: r.status ?? -1,
      stdout: String(r.stdout ?? ''),
      stderr: String(r.stderr ?? ''),
      signal: r.signal,
      timedOut: r.signal === 'SIGTERM' || r.signal === 'SIGKILL',
    }
  } catch (e) {
    return { status: -1, stdout: '', stderr: clipLines(e?.message ?? e), timedOut: false }
  }
}

const defaultMakeDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-question-judge-'))
const cleanupDir = (dir) => { try { fs.rmSync(dir, { recursive: true, force: true }) } catch {} }

const EXE_SUFFIX = process.platform === 'win32' ? '.exe' : ''

/**
 * 编译一次，得到可直接运行的 {cmd, args}。
 * 返回 { error, compileMessage, tool }：error 非空表示编译失败或环境缺工具。
 */
function compileSource(code, lang, { hasCmd, run, dir, mask }) {
  let cmd = ''

  if (lang.ext === '.cpp') {
    cmd = ['g++', 'clang++'].find((c) => hasCmd(c))
    if (!cmd) return { error: '未检测到 C++ 编译器（g++），无法本地评测' }
    const std = lang.label === 'C++23' ? 'c++23' : lang.label === 'C++20' ? 'c++20' : 'c++17'
    const src = path.join(dir, 'main.cpp')
    const exe = path.join(dir, 'main' + EXE_SUFFIX)
    fs.writeFileSync(src, code, 'utf8')
    const build = run(cmd, [`-std=${std}`, '-O2', src, '-o', exe])
    if (!build || build.status !== 0) {
      return { error: mask(build?.stderr || '编译失败'), tool: cmd }
    }
    return { cmd: exe, args: [], tool: cmd, compileMessage: '编译通过' }
  }

  if (lang.ext === '.py') {
    cmd = ['python', 'python3', 'py'].find((c) => hasCmd(c))
    if (!cmd) return { error: '未检测到 Python 解释器，无法本地评测' }
    const src = path.join(dir, 'main.py')
    fs.writeFileSync(src, code, 'utf8')
    return { cmd, args: [src], tool: cmd, compileMessage: '语法检查通过' }
  }

  if (lang.ext === '.java') {
    // javac 只认 -version；--version 在部分发行版上会直接退出失败
    cmd = ['javac'].find((c) => hasCmd(c, ['-version']) || hasCmd(c, ['--version']))
    if (!cmd) return { error: '未检测到 Java 编译器（javac），无法本地评测' }
    const name = javaClassName(code)
    if (!/^[A-Za-z_$][\w$]*$/.test(name) || name.length > 60) {
      return { error: 'Java 类名无效，请检查 public class 声明' }
    }
    const src = path.join(dir, `${name}.java`)
    fs.writeFileSync(src, code, 'utf8')
    const build = run(cmd, ['-encoding', 'UTF-8', '-d', dir, src])
    if (!build || build.status !== 0) {
      return { error: mask(build?.stderr || '编译失败'), tool: cmd }
    }
    return { cmd: 'java', args: ['-cp', dir, name], tool: cmd, compileMessage: '编译通过' }
  }

  return { error: '该语言暂不支持本地评测（支持 C++ / Python / Java）' }
}

/** 单个测试点：运行 → 判定 AC / WA / TLE / RE。 */
function runCase(compiled, inputText, { run, timeoutMs, expected, idx, checkAnswer }) {
  const started = Date.now()
  const r = run(compiled.cmd, compiled.args, { input: inputText, timeoutMs })
  const timeMs = Date.now() - started
  const base = {
    idx,
    input: clip(inputText),
    expected: checkAnswer ? clip(expected) : '',
    actual: clip(r.stdout),
    timeMs,
    timeout: false,
  }
  if (r.timedOut) {
    return { ...base, pass: false, verdict: 'TLE', timeout: true, note: `运行超过 ${Math.round(timeoutMs / 1000)}s，判定超时` }
  }
  if (r.status !== 0) {
    return { ...base, pass: false, verdict: 'RE', note: `程序异常退出（退出码 ${r.status}）：${clip(r.stderr) || '无错误输出'}` }
  }
  if (!checkAnswer) {
    return { ...base, pass: true, verdict: 'RUN_OK', note: '' }
  }
  const pass = normalizeOutput(r.stdout) === normalizeOutput(expected)
  return { ...base, pass, verdict: pass ? 'AC' : 'WA', note: pass ? '' : '输出与期望不一致' }
}

/** 公共初始化：校验入参 + 建临时目录 + 编译。 */
function prepare(input, deps) {
  const code = String(input?.code ?? '')
  const lang = languageOf(input?.language)
  const caseTimeoutMs = Math.max(1000, Math.trunc(Number(deps.caseTimeoutMs) || DEFAULT_CASE_TIMEOUT_MS))
  const hasCmd = deps.hasCommand || hasCommand
  const run = deps.run || defaultRun
  const makeDir = deps.makeDir || defaultMakeDir
  const total = Array.isArray(input?.samples) ? input.samples.length : 0
  const fail = (message, tool = '') => ({
    ok: false, compileOk: false, verdict: 'CE', compileMessage: message, tool,
    results: [], passed: 0, total, stdout: '', stderr: '',
  })

  if (!code.trim()) return { failure: fail('代码为空，先写点代码再评测') }
  let dir = ''
  try {
    dir = makeDir()
  } catch (e) {
    return { failure: fail('创建评测目录失败：' + String(e?.message ?? e)) }
  }
  const mask = (text) => {
    const raw = String(text || '')
    if (!dir) return raw
    return raw.split(dir + path.sep).join('').split(dir).join('')
  }
  const compiled = compileSource(code, lang, { hasCmd, run, dir, mask })
  if (compiled.error) {
    cleanupDir(dir)
    return { failure: fail(compiled.error, compiled.tool || '') }
  }
  return { lang, run, dir, compiled, caseTimeoutMs, failure: null, fail, total }
}

/**
 * @param {{code?:string, samples?:Array<{input?:string,output?:string}>, language?:string}} input
 * @param {{hasCommand?:Function, run?:Function, makeDir?:Function, caseTimeoutMs?:number}} [deps] 仅测试注入
 * @returns {{ok:boolean, compileOk:boolean, verdict:string, compileMessage:string, tool:string,
 *            results:Array<{idx,input,expected,actual,pass,verdict,timeMs,timeout,note}>, passed:number, total:number}}
 */
export function judgeCode(input, deps = {}) {
  const samples = Array.isArray(input?.samples) ? input.samples.slice(0, 25) : []
  if (!samples.length) {
    return { ok: false, compileOk: false, verdict: 'CE', compileMessage: '本题没有可用的样例数据，无法本地评测', tool: '', results: [], passed: 0, total: 0 }
  }
  const ctx = prepare({ ...input, samples }, deps)
  if (ctx.failure) return ctx.failure
  const { run, dir, compiled, caseTimeoutMs, fail } = ctx
  try {
    const results = samples.map((sample, i) => runCase(compiled, String(sample?.input ?? ''), {
      run, timeoutMs: caseTimeoutMs, expected: String(sample?.output ?? ''), idx: i + 1, checkAnswer: true,
    }))
    const passed = results.filter((r) => r.pass).length
    return {
      ok: passed === results.length,
      compileOk: true,
      verdict: passed === results.length ? 'AC' : (results.some((r) => r.verdict === 'TLE') ? 'TLE' : results.some((r) => r.verdict === 'RE') ? 'RE' : 'WA'),
      compileMessage: compiled.compileMessage,
      tool: compiled.tool,
      results,
      passed,
      total: results.length,
    }
  } catch (e) {
    return fail('本地评测失败：' + String(e?.message ?? e))
  } finally {
    cleanupDir(dir)
  }
}

/**
 * 自测运行：只跑一次用户给的 stdin，返回程序输出，不判对错。
 * @param {{code?:string, language?:string, input?:string}} input
 * @param {{hasCommand?:Function, run?:Function, makeDir?:Function, caseTimeoutMs?:number}} [deps]
 */
export function runCustomCode(input, deps = {}) {
  const ctx = prepare(input, deps)
  if (ctx.failure) return ctx.failure
  const { run, dir, compiled, caseTimeoutMs, fail } = ctx
  try {
    const r = runCase(compiled, String(input?.input ?? ''), {
      run, timeoutMs: caseTimeoutMs, idx: 1, checkAnswer: false,
    })
    return {
      ok: r.pass,
      compileOk: true,
      verdict: r.verdict,
      compileMessage: compiled.compileMessage,
      tool: compiled.tool,
      stdout: r.actual,
      stderr: '',
      timeMs: r.timeMs,
      timeout: r.timeout,
      note: r.note,
      input: String(input?.input ?? ''),
    }
  } catch (e) {
    return fail('运行失败：' + String(e?.message ?? e))
  } finally {
    cleanupDir(dir)
  }
}
