import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-408-progress-'))
process.env.DSH_HOME = temp
const progress = await import('../lib/exam408/progress.js')

test('初始进度为空且汇总字段完整', () => {
  const value = progress.getProgress()
  assert.equal(value.summary.knowledge_total, 0)
  assert.equal(value.summary.attempts, 0)
  assert.equal(value.summary.unresolved_mistakes, 0)
})

test('知识点状态可设置、读取与重置，拒绝不存在的知识点', () => {
  assert.equal(progress.setKnowledgeStatus('DS01-01-K01', 'learning').status, 'learning')
  assert.equal(progress.getProgress().summary.learning, 1)
  assert.equal(progress.setKnowledgeStatus('DS01-01-K01', 'mastered').status, 'mastered')
  assert.equal(progress.getProgress().summary.mastered, 1)
  progress.setKnowledgeStatus('DS01-01-K01', 'not_started')
  assert.equal(progress.getProgress().summary.knowledge_total, 0)
  assert.throws(() => progress.setKnowledgeStatus('DS99-01-K99', 'learning'), /知识点不存在/)
  assert.throws(() => progress.setKnowledgeStatus('DS01-01-K01', 'done'), /学习状态只能是/)
})

test('作答自动判分、记录历史并把错题加入错题本', () => {
  const wrong = progress.recordAttempt({ question_id: 'DS01-Q001', selected_answer: 'A', duration_seconds: 12 })
  assert.equal(wrong.attempt.is_correct, false)
  assert.equal(progress.listMistakes().length, 1)
  const right = progress.recordAttempt({ question_id: 'DS01-Q001', selected_answer: 'B' })
  assert.equal(right.attempt.is_correct, true)
  assert.equal(progress.getProgress().summary.attempts, 2)
  assert.equal(progress.getProgress().summary.correct, 1)
  assert.equal(progress.getProgress().summary.wrong, 1)
  assert.equal(progress.listMistakes()[0].wrong_count, 1)
  assert.throws(() => progress.recordAttempt({ question_id: 'missing', selected_answer: 'A' }), /题目不存在/)
  assert.throws(() => progress.recordAttempt({ question_id: 'DS01-Q001', selected_answer: '' }), /请先提交答案/)
})

test('简答题使用学习者自评，不进行不可靠的字符串精确判分', () => {
  assert.throws(() => progress.recordAttempt({ question_id: 'DS01-Q002', selected_answer: 'n log n' }), /简答题请先完成自我判定/)
  const result = progress.recordAttempt({ question_id: 'DS01-Q002', selected_answer: '时间复杂度为 n log n', self_assessment: true })
  assert.equal(result.attempt.is_correct, true)
  assert.equal(result.attempt.self_assessed, true)
})

test('错题可标记已解决并可重新打开', () => {
  progress.resolveMistake('DS01-Q001', true)
  assert.equal(progress.listMistakes().length, 0)
  assert.equal(progress.listMistakes({ includeResolved: true })[0].resolved, true)
  progress.resolveMistake('DS01-Q001', false)
  assert.equal(progress.listMistakes().length, 1)
})

test('最近学习位置持久化并校验字段', () => {
  const value = progress.saveLastPosition({ course_id: 'DS', chapter_id: 'DS01', knowledge_id: 'DS01-01-K01', view: 'knowledge' })
  assert.equal(value.chapter_id, 'DS01')
  assert.equal(progress.getProgress().last_position.view, 'knowledge')
  assert.throws(() => progress.saveLastPosition({ course_id: 'BAD', chapter_id: 'DS01' }), /课程 ID 无效/)
})

test('学习记录写入用户数据目录而不是知识库源码目录', () => {
  assert.ok(fs.existsSync(path.join(temp, 'study', 'exam408-progress.json')))
})
