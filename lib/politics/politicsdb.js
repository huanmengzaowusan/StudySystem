/**
 * 习概知识库服务。
 *
 * 数据随插件离线分发：lib/data/politics.json
 * 依据《习近平新时代中国特色社会主义思想概论》（高等教育出版社、人民出版社 2023 年版）
 * 的导论 + 17 章目录整理，专题与教材分节对齐：导论 6 个专题、17 章 54 节。
 * 按「章 → 学习专题」组织，供大学政治模块使用。
 * 每章包含：本章知识框架 outline、常见考点 examPoints。
 * 每个专题包含：学习要点 body、核心表述 keypoints、材料分析 examples、课后思考 exercises、易错点 pitfalls。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDataLoader } from '../core/dataloader.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, '..', 'data', 'politics.json')

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (e) {
      throw new Error(`习概数据读取失败（politics.json）：${e?.message ?? e}`)
    }
    return parsed
  },
})

function load() {
  return loader.load()
}

const lower = (value) => String(value ?? '').toLowerCase()

function sectionText(section) {
  return [
    ...(section.body || []),
    ...(section.keypoints || []),
    ...(section.examples || []).flatMap((item) => [
      item.question,
      ...(item.steps || []),
      item.answer,
    ]),
    ...(section.exercises || []).flatMap((item) => [
      item.question,
      item.hint,
      item.answer,
    ]),
    ...(section.pitfalls || []),
  ]
}

function exerciseCountOf(chapter) {
  return chapter.sections.reduce((sum, section) => sum + (section.exercises || []).length, 0)
}

/** 章节内容密度：核心表述 / 材料分析 / 思考题 / 易错点。 */
function chapterCounts(chapter) {
  const counts = {
    sectionCount: chapter.sections.length,
    pointCount: 0,
    keypointCount: 0,
    exampleCount: 0,
    exerciseCount: 0,
    pitfallCount: 0,
  }
  for (const section of chapter.sections) {
    counts.pointCount += (section.body || []).length
    counts.keypointCount += (section.keypoints || []).length
    counts.exampleCount += (section.examples || []).length
    counts.exerciseCount += (section.exercises || []).length
    counts.pitfallCount += (section.pitfalls || []).length
  }
  counts.pointCount += counts.keypointCount
  return counts
}

function normalizeExercise(chapter, section, sectionIndex, exercise, exerciseIndex) {
  return {
    id: `${chapter.id}-s${sectionIndex + 1}-e${exerciseIndex + 1}`,
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    sectionTitle: section.title,
    index: exerciseIndex + 1,
    level: String(exercise.level ?? ''),
    question: String(exercise.question ?? ''),
    hint: String(exercise.hint ?? ''),
    answer: String(exercise.answer ?? ''),
  }
}

export function politicsStats() {
  const data = load()
  const counts = data.chapters.map(chapterCounts)
  return {
    title: data.title,
    edition: data.edition,
    chapters: data.chapters.length,
    sections: data.chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0),
    exercises: data.chapters.reduce((sum, chapter) => sum + exerciseCountOf(chapter), 0),
    keypoints: counts.reduce((sum, item) => sum + item.keypointCount, 0),
    points: counts.reduce((sum, item) => sum + item.pointCount, 0),
  }
}

export function politicsSources() {
  return [...(load().sources || [])]
}

export function listPoliticsChapters({ query = '' } = {}) {
  const { chapters } = load()
  const q = lower(query).trim()
  const matches = q
    ? chapters.filter((chapter) => {
        const haystack = [
          chapter.title,
          chapter.summary,
          ...(chapter.outline || []),
          ...(chapter.examPoints || []),
          ...chapter.sections.flatMap(sectionText),
        ].join('\n')
        return lower(haystack).includes(q)
      })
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

export function getPoliticsChapter(id) {
  const key = String(id ?? '').trim()
  if (!key) return null
  const chapter = load().chapters.find((item) => item.id === key)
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
      keypoints: section.keypoints || [],
      examples: (section.examples || []).map((item) => ({
        question: String(item.question ?? ''),
        steps: item.steps || [],
        answer: String(item.answer ?? ''),
      })),
      exercises: (section.exercises || []).map((exercise, exerciseIndex) => (
        normalizeExercise(chapter, section, index, exercise, exerciseIndex)
      )),
      pitfalls: section.pitfalls || [],
    })),
  }
}

/**
 * 按章节 / 关键词 / 难度筛选课后思考，返回扁平列表。
 * limit 为正整数时截断结果。
 */
export function listPoliticsExercises({ chapter = '', query = '', level = '', limit = 0 } = {}) {
  const { chapters } = load()
  const chapterKey = String(chapter ?? '').trim()
  const q = lower(query).trim()
  const levelKey = String(level ?? '').trim()
  const max = Number.isFinite(Number(limit)) ? Math.max(0, Math.floor(Number(limit))) : 0

  const rows = []
  for (const item of chapters) {
    if (chapterKey && item.id !== chapterKey) continue
    item.sections.forEach((section, sectionIndex) => {
      (section.exercises || []).forEach((exercise, exerciseIndex) => {
        if (levelKey && String(exercise.level ?? '') !== levelKey) return
        const row = normalizeExercise(item, section, sectionIndex, exercise, exerciseIndex)
        if (q) {
          const haystack = lower([
            row.chapterTitle,
            row.sectionTitle,
            row.level,
            row.question,
            row.hint,
            row.answer,
          ].join('\n'))
          if (!haystack.includes(q)) return
        }
        rows.push(row)
      })
    })
  }
  return max > 0 ? rows.slice(0, max) : rows
}
