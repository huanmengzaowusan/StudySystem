import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../lib/data/exam408')
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'curriculum.json'), 'utf8'))
const chapter = id => JSON.parse(fs.readFileSync(path.join(root, `${id}.json`), 'utf8'))

for (const id of ['DS01', 'DS02']) {
  test(`${id} 章节目录与正文小节、知识点数量一致`, () => {
    const data = chapter(id)
    const course = curriculum.courses.find(item => item.id === data.course.id)
    const outline = course.chapters.find(item => item.id === id)
    assert.ok(outline)
    assert.deepEqual(outline.sections.map(x => x.id), data.sections.map(x => x.id))
    const outlineConcepts = outline.sections.flatMap(section => section.concepts.map(item => item.id)).sort()
    const contentConcepts = data.knowledge.map(item => item.id).sort()
    assert.deepEqual(outlineConcepts, contentConcepts)
  })
  test(`${id} 章节内部 ID 唯一且所有题目/小节引用均可解析`, () => {
    const data = chapter(id)
    const sectionIds = new Set(data.sections.map(x => x.id))
    const knowledgeIds = new Set(data.knowledge.map(x => x.id))
    const questions = [...data.examples, ...data.exercises]
    const questionIds = new Set(questions.map(x => x.id))
    assert.equal(sectionIds.size, data.sections.length)
    assert.equal(knowledgeIds.size, data.knowledge.length)
    assert.equal(questionIds.size, questions.length)
    for (const section of data.sections) {
      for (const kid of section.knowledge_ids) assert.ok(knowledgeIds.has(kid), `${section.id} -> ${kid}`)
      for (const qid of [...(section.example_ids || []), ...(section.exercise_ids || [])]) assert.ok(questionIds.has(qid), `${section.id} -> ${qid}`)
    }
    for (const q of questions) {
      assert.ok(sectionIds.has(q.section_id), `${q.id} -> ${q.section_id}`)
      for (const kid of q.knowledge_ids) assert.ok(knowledgeIds.has(kid), `${q.id} -> ${kid}`)
    }
  })
  test(`${id} 全部教学内容保持草稿状态且题目来源标记透明`, () => {
    const data = chapter(id)
    assert.equal(data.chapter.review_status, 'draft')
    assert.ok(data.knowledge.every(x => x.review_status === 'draft'))
    assert.ok([...data.examples, ...data.exercises].every(x => x.review_status === 'draft' && x.origin === 'original'))
  })
}
