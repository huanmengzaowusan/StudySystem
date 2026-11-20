/**
 * 本地编译检查：AI 记录题目时，宿主用本机编译器独立验证一遍代码，
 * 结果写进 meta.json / note.md。只做语法/编译检查（不执行程序），
 * 找不到编译器、超时、编译器报错都只降级，不影响记录本身。
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { languageOf } from './languages.js'

const DEFAULT_TIMEOUT_MS = 10_000
const MAX_MESSAGE = 1500
const toolCache = new Map()

function defaultHasCommand(cmd, args = ['--version']) {
  if (toolCache.has(cmd)) return toolCache.get(cmd)
  let ok = false
  try {
    const r = spawnSync(cmd, args, { timeout: 3000, windowsHide: true, encoding: 'utf8' })
    ok = !r.error && r.status === 0
  } catch {
    ok = false
  }
  toolCache.set(cmd, ok)
  return ok
}

function clip(text) {
  const s = String(text || '').replace(/\r\n/g, '\n').trim()
  if (!s) return ''
  const lines = s.split('\n')
  const head = lines.slice(0, 20).join('\n')
  return head.length > MAX_MESSAGE ? head.slice(0, MAX_MESSAGE) + '…' : head
}

function defaultRun(cmd, args, timeoutMs) {
  try {
    const r = spawnSync(cmd, args, {
      timeout: timeoutMs,
      windowsHide: true,
      encoding: 'utf8',
      cwd: undefined,
    })
    if (r.error) {
      const code = r.error.code ? `（${r.error.code}）` : ''
      return { ok: false, output: clip(String(r.error.message || r.error) + code) }
    }
    const output = clip(`${r.stderr || ''}\n${r.stdout || ''}`)
    return { ok: r.status === 0, output }
  } catch (e) {
    return { ok: false, output: clip(e?.message ?? e) }
  }
}

function defaultMakeDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-question-verify-'))
}

function cleanupDir(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true }) } catch {}
}

/** 从 Java 源码里找 public 类名：javac 要求文件名与 public 类名一致。 */
export function javaClassName(source) {
  const m = String(source || '').match(/\bpublic\s+(?:final\s+|abstract\s+|sealed\s+)?(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/)
  return m ? m[1] : 'Solution'
}

/**
 * @param {{code?:string, language?:string}} input
 * @param {{hasCommand?:Function, run?:Function, makeDir?:Function, timeoutMs?:number}} [deps] 仅测试注入
 * @returns {{ok?:boolean, skipped?:boolean, tool?:string, message:string}}
 */
export function verifyCode(input, deps = {}) {
  const code = String(input?.code ?? '')
  const lang = languageOf(input?.language)
  const timeoutMs = deps.timeoutMs || DEFAULT_TIMEOUT_MS
  const hasCommand = deps.hasCommand || defaultHasCommand
  const run = deps.run || ((cmd, args) => defaultRun(cmd, args, timeoutMs))
  const makeDir = deps.makeDir || defaultMakeDir

  if (!code.trim()) return { ok: false, tool: '', message: '代码为空，未做编译检查' }

  let dir = ''
  try {
    dir = makeDir()
    // 报错信息里会带临时目录的绝对路径，展示前换成纯文件名
    const mask = (text) => {
      const raw = String(text || '')
      if (!dir) return raw
      return raw.split(dir + path.sep).join('').split(dir).join('')
    }

    if (lang.ext === '.cpp') {
      const tool = ['g++', 'clang++'].find((cmd) => hasCommand(cmd))
      if (!tool) return { skipped: true, message: '未检测到 C++ 编译器' }
      const std = lang.label === 'C++23' ? 'c++23' : lang.label === 'C++20' ? 'c++20' : 'c++17'
      const file = path.join(dir, 'main.cpp')
      fs.writeFileSync(file, code, 'utf8')
      // 只编译成目标文件，不链接、不运行：既能发现语法和类型错误，又不会执行被测代码
      const r = run(tool, [`-std=${std}`, '-c', file, '-o', path.join(dir, 'main.o')])
      return { ok: r.ok, tool, message: r.ok ? '编译检查通过' : (mask(r.output) || '编译检查未通过') }
    }

    if (lang.ext === '.py') {
      const tool = ['python', 'python3', 'py'].find((cmd) => hasCommand(cmd))
      if (!tool) return { skipped: true, message: '未检测到 Python 解释器' }
      const file = path.join(dir, 'main.py')
      fs.writeFileSync(file, code, 'utf8')
      const r = run(tool, ['-m', 'py_compile', file])
      return { ok: r.ok, tool, message: r.ok ? '语法检查通过' : (mask(r.output) || '语法检查未通过') }
    }

    if (lang.ext === '.java') {
      if (!hasCommand('javac', ['-version'])) return { skipped: true, message: '未检测到 javac' }
      const name = javaClassName(code)
      const file = path.join(dir, `${name}.java`)
      fs.writeFileSync(file, code, 'utf8')
      const r = run('javac', ['-encoding', 'UTF-8', '-d', dir, file])
      return { ok: r.ok, tool: 'javac', message: r.ok ? '编译检查通过' : (mask(r.output) || '编译检查未通过') }
    }

    return { skipped: true, message: '该语言暂不支持本地编译检查' }
  } catch (e) {
    return { skipped: true, message: '本地编译检查失败：' + String(e?.message ?? e) }
  } finally {
    if (dir) cleanupDir(dir)
  }
}
