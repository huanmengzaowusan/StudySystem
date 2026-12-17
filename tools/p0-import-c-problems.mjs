/**
 * P0 数据维护脚本：校验并导入新增 C 题库。
 * 用法：node tools/p0-import-c-problems.mjs
 * 流程：字段校验 → gcc 编译 → 样例运行比对 → 追加写入 c-problems.json。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { problems as batch1 } from './p0-c-data-1.mjs'
import { problems as batch2 } from './p0-c-data-2.mjs'
import { problems as batch3 } from './p0-c-data-3.mjs'

const additions = [...batch1, ...batch2, ...batch3]
const basics = JSON.parse(fs.readFileSync('lib/data/c-basics.json', 'utf8'))
const validKnowledge = new Set(basics.chapters.map((chapter) => chapter.id))
const diffSet = new Set(['入门', '简单', '中等', '较难'])
const ids = new Set()
const errors = []

function parseSample(sample) {
  const input = []
  const output = []
  let mode = ''
  for (const line of sample) {
    if (line.startsWith('输入：')) {
      mode = 'in'
      const rest = line.slice(3)
      if (rest && rest !== '（无输入）') input.push(rest)
      continue
    }
    if (line.startsWith('输出：')) {
      mode = 'out'
      const rest = line.slice(3)
      if (rest) output.push(rest)
      continue
    }
    if (mode === 'in') input.push(line)
    else if (mode === 'out') output.push(line)
  }
  return { input: input.join('\n'), output: output.join('\n') }
}

const workDir = path.join(os.tmpdir(), 'p0-c-test')
fs.mkdirSync(workDir, { recursive: true })

const passed = []
for (const problem of additions) {
  const tag = problem.id || '(no id)'
  if (!problem.id || ids.has(problem.id)) errors.push(`${tag}: id 缺失或重复`)
  ids.add(problem.id)
  for (const field of ['title', 'difficulty', 'statement', 'input', 'output', 'hint', 'knowledge']) {
    if (!problem[field]) errors.push(`${tag}: 缺少字段 ${field}`)
  }
  if (!diffSet.has(problem.difficulty)) errors.push(`${tag}: 难度不合法 ${problem.difficulty}`)
  if (!validKnowledge.has(problem.knowledge)) errors.push(`${tag}: 知识点不合法 ${problem.knowledge}`)
  if (!Array.isArray(problem.tags) || !problem.tags.length) errors.push(`${tag}: tags 为空`)
  if (!Array.isArray(problem.code) || !problem.code.length) errors.push(`${tag}: code 为空`)
  if (!Array.isArray(problem.explain) || problem.explain.length < 2) errors.push(`${tag}: explain 少于 2 条`)
  if (!Array.isArray(problem.sample) || problem.sample.length < 2) errors.push(`${tag}: sample 不完整`)
  if (errors.some((line) => line.startsWith(`${tag}:`))) continue

  const source = path.join(workDir, `${problem.id}.c`)
  const exe = path.join(workDir, `${problem.id}.exe`)
  fs.writeFileSync(source, problem.code.join('\n') + '\n')
  const build = spawnSync('gcc', ['-std=c11', '-Wall', '-Wextra', '-O2', source, '-o', exe], { encoding: 'utf8' })
  if (build.status !== 0) {
    errors.push(`${tag}: 编译失败\n${build.stderr.trim()}`)
    continue
  }
  const { input, output } = parseSample(problem.sample)
  const run = spawnSync(exe, [], { input, encoding: 'utf8', timeout: 5000 })
  if (run.status !== 0) {
    errors.push(`${tag}: 运行失败 status=${run.status}\n${run.stderr.trim()}`)
    continue
  }
  const actual = String(run.stdout).replace(/\r\n/g, '\n').trim()
  const expected = output.trim()
  if (actual !== expected) {
    errors.push(`${tag}: 样例不一致\n期望: ${JSON.stringify(expected)}\n实际: ${JSON.stringify(actual)}`)
    continue
  }
  passed.push(problem)
}

if (errors.length) {
  console.error(`校验失败 ${errors.length} 处：`)
  for (const line of errors) console.error('-', line)
  process.exit(1)
}

const file = 'lib/data/c-problems.json'
const data = JSON.parse(fs.readFileSync(file, 'utf8'))
const existing = new Set(data.problems.map((problem) => problem.id))
for (const problem of passed) {
  if (existing.has(problem.id)) throw new Error(`题库中已存在 id：${problem.id}`)
}
data.problems.push(...passed)
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')

const byKnowledge = {}
const byDifficulty = {}
for (const problem of data.problems) {
  byKnowledge[problem.knowledge] = (byKnowledge[problem.knowledge] || 0) + 1
  byDifficulty[problem.difficulty] = (byDifficulty[problem.difficulty] || 0) + 1
}
console.log('verified and imported', passed.length, 'problems; total', data.problems.length)
console.log('difficulty', byDifficulty)
for (const chapter of basics.chapters) {
  console.log(chapter.id, byKnowledge[chapter.id] || 0)
}
