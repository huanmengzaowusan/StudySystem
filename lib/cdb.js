/**
 * 语言数据库服务（C / C++ / Python / Java / Go）。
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
 *
 * 题目练习状态单独存在 ~/.dsh/study/ 下：
 *   c-progress.json    C 语言题目进度
 *   cpp-progress.json  C++ 题目进度
 *   py-progress.json   Python 题目进度
 *   java-progress.json Java 题目进度
 *   go-progress.json   Go 题目进度
 * 结构：{ "p-hello": { "status": "done", "star": true, "updatedAt": "..." } }
 * status 取值：todo / done；缺省视为 todo。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cProgressPath, cppProgressPath, pyProgressPath, javaProgressPath, goProgressPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, 'data')
const STATUSES = new Set(['todo', 'done'])
const MAX_PAGE_SIZE = 200

function textOf(value) {
  return Array.isArray(value) ? value.join('\n') : String(value ?? '')
}

function lower(value) {
  return String(value ?? '').toLowerCase()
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

function createDatabase({ label, files, progressPath }) {
  const cache = new Map()

  function load(kind) {
    const file = files[kind]
    if (!file) throw new Error(`未知数据文件：${kind}`)
    if (cache.has(kind)) return cache.get(kind)
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'))
    } catch (e) {
      throw new Error(`${label}数据读取失败（${file}）：${e?.message ?? e}`)
    }
    cache.set(kind, parsed)
    return parsed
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
    return {
      basics: {
        chapters: basics.chapters.length,
        sections: basics.chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0),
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
      ? chapters.filter((chapter) => {
          const haystack = [
            chapter.title,
            chapter.summary,
            ...chapter.sections.flatMap((section) => [section.title, ...(section.body || [])]),
          ].join('\n')
          return lower(haystack).includes(q)
        })
      : chapters
    return matches.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      level: chapter.level,
      summary: chapter.summary,
      sectionCount: chapter.sections.length,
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
      sections: chapter.sections.map((section) => ({
        title: section.title,
        body: section.body || [],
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
    const exists = load('problems').problems.some((problem) => problem.id === key)
    if (!exists) throw new Error(`题目不存在：${key}`)
    if (status !== undefined && !STATUSES.has(String(status))) throw new Error('状态不合法')
    if (status === undefined && star === undefined) throw new Error('没有要更新的字段')

    return withFileLock(progressPath, () => {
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
})

const CPP_DB = createDatabase({
  label: 'C++',
  files: {
    basics: 'cpp-basics.json',
    problems: 'cpp-problems.json',
    library: 'cpp-library.json',
  },
  progressPath: cppProgressPath,
})

const PY_DB = createDatabase({
  label: 'Python',
  files: {
    basics: 'py-basics.json',
    problems: 'py-problems.json',
    library: 'py-library.json',
  },
  progressPath: pyProgressPath,
})

const JAVA_DB = createDatabase({
  label: 'Java',
  files: {
    basics: 'java-basics.json',
    problems: 'java-problems.json',
    library: 'java-library.json',
  },
  progressPath: javaProgressPath,
})

const GO_DB = createDatabase({
  label: 'Go',
  files: {
    basics: 'go-basics.json',
    problems: 'go-problems.json',
    library: 'go-library.json',
  },
  progressPath: goProgressPath,
})

export { C_DB as cdb, CPP_DB as cppdb, PY_DB as pydb, JAVA_DB as javadb, GO_DB as godb }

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