import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeChapter, validateNormalizedChapter, toPublicQuestion } from '../../lib/exam408/normalize.js'

const base = {
  schema_version: '1.1',
  course: { id: 'DS', name: '数据结构' },
  chapter: { id: 'DS03', title: '栈、队列和数组', content_status: 'draft' },
  sections: [{ id: 'S1', title: '栈', knowledge_ids: ['K1'], example_ids: ['E1'], exercise_ids: ['Q1'] }],
  knowledge: [{ id: 'K1', title: '栈的定义', content_tag: '基础概念', definition: '栈是只允许在一端进行插入和删除的线性表。', explanation: '后进先出。', prerequisites: [], source_refs: [{ kind: 'original_content', label: '原创整理', verification_status: 'not_applicable' }] }],
  examples: [{ id: 'E1', section_id: 'S1', knowledge_ids: ['K1'], stem: '说明栈的特点。', answer: '后进先出。', solution_steps: ['栈顶执行插入和删除。'] }],
  exercises: [{ id: 'Q1', section_id: 'S1', knowledge_ids: ['K1'], question: '栈的操作端称为什么？', answer: '栈顶', analysis: ['插入和删除均在栈顶进行。'] }],
}

test('兼容 course.name、content_tag、stem 与 question 等字段差异', () => {
  const out = normalizeChapter(base)
  assert.equal(out.course.title, '数据结构')
  assert.deepEqual(out.knowledge[0].tags, ['基础概念'])
  assert.equal(out.examples[0].stem, '说明栈的特点。')
  assert.equal(out.exercises[0].stem, '栈的操作端称为什么？')
  assert.deepEqual(out.exercises[0].explanation, ['插入和删除均在栈顶进行。'])
})

test('兼容 DS01/DS02 的 stem 与 solution_steps 字段', () => {
  const out = normalizeChapter({ ...base, course: { id: 'DS', title: '数据结构' }, examples: [{ id: 'E1', section_id: 'S1', knowledge_ids: ['K1'], stem: '题干', answer: '答案', solution_steps: ['步骤一', '步骤二'] }] })
  assert.equal(out.examples[0].stem, '题干')
  assert.deepEqual(out.examples[0].explanation, ['步骤一', '步骤二'])
})

test('章节、小节、知识点与题目引用完整时通过结构校验', () => {
  const result = validateNormalizedChapter(normalizeChapter(base))
  assert.equal(result.valid, true)
  assert.deepEqual(result.errors, [])
})

test('检测缺失题干、重复 ID 和失效引用', () => {
  const broken = structuredClone(base)
  broken.exercises[0].question = ''
  broken.exercises[0].knowledge_ids = ['MISSING']
  broken.sections.push({ id: 'S1', title: '重复小节', knowledge_ids: ['UNKNOWN'] })
  const result = validateNormalizedChapter(normalizeChapter(broken))
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((x) => x.includes('重复 ID：S1')))
  assert.ok(result.errors.some((x) => x.includes('缺少题干')))
  assert.ok(result.errors.some((x) => x.includes('MISSING')))
})

test('跨章节先修项只产生警告，不误判为本章结构错误', () => {
  const source = structuredClone(base)
  source.knowledge[0].prerequisites = ['DS02-K03']
  const result = validateNormalizedChapter(normalizeChapter(source))
  assert.equal(result.valid, true)
  assert.ok(result.warnings.some((x) => x.includes('需核实跨章引用')))
})

test('答题接口公开题目时不暴露答案、解析和评分点', () => {
  const question = normalizeChapter(base).exercises[0]
  const publicQuestion = toPublicQuestion(question)
  assert.equal('answer' in publicQuestion, false)
  assert.equal('explanation' in publicQuestion, false)
  assert.equal('scoringPoints' in publicQuestion, false)
  assert.equal(publicQuestion.stem, question.stem)
})

test('不修改输入的原始 JSON 对象', () => {
  const before = JSON.stringify(base)
  normalizeChapter(base)
  assert.equal(JSON.stringify(base), before)
})

test('选项兼容旧字符串数组与新对象数组，统一成 {key, text}', () => {
  const source = structuredClone(base)
  source.exercises[0].options = ['A. 先进先出', 'B. 后进先出']
  source.examples[0].options = [{ key: 'A', text: '数组' }, { key: 'B', text: '链表' }]
  const out = normalizeChapter(source)
  assert.deepEqual(out.exercises[0].options, [{ key: 'A', text: '先进先出' }, { key: 'B', text: '后进先出' }])
  assert.deepEqual(out.examples[0].options, [{ key: 'A', text: '数组' }, { key: 'B', text: '链表' }])
})

test('推导过程兼容字符串与数组两种写法', () => {
  const source = structuredClone(base)
  source.knowledge[0].derivation = ['步骤一', { text: '步骤二' }]
  const out = normalizeChapter(source)
  assert.deepEqual(out.knowledge[0].derivation, ['步骤一', '步骤二'])
  source.knowledge[0].derivation = '单段推导'
  assert.deepEqual(normalizeChapter(source).knowledge[0].derivation, ['单段推导'])
})
