/**
 * 语言数据库服务（C / C++ / Python / Java / Go / MySQL / HTML / CSS）。
 *
 * 数据随插件离线分发，放在 lib/data/ 下：
 *   c-basics.json      C 语言系统学习：章节 → 小节（要点 / 示例代码）
 *   c-problems.json    C 语言题目：题意 / 输入输出 / 提示 / 参考代码 / 解析
 *   c-library.json     C 库函数：头文件 → 函数（原型 / 说明 / 示例 / 易错点）
 *   cpp-basics.json    C++ 系统学习
 *   cpp-problems.json  C++ 题目
 *   cpp-library.json   C++ 标准库 / STL 速查（分类 → 条目）
 *   py-basics.json     Python 系统学习
 *   py-problems.json   Python 题目
 *   py-library.json    Python 标准库速查（模块 → 条目）
 *   java-basics.json   Java 系统学习
 *   java-problems.json Java 题目
 *   java-library.json  Java 标准库速查（分类 → 条目）
 *   go-basics.json     Go 系统学习
 *   go-problems.json   Go 题目
 *   go-library.json    Go 标准库速查（分类 → 条目）
 *   mysql-basics.json  MySQL 系统学习
 *   mysql-problems.json MySQL 题目
 *   mysql-library.json MySQL 语法速查（分类 → 条目）
 *   html-basics.json   HTML 系统学习
 *   html-problems.json HTML 练习
 *   html-library.json  HTML 标签与属性速查（分类 → 条目）
 *   css-basics.json    CSS 系统学习
 *   css-problems.json  CSS 练习
 *   css-library.json   CSS 属性与规则速查（分类 → 条目）
 *
 * 题目练习状态单独存在 ~/.dsh/study/ 下：
 *   c-progress.json    C 语言题目进度
 *   cpp-progress.json  C++ 题目进度
 *   py-progress.json   Python 题目进度
 *   java-progress.json Java 题目进度
 *   go-progress.json   Go 题目进度
 *   mysql-progress.json MySQL 题目进度
 *   html-progress.json HTML 练习进度
 *   css-progress.json  CSS 练习进度
 * 结构：{ "p-hello": { "status": "done", "star": true, "updatedAt": "..." } }
 * status 取值：todo / done；缺省视为 todo。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cProgressPath, cppProgressPath, pyProgressPath, javaProgressPath, goProgressPath, mysqlProgressPath, htmlProgressPath, cssProgressPath } from '../core/paths.js'
import { writeFileAtomicSync } from '../core/fsx.js'
import { withFileLock } from '../core/store.js'
import { logActivity } from '../core/activity.js'
import { createDataLoader } from '../core/dataloader.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, '..', 'data')
const STATUSES = new Set(['todo', 'done'])
const MAX_PAGE_SIZE = 200

function textOf(value) {
  return Array.isArray(value) ? value.join('\n') : String(value ?? '')
}

function lower(value) {
  return String(value ?? '').toLowerCase()
}

function listLength(value) {
  return Array.isArray(value) ? value.length : 0
}

/** 章节内容密度：统一口径，供目录列表与详情页展示。 */
function chapterCounts(chapter) {
  const sections = chapter.sections || []
  const counts = {
    sectionCount: sections.length,
    pointCount: 0,
    knowledgeCount: 0,
    exampleCount: 0,
    exerciseCount: 0,
    pitfallCount: 0,
    formulaCount: 0,
    codeCount: 0,
  }
  for (const section of sections) {
    counts.pointCount += listLength(section.body)
    counts.knowledgeCount += listLength(section.knowledge) + listLength(section.keypoints)
    counts.exampleCount += listLength(section.examples)
    counts.exerciseCount += listLength(section.exercises)
    counts.pitfallCount += listLength(section.pitfalls)
    counts.formulaCount += listLength(section.formulas)
    if (textOf(section.code).trim()) counts.codeCount += 1
  }
  counts.pointCount += counts.knowledgeCount
  return counts
}

