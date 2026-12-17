/**
 * 线性代数知识库服务。
 *
 * 数据随插件离线分发：lib/data/linear-algebra.json
 * 按同济大学《线性代数》第七版的章节体系组织：6 章 / 30 节。
 * 每章包含：知识框架 outline、常见考点 examPoints。
 * 每节包含：要点 body、核心公式 formulas、典型例题 examples、配套练习 exercises、易错点 pitfalls。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { linearProblemProgressPath } from '../core/paths.js'
import { createDataLoader } from '../core/dataloader.js'
import { createExerciseBank } from '../core/exercisebank.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(HERE, '..', 'data', 'linear-algebra.json')

const loader = createDataLoader({
  watch: [DATA_FILE],
  parse: () => {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (e) {
      throw new Error(`线性代数数据读取失败（linear-algebra.json）：${e?.message ?? e}`)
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
    ...(section.knowledge || []),
    ...(section.formulas || []),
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

/** 章节内容密度：知识点 / 公式 / 例题 / 练习 / 易错点。 */
function chapterCounts(chapter) {
  const counts = {
    sectionCount: chapter.sections.length,
    pointCount: 0,
    knowledgeCount: 0,
    formulaCount: 0,
    exampleCount: 0,
    exerciseCount: 0,
    pitfallCount: 0,
  }
  for (const section of chapter.sections) {
    counts.pointCount += (section.body || []).length
    counts.knowledgeCount += (section.knowledge || []).length
    counts.formulaCount += (section.formulas || []).length
    counts.exampleCount += (section.examples || []).length
    counts.exerciseCount += (section.exercises || []).length
    counts.pitfallCount += (section.pitfalls || []).length
  }
  counts.pointCount += counts.knowledgeCount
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
    type: String(exercise.type ?? ''),
    source: String(exercise.source ?? '章节配套练习'),
    question: String(exercise.question ?? ''),
    hint: String(exercise.hint ?? ''),
    answer: String(exercise.answer ?? ''),
    analysis: Array.isArray(exercise.analysis)
      ? exercise.analysis.map((step) => String(step ?? '').trim()).filter(Boolean)
      : [],
    tags: Array.isArray(exercise.tags)
      ? exercise.tags.filter((tag) => typeof tag === 'string' && tag)
      : [],
  }
}

export function linearStats() {
  const data = load()
  const counts = data.chapters.map(chapterCounts)
  return {
    title: data.title,
    chapters: data.chapters.length,
    sections: data.chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0),
    exercises: data.chapters.reduce((sum, chapter) => sum + exerciseCountOf(chapter), 0),
    knowledge: counts.reduce((sum, item) => sum + item.knowledgeCount, 0),
    points: counts.reduce((sum, item) => sum + item.pointCount, 0),
  }
}

export function listLinearChapters({ query = '' } = {}) {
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

export function getLinearChapter(id) {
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
      knowledge: section.knowledge || [],
      formulas: section.formulas || [],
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
 * 按章节 / 关键词 / 难度筛选配套练习，返回扁平列表。
 * limit 为正整数时截断结果。
 */
export function listLinearExercises({ chapter = '', query = '', level = '', limit = 0 } = {}) {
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

/**
 * 独立习题题库：章节配套练习 + 教材参考题。
 * 进度单独存放，不影响知识库本身。
 */
const LINEAR_BANK = createExerciseBank({
  label: '线性代数',
  file: 'linear-algebra.json',
  progressPath: linearProblemProgressPath,
  subject: 'math',
  module: 'linear-algebra',
})

export const linearProblemStats = LINEAR_BANK.stats
export const linearProblemFacets = LINEAR_BANK.facets
export const readLinearProblemProgress = LINEAR_BANK.readProgress
export const listLinearProblems = LINEAR_BANK.listProblems
export const getLinearProblem = LINEAR_BANK.getProblem
export const updateLinearProblemProgress = LINEAR_BANK.updateProblemProgress

export const linearProblemBank = LINEAR_BANK
