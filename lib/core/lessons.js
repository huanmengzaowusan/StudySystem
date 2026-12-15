/**
 * 章节微课（P2）：把「系统学习」的章节百科切成 5–8 分钟一节的微课任务。
 *
 * 数据文件：~/.dsh/study/lesson-progress.json
 *   {
 *     "version": 1,
 *     "lessons": {
 *       "py:start#0": { "done": true, "results": [true, false, true], "diagnostic": "seen",
 *                       "updatedAt": "…", "day": "2026-12-14" }
 *     },
 *     "roadmaps": { "py": { "span": 7, "startedAt": "2026-12-14" } }
 *   }
 *
 * 设计约束：
 *   - 微课内容不复制：每节微课按「书 → 章 → 节序号」从章节百科现取，
 *     lesson id = `${book}:${chapterId}#${sectionIndex}`，数据文件更新后自动跟随；
 *   - 开头一道诊断题（答案默认折叠，来自本节进阶练习或本章考点）；
 *   - 结尾 3 道即时测（练习题优先，不足时用知识点回忆 / 易错点判断 / 考点自答补齐）；
 *   - 7 / 21 天路线图把全书微课均匀分桶，完成状态由真实测验结果驱动。
 */
import fs from 'node:fs'
import { lessonProgressPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'
import { dayKey, logActivity } from './activity.js'
import { recordBehaviorAnswer } from './daily.js'
import {
  listChapters, getChapter,
  listCppChapters, getCppChapter,
  listPyChapters, getPyChapter,
  listJavaChapters, getJavaChapter,
  listGoChapters, getGoChapter,
  listMysqlChapters, getMysqlChapter,
  listHtmlChapters, getHtmlChapter,
  listCssChapters, getCssChapter,
} from '../computer/cdb.js'
import { listMathChapters, getMathChapter } from '../math/mathdb.js'
import { listLinearChapters, getLinearChapter } from '../math/lineardb.js'
import { listPoliticsChapters, getPoliticsChapter } from '../politics/politicsdb.js'

const VERSION = 1
const QUIZ_SIZE = 3
const MAX_LESSONS = 4000

/** 全部支持微课的书：统一 listChapters / getChapter 接口。 */
export const LESSON_BOOKS = {
  c: { name: 'C 语言', listChapters, getChapter },
  cpp: { name: 'C++', listChapters: listCppChapters, getChapter: getCppChapter },
  py: { name: 'Python', listChapters: listPyChapters, getChapter: getPyChapter },
  java: { name: 'Java', listChapters: listJavaChapters, getChapter: getJavaChapter },
  go: { name: 'Go', listChapters: listGoChapters, getChapter: getGoChapter },
  mysql: { name: 'MySQL', listChapters: listMysqlChapters, getChapter: getMysqlChapter },
  html: { name: 'HTML', listChapters: listHtmlChapters, getChapter: getHtmlChapter },
  css: { name: 'CSS', listChapters: listCssChapters, getChapter: getCssChapter },
  math: { name: '高等数学', listChapters: listMathChapters, getChapter: getMathChapter },
  linear: { name: '线性代数', listChapters: listLinearChapters, getChapter: getLinearChapter },
  politics: { name: '习概', listChapters: listPoliticsChapters, getChapter: getPoliticsChapter },
}

const SPANS = new Set([7, 21])

function clampInt(value, fallback, min, max) {
  const parsed = Math.trunc(Number(value))
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

function normalizeProgress(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  return {
    done: Boolean(value.done),
    results: Array.isArray(value.results)
      ? value.results.slice(0, QUIZ_SIZE).map((row) => Boolean(row))
      : [],
    diagnostic: value.diagnostic === 'known' || value.diagnostic === 'unknown' ? value.diagnostic : '',
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt.slice(0, 40) : '',
    day: /^\d{4}-\d{2}-\d{2}$/.test(String(value.day || '')) ? String(value.day) : '',
  }
}

function normalizeState(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const lessons = value.lessons && typeof value.lessons === 'object' && !Array.isArray(value.lessons) ? value.lessons : {}
  const roadmaps = value.roadmaps && typeof value.roadmaps === 'object' && !Array.isArray(value.roadmaps) ? value.roadmaps : {}
  return {
    version: VERSION,
    lessons: Object.fromEntries(Object.entries(lessons).slice(0, MAX_LESSONS).map(([name, item]) => [name, normalizeProgress(item)])),
    roadmaps: Object.fromEntries(Object.entries(roadmaps)
      .filter(([, item]) => item && SPANS.has(clampInt(item.span, 0, 1, 365)))
      .map(([name, item]) => [name.slice(0, 40), {
        span: clampInt(item.span, 7, 1, 365),
        startedAt: /^\d{4}-\d{2}-\d{2}$/.test(String(item.startedAt || '')) ? String(item.startedAt) : dayKey(),
      }])),
  }
}

function readState() {
  try {
    return normalizeState(JSON.parse(fs.readFileSync(lessonProgressPath, 'utf8')))
  } catch {
    return normalizeState(null)
  }
}

function writeState(state) {
  return withFileLock(lessonProgressPath, () => {
    writeFileAtomicSync(lessonProgressPath, JSON.stringify(state, null, 2) + '\n')
    return state
  })
}

/** 微课 id：书:章#节序号（章节百科按顺序渲染，序号即稳定标识）。 */
export function lessonId(book, chapterId, sectionIndex) {
  return `${book}:${String(chapterId).trim()}#${clampInt(sectionIndex, 0, 0, 9999)}`
}

function parseLessonId(id) {
  const parts = String(id || '').trim().split(':')
  if (parts.length !== 2) return null
  const book = parts[0]
  const hash = parts[1].indexOf('#')
  if (hash < 0 || !LESSON_BOOKS[book]) return null
  const chapterId = parts[1].slice(0, hash)
  const sectionIndex = clampInt(parts[1].slice(hash + 1), -1, -1, 9999)
  if (sectionIndex < 0) return null
  return { book, chapterId, sectionIndex }
}

/** 估算一节的阅读 + 动手时长（分钟）：知识点最重，正文其次，代码和练习另计。 */
function estimateMinutes(section) {
  const body = Array.isArray(section.body) ? section.body.length : 0
  const knowledge = Array.isArray(section.knowledge) ? section.knowledge.length : 0
  const keypoints = Array.isArray(section.keypoints || section.formulas) ? (section.keypoints || section.formulas).length : 0
  const pitfalls = Array.isArray(section.pitfalls) ? section.pitfalls.length : 0
  const exercises = Array.isArray(section.exercises) ? section.exercises.length : 0
  const code = section.code ? 2 : 0
  const raw = 2 + body * 0.5 + knowledge * 0.9 + keypoints * 0.6 + pitfalls * 0.5 + exercises * 1.2 + code
  return clampInt(Math.round(raw), 5, 4, 10)
}

/** 开头诊断题：先自测再学，答案默认折叠。优先本节练习里的进阶题。 */
function buildDiagnostic(section, chapter) {
  const exercises = Array.isArray(section.exercises) ? section.exercises : []
  const advanced = exercises.find((item) => String(item.level || '').includes('进阶')) || null
  const picked = advanced || exercises[0] || null
  if (picked && picked.question) {
    return { kind: 'exercise', prompt: picked.question, hint: picked.hint || '', answer: picked.answer || '' }
  }
  const point = (Array.isArray(chapter.examPoints) ? chapter.examPoints : [])[0]
  if (point) return { kind: 'point', prompt: `不看书先自测：${point}`, hint: '', answer: point }
  return null
}

/** 结尾即时测：练习题优先，不足 3 道时用知识点回忆 / 易错点判断 / 章考点补齐。 */
function buildQuiz(section, chapter) {
  const items = []
  for (const exercise of Array.isArray(section.exercises) ? section.exercises : []) {
    if (items.length >= QUIZ_SIZE) break
    if (exercise?.question) {
      items.push({ kind: 'exercise', prompt: exercise.question, hint: exercise.hint || '', answer: exercise.answer || '' })
    }
  }
  const recallTopic = (text) => {
    const head = String(text || '').split(/[。；]/)[0] || ''
    return head.length > 40 ? `${head.slice(0, 40)}…` : head
  }
  for (const knowledge of Array.isArray(section.knowledge) ? section.knowledge : []) {
    if (items.length >= QUIZ_SIZE) break
    if (knowledge) items.push({ kind: 'recall', prompt: `回忆本节知识点：${recallTopic(knowledge)}`, hint: '', answer: knowledge })
  }
  for (const pitfall of Array.isArray(section.pitfalls) ? section.pitfalls : []) {
    if (items.length >= QUIZ_SIZE) break
    if (pitfall) items.push({ kind: 'pitfall', prompt: `易错点判断：下面这个坑你踩过吗？能说清怎么避开吗？${pitfall}`, hint: '', answer: pitfall })
  }
  for (const point of Array.isArray(chapter.examPoints) ? chapter.examPoints : []) {
    if (items.length >= QUIZ_SIZE) break
    if (point) items.push({ kind: 'point', prompt: `不看书回答：${point}`, hint: '', answer: point })
  }
  return items.slice(0, QUIZ_SIZE)
}

function listBookLessons(book, { query = '' } = {}) {
  const entry = LESSON_BOOKS[book]
  if (!entry) throw new Error(`不支持的书：${book}`)
  const chapters = entry.listChapters({ query: query || '' })
  const lessons = []
  for (const meta of chapters) {
    const chapter = entry.getChapter(meta.id)
    if (!chapter) continue
    const sections = Array.isArray(chapter.sections) ? chapter.sections : []
    sections.forEach((section, index) => {
      lessons.push({
        id: lessonId(book, chapter.id, index),
        book,
        bookName: entry.name,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        index,
        title: section.title || `第 ${index + 1} 节`,
        level: chapter.level || '',
        minutes: estimateMinutes(section),
        quizSize: buildQuiz(section, chapter).length,
        diagnostic: Boolean(buildDiagnostic(section, chapter)),
      })
    })
  }
  return lessons
}

export function listLessonBooks({ now = new Date() } = {}) {
  const state = readState()
  return Object.entries(LESSON_BOOKS).map(([id, entry]) => {
    let lessons = []
    try {
      lessons = listBookLessons(id)
    } catch {
      lessons = []
    }
    const done = lessons.filter((lesson) => state.lessons[lesson.id]?.done).length
    const roadmapState = state.roadmaps[id] || null
    const roadmap = roadmapState ? buildRoadmap(id, roadmapState.span, lessons, state, now) : null
    const next = lessons.find((lesson) => !state.lessons[lesson.id]?.done) || null
    return {
      id,
      name: entry.name,
      total: lessons.length,
      done,
      minutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
      roadmap: roadmap ? {
        span: roadmap.span,
        startedAt: roadmap.startedAt,
        currentDay: roadmap.currentDay,
        dayDone: roadmap.days[roadmap.currentDay - 1]?.done ?? 0,
        dayTotal: roadmap.days[roadmap.currentDay - 1]?.total ?? 0,
      } : null,
      next: next ? { id: next.id, title: next.title, minutes: next.minutes, chapterTitle: next.chapterTitle } : null,
    }
  })
}

/** 路线图：把微课均匀分到 span 天，按 startedAt 推算今天学到第几天。 */
export function buildRoadmap(book, span, lessons, state, now = new Date()) {
  const days = clampInt(span, 7, 1, 365)
  const roadmapState = state.roadmaps[book] || null
  const startedAt = roadmapState?.startedAt || dayKey(now)
  const today = dayKey(now)
  const elapsed = Math.floor((Date.parse(`${today}T00:00:00`) - Date.parse(`${startedAt}T00:00:00`)) / 86_400_000)
  const currentDay = clampInt(elapsed + 1, 1, 1, days)

  const buckets = []
  for (let day = 0; day < days; day += 1) {
    buckets.push({ day: day + 1, lessons: [] })
  }
  // 等比分配：第 i 节落在 floor(i * days / total) 天，各天最多差 1 节。
  lessons.forEach((lesson, index) => {
    const bucketIndex = lessons.length
      ? Math.min(days - 1, Math.floor((index * days) / lessons.length))
      : 0
    buckets[bucketIndex].lessons.push(lesson)
  })

  return {
    span: days,
    startedAt,
    currentDay,
    days: buckets.map((bucket) => ({
      day: bucket.day,
      isToday: bucket.day === currentDay,
      isPast: bucket.day < currentDay,
      lessons: bucket.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        chapterTitle: lesson.chapterTitle,
        minutes: lesson.minutes,
        done: Boolean(state.lessons[lesson.id]?.done),
      })),
      done: bucket.lessons.filter((lesson) => state.lessons[lesson.id]?.done).length,
      total: bucket.lessons.length,
    })),
    doneTotal: lessons.filter((lesson) => state.lessons[lesson.id]?.done).length,
    totalLessons: lessons.length,
  }
}