function chapterText(chapter) {
  return [
    chapter.title,
    chapter.summary,
    ...(chapter.outline || []),
    ...(chapter.examPoints || []),
    ...(chapter.sections || []).flatMap((section) => [
      section.title,
      ...(section.body || []),
      ...(section.knowledge || []),
      ...(section.keypoints || []),
      ...(section.formulas || []),
      ...(section.pitfalls || []),
      ...(section.examples || []).flatMap((item) => [item.question, item.answer]),
      ...(section.exercises || []).flatMap((item) => [item.question, item.answer]),
      textOf(section.code),
    ]),
  ].join('\n')
}

function normalizeChapterExercise(chapterId, sectionIndex, exercise, exerciseIndex) {
  return {
    id: `${chapterId}-s${sectionIndex + 1}-e${exerciseIndex + 1}`,
    level: String(exercise.level ?? ''),
    question: String(exercise.question ?? ''),
    hint: String(exercise.hint ?? ''),
    answer: String(exercise.answer ?? ''),
    analysis: Array.isArray(exercise.analysis) ? exercise.analysis : [],
  }
}

function normalizeChapterExample(example) {
  return {
    question: String(example.question ?? ''),
    steps: Array.isArray(example.steps) ? example.steps : [],
    answer: String(example.answer ?? ''),
  }
}

function pageOf(value, fallback = 1) {
  return Math.max(1, Math.trunc(Number(value)) || fallback)
}

function sizeOf(value, fallback = 50) {
  return Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(Number(value)) || fallback))
}

