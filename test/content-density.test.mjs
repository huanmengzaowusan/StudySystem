import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as cdb from '../lib/computer/cdb.js'
import * as mathdb from '../lib/math/mathdb.js'
import * as lineardb from '../lib/math/lineardb.js'
import * as politicsdb from '../lib/politics/politicsdb.js'

const LANGUAGES = [
  { name: 'C', list: cdb.listChapters, get: cdb.getChapter },
  { name: 'C++', list: cdb.listCppChapters, get: cdb.getCppChapter },
  { name: 'Python', list: cdb.listPyChapters, get: cdb.getPyChapter },
  { name: 'Java', list: cdb.listJavaChapters, get: cdb.getJavaChapter },
  { name: 'Go', list: cdb.listGoChapters, get: cdb.getGoChapter },
]

test('五门语言的每章都有知识框架、考点与足量知识点', () => {
  for (const language of LANGUAGES) {
    const summaries = language.list()
    assert.ok(summaries.length >= 13, `${language.name} 章节数过少`)
    for (const summary of summaries) {
      assert.ok(summary.outline.length >= 4, `${language.name} / ${summary.title} 缺少知识框架`)
      assert.ok(summary.examPoints.length >= 4, `${language.name} / ${summary.title} 缺少常见考点`)
      assert.ok(summary.knowledgeCount >= summary.sectionCount * 3,
        `${language.name} / ${summary.title} 知识点不足`)
      assert.ok(summary.pointCount >= summary.sectionCount * 6,
        `${language.name} / ${summary.title} 知识要点不足`)
      assert.ok(summary.exerciseCount >= summary.sectionCount,
        `${language.name} / ${summary.title} 配套练习不足`)

      const chapter = language.get(summary.id)
      assert.ok(chapter, `${language.name} / ${summary.id} 应能读取`)
      assert.equal(chapter.sections.length, summary.sectionCount)
      assert.deepEqual(chapter.outline, summary.outline)
      assert.deepEqual(chapter.examPoints, summary.examPoints)
      for (const section of chapter.sections) {
        assert.ok(section.knowledge.length >= 3, `${language.name} / ${section.title} 知识点不足`)
        assert.ok(section.pitfalls.length >= 2, `${language.name} / ${section.title} 缺少易错点`)
        assert.ok(section.exercises.length >= 1, `${language.name} / ${section.title} 缺少练习`)
        for (const exercise of section.exercises) {
          assert.ok(exercise.id && exercise.level && exercise.question && exercise.answer,
            `${language.name} / ${section.title} 练习字段不完整`)
        }
      }
    }
  }
})

test('语言章节搜索覆盖新增知识点与易错点', () => {
  for (const language of LANGUAGES) {
    const chapter = language.get(language.list()[0].id)
    const knowledge = chapter.sections[0].knowledge[0]
    const keyword = knowledge.slice(0, 6)
    const hit = language.list({ query: keyword })
    assert.ok(hit.some((item) => item.id === chapter.id),
      `${language.name} 搜索「${keyword}」应命中 ${chapter.title}`)

    const pitfall = chapter.sections[0].pitfalls[0]
    const pitfallKeyword = pitfall.slice(0, 6)
    assert.ok(language.list({ query: pitfallKeyword }).length >= 1,
      `${language.name} 搜索易错点「${pitfallKeyword}」应有结果`)
  }
})

test('高等数学每章补知识框架与考点，每节补知识点', () => {
  const summaries = mathdb.listMathChapters()
  assert.equal(summaries.length, 12)
  for (const summary of summaries) {
    assert.ok(summary.outline.length >= 4, `${summary.title} 缺少知识框架`)
    assert.ok(summary.examPoints.length >= 4, `${summary.title} 缺少常见考点`)
    assert.ok(summary.knowledgeCount >= summary.sectionCount * 3, `${summary.title} 知识点不足`)

    const chapter = mathdb.getMathChapter(summary.id)
    assert.equal(chapter.sections.length, summary.sectionCount)
    assert.deepEqual(chapter.outline, summary.outline)
    for (const section of chapter.sections) {
      assert.ok(section.knowledge.length >= 3, `${summary.title} / ${section.title} 知识点不足`)
    }
  }
  assert.ok(mathdb.mathStats().knowledge >= 48 * 3)
})

test('线性代数与习概的章节列表返回内容密度', () => {
  const linear = lineardb.listLinearChapters()
  assert.equal(linear.length, 6)
  for (const item of linear) {
    assert.ok(item.outline.length >= 4)
    assert.ok(item.examPoints.length >= 4)
    assert.ok(item.knowledgeCount >= item.sectionCount * 3)
    assert.ok(item.exerciseCount >= item.sectionCount * 2)
    assert.ok(item.pointCount > item.knowledgeCount)
  }

  const politics = politicsdb.listPoliticsChapters()
  assert.equal(politics.length, 18)
  for (const item of politics) {
    assert.ok(item.outline.length >= 4)
    assert.ok(item.examPoints.length >= 4)
    assert.ok(item.keypointCount >= item.sectionCount * 2)
    assert.ok(item.exerciseCount >= item.sectionCount * 2)
    assert.ok(item.pointCount > item.keypointCount)
  }
})

test('学习目录前端展示本章速览与内容密度标签', () => {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  for (const marker of [
    'ds-cdb-overview',
    'ds-cdb-stat',
    'ds-cdb-chips',
    'ds-cdb-chip',
    '知识要点',
    'item.pointCount',
    'chipsOf',
  ]) {
    assert.ok(source.includes(marker), `学习目录缺少 UI 标记：${marker}`)
  }
})
