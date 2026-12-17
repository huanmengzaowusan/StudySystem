/**
 * 高等数学 / 线性代数面板
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { CBasicsView } from './computer.js'
import { CDBPager, MathText } from './math-text.js'
import { h, useEffect, useState } from './react.js'
import { API, jsonFetch, useLastId, useStyleOnce } from './shared.js'

const MATH_LEVELS = ['', '基础', '提高', '综合']
const MATH_STATUS = [
  { id: '', label: '全部' },
  { id: 'todo', label: '未做' },
  { id: 'done', label: '已做' },
  { id: 'starred', label: '收藏' },
]

function MathProblemsView({ apiBase = `${API}/mathdb`, noun = '习题' } = {}) {
  const [rows, setRows] = useState([])
  const [stats, setStats] = useState(null)
  const [facets, setFacets] = useState({ chapters: [], levels: [], types: [] })
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [chapter, setChapter] = useState('')
  const [level, setLevel] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useLastId(`math-problem:${apiBase}`)
  const [problem, setProblem] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
let alive = true
setLoading(true)
const params = new URLSearchParams({ page: String(page), pageSize: '20' })
if (query) params.set('q', query)
if (chapter) params.set('chapter', chapter)
if (level) params.set('level', level)
if (type) params.set('type', type)
if (status) params.set('status', status)
jsonFetch(`${apiBase}/problems?${params.toString()}`)
  .then((data) => {
    if (!alive) return
    const list = data.problems || []
    setRows(list)
    setStats(data.stats || null)
    setFacets(data.facets || { chapters: [], levels: [], types: [] })
    setTotal(data.total || 0)
    setPages(data.pages || 1)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setErr('')
  })
  .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
  .finally(() => { if (alive) setLoading(false) })
return () => { alive = false }
  }, [query, chapter, level, type, status, page, apiBase])

  useEffect(() => {
if (!selectedId) { setProblem(null); return undefined }
let alive = true
setShowHint(false)
setShowAnswer(false)
jsonFetch(`${apiBase}/problem?id=${encodeURIComponent(selectedId)}`)
  .then((data) => { if (alive) { setProblem(data.problem); setErr('') } })
  .catch((e) => { if (alive) setErr(`读取${noun}失败：${e.message}`) })
return () => { alive = false }
  }, [selectedId, apiBase])

  const applySearch = (event) => {
if (event) event.preventDefault()
setPage(1)
setQuery(queryInput.trim())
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
  if (data.stats) setStats(data.stats)
} catch (e) {
  setErr(`更新进度失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const index = rows.findIndex((item) => item.id === selectedId)
  const done = problem?.progress?.status === 'done'
  const starred = problem?.progress?.star === true
  const percent = stats?.total ? Math.round((stats.done / stats.total) * 100) : 0

  return h('div', { className: 'ds-col' },
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
h('div', { className: 'ds-math-prob-head' },
  h('div', { className: 'ds-row' },
    h('form', { className: 'ds-search', onSubmit: applySearch },
      h('input', {
        className: 'ds-input',
        value: queryInput,
        placeholder: '搜索题目、知识点或来源',
        onChange: (event) => setQueryInput(event.target.value),
      })),
    h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: applySearch }, '搜索'),
    h('span', { className: 'ds-hint' }, `共 ${total} 题 · 左侧列表可滚动`),
    h('span', { className: 'ds-spacer' }),
    stats ? h('span', { className: 'ds-hint' }, `已做 ${stats.done} / ${stats.total} 题`) : null,
    h(CDBPager, { page, pages, onPage: setPage })),
  stats
    ? h('div', {
        className: 'ds-math-task-progress ds-math-prob-progress',
        role: 'progressbar',
        'aria-valuemin': 0,
        'aria-valuemax': stats.total,
        'aria-valuenow': stats.done,
      }, h('i', {
        className: stats.done === stats.total ? 'is-done' : '',
        style: { width: `${percent}%` },
      }))
    : null),
h('div', { className: 'ds-math-filters' },
  h('select', {
    className: 'ds-select',
    value: chapter,
    onChange: (event) => { setPage(1); setChapter(event.target.value) },
  },
    h('option', { value: '' }, '全部章节'),
    (facets.chapters || []).map((item) => h('option', {
      key: item.id,
      value: item.id,
    }, `${item.title}（${item.total}）`))),
  h('select', {
    className: 'ds-select',
    value: type,
    onChange: (event) => { setPage(1); setType(event.target.value) },
  },
    h('option', { value: '' }, '全部题型'),
    (facets.types || []).map((item) => h('option', {
      key: item.name,
      value: item.name,
    }, `${item.name}（${item.count}）`))),
  h('div', { className: 'ds-chipbar is-wrap' },
    MATH_LEVELS.map((item) => h('button', {
      key: item || 'all',
      type: 'button',
      className: 'ds-chip' + (level === item ? ' is-on' : ''),
      onClick: () => { setPage(1); setLevel(item) },
    }, item || '全部难度')),
    h('span', { className: 'ds-math-chip-sep', 'aria-hidden': true }),
    MATH_STATUS.map((item) => h('button', {
      key: 'status-' + (item.id || 'all'),
      type: 'button',
      className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
      onClick: () => { setPage(1); setStatus(item.id) },
    }, item.label)))),
h('div', { className: 'ds-cdb' },
  h('div', { className: 'ds-card ds-cdb-list' },
    h('div', { className: 'ds-cdb-side' },
      loading && !rows.length
        ? h('div', { className: 'ds-empty' }, `正在读取${noun}…`)
        : rows.length
          ? rows.map((item) => h('button', {
              key: item.id,
              type: 'button',
              className: 'ds-cdb-item ds-math-prob-item' + (item.id === selectedId ? ' is-active' : ''),
              onClick: () => setSelectedId(item.id),
            },
              h('span', { className: 'ds-math-prob-item-top' },
                h('span', { className: 'ds-math-level' }, item.level),
                h('span', { className: 'ds-cdb-tag' }, item.type),
                item.progress?.star ? h('span', { className: 'ds-math-star', title: '已收藏' }, '★') : null,
                h('span', { className: 'ds-spacer' }),
                item.progress?.status === 'done'
                  ? h('span', { className: 'ds-status is-mastered' }, '已做')
                  : null),
              h('span', { className: 'ds-math-prob-item-q', style: { display: 'block', whiteSpace: 'normal' } }, h(MathText, { text: item.question })),
              h('span', { className: 'ds-cdb-item-meta' },
                `${item.chapterTitle}${item.sectionTitle ? ' · ' + item.sectionTitle : ''}`)))
          : h('div', { className: 'ds-empty' }, '没有匹配的习题'))),
  h('div', { key: `problem-${selectedId || 'empty'}`, className: 'ds-card ds-cdb-body ds-math-prob-detail' },
    problem
      ? [
          h('div', { key: 'head', className: 'ds-row' },
            h('span', { className: 'ds-math-level' }, problem.level),
            h('span', { className: 'ds-cdb-tag' }, problem.type),
            h('span', { className: 'ds-hint ds-math-prob-source' },
              `${problem.chapterTitle}${problem.sectionTitle ? ' · ' + problem.sectionTitle : ''}`),
            h('span', { className: 'ds-spacer' }),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              disabled: index <= 0,
              onClick: () => setSelectedId(rows[index - 1].id),
            }, '上一题'),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              disabled: index < 0 || index >= rows.length - 1,
              onClick: () => setSelectedId(rows[index + 1].id),
            }, '下一题')),
          h('p', { key: 'question', className: 'ds-math-prob-question', style: { whiteSpace: 'normal' } }, h(MathText, { text: problem.question })),
          h('div', { key: 'actions', className: 'ds-row' },
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              onClick: () => setShowHint((value) => !value),
            }, showHint ? '收起提示' : '查看提示'),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              onClick: () => setShowAnswer((value) => !value),
            }, showAnswer ? '收起答案' : '查看答案'),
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
          showHint && problem.hint
            ? h('div', { key: 'hint', className: 'ds-msg' }, '提示：', h(MathText, { text: problem.hint }))
            : null,
          showAnswer
            ? h('div', { key: 'answer', className: 'ds-math-answer' },
                h('div', { className: 'ds-label' }, '答案'),
                h('p', { className: 'ds-cdb-p' }, h(MathText, { text: problem.answer })))
            : null,
          showAnswer && problem.analysis?.length
            ? h('div', { key: 'analysis', className: 'ds-math-analysis' },
                h('div', { className: 'ds-label' }, '详细解析'),
                ...problem.analysis.map((step, stepIndex) => h('div', {
                  key: `analysis-${stepIndex}`,
                  className: 'ds-math-step',
                },
                  h('span', { className: 'ds-math-step-no' }, String(stepIndex + 1)),
                  h('span', { className: 'ds-math-step-text' }, h(MathText, { text: step })))))
            : null,
          problem.tags?.length
            ? h('div', { key: 'tags', className: 'ds-cdb-tags' },
                problem.tags.map((tag) => h('span', { key: tag, className: 'ds-cdb-tag' }, tag)))
            : null,
          h('p', { key: 'source', className: 'ds-hint' }, `来源：${problem.source}`),
        ]
      : h('div', { className: 'ds-empty' }, `从左侧选择一道${noun}。`))))
}

function MathPanel({
  moduleId = 'higher-math',
  apiBase = `${API}/mathdb`,
  title = '高等数学系统学习',
  hint = '知识框架 · 配套练习',
  problemApiBase = '',
  problemHint = '',
  labels = {},
} = {}) {
  useStyleOnce()
  const [tab, setTab] = useState('basics')
  const basics = h(CBasicsView, { apiBase, labels })

  return h('div', { className: 'ds-col' },
h('div', { className: 'ds-row' },
  h('div', { className: 'ds-card-title' }, title),
  h('span', { className: 'ds-hint' }, tab === 'problems' ? (problemHint || hint) : hint),
  problemApiBase ? h('span', { className: 'ds-spacer' }) : null,
  problemApiBase
    ? h('div', { className: 'ds-math-tabs', role: 'tablist' },
        [{ id: 'basics', label: '系统学习' }, { id: 'problems', label: '习题' }].map((item) => h('button', {
          key: item.id,
          type: 'button',
          role: 'tab',
          'aria-selected': tab === item.id,
          className: 'ds-math-tab' + (tab === item.id ? ' is-active' : ''),
          onClick: () => setTab(item.id),
        }, item.label)))
    : null),
problemApiBase && tab === 'problems'
  ? h(MathProblemsView, { apiBase: problemApiBase, noun: '习题' })
  : basics)
}

function HigherMathPanel() {
  return h(MathPanel, {
apiBase: `${API}/mathdb`,
title: '高等数学系统学习',
hint: '公式速查 · 配套练习',
problemApiBase: `${API}/mathdb`,
problemHint: '章节练习 + 教材参考题',
  })
}

function LinearAlgebraPanel() {
  return h(MathPanel, {
apiBase: `${API}/lineardb`,
title: '线性代数系统学习',
hint: '知识框架 · 配套练习',
problemApiBase: `${API}/lineardb`,
problemHint: '章节练习 + 教材参考题',
  })
}

export {
  HigherMathPanel,
  LinearAlgebraPanel,
  MATH_LEVELS,
  MATH_STATUS,
  MathPanel,
  MathProblemsView,
}