function normalizeEntry(value) {
  return {
    status: STATUSES.has(value?.status) ? value.status : 'todo',
    star: value?.star === true,
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

function createDatabase({ label, files, progressPath, subject, module }) {
  const loaders = new Map()

  function load(kind) {
    const file = files[kind]
    if (!file) throw new Error(`未知数据文件：${kind}`)
    let loader = loaders.get(kind)
    if (!loader) {
      const dataFile = path.join(DATA_DIR, file)
      loader = createDataLoader({
        watch: [dataFile],
        parse: () => {
          try {
            return JSON.parse(fs.readFileSync(dataFile, 'utf8'))
          } catch (e) {
            throw new Error(`${label}数据读取失败（${file}）：${e?.message ?? e}`)
          }
        },
      })
      loaders.set(kind, loader)
    }
    return loader.load()
  }

  function readAllProgress() {
    try {
      const value = JSON.parse(fs.readFileSync(progressPath, 'utf8'))
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    } catch {
      return {}
    }
  }

  function readProgress() {
    const all = readAllProgress()
    const out = {}
    for (const [key, value] of Object.entries(all)) out[key] = normalizeEntry(value)
    return out
  }

  function stats() {
    const basics = load('basics')
    const problems = load('problems')
    const library = load('library')
    const progress = readProgress()
    const byDifficulty = {}
    let done = 0
    let starred = 0
    for (const problem of problems.problems) {
      byDifficulty[problem.difficulty] = (byDifficulty[problem.difficulty] || 0) + 1
      const state = progress[problem.id]
      if (state?.status === 'done') done += 1
      if (state?.star) starred += 1
    }
    const chapters = basics.chapters.map(chapterCounts)
    return {
      basics: {
        chapters: basics.chapters.length,
        sections: chapters.reduce((sum, item) => sum + item.sectionCount, 0),
        knowledge: chapters.reduce((sum, item) => sum + item.knowledgeCount, 0),
        points: chapters.reduce((sum, item) => sum + item.pointCount, 0),
        examples: chapters.reduce((sum, item) => sum + item.exampleCount, 0),
        exercises: chapters.reduce((sum, item) => sum + item.exerciseCount, 0),
      },
      problems: {
        total: problems.problems.length,
        done,
        starred,
        byDifficulty,
      },
      library: {
        headers: library.headers.length,
        functions: library.headers.reduce((sum, header) => sum + header.functions.length, 0),
      },
    }
  }

  // ── 系统学习 ──────────────────────────────────────────────────────────
  function listChapters({ query = '' } = {}) {
    const { chapters } = load('basics')
    const q = lower(query).trim()
    const matches = q
      ? chapters.filter((chapter) => lower(chapterText(chapter)).includes(q))
      : chapters
    return matches.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      level: chapter.level,
      summary: chapter.summary,
      outline: chapter.outline || [],
      examPoints: chapter.examPoints || [],
      ...chapterCounts(chapter),
    }))
  }

  function getChapter(id) {
    const key = String(id ?? '').trim()
    if (!key) return null
    const chapter = load('basics').chapters.find((item) => item.id === key)
    if (!chapter) return null
    return {
      id: chapter.id,
      title: chapter.title,
      level: chapter.level,
      summary: chapter.summary,
      outline: chapter.outline || [],
      examPoints: chapter.examPoints || [],
      ...chapterCounts(chapter),
      sections: chapter.sections.map((section, index) => ({
        title: section.title,
        body: section.body || [],
        knowledge: section.knowledge || [],
        keypoints: section.keypoints || [],
        formulas: section.formulas || [],
        examples: (section.examples || []).map(normalizeChapterExample),
        exercises: (section.exercises || []).map((exercise, exerciseIndex) => (
          normalizeChapterExercise(chapter.id, index, exercise, exerciseIndex)
        )),
        pitfalls: section.pitfalls || [],
        code: textOf(section.code),
      })),
    }
  }

  // ── 题目 ──────────────────────────────────────────────────────────────
  function listTags() {
    const counts = new Map()
    for (const problem of load('problems').problems) {
      for (const tag of problem.tags || []) counts.set(tag, (counts.get(tag) || 0) + 1)
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'))
  }

  /** 知识点名称：优先映射到系统学习目录的章节，目录外的统一叫「其他」。 */
  function knowledgeNameOf(id) {
    const key = String(id ?? '').trim()
    if (!key) return ''
    if (key === 'other') return '其他'
    const chapter = load('basics').chapters.find((item) => item.id === key)
    if (!chapter) return '其他'
    return chapter.title.replace(/^第\s*\d+\s*章\s*·\s*/u, '')
  }

  /**
   * 知识点分类：只暴露系统学习目录中的章节，目录外的题目统一归入「其他」。
   * 没有 knowledge 字段的语言返回空数组，前端会退回按标签筛选。
   */
  function listKnowledgePoints() {
    const { problems } = load('problems')
    if (!problems.some((problem) => typeof problem.knowledge === 'string' && problem.knowledge)) return []
    const chapterIds = new Set(load('basics').chapters.map((chapter) => chapter.id))
    const counts = new Map()
    for (const problem of problems) {
      const key = typeof problem.knowledge === 'string' ? problem.knowledge : ''
      if (!key) continue
      const bucket = chapterIds.has(key) || key === 'other' ? key : 'other'
      counts.set(bucket, (counts.get(bucket) || 0) + 1)
    }
    const points = load('basics').chapters
      .filter((chapter) => counts.has(chapter.id))
      .map((chapter) => ({
        id: chapter.id,
        name: knowledgeNameOf(chapter.id),
        title: chapter.title,
        count: counts.get(chapter.id),
      }))
    if (counts.has('other')) {
      points.push({ id: 'other', name: '其他', title: '其他', count: counts.get('other') })
    }
    return points
  }

  function listProblems({ query = '', difficulty = '', tag = '', knowledge = '', page = 1, pageSize = 50 } = {}) {
    const { problems } = load('problems')
    const progress = readProgress()
    const q = lower(query).trim()
    const diff = String(difficulty ?? '').trim()
    const tagKey = String(tag ?? '').trim()
    const knowledgeKey = String(knowledge ?? '').trim()

    const matches = problems.filter((problem) => {
      if (diff && problem.difficulty !== diff) return false
      if (tagKey && !(problem.tags || []).includes(tagKey)) return false
      if (knowledgeKey && problem.knowledge !== knowledgeKey) return false
      if (!q) return true
      const haystack = [
        problem.title,
        problem.statement,
        problem.id,
        knowledgeNameOf(problem.knowledge),
        ...(problem.tags || []),
      ].join('\n')
      return lower(haystack).includes(q)
    })

    const total = matches.length
    const size = sizeOf(pageSize)
    const pages = Math.max(1, Math.ceil(total / size))
    const current = Math.min(pageOf(page), pages)
    const start = (current - 1) * size
    return {
      total,
      page: current,
      pageSize: size,
      pages,
      problems: matches.slice(start, start + size).map((problem) => ({
        id: problem.id,
        title: problem.title,
        difficulty: problem.difficulty,
        tags: problem.tags || [],
        knowledge: problem.knowledge || '',
        knowledgeName: knowledgeNameOf(problem.knowledge),
        statement: problem.statement,
        progress: progress[problem.id] || normalizeEntry(null),
      })),
    }
  }

  function getProblem(id) {
    const key = String(id ?? '').trim()
    if (!key) return null
    const problem = load('problems').problems.find((item) => item.id === key)
    if (!problem) return null
    return {
      ...problem,
      knowledgeName: knowledgeNameOf(problem.knowledge),
      code: textOf(problem.code),
      explain: problem.explain || [],
      progress: readProgress()[problem.id] || normalizeEntry(null),
    }
  }

  function updateProblemProgress(id, { status, star } = {}) {
    const key = String(id ?? '').trim()
    if (!key) throw new Error('缺少题目 id')
    const problem = load('problems').problems.find((item) => item.id === key)
    if (!problem) throw new Error(`题目不存在：${key}`)
    if (status !== undefined && !STATUSES.has(String(status))) throw new Error('状态不合法')
    if (status === undefined && star === undefined) throw new Error('没有要更新的字段')

    const saved = withFileLock(progressPath, () => {
      const all = readAllProgress()
      const next = normalizeEntry(all[key])
      if (status !== undefined) next.status = String(status)
      if (star !== undefined) next.star = star === true
      next.updatedAt = new Date().toISOString()

      if (next.status === 'todo' && !next.star) delete all[key]
      else all[key] = next

      writeFileAtomicSync(progressPath, JSON.stringify(all, null, 2) + '\n')
      return next
    })
    if (status !== undefined) {
      logActivity({
        type: saved.status === 'done' ? 'review' : 'practice',
        subject,
        module,
        itemId: key,
        title: problem.title || key,
        status: saved.status,
      })
    }
    return saved
  }

  // ── 库函数 / STL ──────────────────────────────────────────────────────
  function listHeaders() {
    return load('library').headers.map((header) => ({
      id: header.id,
      name: header.name,
      summary: header.summary,
      count: header.functions.length,
    }))
  }

  function listFunctions({ query = '', header = '', page = 1, pageSize = 100 } = {}) {
    const headers = load('library').headers
    const q = lower(query).trim()
    const headerKey = String(header ?? '').trim()

    const rows = []
    for (const group of headers) {
      if (headerKey && group.id !== headerKey) continue
      for (const fn of group.functions) {
        if (q) {
          const haystack = [fn.name, fn.prototype, fn.category, fn.desc, fn.notes].join('\n')
          if (!lower(haystack).includes(q)) continue
        }
        rows.push({
          name: fn.name,
          prototype: fn.prototype,
          category: fn.category,
          desc: fn.desc,
          headerId: group.id,
          headerName: group.name,
        })
      }
    }

    const total = rows.length
    const size = sizeOf(pageSize, 100)
    const pages = Math.max(1, Math.ceil(total / size))
    const current = Math.min(pageOf(page), pages)
    const start = (current - 1) * size
    return {
      total,
      page: current,
      pageSize: size,
      pages,
      functions: rows.slice(start, start + size),
    }
  }

  function getFunction(name, headerId = '') {
    const key = lower(name).trim()
    if (!key) return null
    const groupKey = String(headerId ?? '').trim()
    for (const group of load('library').headers) {
      if (groupKey && group.id !== groupKey) continue
      for (const fn of group.functions) {
        if (lower(fn.name) === key) {
          return {
            ...fn,
            example: textOf(fn.example),
            headerId: group.id,
            headerName: group.name,
            headerSummary: group.summary,
          }
        }
      }
    }
    return null
  }

  return {
    label,
    stats,
    readProgress,
    listChapters,
    getChapter,
    listTags,
    listKnowledgePoints,
    listProblems,
    getProblem,
    updateProblemProgress,
    listHeaders,
    listFunctions,
    getFunction,
  }
}