export function lessonPlan({ book, span, now = new Date() } = {}) {
  const entry = LESSON_BOOKS[book]
  if (!entry) throw new Error(`不支持的书：${book}`)
  const lessons = listBookLessons(book)
  const state = readState()
  let roadmap = state.roadmaps[book] || null
  if (span && SPANS.has(clampInt(span, 0, 1, 365))) {
    roadmap = { span: clampInt(span, 7, 1, 365), startedAt: roadmap?.startedAt || dayKey(now) }
    state.roadmaps[book] = roadmap
    writeState(state)
  }
  const lessonList = lessons.map((lesson) => ({
    ...lesson,
    done: Boolean(state.lessons[lesson.id]?.done),
    updatedAt: state.lessons[lesson.id]?.updatedAt || '',
    results: state.lessons[lesson.id]?.results || [],
  }))
  return {
    book,
    name: entry.name,
    lessons: lessonList,
    roadmap: buildRoadmap(book, roadmap?.span || 7, lessons, state, now),
    progress: {
      done: lessonList.filter((lesson) => lesson.done).length,
      total: lessonList.length,
    },
  }
}

/** 单节微课详情：诊断题 + 正文 + 即时测，内容全部现取。 */
export function getLesson({ book, id, now = new Date() } = {}) {
  const entry = LESSON_BOOKS[book]
  if (!entry) throw new Error(`不支持的书：${book}`)
  const parsed = parseLessonId(id)
  if (!parsed || parsed.book !== book) throw new Error('微课 id 不合法')
  const chapter = entry.getChapter(parsed.chapterId)
  const section = chapter?.sections?.[parsed.sectionIndex]
  if (!chapter || !section) throw new Error('小节不存在')
  const lessons = listBookLessons(book)
  const position = lessons.findIndex((lesson) => lesson.id === id)
  if (position < 0) throw new Error('微课不存在')
  const state = readState()
  const progress = state.lessons[id] ? normalizeProgress(state.lessons[id]) : null
  const quiz = buildQuiz(section, chapter)
  const roadmap = state.roadmaps[book] || null
  const plan = buildRoadmap(book, roadmap?.span || 7, lessons, state, now)
  const dayInfo = plan.days.find((bucket) => bucket.lessons.some((lesson) => lesson.id === id)) || null

  return {
    id,
    book,
    bookName: entry.name,
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    level: chapter.level || '',
    title: section.title || `第 ${parsed.sectionIndex + 1} 节`,
    summary: chapter.summary || '',
    minutes: estimateMinutes(section),
    position: position + 1,
    total: lessons.length,
    day: dayInfo ? { day: dayInfo.day, isToday: dayInfo.isToday } : null,
    diagnostic: buildDiagnostic(section, chapter),
    quiz,
    content: {
      body: Array.isArray(section.body) ? section.body : [],
      knowledge: Array.isArray(section.knowledge) ? section.knowledge : [],
      keypoints: Array.isArray(section.keypoints) ? section.keypoints : (Array.isArray(section.formulas) ? section.formulas : []),
      pitfalls: Array.isArray(section.pitfalls) ? section.pitfalls : [],
      code: section.code || '',
      exercises: Array.isArray(section.exercises) ? section.exercises : [],
      examples: Array.isArray(section.examples) ? section.examples : [],
    },
    prev: position > 0 ? { id: lessons[position - 1].id, title: lessons[position - 1].title } : null,
    next: position < lessons.length - 1 ? { id: lessons[position + 1].id, title: lessons[position + 1].title } : null,
    progress: progress || { done: false, results: [], diagnostic: '', updatedAt: '', day: '' },
  }
}

