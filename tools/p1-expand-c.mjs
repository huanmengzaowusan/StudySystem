/**
 * P1 内容扩写合并器（C 语言）。
 *
 * 用法：
 *   node tools/p1-expand-c.mjs --check   # 只校验片段，不写数据文件
 *   node tools/p1-expand-c.mjs           # 校验通过后合并进 lib/data/c-basics.json
 *
 * 片段目录：tools/p1-fragments/c-<chapterId>.json
 * 每个片段是一个章节对象（或章节对象数组），必须保留原 id / title / level /
 * outline / examPoints / sections 顺序与小节标题，只重写内容并新增 examples。
 *
 * 验收线（P1 第一批）：
 *   - 每节 body 去空白后 >= 1100 字（目标 1200–1800）
 *   - knowledge >= 6 条，条均 >= 60 字（目标 7–9 条、80–150 字）
 *   - examples >= 3 个，每个 3 步以上推导
 *   - pitfalls >= 4 条，exercises >= 4 道
 *   - 每节教学总量（正文+知识点+例题+易错点+练习）>= 2600 字
 *   - code 必须是完整程序，gcc -std=c17 -Wall -Wextra -Werror 编译通过
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DATA_PATH = path.join(ROOT, 'lib/data/c-basics.json')
const FRAGMENT_DIR = path.join(ROOT, 'tools/p1-fragments')
const CHECK_ONLY = process.argv.includes('--check')

const LIMITS = {
  bodyChars: 1100,
  knowledgeCount: 6,
  knowledgeAvgChars: 60,
  exampleCount: 3,
  exampleSteps: 3,
  pitfallCount: 4,
  exerciseCount: 4,
  sectionTotalChars: 2600,
}

function textOf(value) {
  if (Array.isArray(value)) return value.join('\n')
  return typeof value === 'string' ? value : ''
}

function compactLength(value) {
  return textOf(value).replace(/\s+/g, '').length
}

function fail(message) {
  throw new Error(message)
}

function assert(condition, message) {
  if (!condition) fail(message)
}

function validateChapter(original, chapter, fragmentName) {
  assert(chapter && typeof chapter === 'object' && !Array.isArray(chapter), `${fragmentName} 片段不是对象`)
  assert(chapter.id === original.id, `${fragmentName} 章节 id 必须为 ${original.id}`)
  assert(chapter.title === original.title, `${fragmentName} 章节标题被改动`)
  assert(chapter.level === original.level, `${fragmentName} 章节 level 被改动`)
  assert(typeof chapter.summary === 'string' && chapter.summary.trim(), `${fragmentName} 缺少 summary`)
  assert(Array.isArray(chapter.outline) && chapter.outline.length >= 4, `${fragmentName} outline 少于 4 条`)
  assert(Array.isArray(chapter.examPoints) && chapter.examPoints.length >= 6, `${fragmentName} examPoints 少于 6 条`)
  assert(Array.isArray(chapter.sections), `${fragmentName} 缺少 sections`)
  assert(chapter.sections.length === original.sections.length,
    `${fragmentName} 小节数量必须保持 ${original.sections.length}`)

  const rows = []
  chapter.sections.forEach((section, index) => {
    const before = original.sections[index]
    assert(section && typeof section === 'object', `${fragmentName} 第 ${index + 1} 节不是对象`)
    assert(section.title === before.title, `${fragmentName} 第 ${index + 1} 节标题必须为 ${before.title}`)

    const bodyChars = compactLength(section.body)
    assert(bodyChars >= LIMITS.bodyChars,
      `${fragmentName} / ${section.title} 正文只有 ${bodyChars} 字，至少 ${LIMITS.bodyChars}`)
    assert(Array.isArray(section.body) && section.body.length >= 6,
      `${fragmentName} / ${section.title} 正文段落少于 6 段`)

    assert(Array.isArray(section.knowledge) && section.knowledge.length >= LIMITS.knowledgeCount,
      `${fragmentName} / ${section.title} 知识点少于 ${LIMITS.knowledgeCount} 条`)
    const knowledgeChars = section.knowledge.map(compactLength)
    const knowledgeTotal = knowledgeChars.reduce((sum, value) => sum + value, 0)
    const knowledgeAvg = knowledgeTotal / section.knowledge.length
    assert(knowledgeAvg >= LIMITS.knowledgeAvgChars,
      `${fragmentName} / ${section.title} 知识点条均 ${knowledgeAvg.toFixed(0)} 字，至少 ${LIMITS.knowledgeAvgChars}`)

    assert(Array.isArray(section.examples) && section.examples.length >= LIMITS.exampleCount,
      `${fragmentName} / ${section.title} 例题少于 ${LIMITS.exampleCount} 个`)
    section.examples.forEach((example, exampleIndex) => {
      assert(example && typeof example === 'object', `${fragmentName} / ${section.title} 例 ${exampleIndex + 1} 不是对象`)
      assert(typeof example.question === 'string' && example.question.trim(),
        `${fragmentName} / ${section.title} 例 ${exampleIndex + 1} 缺少 question`)
      assert(Array.isArray(example.steps) && example.steps.length >= LIMITS.exampleSteps,
        `${fragmentName} / ${section.title} 例 ${exampleIndex + 1} 推导步骤少于 ${LIMITS.exampleSteps} 步`)
      assert(typeof example.answer === 'string' && example.answer.trim(),
        `${fragmentName} / ${section.title} 例 ${exampleIndex + 1} 缺少 answer`)
    })

    assert(Array.isArray(section.pitfalls) && section.pitfalls.length >= LIMITS.pitfallCount,
      `${fragmentName} / ${section.title} 易错点少于 ${LIMITS.pitfallCount} 条`)

    assert(Array.isArray(section.exercises) && section.exercises.length >= LIMITS.exerciseCount,
      `${fragmentName} / ${section.title} 练习少于 ${LIMITS.exerciseCount} 道`)
    section.exercises.forEach((exercise, exerciseIndex) => {
      assert(exercise && typeof exercise === 'object', `${fragmentName} / ${section.title} 练习 ${exerciseIndex + 1} 不是对象`)
      for (const field of ['level', 'question', 'hint', 'answer']) {
        assert(typeof exercise[field] === 'string' && exercise[field].trim(),
          `${fragmentName} / ${section.title} 练习 ${exerciseIndex + 1} 缺少 ${field}`)
      }
      assert(exercise.answer.replace(/\s+/g, '').length >= 30,
        `${fragmentName} / ${section.title} 练习 ${exerciseIndex + 1} 答案过短`)
    })

    const code = textOf(section.code)
    assert(code.includes('int main'), `${fragmentName} / ${section.title} code 必须是完整程序（含 int main）`)
    assert(code.split('\n').length >= 12, `${fragmentName} / ${section.title} code 少于 12 行`)

    const totalChars = bodyChars + knowledgeTotal
      + section.examples.reduce((sum, example) => sum + compactLength(example.question)
        + compactLength(example.steps) + compactLength(example.answer), 0)
      + section.pitfalls.reduce((sum, item) => sum + compactLength(item), 0)
      + section.exercises.reduce((sum, exercise) => sum + compactLength(exercise.question)
        + compactLength(exercise.hint) + compactLength(exercise.answer), 0)
    assert(totalChars >= LIMITS.sectionTotalChars,
      `${fragmentName} / ${section.title} 教学总量 ${totalChars} 字，至少 ${LIMITS.sectionTotalChars}`)

    rows.push({
      section: section.title,
      bodyChars,
      knowledge: section.knowledge.length,
      knowledgeAvg: Math.round(knowledgeAvg),
      examples: section.examples.length,
      exercises: section.exercises.length,
      totalChars,
      code,
    })
  })

  return rows
}

function compileCode(title, code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-p1-'))
  const source = path.join(dir, 'main.c')
  const binary = path.join(dir, process.platform === 'win32' ? 'main.exe' : 'main')
  try {
    fs.writeFileSync(source, code)
    execFileSync('gcc', ['-std=c17', '-Wall', '-Wextra', '-Werror', '-O2', source, '-o', binary], {
      cwd: dir,
      stdio: 'pipe',
      encoding: 'utf8',
    })
  } catch (error) {
    const detail = String(error?.stderr || error?.message || error)
    fail(`${title} 编译失败：\n${detail}`)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

function main() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
  const byId = new Map(data.chapters.map((chapter) => [chapter.id, chapter]))
  if (!fs.existsSync(FRAGMENT_DIR)) fail(`片段目录不存在：${FRAGMENT_DIR}`)

  const files = fs.readdirSync(FRAGMENT_DIR)
    .filter((name) => /^c-.+\.json$/.test(name))
    .sort()
  assert(files.length > 0, '没有找到 c-*.json 片段')

  const replacements = new Map()
  const report = []
  for (const file of files) {
    const fullPath = path.join(FRAGMENT_DIR, file)
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'))
    } catch (error) {
      fail(`${file} 不是合法 JSON：${error.message}`)
    }
    const chapters = Array.isArray(parsed) ? parsed : [parsed]
    for (const chapter of chapters) {
      const original = byId.get(chapter.id)
      assert(original, `${file} 中的章节 ${chapter.id} 不在 c-basics.json`)
      assert(!replacements.has(chapter.id), `章节 ${chapter.id} 被多个片段重复定义`)
      const rows = validateChapter(original, chapter, file)
      for (const row of rows) {
        compileCode(`${file} / ${row.section}`, row.code)
        report.push({ chapter: chapter.id, ...row, code: undefined })
      }
      replacements.set(chapter.id, chapter)
    }
  }

  let sections = 0
  let bodyChars = 0
  let totalChars = 0
  for (const rows of report.reduce((map, row) => {
    if (!map.has(row.chapter)) map.set(row.chapter, [])
    map.get(row.chapter).push(row)
    return map
  }, new Map()).values()) {
    sections += rows.length
    bodyChars += rows.reduce((sum, row) => sum + row.bodyChars, 0)
    totalChars += rows.reduce((sum, row) => sum + row.totalChars, 0)
  }

  console.log(`校验通过：${files.length} 个片段 / ${replacements.size} 章 / ${sections} 节`)
  console.log(`正文合计 ${bodyChars} 字，教学总量 ${totalChars} 字，平均每节正文 ${Math.round(bodyChars / sections)} 字`)
  for (const row of report) {
    console.log(`  ${row.chapter.padEnd(12)} ${row.section.padEnd(28)} 正文 ${String(row.bodyChars).padStart(4)} 字 | 知识点 ${row.knowledge} 条×${row.knowledgeAvg} 字 | 例题 ${row.examples} | 练习 ${row.exercises} | 总计 ${row.totalChars} 字`)
  }

  if (CHECK_ONLY) {
    console.log('--check 模式：未写入数据文件')
    return
  }

  for (const [id, chapter] of replacements) {
    const index = data.chapters.findIndex((item) => item.id === id)
    data.chapters[index] = chapter
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + '\n')
  console.log(`已合并 ${replacements.size} 章到 ${path.relative(ROOT, DATA_PATH)}`)
}

main()
