/**
 * 计算机知识库：C / C++ / Python / Java / Go / MySQL / HTML / CSS 八套面板与课程学习
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { CDBPager, MathText } from './math-text.js'
import { h, useCallback, useEffect, useState } from './react.js'
import { API, accentStyle, jsonFetch, useLastId, useStyleOnce } from './shared.js'

/* ── 词汇学习页：四级 / 六级词库 ─────────────────────────────────────── */

// ── C 语言数据库：系统学习 / 题目 / 库函数汇总 ─────────────────────
// 数量以各库的 stats 接口为准，这里只写定性说明，避免数据更新后文案失真。
const C_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: '题目', hint: '含参考代码与解析' },
  { id: 'library', label: '库函数汇总', hint: '按头文件分组' },
]
const C_MODULE_TAB = { 'c-lang': 'basics' }
const CPP_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: '题目', hint: '含参考代码与解析' },
  { id: 'library', label: '标准库速查', hint: '按头文件分组' },
]
const CPP_MODULE_TAB = { 'cpp-lang': 'basics' }
const PY_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: '题目', hint: '含参考代码与解析' },
  { id: 'library', label: '标准库速查', hint: '按模块分组' },
]
const PY_MODULE_TAB = { 'py-lang': 'basics' }
const JAVA_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: '题目', hint: '含参考代码与解析' },
  { id: 'library', label: '标准库速查', hint: '按分类分组' },
]
const JAVA_MODULE_TAB = { 'java-lang': 'basics' }
const GO_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: '题目', hint: '含参考代码与解析' },
  { id: 'library', label: '标准库速查', hint: '按分类分组' },
]
const GO_MODULE_TAB = { 'go-lang': 'basics' }
const MYSQL_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例 SQL' },
  { id: 'problems', label: 'SQL 练习', hint: '含参考 SQL 与解析' },
  { id: 'library', label: 'SQL 速查', hint: '按主题分类' },
]
const MYSQL_MODULE_TAB = { mysql: 'basics' }
const HTML_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: 'HTML 练习', hint: '含参考代码与解析' },
  { id: 'library', label: '标签速查', hint: '按主题分类' },
]
const HTML_MODULE_TAB = { html: 'basics' }
const CSS_TABS = [
  { id: 'basics', label: '系统学习', hint: '章节 · 知识点 · 练习 · 示例代码' },
  { id: 'problems', label: 'CSS 练习', hint: '含参考代码与解析' },
  { id: 'library', label: '属性速查', hint: '按主题分类' },
]
const CSS_MODULE_TAB = { css: 'basics' }
const _MATH_MODULE_TAB = { 'higher-math': 'basics' }
const C_DIFFICULTIES = ['', '入门', '简单', '中等']
// apiBase 尾段 → 微课书 id：微课接口按书组织，与各科目的章节接口解耦。
const BOOK_BY_API_BASE = {
  cdb: 'c', cppdb: 'cpp', pydb: 'py', javadb: 'java', godb: 'go',
  mysqldb: 'mysql', htmldb: 'html', cssdb: 'css',
  mathdb: 'math', lineardb: 'linear', politicsdb: 'politics',
}