/** 提交一节微课：记录逐题自评结果，写活动事件并计入当日作答正确率。 */
export function finishLesson({ book, id, results, diagnostic, now = new Date() } = {}) {
  const entry = LESSON_BOOKS[book]
  if (!entry) throw new Error(`不支持的书：${book}`)
  const parsed = parseLessonId(id)
  if (!parsed || parsed.book !== book) throw new Error('微课 id 不合法')
  const chapter = entry.getChapter(parsed.chapterId)
  const section = chapter?.sections?.[parsed.sectionIndex]
  if (!chapter || !section) throw new Error('小节不存在')
  const quiz = buildQuiz(section, chapter)
  const marks = Array.isArray(results) ? results.map((row) => Boolean(row)) : []
  const graded = marks.slice(0, QUIZ_SIZE)
  while (graded.length < quiz.length) graded.push(false)

  const day = dayKey(now)
  const state = readState()
  const previous = state.lessons[id] ? normalizeProgress(state.lessons[id]) : null
  state.lessons[id] = {
    done: true,
    results: graded,
    diagnostic: ['known', 'unknown'].includes(diagnostic) ? diagnostic : (previous?.diagnostic || ''),
    updatedAt: now.toISOString(),
    day,
  }
  writeState(state)

  // 真实作答逐题入活动流与行为统计；心跳时长不影响这里。
  const lessonTitle = `${chapter.title} · ${section.title || ''}`.trim()
  graded.forEach((correct, index) => {
    recordBehaviorAnswer({
      subject: 'computer',
      module: 'lessons',
      itemId: `${id}#quiz-${index}`,
      title: `${lessonTitle} · 即时测 ${index + 1}`,
      correct,
      now,
    })
  })
  logActivity({
    type: 'task',
    subject: 'computer',
    module: 'lessons',
    itemId: id,
    title: `微课完成：${lessonTitle}`,
    status: graded.every(Boolean) ? 'mastered' : 'learning',
  })

  return {
    id,
    book,
    progress: state.lessons[id],
    stats: { answered: graded.length, correct: graded.filter(Boolean).length },
  }
}
