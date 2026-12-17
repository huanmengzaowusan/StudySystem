/** 408 学习进度、作答记录与错题本。数据写入用户 DSH_HOME，不污染知识库源码。 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { writeFileAtomicSync, withFileLock } from '../core/fsx.js'
import { getKnowledge, getQuestion } from './db.js'

const HOME = process.env.USERPROFILE || process.env.HOME || os.homedir()
const DATA_FILE = path.join(process.env.DSH_HOME || path.join(HOME, '.dsh'), 'study', 'exam408-progress.json')
const now = () => new Date().toISOString()
const empty = () => ({ version: 1, knowledge: {}, attempts: [], mistakes: {}, last_position: null, updated_at: null })

function read() {
  try {
    const value = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    return { ...empty(), ...value, knowledge: value.knowledge || {}, attempts: value.attempts || [], mistakes: value.mistakes || {} }
  } catch (error) {
    if (error?.code === 'ENOENT') return empty()
    throw new Error(`408 学习记录读取失败：${error?.message ?? error}`)
  }
}
function update(mutator) {
  return withFileLock(DATA_FILE, () => {
    const data = read()
    const result = mutator(data)
    data.updated_at = now()
    writeFileAtomicSync(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`)
    return { data, result }
  })
}
function validStatus(status) { return ['not_started', 'learning', 'mastered'].includes(status) }

export function getProgress() {
  const data = read()
  const knowledge = Object.values(data.knowledge)
  const mistakes = Object.values(data.mistakes).filter(item => !item.resolved)
  return {
    knowledge: data.knowledge,
    summary: {
      knowledge_total: knowledge.length,
      learning: knowledge.filter(item => item.status === 'learning').length,
      mastered: knowledge.filter(item => item.status === 'mastered').length,
      attempts: data.attempts.length,
      correct: data.attempts.filter(item => item.is_correct).length,
      wrong: data.attempts.filter(item => !item.is_correct).length,
      unresolved_mistakes: mistakes.length,
    },
    last_position: data.last_position,
    updated_at: data.updated_at,
  }
}

export function setKnowledgeStatus(id, status) {
  const item = getKnowledge(id)
  if (!item) throw new Error('知识点不存在或正文尚未录入')
  if (!validStatus(status)) throw new Error('学习状态只能是 not_started、learning 或 mastered')
  return update(data => {
    if (status === 'not_started') delete data.knowledge[id]
    else data.knowledge[id] = { id, course_id: item.course_id, chapter_id: item.chapter_id, status, updated_at: now() }
    return data.knowledge[id] || { id, status: 'not_started' }
  }).result
}

export function recordAttempt({ question_id, selected_answer, duration_seconds = null, self_assessment = null }) {
  const question = getQuestion(question_id)
  if (!question) throw new Error('题目不存在')
  const selected = String(selected_answer ?? '').trim()
  if (!selected) throw new Error('请先提交答案')
  if (selected.length > 100) throw new Error('答案长度超出限制')
  const duration = duration_seconds == null ? null : Number(duration_seconds)
  if (duration !== null && (!Number.isFinite(duration) || duration < 0 || duration > 86400)) throw new Error('作答时长无效')
  if (!(question.options || []).length && typeof self_assessment !== 'boolean') throw new Error('简答题请先完成自我判定')
  const isCorrect = (question.options || []).length ? selected === String(question.answer) : self_assessment
  const attempt = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    question_id, chapter_id: question.chapter_id, type: question.type,
    selected_answer: selected, is_correct: isCorrect, self_assessed: !(question.options || []).length,
    duration_seconds: duration, created_at: now(),
  }
  update(data => {
    data.attempts.push(attempt)
    if (data.attempts.length > 10000) data.attempts.splice(0, data.attempts.length - 10000)
    if (attempt.is_correct) {
      if (data.mistakes[question_id]) data.mistakes[question_id].last_correct_at = attempt.created_at
    } else {
      data.mistakes[question_id] = {
        question_id, chapter_id: question.chapter_id, type: question.type,
        selected_answer: selected, correct_answer: String(question.answer),
        wrong_count: (data.mistakes[question_id]?.wrong_count || 0) + 1,
        resolved: false, last_wrong_at: attempt.created_at,
      }
    }
  })
  return { attempt, question: { id: question.id, answer: question.answer, explanation: question.explanation || [] } }
}

export function listMistakes({ includeResolved = false } = {}) {
  const data = read()
  return Object.values(data.mistakes)
    .filter(item => includeResolved || !item.resolved)
    .sort((a, b) => String(b.last_wrong_at).localeCompare(String(a.last_wrong_at)))
}

export function resolveMistake(questionId, resolved = true) {
  if (!getQuestion(questionId)) throw new Error('题目不存在')
  return update(data => {
    const item = data.mistakes[questionId]
    if (!item) throw new Error('该题目尚未进入错题本')
    item.resolved = Boolean(resolved)
    item.resolved_at = item.resolved ? now() : null
    return item
  }).result
}

export function saveLastPosition({ course_id, chapter_id, knowledge_id = null, view = 'catalog' }) {
  if (!['DS', 'CO', 'OS', 'NW'].includes(course_id)) throw new Error('课程 ID 无效')
  if (!/^[A-Z]{2}\d{2}$/.test(String(chapter_id || ''))) throw new Error('章节 ID 无效')
  if (knowledge_id && !getKnowledge(knowledge_id)) throw new Error('知识点不存在')
  if (!['catalog', 'knowledge', 'questions'].includes(view)) throw new Error('页面类型无效')
  return update(data => {
    data.last_position = { course_id, chapter_id, knowledge_id, view, updated_at: now() }
    return data.last_position
  }).result
}