/* ── 章节微课：诊断题 → 正文 → 即时测，路线图 7 / 21 天 ─────────── */
function LessonPlayer({ book, onExit }) {
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [openDayIndex, setOpenDayIndex] = useState(-1)
  const [revealed, setRevealed] = useState({})
  const [grades, setGrades] = useState([])
  const [diagGrade, setDiagGrade] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const toggle = (key) => setRevealed((prev) => ({ ...prev, [key]: !prev[key] }))

  const loadPlan = useCallback(async (silent) => {
if (!silent) setLoading(true)
try {
  const res = await jsonFetch(`${API}/lessons/${book}`)
  setPlan(res)
  setErr('')
  return res
} catch (e) {
  setErr(`读取微课失败：${e.message}`)
  return null
} finally {
  if (!silent) setLoading(false)
}
  }, [book])

  useEffect(() => { loadPlan() }, [loadPlan])

  // 路线图可用后，默认展开「今天」所在的分桶。
  useEffect(() => {
if (plan?.roadmap && openDayIndex < 0) setOpenDayIndex(plan.roadmap.currentDay - 1)
  }, [plan, openDayIndex])

  const openLesson = async (id) => {
setDetailLoading(true)
setDetail(null)
setRevealed({})
try {
  const res = await jsonFetch(`${API}/lessons/${book}/lesson?id=${encodeURIComponent(id)}`)
  setDetail(res.lesson)
  setGrades((res.lesson.progress?.results || []).slice(0, res.lesson.quiz.length))
  setDiagGrade(res.lesson.progress?.diagnostic || '')
  setErr('')
} catch (e) {
  setErr(`读取微课失败：${e.message}`)
} finally {
  setDetailLoading(false)
}
  }

  const setSpan = async (span) => {
setBusy(true)
try {
  await jsonFetch(`${API}/lessons/roadmap`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ book, span }),
  })
  await loadPlan(true)
  setMsg(span === 7 ? '已选择 7 天速通路线' : '已选择 21 天稳扎路线')
} catch (e) {
  setErr(`切换路线失败：${e.message}`)
} finally {
  setBusy(false)
}
  }

  const gradeQuiz = (index, correct) => {
setGrades((prev) => {
  const next = [...prev]
  next[index] = correct
  return next
})
  }

  const finish = async () => {
if (!detail || busy) return
setBusy(true)
try {
  await jsonFetch(`${API}/lessons/${book}/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: detail.id, results: grades, diagnostic: diagGrade || undefined }),
  })
  await loadPlan(true)
  await openLesson(detail.id)
  setMsg('本节已完成，即时测结果已计入学习统计')
} catch (e) {
  setErr(`提交微课失败：${e.message}`)
} finally {
  setBusy(false)
}
  }

  const openNext = () => {
if (detail?.next) openLesson(detail.next.id)
  }

  if (loading) {
return h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在生成微课路线…'))
  }

  const roadmap = plan?.roadmap || null
  const dayList = roadmap?.days || []
  const activeDay = dayList[openDayIndex] || dayList[roadmap?.currentDay - 1] || dayList[0] || null
  const gradedAll = detail ? grades.filter((row) => row === true || row === false).length >= detail.quiz.length : false

  return h('div', { className: 'ds-col', style: { gap: '12px' } },
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

h('div', { className: 'ds-card', style: { gap: '12px' } },
  h('div', { className: 'ds-row' },
    h('div', { className: 'ds-card-title' }, `${plan?.name || ''} · 微课路线`),
    h('span', { className: 'ds-spacer' }),
    h('div', { className: 'ds-lesson-days', role: 'group', 'aria-label': '路线跨度' },
      [7, 21].map((span) => h('button', {
        key: span, type: 'button', disabled: busy,
        className: 'ds-tab' + (roadmap?.span === span ? ' is-active' : ''),
        onClick: () => setSpan(span),
      }, `${span} 天`))),
    h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: onExit }, '返回章节')),
  h('div', { className: 'ds-hint' },
    roadmap
      ? `已完成 ${roadmap.doneTotal}/${roadmap.totalLessons} 节 · 今天是第 ${roadmap.currentDay} 天`
      : '先把微课分到每天，再按天推进；完成状态由即时测结果驱动，不靠勾选。'),
  dayList.length
    ? h('div', { className: 'ds-lesson-days' },
        dayList.map((day, index) => h('button', {
          key: day.day, type: 'button',
          className: 'ds-lesson-day'
            + (index === openDayIndex ? ' is-today' : '')
            + (day.isPast ? ' is-past' : ''),
          onClick: () => setOpenDayIndex(index),
        },
          h('b', null, `第 ${day.day} 天`),
          h('span', null, `${day.done}/${day.total} 节`))))
    : null,
  activeDay
    ? h('div', { className: 'ds-lesson-list' },
        activeDay.lessons.length
          ? activeDay.lessons.map((lesson) => h('button', {
              key: lesson.id, type: 'button',
              className: 'ds-lesson-row' + (lesson.done ? ' is-done' : ''),
              onClick: () => openLesson(lesson.id),
            },
              h('span', { className: 'ds-lesson-dot' }),
              h('span', { className: 'ds-lesson-title' }, lesson.title),
              h('span', { className: 'ds-lesson-meta' }, `${lesson.minutes} 分钟`)))
          : h('div', { className: 'ds-empty' }, '这一天没有排微课，可以去别的天看看。'))
    : null),

detailLoading
  ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在读取微课…'))
  : detail
    ? h('div', { className: 'ds-card', style: { gap: '14px' } },
        h('div', { className: 'ds-row' },
          h('h3', { className: 'ds-detail-title' }, detail.title),
          h('span', { className: 'ds-badge' }, `${detail.minutes} 分钟`),
          detail.day ? h('span', { className: 'ds-session-tag' }, `路线第 ${detail.day.day} 天`) : null,
          detail.progress?.done ? h('span', { className: 'ds-session-tag is-review' }, '已完成') : null,
          h('span', { className: 'ds-spacer' }),
          detail.next
            ? h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: openNext },
                `下一节：${detail.next.title}`)
            : null),
        detail.chapterTitle ? h('div', { className: 'ds-hint' }, detail.chapterTitle) : null,

        detail.diagnostic
          ? h('div', { className: 'ds-lesson-quiz' },
              h('div', { className: 'ds-row' },
                h('span', { className: 'ds-badge' }, '课前诊断'),
                h('span', { className: 'ds-hint' }, '先自测再学：会了可以快速过，不会就认真读')),
              h('div', { className: 'ds-cdb-p' }, h(MathText, { text: detail.diagnostic.prompt })),
              detail.diagnostic.hint
                ? h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: () => toggle('diag-hint') },
                    revealed['diag-hint'] ? '收起提示' : '看提示')
                : null,
              revealed['diag-hint'] && detail.diagnostic.hint
                ? h('div', { className: 'ds-hint' }, '提示：', h(MathText, { text: detail.diagnostic.hint }))
                : null,
              h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: () => toggle('diag-answer') },
                revealed['diag-answer'] ? '收起答案' : '看答案'),
              revealed['diag-answer']
                ? h('div', { className: 'ds-cdb-p' }, '答案：', h(MathText, { text: detail.diagnostic.answer }))
                : null,
              h('div', { className: 'ds-row' },
                h('span', { className: 'ds-hint' }, '自评：'),
                h('button', {
                  type: 'button',
                  className: 'ds-type-chip' + (diagGrade === 'known' ? ' is-on' : ''),
                  onClick: () => setDiagGrade('known'),
                }, '已经会了'),
                h('button', {
                  type: 'button',
                  className: 'ds-type-chip' + (diagGrade === 'unknown' ? ' is-on' : ''),
                  onClick: () => setDiagGrade('unknown'),
                }, '还不熟')))
          : null,

        detail.content.body.length
          ? h('div', { className: 'ds-grammar-section' },
              h('div', { className: 'ds-grammar-label' }, '本节内容'),
              ...detail.content.body.map((line, i) => h('p', {
                key: `body-${i}`, className: 'ds-cdb-p',
              }, h(MathText, { text: line }))))
          : null,
        detail.content.knowledge.length
          ? h('div', { className: 'ds-grammar-section' },
              h('div', { className: 'ds-grammar-label' }, '知识点'),
              h('div', { className: 'ds-knowledge-list' },
                ...detail.content.knowledge.map((item, i) => h('div', {
                  key: `kn-${i}`, className: 'ds-knowledge-item',
                }, h(MathText, { text: item })))))
          : null,
        detail.content.keypoints.length
          ? h('div', { className: 'ds-grammar-section' },
              h('div', { className: 'ds-grammar-label' }, '核心公式'),
              h('div', { className: 'ds-math-lines' },
                ...detail.content.keypoints.map((line, i) => h('div', {
                  key: `kp-${i}`, className: 'ds-math-line',
                }, h(MathText, { text: line })))))
          : null,
        detail.content.code
          ? h('pre', { className: 'ds-pre' }, detail.content.code)
          : null,
        detail.content.pitfalls.length
          ? h('div', { className: 'ds-grammar-section' },
              h('div', { className: 'ds-grammar-label' }, '易错点'),
              h('div', { className: 'ds-grammar-pitfalls' },
                ...detail.content.pitfalls.map((item, i) => h('div', {
                  key: `pf-${i}`, className: 'ds-grammar-pitfall',
                }, h(MathText, { text: item })))))
          : null,

        detail.quiz.length
          ? h('div', { className: 'ds-grammar-section' },
              h('div', { className: 'ds-grammar-label' }, `课后即时测（${detail.quiz.length} 题）`),
              ...detail.quiz.map((item, i) => {
                const grade = grades[i]
                return h('div', { key: `quiz-${i}`, className: 'ds-lesson-quiz' },
                  h('div', { className: 'ds-cdb-p' },
                    h('b', null, `${i + 1}. `),
                    h(MathText, { text: item.prompt })),
                  item.hint
                    ? h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: () => toggle(`q-${i}-hint`) },
                        revealed[`q-${i}-hint`] ? '收起提示' : '看提示')
                    : null,
                  revealed[`q-${i}-hint`] && item.hint
                    ? h('div', { className: 'ds-hint' }, '提示：', h(MathText, { text: item.hint }))
                    : null,
                  h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: () => toggle(`q-${i}-answer`) },
                    revealed[`q-${i}-answer`] ? '收起答案' : '先自己作答，再看答案'),
                  revealed[`q-${i}-answer`]
                    ? h('div', { className: 'ds-cdb-p' }, '答案：', h(MathText, { text: item.answer }))
                    : null,
                  h('div', { className: 'ds-row' },
                    h('span', { className: 'ds-hint' }, '对照答案自评：'),
                    h('button', {
                      type: 'button',
                      className: 'ds-type-chip' + (grade === true ? ' is-on' : ''),
                      onClick: () => gradeQuiz(i, true),
                    }, '会了'),
                    h('button', {
                      type: 'button',
                      className: 'ds-type-chip' + (grade === false ? ' is-on' : ''),
                      onClick: () => gradeQuiz(i, false),
                    }, '没会')))
              }))
          : null,

        h('div', { className: 'ds-session-actions' },
          h('button', {
            type: 'button', className: 'ds-btn', disabled: busy,
            onClick: finish,
          }, detail.progress?.done ? '重新提交本节结果' : '完成本节'),
          detail.next
            ? h('button', { type: 'button', className: 'ds-btn ds-btn2', disabled: busy, onClick: openNext },
                `下一节：${detail.next.title}`)
            : null,
          h('span', { className: 'ds-hint' },
            gradedAll ? '全部自评完成' : `已自评 ${grades.filter((row) => row === true || row === false).length}/${detail.quiz.length} 题`)))
    : h('div', { className: 'ds-card' },
        h('div', { className: 'ds-empty' }, '从上面的路线里选一节微课开始：课前诊断 → 正文 → 课后即时测。')))
}

function CBasicsView({ apiBase = `${API}/cdb`, labels = {} } = {}) {
  const L = {
outline: labels.outline || '本章知识框架',
examPoints: labels.examPoints || '常见考点',
knowledge: labels.knowledge || '知识点',
keypoints: labels.keypoints || '核心公式',
examples: labels.examples || '典型例题',
exercises: labels.exercises || '配套练习',
pitfalls: labels.pitfalls || '易错点',
  }
  const [chapters, setChapters] = useState([])
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useLastId(`cdb:${apiBase}`)
  const [chapter, setChapter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [revealed, setRevealed] = useState({})
  const toggleAnswer = (key) => setRevealed((prev) => ({ ...prev, [key]: !prev[key] }))
  // 微课入口：apiBase 尾段映射到书 id，支持微课的书才显示入口。
  const lessonBook = BOOK_BY_API_BASE[String(apiBase || '').split('/').pop()] || ''
  const [lessonOpen, setLessonOpen] = useState(false)

  const lengthOf = (value) => (Array.isArray(value) ? value.length : 0)
  const stats = chapter
? (chapter.sections || []).reduce((acc, section) => {
    acc.sections += 1
    acc.points += lengthOf(section.body) + lengthOf(section.knowledge) + lengthOf(section.keypoints)
    acc.knowledge += lengthOf(section.knowledge)
    acc.formulas += lengthOf(section.formulas) + lengthOf(section.keypoints)
    acc.examples += lengthOf(section.examples)
    acc.exercises += lengthOf(section.exercises)
    acc.pitfalls += lengthOf(section.pitfalls)
    acc.codes += section.code ? 1 : 0
    return acc
  }, { sections: 0, points: 0, knowledge: 0, formulas: 0, examples: 0, exercises: 0, pitfalls: 0, codes: 0 })
: null
  const tiles = stats
? [
    { key: 'sections', value: stats.sections, label: '小节' },
    { key: 'points', value: stats.points, label: '知识要点', brand: true },
    stats.knowledge ? { key: 'knowledge', value: stats.knowledge, label: L.knowledge } : null,
    stats.formulas ? { key: 'formulas', value: stats.formulas, label: L.keypoints } : null,
    stats.examples ? { key: 'examples', value: stats.examples, label: L.examples } : null,
    stats.exercises ? { key: 'exercises', value: stats.exercises, label: L.exercises } : null,
    stats.pitfalls ? { key: 'pitfalls', value: stats.pitfalls, label: L.pitfalls } : null,
    stats.codes ? { key: 'codes', value: stats.codes, label: '示例代码' } : null,
  ].filter(Boolean)
: []
  const chipsOf = (section) => [
lengthOf(section.body) ? ['要点', lengthOf(section.body)] : null,
lengthOf(section.knowledge) ? [L.knowledge, lengthOf(section.knowledge)] : null,
lengthOf(section.keypoints) || lengthOf(section.formulas)
  ? [L.keypoints, lengthOf(section.keypoints) + lengthOf(section.formulas)]
  : null,
lengthOf(section.examples) ? [L.examples, lengthOf(section.examples)] : null,
lengthOf(section.exercises) ? [L.exercises, lengthOf(section.exercises)] : null,
lengthOf(section.pitfalls) ? [L.pitfalls, lengthOf(section.pitfalls)] : null,
section.code ? ['代码', 0] : null,
  ].filter(Boolean)

  useEffect(() => {
let alive = true
const timer = setTimeout(() => {
  setLoading(true)
  jsonFetch(`${apiBase}/chapters?q=${encodeURIComponent(query)}`)
    .then((data) => {
      if (!alive) return
      const list = data.chapters || []
      setChapters(list)
      setActiveId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
      setErr('')
    })
    .catch((e) => { if (alive) setErr(`读取章节失败：${e.message}`) })
    .finally(() => { if (alive) setLoading(false) })
}, 180)
return () => { alive = false; clearTimeout(timer) }
  }, [query])

  useEffect(() => {
if (!activeId) { setChapter(null); return undefined }
let alive = true
jsonFetch(`${apiBase}/chapter?id=${encodeURIComponent(activeId)}`)
  .then((data) => { if (alive) { setChapter(data.chapter); setErr('') } })
  .catch((e) => { if (alive) setErr(`读取章节失败：${e.message}`) })
return () => { alive = false }
  }, [activeId])

  return h('div', { className: 'ds-col' },
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
lessonBook
  ? h('div', { className: 'ds-lesson-strip' },
      h('button', {
        type: 'button',
        className: 'ds-btn' + (lessonOpen ? ' ds-btn2' : ''),
        onClick: () => setLessonOpen((prev) => !prev),
      }, lessonOpen ? '退出微课' : '微课 · 每节 5-8 分钟'),
      h('span', { className: 'ds-hint' }, '课前诊断 → 正文 → 即时测，7 / 21 天路线图，完成状态由测验结果驱动'))
  : null,
lessonOpen && lessonBook
  ? h(LessonPlayer, { book: lessonBook, onExit: () => setLessonOpen(false) })
  : h('div', { className: 'ds-cdb' },
  h('div', { className: 'ds-card ds-cdb-list' },
    h('div', { className: 'ds-search' },
      h('input', {
        className: 'ds-input',
        value: query,
        placeholder: '搜索章节、知识点',
        onChange: (event) => setQuery(event.target.value),
      })),
    h('div', { className: 'ds-cdb-side' },
      loading && !chapters.length
        ? h('div', { className: 'ds-empty' }, '正在读取章节…')
        : chapters.length
          ? chapters.map((item) => h('button', {
              key: item.id,
              type: 'button',
              className: 'ds-cdb-item' + (item.id === activeId ? ' is-active' : ''),
              title: item.summary || item.title,
              onClick: () => setActiveId(item.id),
            },
              h('span', { className: 'ds-cdb-item-title' }, item.title),
              h('span', { className: 'ds-cdb-item-meta' },
                `${item.level} · ${item.sectionCount} 节`,
                item.pointCount ? ` · ${item.pointCount} 要点` : '')))
          : h('div', { className: 'ds-empty' }, '没有匹配的章节'))),
  h('div', { key: `chapter-${activeId || 'empty'}`, className: 'ds-card ds-cdb-body' },
    chapter
      ? [
          h('div', { key: 'head', className: 'ds-row' },
            h('h3', { className: 'ds-detail-title' }, chapter.title),
            h('span', { className: 'ds-badge' }, chapter.level)),
          h('p', { key: 'summary', className: 'ds-cdb-p' }, chapter.summary),
          tiles.length
            ? h('div', { key: 'overview', className: 'ds-cdb-overview' },
                ...tiles.map((tile) => h('div', {
                  key: tile.key,
                  className: 'ds-cdb-stat' + (tile.brand ? ' is-brand' : ''),
                },
                  h('b', null, String(tile.value)),
                  h('span', null, tile.label))))
            : null,
          chapter.outline?.length
            ? h('div', { key: 'outline', className: 'ds-grammar-section' },
                h('div', { className: 'ds-grammar-label' }, L.outline),
                ...chapter.outline.map((item, outlineIndex) => h('p', {
                  key: `outline-${outlineIndex}`,
                  className: 'ds-cdb-p',
                }, `${outlineIndex + 1}. ${item}`)))
            : null,
          chapter.examPoints?.length
            ? h('div', { key: 'exam-points', className: 'ds-grammar-section' },
                h('div', { className: 'ds-grammar-label' }, L.examPoints),
                h('div', { className: 'ds-grammar-pitfalls' },
                  ...chapter.examPoints.map((item, pointIndex) => h('div', {
                    key: `exam-point-${pointIndex}`,
                    className: 'ds-grammar-pitfall',
                  }, item))))
            : null,
          ...chapter.sections.map((section, index) => {
            const chips = chipsOf(section)
            return h('div', {
              key: `section-${index}`,
              className: 'ds-cdb-section',
            },
            h('div', { className: 'ds-cdb-h4row' },
              h('h4', { className: 'ds-cdb-h4' }, section.title),
              chips.length
                ? h('div', { className: 'ds-cdb-chips' },
                    ...chips.map(([label, value], chipIndex) => h('span', {
                      key: `chip-${chipIndex}`,
                      className: 'ds-cdb-chip',
                    }, label, value ? h('b', null, String(value)) : null)))
                : null),
            ...section.body.map((line, lineIndex) => h('p', {
              key: `line-${lineIndex}`,
              className: 'ds-cdb-p',
            }, h(MathText, { text: line }))),
            section.knowledge?.length
              ? h('div', { key: 'knowledge', className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, `${L.knowledge}（${section.knowledge.length} 条）`),
                  h('div', { className: 'ds-knowledge-list' },
                    ...section.knowledge.map((item, itemIndex) => h('div', {
                      key: `knowledge-${itemIndex}`,
                      className: 'ds-knowledge-item',
                    }, h(MathText, { text: item })))))
              : null,
            (section.keypoints || section.formulas)?.length
              ? h('div', { key: 'keypoints', className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, L.keypoints),
                  h('div', { className: 'ds-math-lines' },
                    (section.keypoints || section.formulas).map((line, lineIndex) => h('div', {
                      key: `formula-${lineIndex}`,
                      className: 'ds-math-line',
                    }, h(MathText, { text: line })))))
              : null,
            section.code ? h('pre', { key: 'code', className: 'ds-pre' }, section.code) : null,
            section.examples?.length
              ? h('div', { key: 'examples', className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, L.examples),
                  ...section.examples.map((example, exampleIndex) => h('div', {
                    key: `example-${exampleIndex}`,
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                      padding: '9px 11px',
                      borderRadius: '9px',
                      background: 'var(--ds-surface-2)',
                    },
                  },
                    h('p', { className: 'ds-cdb-p' },
                      `例 ${exampleIndex + 1}：`,
                      h(MathText, { text: example.question })),
                    ...(example.steps || []).map((step, stepIndex) => h('p', {
                      key: `step-${stepIndex}`,
                      className: 'ds-cdb-p',
                    }, `第 ${stepIndex + 1} 步：`, h(MathText, { text: step }))),
                    example.answer
                      ? h('p', { className: 'ds-cdb-p' }, '答案：', h(MathText, { text: example.answer }))
                      : null)))
              : null,
            section.exercises?.length
              ? h('div', { key: 'exercises', className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, `${L.exercises}（${section.exercises.length} 题）`),
                  ...section.exercises.map((exercise, exerciseIndex) => {
                    const answerKey = `${activeId}-${index}-${exerciseIndex}`
                    return h('div', {
                      key: `exercise-${exerciseIndex}`,
                      style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '5px',
                        padding: '9px 11px',
                        borderRadius: '9px',
                        background: 'var(--ds-surface-2)',
                      },
                    },
                      h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: '10px' } },
                        h('p', { className: 'ds-cdb-p', style: { flex: '1 1 auto', minWidth: 0 } },
                          `${exerciseIndex + 1}. [${exercise.level}] `,
                          h(MathText, { text: exercise.question })),
                        h('button', {
                          type: 'button',
                          className: 'ds-btn3',
                          onClick: () => toggleAnswer(answerKey),
                        }, revealed[answerKey] ? '收起答案' : '查看答案')),
                      exercise.hint
                        ? h('p', { className: 'ds-hint' }, '提示：', h(MathText, { text: exercise.hint }))
                        : null,
                      revealed[answerKey]
                        ? h('p', { className: 'ds-cdb-p' }, '答案：', h(MathText, { text: exercise.answer }))
                        : null,
                      revealed[answerKey] && exercise.analysis?.length
                        ? h('div', { className: 'ds-math-analysis' },
                            h('div', { className: 'ds-label' }, '详细解析'),
                            ...exercise.analysis.map((step, stepIndex) => h('div', {
                              key: `analysis-${stepIndex}`,
                              className: 'ds-math-step',
                            },
                              h('span', { className: 'ds-math-step-no' }, String(stepIndex + 1)),
                              h('span', { className: 'ds-math-step-text' }, h(MathText, { text: step })))))
                        : null)
                  }))
              : null,
            section.pitfalls?.length
              ? h('div', { key: 'pitfalls', className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, L.pitfalls),
                  h('div', { className: 'ds-grammar-pitfalls' },
                    ...section.pitfalls.map((item, pitIndex) => h('div', {
                      key: `pitfall-${pitIndex}`,
                      className: 'ds-grammar-pitfall',
                    }, item))))
              : null)
          }),
        ]
      : h('div', { className: 'ds-empty' }, '从左侧选择一个章节开始学习。'))))
}

function CProblemsView({ apiBase = `${API}/cdb` } = {}) {
  const [rows, setRows] = useState([])
  const [tags, setTags] = useState([])
  const [knowledgePoints, setKnowledgePoints] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [knowledge, setKnowledge] = useState('')
  const [tag, setTag] = useState('')
  const [filterMode, setFilterMode] = useState('')
  const [selectedId, setSelectedId] = useLastId(`cdb-problem:${apiBase}`)
  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')

  // 切换语言时清空筛选，避免把 C 的知识点 id 带到其他语言。
  useEffect(() => {
setKnowledge('')
setTag('')
setDifficulty('')
setFilterMode('')
setKnowledgePoints([])
setTags([])
setPage(1)
  }, [apiBase])

  useEffect(() => {
let alive = true
setLoading(true)
const params = new URLSearchParams({ page: String(page), pageSize: '200' })
if (query) params.set('q', query)
if (difficulty) params.set('difficulty', difficulty)
if (knowledge) params.set('knowledge', knowledge)
else if (tag) params.set('tag', tag)
jsonFetch(`${apiBase}/problems?${params.toString()}`)
  .then((data) => {
    if (!alive) return
    const list = data.problems || []
    setRows(list)
    setTags(data.tags || [])
    setKnowledgePoints(data.knowledgePoints || [])
    setTotal(data.total || 0)
    setPages(data.pages || 1)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setErr('')
  })
  .catch((e) => { if (alive) setErr(`读取题目失败：${e.message}`) })
  .finally(() => { if (alive) setLoading(false) })
return () => { alive = false }
  }, [query, difficulty, knowledge, tag, page])

  useEffect(() => {
if (!selectedId) { setProblem(null); return undefined }
let alive = true
jsonFetch(`${apiBase}/problem?id=${encodeURIComponent(selectedId)}`)
  .then((data) => { if (alive) { setProblem(data.problem); setErr('') } })
  .catch((e) => { if (alive) setErr(`读取题目失败：${e.message}`) })
return () => { alive = false }
  }, [selectedId])

  const applySearch = (event) => {
if (event) event.preventDefault()
setPage(1)
setQuery(queryInput.trim())
  }

  const chooseDifficulty = (value) => {
setPage(1)
setDifficulty(value)
  }

  const chooseKnowledge = (value) => {
setPage(1)
setKnowledge(value)
setTag('')
  }

  const chooseTag = (value) => {
setPage(1)
setKnowledge('')
setTag(value)
  }

  const resetFilters = () => {
setPage(1)
setKnowledge('')
setTag('')
setDifficulty('')
setFilterMode('')
  }

  const openKnowledgeFilter = () => {
setPage(1)
setDifficulty('')
setFilterMode('knowledge')
  }

  const openDifficultyFilter = () => {
setPage(1)
setKnowledge('')
setTag('')
setFilterMode('difficulty')
  }

  const patchProgress = async (patch) => {
if (!problem) return
setBusy('progress')
setErr('')
try {
  const data = await jsonFetch(`${apiBase}/problem/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: problem.id, ...patch }),
  })
  setProblem((prev) => (prev ? { ...prev, progress: data.progress } : prev))
  setRows((prev) => prev.map((item) => (
    item.id === problem.id ? { ...item, progress: data.progress } : item
  )))
} catch (e) {
  setErr(`更新进度失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const done = problem?.progress?.status === 'done'
  const starred = problem?.progress?.star === true

  return h('div', { className: 'ds-col' },
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
h('div', { className: 'ds-row' },
  h('form', { className: 'ds-search', onSubmit: applySearch },
    h('input', {
      className: 'ds-input',
      value: queryInput,
      placeholder: '搜索题目、知识点',
      onChange: (event) => setQueryInput(event.target.value),
    })),
  h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: applySearch }, '搜索'),
  h('span', { className: 'ds-hint' }, `共 ${total} 题 · 左侧列表可滚动`),
  h(CDBPager, { page, pages, onPage: setPage })),
h('div', { className: 'ds-chipbar' + (filterMode === 'knowledge' ? ' is-wrap' : '') },
  h('button', {
    key: 'all',
    type: 'button',
    className: 'ds-chip' + (!knowledge && !tag && !difficulty ? ' is-on' : ''),
    onClick: resetFilters,
  }, '全部'),
  filterMode === 'knowledge'
    ? knowledgePoints.length
      ? knowledgePoints.map((item) => h('button', {
          key: `kp-${item.id}`,
          type: 'button',
          className: 'ds-chip' + (knowledge === item.id ? ' is-on' : ''),
          title: `${item.title} · ${item.count} 道题`,
          onClick: () => chooseKnowledge(item.id),
        }, item.name))
      : tags.map((item) => h('button', {
          key: `tag-${item.name}`,
          type: 'button',
          className: 'ds-chip' + (tag === item.name ? ' is-on' : ''),
          title: `${item.count} 道题`,
          onClick: () => chooseTag(item.name),
        }, item.name))
    : filterMode === 'difficulty'
      ? C_DIFFICULTIES.slice(1).map((item) => h('button', {
          key: `diff-${item}`,
          type: 'button',
          className: 'ds-chip' + (difficulty === item ? ' is-on' : ''),
          onClick: () => chooseDifficulty(item),
        }, item))
      : [
          h('button', {
            key: 'open-knowledge',
            type: 'button',
            className: 'ds-chip',
            onClick: openKnowledgeFilter,
          }, '知识点'),
          h('button', {
            key: 'open-difficulty',
            type: 'button',
            className: 'ds-chip',
            onClick: openDifficultyFilter,
          }, '难度'),
        ]),
h('div', { className: 'ds-cdb' },
  h('div', { className: 'ds-card ds-cdb-list' },
    h('div', { className: 'ds-cdb-side' },
      loading && !rows.length
        ? h('div', { className: 'ds-empty' }, '正在读取题目…')
        : rows.length
          ? rows.map((item) => h('button', {
              key: item.id,
              type: 'button',
              className: 'ds-cdb-item' + (item.id === selectedId ? ' is-active' : ''),
              onClick: () => setSelectedId(item.id),
            },
              h('span', { className: 'ds-row' },
                h('span', { className: 'ds-cdb-item-title' }, item.title),
                h('span', { className: 'ds-spacer' }),
                item.progress?.status === 'done' ? h('span', { className: 'ds-status is-mastered' }, '已做') : null),
              h('span', { className: 'ds-cdb-item-meta' },
                `${item.difficulty}${item.knowledgeName
                      ? ' · ' + item.knowledgeName
                  : item.tags?.length ? ' · ' + item.tags.join(' / ') : ''}`)))
          : h('div', { className: 'ds-empty' }, '没有匹配的题目'))),
  h('div', { key: `problem-${selectedId || 'empty'}`, className: 'ds-card ds-cdb-body' },
    problem
      ? [
          h('div', { key: 'head', className: 'ds-row' },
            h('h3', { className: 'ds-detail-title' }, problem.title),
            h('span', { className: 'ds-cdb-diff' }, problem.difficulty),
            h('span', { className: 'ds-spacer' }),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              disabled: busy === 'progress',
              onClick: () => patchProgress({ status: done ? 'todo' : 'done' }),
            }, done ? '标记未做' : '标记已做'),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              disabled: busy === 'progress',
              onClick: () => patchProgress({ star: !starred }),
            }, starred ? '取消收藏' : '收藏')),
          problem.knowledgeName
            ? h('div', { key: 'knowledge', className: 'ds-cdb-tags' },
                h('span', { className: 'ds-cdb-tag' }, `知识点：${problem.knowledgeName}`))
            : problem.tags?.length
              ? h('div', { key: 'tags', className: 'ds-cdb-tags' },
                  problem.tags.map((tag) => h('span', { key: tag, className: 'ds-cdb-tag' }, tag)))
              : null,
          h('p', { key: 'statement', className: 'ds-cdb-p' }, problem.statement),
          h('div', { key: 'io', className: 'ds-two-col' },
            h('div', { className: 'ds-card' },
              h('div', { className: 'ds-card-title' }, '输入'),
              h('p', { className: 'ds-cdb-p' }, problem.input)),
            h('div', { className: 'ds-card' },
              h('div', { className: 'ds-card-title' }, '输出'),
              h('p', { className: 'ds-cdb-p' }, problem.output))),
          problem.sample?.length
            ? h('div', { key: 'sample' },
                h('div', { className: 'ds-label', style: { marginBottom: '4px' } }, '样例'),
                h('pre', { className: 'ds-pre' }, problem.sample.join('\n')))
            : null,
          problem.hint
            ? h('div', { key: 'hint', className: 'ds-msg' }, `提示：${problem.hint}`)
            : null,
          h('div', { key: 'code' },
            h('div', { className: 'ds-label', style: { marginBottom: '4px' } }, '参考代码'),
            h('pre', { className: 'ds-pre' }, problem.code)),
          problem.explain?.length
            ? h('div', { key: 'explain' },
                h('div', { className: 'ds-label', style: { marginBottom: '4px' } }, '解析'),
                ...problem.explain.map((line, index) => h('p', {
                  key: index,
                  className: 'ds-cdb-p',
                }, line)))
            : null,
        ]
      : h('div', { className: 'ds-empty' }, '从左侧选择一道题目。'))))
}

function CLibraryView({ apiBase = `${API}/cdb`, noun = '库函数', groupNoun = '头文件', searchPlaceholder = '搜索函数名、原型或说明' } = {}) {
  const [headers, setHeaders] = useState([])
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [header, setHeader] = useState('')
  const [selected, setSelected] = useState(null)
  const [fn, setFn] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
let alive = true
jsonFetch(`${apiBase}/headers`)
  .then((data) => { if (alive) setHeaders(data.headers || []) })
  .catch((e) => { if (alive) setErr(`读取${groupNoun}失败：${e.message}`) })
return () => { alive = false }
  }, [])

  useEffect(() => {
// 未展开分组且无搜索词时不拉取函数列表，左侧只展示目录。
if (!query && !header) {
  setRows([])
  setTotal(0)
  setPages(1)
  setSelected(null)
  setFn(null)
  setLoading(false)
  return undefined
}
let alive = true
setLoading(true)
const params = new URLSearchParams({ page: String(page), pageSize: '100' })
if (query) params.set('q', query)
if (header) params.set('header', header)
jsonFetch(`${apiBase}/functions?${params.toString()}`)
  .then((data) => {
    if (!alive) return
    const list = data.functions || []
    setRows(list)
    setTotal(data.total || 0)
    setPages(data.pages || 1)
    setSelected((prev) => (list.some((item) => item.name === prev?.name && item.headerId === prev?.headerId)
      ? prev : (list[0] || null)))
    setErr('')
  })
  .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
  .finally(() => { if (alive) setLoading(false) })
return () => { alive = false }
  }, [query, header, page])

  useEffect(() => {
if (!selected?.name) { setFn(null); return undefined }
let alive = true
jsonFetch(`${apiBase}/function?name=${encodeURIComponent(selected.name)}&header=${encodeURIComponent(selected.headerId)}`)
  .then((data) => { if (alive) { setFn(data.function); setErr('') } })
  .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
return () => { alive = false }
  }, [selected?.name, selected?.headerId])

  const applySearch = (event) => {
if (event) event.preventDefault()
setPage(1)
setQuery(queryInput.trim())
  }

  // 点击目录分组：展开该分组（其他分组自动隐藏），再次点击收起。
  const toggleGroup = (id) => {
setPage(1)
setHeader((prev) => (prev === id ? '' : id))
  }

  // 速查条目按 groupNoun（头文件 / 分类）分组展示，保持数据中的原始顺序。
  const groups = []
  const groupIndex = new Map()
  for (const item of rows) {
let group = groupIndex.get(item.headerId)
if (!group) {
  group = {
    id: item.headerId,
    name: item.headerName,
    items: [],
    summary: headers.find((header) => header.id === item.headerId)?.summary || '',
  }
  groupIndex.set(item.headerId, group)
  groups.push(group)
}
group.items.push(item)
  }

  const searching = Boolean(query)
  const directory = !searching
  const itemsByGroup = new Map()
  for (const item of rows) {
if (!itemsByGroup.has(item.headerId)) itemsByGroup.set(item.headerId, [])
itemsByGroup.get(item.headerId).push(item)
  }
  const displayTotal = directory && !header
? headers.reduce((sum, item) => sum + (item.count || 0), 0)
: total

  const renderItem = (item) => h('button', {
key: `${item.headerId}:${item.name}`,
type: 'button',
className: 'ds-cdb-item' + (selected?.name === item.name && selected?.headerId === item.headerId ? ' is-active' : ''),
onClick: () => setSelected(item),
  },
h('span', { className: 'ds-cdb-item-title' }, item.name),
h('span', { className: 'ds-cdb-item-meta' }, item.desc))

  return h('div', { className: 'ds-col' },
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
h('div', { className: 'ds-row' },
  h('form', { className: 'ds-search', onSubmit: applySearch },
    h('input', {
      className: 'ds-input',
      value: queryInput,
      placeholder: searchPlaceholder,
      onChange: (event) => setQueryInput(event.target.value),
    })),
  h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: applySearch }, '搜索'),
  h('span', { className: 'ds-hint' }, `共 ${displayTotal} 个条目`)),
h('div', { className: 'ds-cdb' },
  h('div', { className: 'ds-card ds-cdb-list' },
    h('div', { className: 'ds-cdb-side' },
      directory
        ? headers.map((hdr) => {
            const open = header === hdr.id
            const items = itemsByGroup.get(hdr.id) || []
            return h('div', { key: hdr.id, className: 'ds-cdb-group' },
              h('button', {
                type: 'button',
                className: 'ds-cdb-dir-head' + (open ? ' is-open' : ''),
                onClick: () => toggleGroup(hdr.id),
                title: hdr.summary || '',
              },
                h('span', { className: 'ds-cdb-group-name' }, hdr.name),
                h('span', { className: 'ds-cdb-group-line' }),
                h('span', { className: 'ds-cdb-group-count' }, `${hdr.count} 个`)),
              open ? items.map(renderItem) : null)
          })
        : loading && !rows.length
          ? h('div', { className: 'ds-empty' }, `正在读取${noun}…`)
          : rows.length
            ? groups.map((group) => h('div', { key: group.id, className: 'ds-cdb-group' },
                h('div', { className: 'ds-cdb-group-head', title: group.summary },
                  h('span', { className: 'ds-cdb-group-name' }, group.name),
                  h('span', { className: 'ds-cdb-group-line' }),
                  h('span', { className: 'ds-cdb-group-count' }, `${group.items.length} 个`)),
                group.items.map(renderItem)))
            : h('div', { className: 'ds-empty' }, `没有匹配的${noun}`))),
  h('div', { key: `fn-${selected?.headerId || ''}-${selected?.name || 'empty'}`, className: 'ds-card ds-cdb-body' },
    fn
      ? [
          h('div', { key: 'head', className: 'ds-row' },
            h('h3', { className: 'ds-detail-title' }, fn.name),
            h('span', { className: 'ds-badge' }, fn.headerName),
            h('span', { className: 'ds-cdb-tag' }, fn.category)),
          h('pre', { key: 'proto', className: 'ds-cdb-proto' }, fn.prototype),
          h('p', { key: 'desc', className: 'ds-cdb-p' }, fn.desc),
          h('div', { key: 'params', className: 'ds-cdb-section' },
            h('h4', { className: 'ds-cdb-h4' }, '参数'),
            h('p', { className: 'ds-cdb-p' }, fn.params)),
          h('div', { key: 'returns', className: 'ds-cdb-section' },
            h('h4', { className: 'ds-cdb-h4' }, '返回值'),
            h('p', { className: 'ds-cdb-p' }, fn.returns)),
          fn.example
            ? h('div', { key: 'example', className: 'ds-cdb-section' },
                h('h4', { className: 'ds-cdb-h4' }, '示例'),
                h('pre', { className: 'ds-pre' }, fn.example))
            : null,
          fn.notes
            ? h('div', { key: 'notes', className: 'ds-cdb-section' },
                h('h4', { className: 'ds-cdb-h4' }, '易错点'),
                h('p', { className: 'ds-cdb-p' }, fn.notes))
            : null,
        ]
      : h('div', { className: 'ds-empty' }, `从左侧选择一个${noun}。`))),
h(CDBPager, { page, pages, onPage: setPage }))
}

const C_PANEL = {
  title: 'C 语言学习内容',
  tabs: C_TABS,
  moduleMap: C_MODULE_TAB,
  apiBase: `${API}/cdb`,
  noun: '库函数',
  groupNoun: '头文件',
}
const CPP_PANEL = {
  title: 'C++ 学习内容',
  tabs: CPP_TABS,
  moduleMap: CPP_MODULE_TAB,
  apiBase: `${API}/cppdb`,
  noun: '标准库条目',
  groupNoun: '分类',
  searchPlaceholder: '搜索条目名、原型或说明',
}
const PY_PANEL = {
  title: 'Python 学习内容',
  tabs: PY_TABS,
  moduleMap: PY_MODULE_TAB,
  apiBase: `${API}/pydb`,
  noun: '标准库条目',
  groupNoun: '分类',
  searchPlaceholder: '搜索条目名、原型或说明',
}
const JAVA_PANEL = {
  title: 'Java 学习内容',
  tabs: JAVA_TABS,
  moduleMap: JAVA_MODULE_TAB,
  apiBase: `${API}/javadb`,
  noun: '标准库条目',
  groupNoun: '分类',
  searchPlaceholder: '搜索条目名、原型或说明',
}
const GO_PANEL = {
  title: 'Go 学习内容',
  tabs: GO_TABS,
  moduleMap: GO_MODULE_TAB,
  apiBase: `${API}/godb`,
  noun: '标准库条目',
  groupNoun: '分类',
  searchPlaceholder: '搜索条目名、原型或说明',
}
const MYSQL_PANEL = {
  title: 'MySQL 学习内容',
  tabs: MYSQL_TABS,
  moduleMap: MYSQL_MODULE_TAB,
  apiBase: `${API}/mysqldb`,
  noun: '语法条目',
  groupNoun: '分类',
  searchPlaceholder: '搜索语法、函数或说明',
}
const HTML_PANEL = {
  title: 'HTML 学习内容',
  tabs: HTML_TABS,
  moduleMap: HTML_MODULE_TAB,
  apiBase: `${API}/htmldb`,
  noun: '标签与属性',
  groupNoun: '分类',
  searchPlaceholder: '搜索标签、属性或说明',
}
const CSS_PANEL = {
  title: 'CSS 学习内容',
  tabs: CSS_TABS,
  moduleMap: CSS_MODULE_TAB,
  apiBase: `${API}/cssdb`,
  noun: '属性与规则',
  groupNoun: '分类',
  searchPlaceholder: '搜索属性、规则或说明',
}

function CLanguagePanel(props) {
  useStyleOnce()
  const config = props?.config || C_PANEL
  const { tabs, moduleMap, apiBase, noun, groupNoun, searchPlaceholder, title } = config
  const initial = props?.initialTab || moduleMap[props?.moduleId] || 'basics'
  const [tab, setTab] = useState(tabs.some((item) => item.id === initial) ? initial : 'basics')
  return h('div', { className: 'ds-col' },
h('div', { className: 'ds-row' },
  h('div', { className: 'ds-card-title' }, title),
  h('span', { className: 'ds-hint' }, '选择一个子模块')),
h('div', { className: 'ds-cdb-tabs', role: 'tablist' },
  tabs.map((item) => h('button', {
    key: item.id,
    type: 'button',
    role: 'tab',
    'aria-selected': tab === item.id,
    className: 'ds-cdb-tab' + (tab === item.id ? ' is-active' : ''),
    onClick: () => setTab(item.id),
  },
    h('span', { className: 'ds-cdb-tab-title' }, item.label),
    h('span', { className: 'ds-cdb-tab-hint' }, item.hint)))),
tab === 'basics'
  ? h(CBasicsView, { apiBase })
  : tab === 'problems'
    ? h(CProblemsView, { apiBase })
    : h(CLibraryView, { apiBase, noun, groupNoun, searchPlaceholder }))
}

function CppLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: CPP_PANEL })
}

function PyLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: PY_PANEL })
}

function JavaLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: JAVA_PANEL })
}

function GoLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: GO_PANEL })
}

function MysqlLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: MYSQL_PANEL })
}

function HtmlLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: HTML_PANEL })
}

function CssLanguagePanel(props) {
  return h(CLanguagePanel, { ...props, config: CSS_PANEL })
}

/* ── 编程语言模块：进入后先选择具体语言 ───────────────────────────── */
// 语言条目与 lib/core/subjects.js 的注册表保持同源，这里只负责展示与跳转。
const PROGRAMMING_LANGS = [
  { id: 'c-lang', name: 'C 语言', short: 'C', sub: '系统学习 · 题目练习 · 库函数汇总' },
  { id: 'cpp-lang', name: 'C++', short: 'C++', sub: '系统学习 · 题目练习 · 标准库速查' },
  { id: 'py-lang', name: 'Python', short: 'Py', sub: '系统学习 · 题目练习 · 标准库速查' },
  { id: 'java-lang', name: 'Java', short: 'Java', sub: '系统学习 · 题目练习 · 标准库速查' },
  { id: 'go-lang', name: 'Go', short: 'Go', sub: '系统学习 · 题目练习 · 标准库速查' },
  { id: 'mysql', name: 'MySQL', short: 'My', sub: '系统学习 · SQL 练习 · 语法速查' },
  { id: 'html', name: 'HTML', short: 'H', sub: '系统学习 · HTML 练习 · 标签速查' },
  { id: 'css', name: 'CSS', short: 'CS', sub: '系统学习 · CSS 练习 · 属性速查' },
]
const PROGRAMMING_LANG_BY_ID = new Map(PROGRAMMING_LANGS.map((lang) => [lang.id, lang]))

function ProgrammingLanguagePanel(props) {
  useStyleOnce()
  return h('div', { className: 'ds-col' },
h('div', { className: 'ds-row' },
  h('div', { className: 'ds-card-title' }, '编程语言'),
  h('span', { className: 'ds-hint' }, '选择一门语言进入学习')),
h('div', { className: 'ds-grid' },
  PROGRAMMING_LANGS.map((lang) => h('button', {
    key: lang.id,
    type: 'button',
    className: 'ds-module',
    style: accentStyle(lang.id),
    onClick: () => props?.onOpen?.(lang.id),
    title: `${lang.name}学习内容`,
  },
    h('div', { className: 'ds-module-head' },
      h('span', { className: 'ds-badge-big' }, lang.short),
      h('span', { className: 'ds-module-name' }, lang.name),
      h('span', { className: 'ds-spacer' }),
      h('span', { className: 'ds-count' }, '3 个子模块')),
    h('div', { className: 'ds-module-intro' },
      `${lang.name}学习内容，内部细分为系统学习、题目练习与速查子模块。`),
    h('div', { className: 'ds-hint' }, lang.sub),
    h('div', { className: 'ds-meta' }, `进入${lang.name}学习 →`)))))
}

export {
  BOOK_BY_API_BASE,
  CBasicsView,
  CLanguagePanel,
  CLibraryView,
  CPP_MODULE_TAB,
  CPP_PANEL,
  CPP_TABS,
  CProblemsView,
  CSS_MODULE_TAB,
  CSS_PANEL,
  CSS_TABS,
  C_DIFFICULTIES,
  C_MODULE_TAB,
  C_PANEL,
  C_TABS,
  CppLanguagePanel,
  CssLanguagePanel,
  GO_MODULE_TAB,
  GO_PANEL,
  GO_TABS,
  GoLanguagePanel,
  HTML_MODULE_TAB,
  HTML_PANEL,
  HTML_TABS,
  HtmlLanguagePanel,
  JAVA_MODULE_TAB,
  JAVA_PANEL,
  JAVA_TABS,
  JavaLanguagePanel,
  LessonPlayer,
  MYSQL_MODULE_TAB,
  MYSQL_PANEL,
  MYSQL_TABS,
  MysqlLanguagePanel,
  PROGRAMMING_LANGS,
  PROGRAMMING_LANG_BY_ID,
  PY_MODULE_TAB,
  PY_PANEL,
  PY_TABS,
  ProgrammingLanguagePanel,
  PyLanguagePanel,
  _MATH_MODULE_TAB,
}