const C_DB = createDatabase({
  label: 'C 语言',
  files: {
    basics: 'c-basics.json',
    problems: 'c-problems.json',
    library: 'c-library.json',
  },
  progressPath: cProgressPath,
  subject: 'computer',
  module: 'c-lang',
})

const CPP_DB = createDatabase({
  label: 'C++',
  files: {
    basics: 'cpp-basics.json',
    problems: 'cpp-problems.json',
    library: 'cpp-library.json',
  },
  progressPath: cppProgressPath,
  subject: 'computer',
  module: 'cpp-lang',
})

const PY_DB = createDatabase({
  label: 'Python',
  files: {
    basics: 'py-basics.json',
    problems: 'py-problems.json',
    library: 'py-library.json',
  },
  progressPath: pyProgressPath,
  subject: 'computer',
  module: 'py-lang',
})

const JAVA_DB = createDatabase({
  label: 'Java',
  files: {
    basics: 'java-basics.json',
    problems: 'java-problems.json',
    library: 'java-library.json',
  },
  progressPath: javaProgressPath,
  subject: 'computer',
  module: 'java-lang',
})

const GO_DB = createDatabase({
  label: 'Go',
  files: {
    basics: 'go-basics.json',
    problems: 'go-problems.json',
    library: 'go-library.json',
  },
  progressPath: goProgressPath,
  subject: 'computer',
  module: 'go-lang',
})

