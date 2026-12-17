/** 从 curriculum.json 与 outlines/{CO,OS,NW}.json 生成 CO01~NW06 章节正文 JSON。
 * 概念条目只写 definition/explanation（+可选 formulas/pitfalls），其余字段按 DS 系列文件的结构补齐。
 * 运行：node tools/build-exam408-outlines.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(HERE, '..', 'lib', 'data', 'exam408')
const OUTLINES_DIR = path.join(DATA_DIR, 'outlines')
const curriculum = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'curriculum.json'), 'utf8'))

const SOURCE_REF = { kind: 'generated_outline', label: '基于考纲目录生成的教学正文（平台原创整理，待人工审核）', verification_status: 'pending' }

let written = 0
const missing = []

for (const course of curriculum.courses ?? []) {
  const outlineFile = path.join(OUTLINES_DIR, `${course.id}.json`)
  if (!fs.existsSync(outlineFile)) { console.log(`跳过 ${course.id}：无 outlines/${course.id}.json`); continue }
  const outline = JSON.parse(fs.readFileSync(outlineFile, 'utf8'))

  for (const chapter of course.chapters ?? []) {
    const meta = outline[chapter.id]
    const knowledge = []
    const sections = []

    for (const section of chapter.sections ?? []) {
      const knowledgeIds = []
      for (const concept of section.concepts ?? []) {
        const item = outline[concept.id]
        if (!item) { missing.push(concept.id); knowledgeIds.push(concept.id); continue }
        knowledge.push({
          id: concept.id,
          title: concept.name,
          content_tag: 'teaching_explanation',
          difficulty: 'L2',
          definition: item.d ?? '',
          explanation: item.e ?? '',
          derivation: [],
          formulas: item.f ?? [],
          pitfalls: item.p ?? [],
          prerequisites: [],
          related: [],
          source_refs: [SOURCE_REF],
          review_status: 'draft',
        })
        knowledgeIds.push(concept.id)
      }
      sections.push({
        id: section.id,
        title: section.name,
        summary: '',
        body: [],
        knowledge_ids: knowledgeIds,
        example_ids: [],
        exercise_ids: [],
      })
    }

    const doc = {
      schema_version: 1,
      course: { id: course.id, title: course.name },
      chapter: {
        id: chapter.id,
        title: chapter.name,
        summary: meta?.summary ?? '',
        learning_objectives: [],
        exam_points: meta?.points ?? [],
        review_status: 'draft',
        source_refs: [SOURCE_REF],
      },
      sections,
      knowledge,
      examples: [],
      exercises: [],
      relations: [],
      metadata: { generated_from: `curriculum.json + outlines/${course.id}.json` },
    }

    const out = path.join(DATA_DIR, `${chapter.id}.json`)
    fs.writeFileSync(out, JSON.stringify(doc, null, 1) + '\n', 'utf8')
    written++
    console.log(`写入 ${chapter.id}.json：${knowledge.length} 知识点`)
  }
}

console.log(`\n完成：共写入 ${written} 个章节文件`)
if (missing.length) console.log(`⚠️ 目录中有但内容包缺正文的概念（${missing.length}）：\n  ` + missing.join('\n  '))
