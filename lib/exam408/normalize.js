/**
 * 408 knowledge-base normalization layer.
 * Keeps source JSON immutable and maps chapter schema variants to one read model.
 */
const asArray = (value) => Array.isArray(value) ? value : []
const asString = (value, fallback = '') => typeof value === 'string' ? value : fallback
const firstText = (...values) => values.find((v) => typeof v === 'string' && v.trim()) ?? ''
const unique = (values) => [...new Set(asArray(values).filter((v) => typeof v === 'string' && v.trim()))]

/** 推导过程：兼容字符串与数组两种写法，统一成字符串数组供前端直接渲染。 */
function normalizeDerivation(value) {
  if (typeof value === 'string') return value.trim() ? [value.trim()] : []
  return asArray(value).map((step) => {
    if (typeof step === 'string') return step.trim()
    return asString(step?.text ?? step?.step ?? step?.reason)
  }).filter(Boolean)
}

/**
 * 选项统一成 [{key, text}]：
 * - 旧数据（DS01/DS02）是 "A. 选项内容" 字符串数组，从文本里抽键名；
 * - 新数据（DS03）是 {key, text} 对象数组，直接读取。
 */
function normalizeOptions(options) {
  if (!options || typeof options !== 'object') return []
  const list = Array.isArray(options) ? options : Object.values(options)
  return list.map((item, index) => {
    const fallbackKey = String.fromCharCode(65 + index)
    if (typeof item === 'string') {
      const match = /^([A-Za-z])[.、．:：\s]\s*(.*)$/.exec(item.trim())
      if (match) return { key: match[1].toUpperCase(), text: match[2] }
      return { key: fallbackKey, text: item.trim() }
    }
    if (item && typeof item === 'object') {
      return { key: asString(item.key ?? item.label ?? item.letter) || fallbackKey, text: asString(item.text ?? item.content ?? item.value) }
    }
    return { key: fallbackKey, text: String(item) }
  }).filter((option) => option.key || option.text)
}

function normalizeSource(source) {
  if (!source || typeof source !== 'object') return null
  return {
    kind: asString(source.kind, 'unspecified'),
    label: asString(source.label),
    verificationStatus: asString(source.verification_status ?? source.verificationStatus, 'pending'),
    locator: asString(source.locator ?? source.url ?? source.reference),
  }
}

function normalizeQuestion(question, kind) {
  const steps = question.solution_steps ?? question.analysis ?? question.explanation ?? []
  return {
    id: asString(question.id),
    kind,
    type: asString(question.type, kind),
    title: asString(question.title),
    sectionId: asString(question.section_id ?? question.sectionId),
    knowledgeIds: unique(question.knowledge_ids ?? question.knowledgeIds),
    difficulty: asString(question.difficulty, 'unspecified'),
    origin: asString(question.origin ?? question.source?.kind, 'unspecified'),
    source: normalizeSource(question.source),
    stem: firstText(question.stem, question.question, question.prompt),
    options: normalizeOptions(question.options),
    answer: question.answer ?? null,
    explanation: Array.isArray(steps) ? steps : steps ? [String(steps)] : [],
    scoringPoints: asArray(question.scoring_points ?? question.scoringPoints),
    reviewStatus: asString(question.review_status ?? question.reviewStatus, 'draft'),
  }
}