const MYSQL_DB = createDatabase({
  label: 'MySQL',
  files: {
    basics: 'mysql-basics.json',
    problems: 'mysql-problems.json',
    library: 'mysql-library.json',
  },
  progressPath: mysqlProgressPath,
  subject: 'computer',
  module: 'mysql',
})

const HTML_DB = createDatabase({
  label: 'HTML',
  files: {
    basics: 'html-basics.json',
    problems: 'html-problems.json',
    library: 'html-library.json',
  },
  progressPath: htmlProgressPath,
  subject: 'computer',
  module: 'html',
})

const CSS_DB = createDatabase({
  label: 'CSS',
  files: {
    basics: 'css-basics.json',
    problems: 'css-problems.json',
    library: 'css-library.json',
  },
  progressPath: cssProgressPath,
  subject: 'computer',
  module: 'css',
})

export {
  C_DB as cdb,
  CPP_DB as cppdb,
  PY_DB as pydb,
  JAVA_DB as javadb,
  GO_DB as godb,
  MYSQL_DB as mysqldb,
  HTML_DB as htmldb,
  CSS_DB as cssdb,
}

// ── C 语言 ──────────────────────────────────────────────────────────────
export const cdbStats = C_DB.stats
export const readCProgress = C_DB.readProgress
export const listChapters = C_DB.listChapters
export const getChapter = C_DB.getChapter
export const listTags = C_DB.listTags
export const listKnowledgePoints = C_DB.listKnowledgePoints
export const listProblems = C_DB.listProblems
export const getProblem = C_DB.getProblem
export const updateProblemProgress = C_DB.updateProblemProgress
export const listHeaders = C_DB.listHeaders
export const listFunctions = C_DB.listFunctions
export const getFunction = C_DB.getFunction

// ── C++ ─────────────────────────────────────────────────────────────────
export const cppdbStats = CPP_DB.stats
export const readCppProgress = CPP_DB.readProgress
export const listCppChapters = CPP_DB.listChapters
export const getCppChapter = CPP_DB.getChapter
export const listCppTags = CPP_DB.listTags
export const listCppProblems = CPP_DB.listProblems
export const getCppProblem = CPP_DB.getProblem
export const updateCppProblemProgress = CPP_DB.updateProblemProgress
export const listCppHeaders = CPP_DB.listHeaders
export const listCppFunctions = CPP_DB.listFunctions
export const getCppFunction = CPP_DB.getFunction

