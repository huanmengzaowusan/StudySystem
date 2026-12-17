/**
 * 今日学习（P0/P1）：把「到期复习 + 错题 + 少量新内容」编成一个队列。
 *
 * 数据文件：~/.dsh/study/daily-progress.json
 *   {
 *     "version": 2,
 *     "days": {
 *       "2026-12-14": { "newWords": 5, "reviews": 3, "answered": 8, "correct": 6 }
 *     },
 *     "reviews": {
 *       "word:cet4:cancel": { "box": 2, "dueAt": "2026-12-17", "lapses": 0, "lastAt": "…" },
 *       "question:cet4-library:q1": { "box": 1, "dueAt": "2026-12-15", "lapses": 1, "lastAt": "…" }
 *     },
 *     "mistakes": {
 *       "question:cet4-library:q1": {
 *         "kind": "question", "title": "…", "errorType": "locate",
 *         "count": 2, "picks": ["q1", "q1-variant"], "lastPick": "…",
 *         "firstAt": "…", "lastAt": "…", "resolvedAt": null
 *       }
 *     }
 *   }
 *
 * 设计约束：
 *   - 复习条目只记调度信息和标题，具体内容从词库 / 阅读题库现取，避免数据重复；
 *   - 错题库（P1）记录具体题号与错误类型，答对自动解决；到期错题重做时优先出
 *     「同文章同题型 / 同题型其他文章」的变式题，避免背答案；
 *   - 每次作答都写活动事件流，仪表盘按真实动作统计，不依赖手勾任务；
 *   - box 用简化的 1 / 3 / 7 / 15 / 30 天间隔，答错回退到第 1 天。
 */
import fs from 'node:fs'
import { dailyProgressPath } from './paths.js'
import { writeFileAtomicSync } from './fsx.js'
import { withFileLock } from './store.js'
import { dayKey, shiftDay, logActivity, readActivityEvents } from './activity.js'
import { getWord, updateWordProgress, progressForBook, randomWords } from '../english/vocab.js'
import { listPassages, getPassage } from '../english/reading.js'

const VERSION = 2
const DEFAULT_BOOK = 'cet4'
const MAX_DAYS = 400
const MAX_REVIEWS = 5000
const MAX_MISTAKES = 2000
const ACTION_GOAL = 20
const ACTION_TYPES = new Set(['task', 'note', 'practice', 'review', 'answer', 'quiz'])
const BOX_DAYS = { 1: 1, 2: 3, 3: 7, 4: 15, 5: 30 }
const DAY_FIELDS = ['newWords', 'reviews', 'answered', 'correct']
// 错误类型（P1）：错题必须能落到具体原因上，复习时才知道练什么。
export const WORD_ERROR_TYPES = { meaning: '词义记错', recall: '见过想不起', alien: '完全陌生' }
export const QUESTION_ERROR_TYPES = { locate: '定位错', vocab: '词义错', grammar: '语法错', careless: '粗心' }

