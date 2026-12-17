/**
 * 数学类科目的独立习题题库。
 *
 * 高等数学、线性代数共用同一套题库服务：
 *   - 章节配套练习（section.exercises）自动并入题库；
 *   - 教材参考题（problemBank）作为补充题源单独维护；
 *   - 做题状态单独落在 ~/.dsh/study/ 下，与知识库数据分离。
 *
 * 进度结构：{ "limits-t1": { "status": "done", "star": true, "updatedAt": "..." } }
 * status 取值：todo / done；缺省视为 todo。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'
import { logActivity } from './activity.js'
import { createDataLoader } from './dataloader.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, '..', 'data')
const STATUSES = new Set(['todo', 'done'])
const LEVEL_ORDER = ['基础', '提高', '综合']
const MAX_PAGE_SIZE = 200

function lower(value) {
  return String(value ?? '').toLowerCase()
}

function pageOf(value, fallback = 1) {
  return Math.max(1, Math.trunc(Number(value)) || fallback)
}

function sizeOf(value, fallback = 30) {
  return Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(Number(value)) || fallback))
}

function normalizeEntry(value) {
  return {
    status: STATUSES.has(value?.status) ? value.status : 'todo',
    star: value?.star === true,
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : '',
  }
}

function tagsOf(value) {
  return Array.isArray(value) ? value.filter((tag) => typeof tag === 'string' && tag) : []
}

function analysisOf(value) {
  return Array.isArray(value)
    ? value.map((step) => String(step ?? '').trim()).filter(Boolean)
    : []
}

function sortFacet(rows, order = []) {
  const rank = new Map(order.map((name, index) => [name, index]))
  return rows.sort((a, b) => {
    const ra = rank.has(a.name) ? rank.get(a.name) : order.length
    const rb = rank.has(b.name) ? rank.get(b.name) : order.length
    return ra - rb || b.count - a.count || a.name.localeCompare(b.name, 'zh')
  })
}

export function createExerciseBank({ label, file, progressPath, subject, module }) {
  const dataFile = path.join(DATA_DIR, file)
  const loader = createDataLoader({
    watch: [dataFile],
    parse: () => {
      let parsed
      try {
        parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
      } catch (e) {
        throw new Error(`${label}题库读取失败（${file}）：${e?.message ?? e}`)
      }
      const merged = []
      for (const chapter of parsed.chapters || []) {
        chapter.sections?.forEach((section, sectionIndex) => {
          (section.exercises || []).forEach((exercise, exerciseIndex) => {
            const id = String(exercise.id ?? `${chapter.id}-s${sectionIndex + 1}-e${exerciseIndex + 1}`)
            merged.push({
              id,
              chapterId: chapter.id,
              chapterTitle: chapter.title,
              sectionTitle: section.title,
              level: String(exercise.level ?? ''),
              type: String(exercise.type ?? '计算'),
              source: String(exercise.source ?? '章节配套练习'),
              question: String(exercise.question ?? ''),
              hint: String(exercise.hint ?? ''),
              answer: String(exercise.answer ?? ''),
              analysis: analysisOf(exercise.analysis),
              tags: tagsOf(exercise.tags),
            })
          })
        })
        for (const item of parsed.problemBank || []) {
          if (item.chapterId !== chapter.id) continue
          merged.push({
            id: String(item.id),
            chapterId: item.chapterId,
            chapterTitle: item.chapterTitle || chapter.title,
            sectionTitle: String(item.sectionTitle ?? ''),
            level: String(item.level ?? ''),
            type: String(item.type ?? '计算'),
            source: String(item.source ?? '教材参考题'),
            question: String(item.question ?? ''),
            hint: String(item.hint ?? ''),
            answer: String(item.answer ?? ''),
            analysis: analysisOf(item.analysis),
            tags: tagsOf(item.tags),
          })
        }
      }
      return { ...parsed, merged }
    },
  })

  function load() {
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
    const data = load()
    const progress = readProgress()
    const byLevel = new Map()
    const byType = new Map()
    const byChapter = new Map()
    let done = 0
    let starred = 0
    for (const problem of data.merged) {
      byLevel.set(problem.level, (byLevel.get(problem.level) || 0) + 1)
      byType.set(problem.type, (byType.get(problem.type) || 0) + 1)
      const chapter = byChapter.get(problem.chapterId) || {
        id: problem.chapterId,
        title: problem.chapterTitle,
        total: 0,
        done: 0,
      }
      chapter.total += 1
      const state = progress[problem.id]
      if (state?.status === 'done') {
        done += 1
        chapter.done += 1
      }
      if (state?.star) starred += 1
      byChapter.set(problem.chapterId, chapter)
    }
    return {
      total: data.merged.length,
      done,
      starred,
      chapters: (data.chapters || []).length,
      sections: (data.chapters || []).reduce((sum, chapter) => sum + (chapter.sections?.length || 0), 0),
      byLevel: Object.fromEntries(sortFacet([...byLevel.entries()].map(([name, count]) => ({ name, count })), LEVEL_ORDER).map((item) => [item.name, item.count])),
      byType: Object.fromEntries([...byType.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'))
        .map((item) => [item.name, item.count])),
      byChapter: [...byChapter.values()],
    }
  }

  function facets() {
    const data = load()
    const progress = readProgress()
    const levels = new Map()
    const types = new Map()
    const chapters = []
    for (const chapter of data.chapters || []) {
      const rows = data.merged.filter((item) => item.chapterId === chapter.id)
      chapters.push({
        id: chapter.id,
        title: chapter.title,
        total: rows.length,
        done: rows.filter((item) => progress[item.id]?.status === 'done').length,
      })
    }
    for (const problem of data.merged) {
      levels.set(problem.level, (levels.get(problem.level) || 0) + 1)
      types.set(problem.type, (types.get(problem.type) || 0) + 1)
    }
    return {
      chapters,
      levels: sortFacet([...levels.entries()].map(([name, count]) => ({ name, count })), LEVEL_ORDER),
      types: [...types.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh')),
    }
  }

  function listProblems({ chapter = '', level = '', type = '', status = '', query = '', page = 1, pageSize = 30 } = {}) {
    const data = load()
    const progress = readProgress()
    const chapterKey = String(chapter ?? '').trim()
    const levelKey = String(level ?? '').trim()
    const typeKey = String(type ?? '').trim()
    const statusKey = String(status ?? '').trim()
    const q = lower(query).trim()

    const matches = data.merged.filter((problem) => {
      if (chapterKey && problem.chapterId !== chapterKey) return false
      if (levelKey && problem.level !== levelKey) return false
      if (typeKey && problem.type !== typeKey) return false
      const state = progress[problem.id]
      if (statusKey === 'done' && state?.status !== 'done') return false
      if (statusKey === 'todo' && state?.status === 'done') return false
      if (statusKey === 'starred' && !state?.star) return false
      if (!q) return true
      const haystack = [
        problem.id,
        problem.chapterTitle,
        problem.sectionTitle,
        problem.level,
        problem.type,
        problem.source,
        problem.question,
        ...problem.tags,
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
        chapterId: problem.chapterId,
        chapterTitle: problem.chapterTitle,
        sectionTitle: problem.sectionTitle,
        level: problem.level,
        type: problem.type,
        source: problem.source,
        question: problem.question,
        tags: problem.tags,
        progress: progress[problem.id] || normalizeEntry(null),
      })),
    }
  }

  function getProblem(id) {
    const key = String(id ?? '').trim()
    if (!key) return null
    const problem = load().merged.find((item) => item.id === key)
    if (!problem) return null
    return {
      ...problem,
      progress: readProgress()[problem.id] || normalizeEntry(null),
    }
  }

  function updateProblemProgress(id, { status, star } = {}) {
    const key = String(id ?? '').trim()
    if (!key) throw new Error('缺少题目 id')
    const problem = load().merged.find((item) => item.id === key)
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

  return {
    label,
    stats,
    facets,
    readProgress,
    listProblems,
    getProblem,
    updateProblemProgress,
  }
}