// ── Python ──────────────────────────────────────────────────────────────
export const pydbStats = PY_DB.stats
export const readPyProgress = PY_DB.readProgress
export const listPyChapters = PY_DB.listChapters
export const getPyChapter = PY_DB.getChapter
export const listPyTags = PY_DB.listTags
export const listPyProblems = PY_DB.listProblems
export const getPyProblem = PY_DB.getProblem
export const updatePyProblemProgress = PY_DB.updateProblemProgress
export const listPyHeaders = PY_DB.listHeaders
export const listPyFunctions = PY_DB.listFunctions
export const getPyFunction = PY_DB.getFunction

// ── Java ────────────────────────────────────────────────────────────────
export const javadbStats = JAVA_DB.stats
export const readJavaProgress = JAVA_DB.readProgress
export const listJavaChapters = JAVA_DB.listChapters
export const getJavaChapter = JAVA_DB.getChapter
export const listJavaTags = JAVA_DB.listTags
export const listJavaProblems = JAVA_DB.listProblems
export const getJavaProblem = JAVA_DB.getProblem
export const updateJavaProblemProgress = JAVA_DB.updateProblemProgress
export const listJavaHeaders = JAVA_DB.listHeaders
export const listJavaFunctions = JAVA_DB.listFunctions
export const getJavaFunction = JAVA_DB.getFunction

// ── Go ──────────────────────────────────────────────────────────────────
export const godbStats = GO_DB.stats
export const readGoProgress = GO_DB.readProgress
export const listGoChapters = GO_DB.listChapters
export const getGoChapter = GO_DB.getChapter
export const listGoTags = GO_DB.listTags
export const listGoProblems = GO_DB.listProblems
export const getGoProblem = GO_DB.getProblem
export const updateGoProblemProgress = GO_DB.updateProblemProgress
export const listGoHeaders = GO_DB.listHeaders
export const listGoFunctions = GO_DB.listFunctions
export const getGoFunction = GO_DB.getFunction

// ── MySQL ───────────────────────────────────────────────────────────────
export const mysqldbStats = MYSQL_DB.stats
export const readMysqlProgress = MYSQL_DB.readProgress
export const listMysqlChapters = MYSQL_DB.listChapters
export const getMysqlChapter = MYSQL_DB.getChapter
export const listMysqlTags = MYSQL_DB.listTags
export const listMysqlKnowledgePoints = MYSQL_DB.listKnowledgePoints
export const listMysqlProblems = MYSQL_DB.listProblems
export const getMysqlProblem = MYSQL_DB.getProblem
export const updateMysqlProblemProgress = MYSQL_DB.updateProblemProgress
export const listMysqlHeaders = MYSQL_DB.listHeaders
export const listMysqlFunctions = MYSQL_DB.listFunctions
export const getMysqlFunction = MYSQL_DB.getFunction

// ── HTML ────────────────────────────────────────────────────────────────
export const htmldbStats = HTML_DB.stats
export const readHtmlProgress = HTML_DB.readProgress
export const listHtmlChapters = HTML_DB.listChapters
export const getHtmlChapter = HTML_DB.getChapter
export const listHtmlTags = HTML_DB.listTags
export const listHtmlKnowledgePoints = HTML_DB.listKnowledgePoints
export const listHtmlProblems = HTML_DB.listProblems
export const getHtmlProblem = HTML_DB.getProblem
export const updateHtmlProblemProgress = HTML_DB.updateProblemProgress
export const listHtmlHeaders = HTML_DB.listHeaders
export const listHtmlFunctions = HTML_DB.listFunctions
export const getHtmlFunction = HTML_DB.getFunction

// ── CSS ─────────────────────────────────────────────────────────────────
export const cssdbStats = CSS_DB.stats
export const readCssProgress = CSS_DB.readProgress
export const listCssChapters = CSS_DB.listChapters
export const getCssChapter = CSS_DB.getChapter
export const listCssTags = CSS_DB.listTags
export const listCssKnowledgePoints = CSS_DB.listKnowledgePoints
export const listCssProblems = CSS_DB.listProblems
export const getCssProblem = CSS_DB.getProblem
export const updateCssProblemProgress = CSS_DB.updateProblemProgress
export const listCssHeaders = CSS_DB.listHeaders
export const listCssFunctions = CSS_DB.listFunctions
export const getCssFunction = CSS_DB.getFunction