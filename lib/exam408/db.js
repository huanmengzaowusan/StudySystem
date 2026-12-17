/** 408 独立只读知识库服务：课程目录与章节正文分离，允许逐章增量补全。
 * 所有章节 JSON 在读取时经 normalizeChapter 归一成统一读模型（camelCase 字段），
 * 原始文件保持只读、不做任何迁移或回写。 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeChapter } from './normalize.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, '..', 'data', 'exam408')
const CURRICULUM_FILE = path.join(DATA_DIR, 'curriculum.json')
const clean = (v) => String(v ?? '').trim()
const lower = (v) => clean(v).toLocaleLowerCase()
const CHAPTER_ID = /^[A-Z]{2}\d{2}$/
const KNOWLEDGE_ID = /^[A-Z]{2}\d{2}-\d{2}-K\d{2}$/
const QUESTION_ID = /^[A-Z]{2}\d{2}-(?:EX|Q)\d{3}$/
const includes = (value, q) => lower(value).includes(lower(q))

// 章节文件内容静态（随插件分发），读取一次后缓存归一化结果
const chapterCache = new Map()

function readJson(file, label) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) }
  catch (error) { throw new Error(`408 ${label}读取失败：${error?.message ?? error}`) }
}
function curriculum() { return readJson(CURRICULUM_FILE, '课程目录') }
function chapterFile(id) { return path.join(DATA_DIR, `${id}.json`) }
function chapterData(id) {
  const key = clean(id)
  if (!CHAPTER_ID.test(key)) return null
  const file = chapterFile(key)
  if (!fs.existsSync(file)) return null
  if (!chapterCache.has(key)) {
    chapterCache.set(key, normalizeChapter(readJson(file, `章节 ${key}`)))
  }
  return chapterCache.get(key)
}
function allChapterData() {
  const ids = new Set()
  for (const course of curriculum().courses ?? []) for (const chapter of course.chapters ?? []) ids.add(chapter.id)
  return [...ids].map(chapterData).filter(Boolean)
}
function paginate(items, page = 1, pageSize = 20) {
  const p = Math.max(1, Math.floor(Number(page) || 1))
  const size = Math.min(100, Math.max(1, Math.floor(Number(pageSize) || 20)))
  const total = items.length
  return { items: items.slice((p - 1) * size, p * size), page: p, pageSize: size, total, totalPages: Math.ceil(total / size) }
}
function questionRows(data) {
  return [
    ...data.examples.map((item) => ({ ...item, chapter_id: data.chapter.id, chapter_title: data.chapter.title })),
    ...data.exercises.map((item) => ({ ...item, chapter_id: data.chapter.id, chapter_title: data.chapter.title })),
  ]
}

export function listCourses() {
  const data = curriculum()
  return (data.courses ?? []).map((course) => ({
    id: course.id, name: course.name, weight_reference: course.weight_reference,
    chapter_count: (course.chapters ?? []).length,
    section_count: (course.chapters ?? []).reduce((n, chapter) => n + (chapter.sections ?? []).length, 0),
    knowledge_count: (course.chapters ?? []).reduce((n, chapter) => n + (chapter.sections ?? []).reduce((m, section) => m + (section.concepts ?? []).length, 0), 0),
  }))
}

export function listChapters({ course = '', query = '' } = {}) {
  const q = lower(query)
  const rows = []
  for (const c of curriculum().courses ?? []) {
    if (course && c.id !== course) continue
    for (const chapter of c.chapters ?? []) {
      const searchable = [chapter.id, chapter.name, ...(chapter.sections ?? []).flatMap(s => [s.name, ...(s.concepts ?? []).map(k => k.name)])].join(' ')
      if (!q || includes(searchable, q)) rows.push({ id: chapter.id, course_id: c.id, course_name: c.name, title: chapter.name, section_count: (chapter.sections ?? []).length, knowledge_count: (chapter.sections ?? []).reduce((n, s) => n + (s.concepts ?? []).length, 0), content_available: fs.existsSync(chapterFile(chapter.id)) })
    }
  }
  return rows
}

export function getChapter(id) {
  return chapterData(id)
}

export function getKnowledge(id) {
  if (!KNOWLEDGE_ID.test(clean(id))) return null
  for (const data of allChapterData()) {
    const item = data.knowledge.find((entry) => entry.id === id)
    if (item) return { ...item, chapter_id: data.chapter.id, chapter_title: data.chapter.title, course_id: data.course.id }
  }
  return null
}

export function listQuestions({ query = '', type = '', chapter = '', page = 1, pageSize = 20 } = {}) {
  const q = lower(query)
  const rows = allChapterData().flatMap(questionRows).filter((item) => {
    if (type && item.kind !== type) return false
    if (chapter && item.chapter_id !== chapter) return false
    return !q || includes([item.id, item.stem, String(item.answer ?? ''), ...item.knowledgeIds].join(' '), q)
  })
  return paginate(rows, page, pageSize)
}

export function getQuestion(id) {
  if (!QUESTION_ID.test(clean(id))) return null
  for (const data of allChapterData()) {
    const item = questionRows(data).find((entry) => entry.id === id)
    if (item) return item
  }
  return null
}

export function search(query, { page = 1, pageSize = 20 } = {}) {
  const q = clean(query)
  if (!q) return { ...paginate([], page, pageSize), query: q }
  const hits = []
  const index = curriculum()
  for (const course of index.courses ?? []) {
    for (const chapter of course.chapters ?? []) {
      if (includes(`${chapter.id} ${chapter.name}`, q)) hits.push({ type: 'chapter', id: chapter.id, title: chapter.name, course_id: course.id })
      for (const section of chapter.sections ?? []) {
        if (includes(`${section.id} ${section.name}`, q)) hits.push({ type: 'section', id: section.id, title: section.name, chapter_id: chapter.id, course_id: course.id })
        for (const concept of section.concepts ?? []) if (includes(`${concept.id} ${concept.name}`, q)) hits.push({ type: 'knowledge_outline', id: concept.id, title: concept.name, section_id: section.id, chapter_id: chapter.id, course_id: course.id, content_available: Boolean(getKnowledge(concept.id)) })
      }
    }
  }
  for (const data of allChapterData()) {
    for (const item of data.knowledge) if (includes(`${item.id} ${item.title} ${item.definition} ${item.explanation}`, q)) hits.push({ type: 'knowledge', id: item.id, title: item.title, chapter_id: data.chapter.id, course_id: data.course.id })
    for (const item of questionRows(data)) if (includes(`${item.id} ${item.stem} ${String(item.answer ?? '')}`, q)) hits.push({ type: item.kind, id: item.id, title: item.stem, chapter_id: data.chapter.id, course_id: data.course.id })
  }
  const unique = [...new Map(hits.map(hit => [`${hit.type}:${hit.id}`, hit])).values()]
  return { ...paginate(unique, page, pageSize), query: q }
}

export function stats() {
  const courses = listCourses()
  const loaded = allChapterData()
  return { courses: courses.length, chapters: courses.reduce((n, c) => n + c.chapter_count, 0), loaded_chapters: loaded.length, sections: loaded.reduce((n, d) => n + d.sections.length, 0), knowledge: loaded.reduce((n, d) => n + d.knowledge.length, 0), examples: loaded.reduce((n, d) => n + d.examples.length, 0), exercises: loaded.reduce((n, d) => n + d.exercises.length, 0), content_status: 'draft' }
}

/** 判分核心用的题库视图：exam408/assessment 目录下的试卷与评分细则按原样返回。 */
export function listPapers() {
  const dir = path.join(DATA_DIR, 'assessment')
  const papers = []
  const rubrics = []
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.json') || file === 'assessment-contract.v1.json' || file === 'attempt.schema.json' || file === 'question-audit-index.json') continue
      const data = readJson(path.join(dir, file), `试卷 ${file}`)
      if (file.endsWith('-rubric.json')) rubrics.push(data)
      else papers.push(data)
    }
  }
  papers.sort((a, b) => String(a.id ?? '').localeCompare(String(b.id ?? '')))
  return { papers, rubrics }
}

export { normalizeChapter, validateNormalizedChapter, toPublicQuestion } from './normalize.js'