function clampInt(value, fallback, min, max) {
  const parsed = Math.trunc(Number(value))
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

function normalizeDay(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const out = {}
  for (const field of DAY_FIELDS) out[field] = clampInt(value[field], 0, 0, 1_000_000)
  return out
}

function normalizeReview(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  return {
    kind: value.kind === 'question' ? 'question' : 'word',
    title: String(value.title || '').slice(0, 200),
    subject: String(value.subject || '').slice(0, 40),
    module: String(value.module || '').slice(0, 60),
    book: String(value.book || DEFAULT_BOOK).slice(0, 40),
    passageId: String(value.passageId || '').slice(0, 200),
    questionId: String(value.questionId || '').slice(0, 200),
    box: clampInt(value.box, 1, 1, 5),
    dueAt: /^\d{4}-\d{2}-\d{2}$/.test(String(value.dueAt || '')) ? String(value.dueAt) : dayKey(),
    lapses: clampInt(value.lapses, 0, 0, 9999),
    lastAt: String(value.lastAt || '').slice(0, 40),
  }
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}T/

function normalizeMistake(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const validTypes = new Set([...Object.keys(WORD_ERROR_TYPES), ...Object.keys(QUESTION_ERROR_TYPES)])
  return {
    kind: value.kind === 'question' ? 'question' : 'word',
    title: String(value.title || '').slice(0, 200),
    errorType: validTypes.has(String(value.errorType || '')) ? String(value.errorType) : '',
    count: clampInt(value.count, 1, 1, 9999),
    picks: Array.isArray(value.picks) ? value.picks.slice(-10).map((pick) => String(pick).slice(0, 200)) : [],
    lastPick: String(value.lastPick || '').slice(0, 200),
    firstAt: ISO_RE.test(String(value.firstAt || '')) ? String(value.firstAt) : new Date().toISOString(),
    lastAt: String(value.lastAt || '').slice(0, 40),
    resolvedAt: ISO_RE.test(String(value.resolvedAt || '')) ? String(value.resolvedAt) : null,
  }
}

function normalizeState(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const days = value.days && typeof value.days === 'object' && !Array.isArray(value.days) ? value.days : {}
  const reviews = value.reviews && typeof value.reviews === 'object' && !Array.isArray(value.reviews) ? value.reviews : {}
  const mistakes = value.mistakes && typeof value.mistakes === 'object' && !Array.isArray(value.mistakes) ? value.mistakes : {}
  return { version: VERSION, days, reviews, mistakes }
}

function readState() {
  try {
    return normalizeState(JSON.parse(fs.readFileSync(dailyProgressPath, 'utf8')))
  } catch {
    return normalizeState(null)
  }
}

function pruneState(state) {
  const dayNames = Object.keys(state.days).sort().slice(-MAX_DAYS)
  state.days = Object.fromEntries(dayNames.map((name) => [name, normalizeDay(state.days[name])]))
  const reviewEntries = Object.entries(state.reviews)
    .sort((left, right) => String(right[1]?.lastAt || '').localeCompare(String(left[1]?.lastAt || '')))
    .slice(0, MAX_REVIEWS)
  state.reviews = Object.fromEntries(reviewEntries.map(([name, value]) => [name, normalizeReview(value)]))
  // 错题库：未解决的排前面，按最近一次出现裁剪，已解决的保留一段时间供统计。
  const mistakeEntries = Object.entries(state.mistakes)
    .sort((left, right) => {
      const unresolved = Boolean(right[1]?.resolvedAt) - Boolean(left[1]?.resolvedAt)
      return unresolved || String(right[1]?.lastAt || '').localeCompare(String(left[1]?.lastAt || ''))
    })
    .slice(0, MAX_MISTAKES)
  state.mistakes = Object.fromEntries(mistakeEntries.map(([name, value]) => [name, normalizeMistake(value)]))
}

function writeState(state) {
  pruneState(state)
  return withFileLock(dailyProgressPath, () => {
    writeFileAtomicSync(dailyProgressPath, JSON.stringify(state, null, 2) + '\n')
    return state
  })
}

function bumpDay(state, day, patch) {
  const next = normalizeDay(state.days[day])
  for (const field of DAY_FIELDS) next[field] += clampInt(patch[field], 0, 0, 1_000_000)
  state.days[day] = next
}

function wordKey(book, word) {
  return `word:${book}:${String(word || '').trim().toLowerCase()}`
}

function questionKey(passageId, questionId) {
  return `question:${passageId}:${questionId}`
}

function parseKey(key) {
  const parts = String(key || '').trim().split(':')
  if (parts[0] === 'word' && parts.length >= 3) {
    return { kind: 'word', book: parts[1], word: parts.slice(2).join(':') }
  }
  if (parts[0] === 'question' && parts.length >= 3) {
    return { kind: 'question', passageId: parts[1], questionId: parts.slice(2).join(':') }
  }
  return null
}

function makeWordItem(book, word, source, review) {
  const entry = getWord(book, word)
  if (!entry) return null
  return {
    key: wordKey(book, entry.w),
    kind: 'word',
    source,
    subject: 'english',
    module: 'vocabulary',
    label: book === 'cet4' ? '词汇 · 四级' : '词汇 · 六级',
    title: entry.w,
    phonetic: entry.p || '',
    meanings: Array.isArray(entry.t) ? entry.t.slice(0, 3) : [],
    example: entry.e && typeof entry.e === 'object' ? entry.e : null,
    phrases: Array.isArray(entry.ph) ? entry.ph.slice(0, 3) : [],
    status: entry.progress?.status || 'new',
    box: Number(review?.box) || 0,
    dueAt: String(review?.dueAt || ''),
    lapses: Number(review?.lapses) || 0,
  }
}

function makeQuestionItem(passage, question, source, review) {
  return {
    key: questionKey(passage.id, question.id),
    kind: 'question',
    source,
    subject: 'english',
    module: 'reading',
    label: `阅读 · ${passage.levelName}`,
    title: passage.title,
    passageId: passage.id,
    questionId: question.id,
    typeName: question.typeName || '',
    context: Array.isArray(passage.paragraphs) ? passage.paragraphs.join('\n\n') : '',
    stem: question.stem || '',
    options: Array.isArray(question.options) ? question.options : [],
    answer: Number(question.answer),
    explain: question.explain || '',
    box: Number(review?.box) || 0,
    dueAt: String(review?.dueAt || ''),
    lapses: Number(review?.lapses) || 0,
  }
}

function itemByKey(key, review) {
  const parsed = parseKey(key)
  if (!parsed) return null
  if (parsed.kind === 'word') return makeWordItem(parsed.book, parsed.word, 'review', review)
  const passage = getPassage(parsed.passageId)
  const question = passage?.questions?.find((row) => row.id === parsed.questionId)
  if (!passage || !question) return null
  return makeQuestionItem(passage, question, 'review', review)
}

/** 变式题（P1）：同文章同题型优先，其次其他文章的同题型，找不到就用原题。 */
function pickVariantQuestion(passageId, questionId, used) {
  const passage = getPassage(passageId)
  if (!passage) return null
  const original = (passage.questions || []).find((row) => row.id === questionId)
  if (!original) return null
  const sameType = (row) => !original.typeName || row.typeName === original.typeName
  const sibling = (passage.questions || [])
    .find((row) => row.id !== questionId && sameType(row) && !used.has(questionKey(passage.id, row.id)))
  if (sibling) return { passage, question: sibling, scope: '同文章变式' }
  const pool = listPassages({ pageSize: 60 }).passages || []
  for (const meta of pool) {
    if (meta.id === passageId) continue
    const other = getPassage(meta.id)
    const candidate = (other?.questions || [])
      .find((row) => sameType(row) && !used.has(questionKey(other.id, row.id)))
    if (candidate) return { passage: other, question: candidate, scope: '同题型变式' }
  }
  return null
}

/** 用变式题内容替换题干与选项，但 key 仍指向原错题，作答结果记在原错题的复习计划上。 */
function withVariantContent(item, variant) {
  if (!variant) return item
  return {
    ...item,
    variant: true,
    variantScope: variant.scope,
    variantId: variant.question.id,
    // 题目 id 只在文章内唯一，变式题来自其他文章时必须带上文章 id 才能定位。
    variantPassageId: variant.passage.id,
    stem: variant.question.stem || item.stem,
    options: Array.isArray(variant.question.options) ? variant.question.options : item.options,
    answer: Number(variant.question.answer),
    explain: variant.question.explain || item.explain,
    title: variant.passage.title || item.title,
    context: Array.isArray(variant.passage.paragraphs) ? variant.passage.paragraphs.join('\n\n') : item.context,
  }
}

function recordMistake(state, key, kind, title, { errorType = '', pick = '' } = {}) {
  const previous = state.mistakes[key] ? normalizeMistake(state.mistakes[key]) : null
  const now = new Date().toISOString()
  const validTypes = new Set([...Object.keys(WORD_ERROR_TYPES), ...Object.keys(QUESTION_ERROR_TYPES)])
  const nextType = validTypes.has(String(errorType || '')) ? String(errorType) : (previous?.errorType || '')
  state.mistakes[key] = {
    kind,
    title: String(title || previous?.title || '').slice(0, 200),
    errorType: nextType,
    count: (previous?.count || 0) + 1,
    picks: [...(previous?.picks || []), String(pick).slice(0, 200)].filter(Boolean).slice(-10),
    lastPick: String(pick || previous?.lastPick || '').slice(0, 200),
    firstAt: previous?.firstAt || now,
    lastAt: now,
    resolvedAt: null,
  }
  return state.mistakes[key]
}

function resolveMistake(state, key) {
  const previous = state.mistakes[key] ? normalizeMistake(state.mistakes[key]) : null
  if (!previous || previous.resolvedAt) return null
  state.mistakes[key] = { ...previous, resolvedAt: new Date().toISOString() }
  return state.mistakes[key]
}

function advanceBox(review, success, wrong, now) {
  const previous = clampInt(review?.box, 1, 1, 5)
  const lapses = clampInt(review?.lapses, 0, 0, 9999) + (wrong ? 1 : 0)
  let box = previous
  if (success) box = Math.min(5, previous + 1)
  else if (wrong) box = 1
  else box = Math.max(1, previous - 1)
  return { box, lapses, dueAt: shiftDay(dayKey(now), BOX_DAYS[box]), lastAt: now.toISOString() }
}

function blankBucket(day) {
  const bucket = { day, actions: 0 }
  for (const field of DAY_FIELDS) bucket[field] = 0
  return bucket
}

/** 行为统计：只算真实动作事件，心跳时长不算「有效学习次数」。 */
export function behaviorSummary({ days = 7, now = new Date(), state: presetState } = {}) {
  const span = clampInt(days, 7, 1, 90)
  const today = dayKey(now)
  const buckets = new Map()
  for (let offset = 0; offset < span; offset += 1) {
    const day = shiftDay(today, -offset)
    buckets.set(day, blankBucket(day))
  }

  const state = presetState ?? readState()
  for (const [day, raw] of Object.entries(state.days)) {
    const bucket = buckets.get(day)
    if (!bucket) continue
    const stats = normalizeDay(raw)
    for (const field of DAY_FIELDS) bucket[field] += stats[field]
  }
  for (const event of readActivityEvents({ days: span })) {
    const bucket = buckets.get(String(event.day || ''))
    if (bucket && ACTION_TYPES.has(String(event.type))) bucket.actions += 1
  }

  const trend = [...buckets.values()].reverse()
  const totals = blankBucket(today)
  for (const bucket of trend) {
    totals.actions += bucket.actions
    for (const field of DAY_FIELDS) totals[field] += bucket[field]
  }
  const accuracy = (bucket) => bucket.answered ? Math.round((bucket.correct / bucket.answered) * 100) : 0

  return {
    goal: ACTION_GOAL,
    today: { ...buckets.get(today), accuracy: accuracy(buckets.get(today)) },
    range: {
      days: span,
      activeDays: trend.filter((bucket) => bucket.actions > 0 || bucket.answered > 0).length,
      ...Object.fromEntries(Object.entries(totals).filter(([name]) => name !== 'day')),
      accuracy: accuracy(totals),
    },
    trend,
  }
}

/** 生成今日队列：到期复习优先，其次已有学习记录，再补新词与阅读小题。 */
export function todayQueue({ limit = 12, now = new Date() } = {}) {
  const size = clampInt(limit, 12, 4, 30)
  const day = dayKey(now)
  const state = readState()
  const used = new Set()
  const items = []
  const push = (item) => {
    if (!item || used.has(item.key)) return false
    used.add(item.key)
    items.push(item)
    return true
  }

  const reviewCap = Math.max(1, Math.round(size * 0.5))
  const newWordCap = Math.max(1, Math.round(size * 0.25))
  // 未解决的错题重做时优先出变式题：内容换成同知识点的新题，作答仍记在原错题上。
  const buildReviewItem = (key, review) => {
    const item = itemByKey(key, review)
    if (!item || item.kind !== 'question') return item
    const mistake = state.mistakes[key]
    if (!mistake || mistake.resolvedAt) return item
    const parsed = parseKey(key)
    if (!parsed) return item
    const variant = pickVariantQuestion(parsed.passageId, parsed.questionId, used)
    return withVariantContent(item, variant)
  }

  const due = Object.entries(state.reviews)
    .filter(([key, value]) => key && value && String(value.dueAt || '') <= day)
    .sort((left, right) => String(left[1].dueAt).localeCompare(String(right[1].dueAt))
      || Number(right[1].lapses || 0) - Number(left[1].lapses || 0)
      || Number(left[1].box || 1) - Number(right[1].box || 1))
  for (const [key, review] of due) {
    if (items.length >= reviewCap) break
    push(buildReviewItem(key, review))
  }

  // 今天刚做错的题不等明天：下一轮队列就安排变式重做。
  for (const [key, mistake] of Object.entries(state.mistakes)) {
    if (items.length >= reviewCap) break
    if (!mistake || mistake.resolvedAt) continue
    // lastAt 是 UTC ISO 串，直接 slice 得到的是 UTC 日期；必须换算成本地日期再比，
    // 否则东八区 0 点到 8 点之间「今天刚错」的题会被误判成昨天而跳过变式重做。
    const lastAtDay = dayKey(new Date(mistake.lastAt || Date.now()))
    if (lastAtDay !== day) continue
    push(buildReviewItem(key, state.reviews[key]))
  }

  // 已有复习计划且还没到期的词不要重复塞进队列。
  const scheduled = new Set(Object.entries(state.reviews)
    .filter(([, value]) => String(value?.dueAt || '') > day)
    .map(([name]) => name))
  const studied = Object.entries(progressForBook(DEFAULT_BOOK))
    .filter(([, value]) => value && value.status && value.status !== 'new')
    .filter(([word]) => !scheduled.has(wordKey(DEFAULT_BOOK, word)))
    .sort((left, right) => String(left[1].updatedAt || '').localeCompare(String(right[1].updatedAt || '')))
  for (const [word] of studied) {
    if (items.length >= reviewCap) break
    push(makeWordItem(DEFAULT_BOOK, word, 'review', null))
  }

  const freshWords = randomWords(DEFAULT_BOOK, size, { status: 'new' })
  for (const row of freshWords) {
    if (items.length >= reviewCap + newWordCap) break
    push(makeWordItem(DEFAULT_BOOK, row.w, 'new', null))
  }

  const freshPassages = listPassages({ status: 'new', pageSize: 30 }).passages
  for (const meta of freshPassages) {
    if (items.length >= size) break
    const passage = getPassage(meta.id)
    const question = passage?.questions?.[0]
    if (question) push(makeQuestionItem(passage, question, 'new', null))
  }
  for (const row of freshWords) {
    if (items.length >= size) break
    push(makeWordItem(DEFAULT_BOOK, row.w, 'new', null))
  }

  return {
    day,
    limit: size,
    items: items.slice(0, size),
    stats: normalizeDay(state.days[day]),
    engagement: behaviorSummary({ days: 7, now, state }),
    review: reviewStats({ now, state }),
  }
}

/** 提交一项作答：更新复习间隔、记录/解决错题、写活动事件、累计当天行为指标。 */
export function answerToday({ key, outcome, answer, errorType, variantId, variantPassageId, now = new Date() } = {}) {
  const itemKey = String(key || '').trim()
  if (!itemKey) throw new Error('缺少条目')
  const parsed = parseKey(itemKey)
  if (!parsed) throw new Error('条目 key 不合法')

  const day = dayKey(now)
  const state = readState()
  const prior = state.reviews[itemKey] || null
  let result

  if (parsed.kind === 'word') {
    const choice = String(outcome || '').trim()
    if (!['known', 'fuzzy', 'unknown'].includes(choice)) throw new Error('掌握程度只能是 known / fuzzy / unknown')
    const entry = getWord(parsed.book, parsed.word)
    if (!entry) throw new Error('词库中没有这个词')
    const status = choice === 'known' ? 'mastered' : 'learning'
    const wasNew = !entry.progress || entry.progress.status === 'new'
    updateWordProgress(parsed.book, entry.w, { status })
    const advanced = advanceBox(prior, choice === 'known', choice === 'unknown', now)
    state.reviews[itemKey] = {
      kind: 'word',
      title: entry.w,
      subject: 'english',
      module: 'vocabulary',
      book: parsed.book,
      ...advanced,
    }
    const mistake = choice === 'known'
      ? resolveMistake(state, itemKey)
      : recordMistake(state, itemKey, 'word', entry.w, { errorType, pick: choice })
    bumpDay(state, day, {
      newWords: wasNew && !prior ? 1 : 0,
      reviews: prior ? 1 : 0,
      answered: 1,
      correct: choice === 'known' ? 1 : 0,
    })
    result = {
      key: itemKey, kind: 'word', correct: choice === 'known', status,
      errorType: mistake ? mistake.errorType : '',
      ...advanced,
    }
  } else {
    const passage = getPassage(parsed.passageId)
    const question = passage?.questions?.find((row) => row.id === parsed.questionId)
    if (!question) throw new Error('题目不存在')
    // 变式题：题干与选项来自同知识点的新题，作答结果仍记在原错题上。
    // 题目 id 只在文章内唯一，所以先按变式题的文章定位，再匹配题目。
    let variant = null
    if (variantId && String(variantId) !== parsed.questionId) {
      const pool = variantPassageId ? getPassage(String(variantPassageId)) : passage
      const candidate = (pool?.questions || []).find((row) => row.id === String(variantId)) || null
      variant = candidate && !(pool?.id === passage.id && candidate.id === question.id) ? candidate : null
    }
    const effective = variant || question
    const picked = Number(answer)
    if (!Number.isInteger(picked) || picked < 0 || picked >= effective.options.length) throw new Error('答案不合法')
    const correct = picked === Number(effective.answer)
    const advanced = advanceBox(prior, correct, !correct, now)
    state.reviews[itemKey] = {
      kind: 'question',
      title: passage.title,
      subject: 'english',
      module: 'reading',
      passageId: passage.id,
      questionId: question.id,
      ...advanced,
    }
    const mistake = correct
      ? resolveMistake(state, itemKey)
      : recordMistake(state, itemKey, 'question', passage.title, {
        errorType,
        pick: variant ? String(variant.id) : String(question.id),
      })
    logActivity({
      type: 'answer',
      subject: 'english',
      module: 'reading',
      itemId: itemKey,
      title: passage.title,
      status: correct ? 'mastered' : 'learning',
      score: correct ? 100 : 0,
    })
    bumpDay(state, day, { reviews: prior ? 1 : 0, answered: 1, correct: correct ? 1 : 0 })
    result = {
      key: itemKey,
      kind: 'question',
      correct,
      answer: Number(effective.answer),
      picked,
      explain: effective.explain || '',
      errorType: mistake ? mistake.errorType : '',
      ...advanced,
    }
  }

  writeState(state)
  return {
    result,
    stats: normalizeDay(state.days[day]),
    // writeState 返回的是裁剪后的状态，直接透传给统计，避免重复读盘。
    engagement: behaviorSummary({ days: 7, now, state }),
  }
}

/** 作答后补充 / 修改错误类型：前端在答错展示解析时让用户归类错因。 */
export function reportMistakeType({ key, errorType, now = new Date() } = {}) {
  const itemKey = String(key || '').trim()
  const parsed = parseKey(itemKey)
  if (!parsed) throw new Error('条目 key 不合法')
  const validTypes = parsed.kind === 'word' ? WORD_ERROR_TYPES : QUESTION_ERROR_TYPES
  const type = String(errorType || '').trim()
  if (!validTypes[type]) throw new Error(`错误类型只能是：${Object.values(validTypes).join(' / ')}`)

  const state = readState()
  const mistake = state.mistakes[itemKey] ? normalizeMistake(state.mistakes[itemKey]) : null
  if (!mistake || mistake.resolvedAt) throw new Error('该条目没有待归类的错题')
  state.mistakes[itemKey] = { ...mistake, errorType: type }
  writeState(state)
  return { key: itemKey, errorType: type, label: validTypes[type], mistake: state.mistakes[itemKey] }
}

/** 微课等外部模块的真实作答：写活动事件并计入当日作答 / 正确数（心跳时长不算）。 */
export function recordBehaviorAnswer({ subject, module, itemId, title, correct, now = new Date() } = {}) {
  const day = dayKey(now)
  logActivity({
    type: 'quiz',
    subject: String(subject || 'computer').slice(0, 40),
    module: String(module || 'lessons').slice(0, 60),
    itemId: String(itemId || '').slice(0, 200),
    title: String(title || '').slice(0, 200),
    status: correct ? 'mastered' : 'learning',
    score: correct ? 100 : 0,
  })
  const state = readState()
  bumpDay(state, day, { answered: 1, correct: correct ? 1 : 0 })
  writeState(state)
  return { stats: normalizeDay(state.days[day]) }
}

/** 复习队列统计（P1）：今日待复习、复习完成率、错题类型分布与掌握趋势。 */
export function reviewStats({ days = 7, now = new Date(), state: presetState } = {}) {
  const span = clampInt(days, 7, 1, 30)
  const day = dayKey(now)
  const state = presetState ?? readState()

  const due = Object.entries(state.reviews).filter(([, value]) => String(value?.dueAt || '') <= day)
  const dueByKind = { word: 0, question: 0 }
  for (const [, value] of due) dueByKind[value.kind === 'question' ? 'question' : 'word'] += 1

  const mistakes = Object.values(state.mistakes).map((raw) => normalizeMistake(raw))
  const unresolved = mistakes.filter((mistake) => !mistake.resolvedAt)
  const mistakesByType = {}
  for (const mistake of unresolved) {
    const name = mistake.errorType || 'unclassified'
    mistakesByType[name] = (mistakesByType[name] || 0) + 1
  }

  const reviewDone = normalizeDay(state.days[day]).reviews
  const pending = due.length
  const completionRate = reviewDone + pending
    ? Math.round((reviewDone / (reviewDone + pending)) * 100)
    : 100

  const trend = []
  for (let offset = span - 1; offset >= 0; offset -= 1) {
    const bucketDay = shiftDay(day, -offset)
    const stats = normalizeDay(state.days[bucketDay])
    trend.push({
      day: bucketDay,
      answered: stats.answered,
      correct: stats.correct,
      accuracy: stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0,
    })
  }

  const progress = progressForBook(DEFAULT_BOOK)
  let masteredWords = 0
  let learningWords = 0
  for (const [, value] of Object.entries(progress)) {
    if (value?.status === 'mastered') masteredWords += 1
    else if (value?.status === 'learning') learningWords += 1
  }

  return {
    day,
    dueTotal: due.length,
    dueByKind,
    reviewDone,
    completionRate,
    unresolvedMistakes: unresolved.length,
    mistakesByType,
    trend,
    masteredWords,
    learningWords,
  }
}