export function normalizeChapter(input) {
  if (!input || typeof input !== 'object') throw new TypeError('章节数据必须是对象')
  const chapter = input.chapter ?? {}
  const course = input.course ?? {}
  const knowledge = asArray(input.knowledge).map((item) => ({
    id: asString(item.id),
    title: asString(item.title),
    tags: unique(item.tags ?? (item.content_tag ? [item.content_tag] : [])),
    difficulty: asString(item.difficulty, 'unspecified'),
    definition: asString(item.definition),
    explanation: asString(item.explanation),
    derivation: normalizeDerivation(item.derivation),
    formulas: asArray(item.formulas),
    pitfalls: asArray(item.pitfalls),
    prerequisites: unique(item.prerequisites),
    related: unique(item.related),
    sourceRefs: asArray(item.source_refs ?? item.sourceRefs).map(normalizeSource).filter(Boolean),
    reviewStatus: asString(item.review_status ?? item.reviewStatus, 'draft'),
  }))
  const examples = asArray(input.examples).map((q) => normalizeQuestion(q, 'example'))
  const exercises = asArray(input.exercises).map((q) => normalizeQuestion(q, 'exercise'))
  const sections = asArray(input.sections).map((section) => ({
    id: asString(section.id),
    title: asString(section.title),
    summary: asString(section.summary ?? section.description),
    order: Number.isFinite(section.order) ? section.order : null,
    knowledgeIds: unique(section.knowledge_ids ?? section.knowledgeIds),
    exampleIds: unique(section.example_ids ?? section.exampleIds),
    exerciseIds: unique(section.exercise_ids ?? section.exerciseIds),
  }))

  return {
    schemaVersion: asString(input.schema_version ?? input.schemaVersion),
    course: {
      id: asString(course.id),
      title: firstText(course.title, course.name),
    },
    chapter: {
      id: asString(chapter.id),
      title: asString(chapter.title),
      order: Number.isFinite(chapter.order) ? chapter.order : null,
      level: asString(chapter.level),
      summary: asString(chapter.summary),
      learningObjectives: asArray(chapter.learning_objectives ?? chapter.learningObjectives),
      examPoints: asArray(chapter.exam_points ?? chapter.examPoints),
      reviewStatus: asString(chapter.review_status ?? chapter.content_status ?? chapter.reviewStatus, 'draft'),
      sourceRefs: asArray(chapter.source_refs ?? chapter.sourceRefs).map(normalizeSource).filter(Boolean),
    },
    sections,
    knowledge,
    examples,
    exercises,
    metadata: {
      version: asString(input.metadata?.version ?? input.metadata?.revision ?? input.version),
      status: asString(input.metadata?.status ?? chapter.content_status ?? chapter.review_status, 'draft'),
      officialSyllabusVerified: input.metadata?.official_syllabus_verified === true,
    },
  }
}

/** Returns structural/reference issues; external prerequisite IDs are warnings, not errors. */
export function validateNormalizedChapter(data) {
  const errors = []
  const warnings = []
  const requireId = (items, label) => {
    const seen = new Set()
    for (const item of items) {
      if (!item.id) errors.push(`${label}存在空 ID`)
      else if (seen.has(item.id)) errors.push(`${label}存在重复 ID：${item.id}`)
      else seen.add(item.id)
    }
    return seen
  }
  const sectionIds = requireId(data.sections, 'section')
  const knowledgeIds = requireId(data.knowledge, 'knowledge')
  const questionIds = requireId([...data.examples, ...data.exercises], 'question')
  if (!data.chapter.id) errors.push('chapter.id 不能为空')
  if (!data.course.id) errors.push('course.id 不能为空')

  for (const section of data.sections) {
    for (const id of section.knowledgeIds) if (!knowledgeIds.has(id)) errors.push(`${section.id} 引用了不存在的知识点 ${id}`)
    for (const id of [...section.exampleIds, ...section.exerciseIds]) if (!questionIds.has(id)) errors.push(`${section.id} 引用了不存在的题目 ${id}`)
  }
  for (const q of [...data.examples, ...data.exercises]) {
    if (!q.stem) errors.push(`${q.id || '(无 ID)'} 缺少题干`)
    if (q.sectionId && !sectionIds.has(q.sectionId)) errors.push(`${q.id} 引用了不存在的小节 ${q.sectionId}`)
    for (const id of q.knowledgeIds) if (!knowledgeIds.has(id)) errors.push(`${q.id} 引用了不存在的知识点 ${id}`)
    if (q.answer == null || q.answer === '') warnings.push(`${q.id} 尚未填写答案`)
    if (!q.explanation.length) warnings.push(`${q.id} 尚未填写解析`)
  }
  for (const item of data.knowledge) {
    for (const id of item.prerequisites) if (!knowledgeIds.has(id)) warnings.push(`${item.id} 的先修项 ${id} 不在本章，需核实跨章引用`)
    if (!item.definition) warnings.push(`${item.id} 缺少定义`)
    if (!item.explanation) warnings.push(`${item.id} 缺少解释`)
    if (!item.sourceRefs.length) warnings.push(`${item.id} 缺少来源记录`)
  }
  return { valid: errors.length === 0, errors, warnings }
}

/** Remove solutions from question payloads intended for an active test attempt. */
export function toPublicQuestion(question) {
  const publicQuestion = { ...question }
  delete publicQuestion.answer
  delete publicQuestion.explanation
  delete publicQuestion.scoringPoints
  return publicQuestion
}
