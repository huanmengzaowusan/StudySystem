/**
 * 英语阅读库
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { ScoreTrend } from './app.js'
import { h, useEffect, useState } from './react.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, jsonFetch, useLastId, useListShortcuts, useStyleOnce } from './shared.js'

/* ── 阅读学习面板：等级 / 难度 / 题型 → 文章 → 题目 ───────────────── */

const READING_LEVEL_COLORS = {
  cet4: '#10b981',
  cet6: '#6366f1',
  kaoyan: '#f59e0b',
}

function ReadingPanel() {
  useStyleOnce()
  const [catalog, setCatalog] = useState(null)
  const [stats, setStats] = useState(null)
  const [passages, setPassages] = useState([])
  const [total, setTotal] = useState(0)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('')
  const [type, setType] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useLastId('reading')
  const [passage, setPassage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingPassage, setLoadingPassage] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [fontSize, setFontSize] = useState('normal')

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2400)
return () => clearTimeout(timer)
  }, [msg])

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/reading/stats`)
    if (!alive) return
    setCatalog(data.catalog)
    setStats(data.stats)
  } catch (e) {
    if (alive) setErr(`读取阅读数据库失败：${e.message}`)
  }
})()
return () => { alive = false }
  }, [])

  useEffect(() => {
let alive = true
setLoading(true)
setErr('')
;(async () => {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (level) params.set('level', level)
  if (type) params.set('type', type)
  if (difficulty) params.set('difficulty', difficulty)
  if (status) params.set('status', status)
  params.set('pageSize', '200')
  try {
    const data = await jsonFetch(`${API}/reading/passages?${params.toString()}`)
    if (!alive) return
    const list = data.passages || []
    setCatalog(data.catalog)
    setPassages(list)
    setTotal(data.total || 0)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setLoading(false)
  } catch (e) {
    if (alive) { setErr(`读取阅读文章失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [query, level, type, difficulty, status, reloadKey])

  useEffect(() => {
setAnswers({})
setSubmitted(false)
setErr('')
if (!selectedId) {
  setPassage(null)
  setLoadingPassage(false)
  return undefined
}
let alive = true
setLoadingPassage(true)
setPassage(null)
;(async () => {
  try {
    const data = await jsonFetch(`${API}/reading/passage?id=${encodeURIComponent(selectedId)}`)
    if (!alive) return
    setPassage(data.passage)
    setLoadingPassage(false)
  } catch (e) {
    if (alive) { setErr(`读取阅读文章失败：${e.message}`); setLoadingPassage(false) }
  }
})()
return () => { alive = false }
  }, [selectedId])

  const applySearch = (event) => {
if (event) event.preventDefault()
setQuery(queryInput.trim())
  }

  const patchPassage = async (id, patch, quiet = false) => {
setBusy(id)
setErr('')
try {
  const data = await jsonFetch(`${API}/reading/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, ...patch }),
  })
  setStats(data.stats)
  setPassages((list) => list.map((item) => (
    item.id === id
      ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore }
      : item
  )))
  setPassage((current) => (
    current && current.id === id ? { ...current, progress: data.progress } : current
  ))
  setReloadKey((value) => value + 1)
  if (!quiet) {
    setMsg(patch.star !== undefined
      ? (patch.star ? '已收藏' : '已取消收藏')
      : patch.score !== undefined ? '答题分数已保存' : '学习状态已更新')
  }
  return data
} catch (e) {
  setErr(`更新阅读状态失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const submitQuiz = async () => {
if (!passage?.questions?.length) return
const totalQuestions = passage.questions.length
if (Object.keys(answers).length < totalQuestions) {
  setMsg(`还有 ${totalQuestions - Object.keys(answers).length} 道题没有作答`)
  return
}
// 判分下沉服务端：后端比对答案、算分并写进度，前端只渲染结果。
setBusy(passage.id)
setErr('')
try {
  const data = await jsonFetch(`${API}/reading/grade`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: passage.id, answers }),
  })
  setSubmitted(true)
  setStats(data.stats)
  setPassages((list) => list.map((item) => (
    item.id === passage.id
      ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore }
      : item
  )))
  setPassage((current) => (
    current && current.id === passage.id ? { ...current, progress: data.progress } : current
  ))
  setReloadKey((value) => value + 1)
  setMsg(`本次得分 ${data.score} 分（答对 ${data.correctCount} / ${data.total}）`)
} catch (e) {
  setErr(`提交作答失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const retryQuiz = () => {
setAnswers({})
setSubmitted(false)
  }

  // 键盘快捷键：← / → 在文章列表里切换上一篇 / 下一篇（与背单词模块一致）。
  useListShortcuts({ items: passages, selectedId, onSelect: setSelectedId, disabled: Boolean(busy) })

  const levelColor = (id) => READING_LEVEL_COLORS[id] || 'var(--ds-brand)'
  const selectedStatus = passage?.progress?.status || 'new'
  const selectedStar = passage?.progress?.star === true
  const questions = passage?.questions || []
  const questionCount = questions.length
  const answeredCount = Object.keys(answers).length
  const correctCount = submitted
? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0)
: 0
  const scorePct = submitted && questionCount ? Math.round((correctCount / questionCount) * 100) : 0
  const accentStyle = { '--read-accent': levelColor(passage?.level) }

  return h('div', { className: 'ds-col' },
stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '文章 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '题目 ', h('b', null, stats.questions)),
      h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
      h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
      h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
      h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
      h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)))
  : null,

msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

h('div', { className: 'ds-read' },
  h('div', { className: 'ds-card ds-read-list' },
    h('div', { className: 'ds-row' },
      h('div', { className: 'ds-card-title' }, '阅读文章'),
      h('span', { className: 'ds-badge' }, `${total} 篇`),
      h('span', { className: 'ds-spacer' }),
      loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
      h('span', { className: 'ds-hint' }, `${catalog?.questionTotal || 0} 道题`)),

    h('form', { className: 'ds-row', onSubmit: applySearch },
      h('div', { className: 'ds-search' },
        h('svg', {
          className: 'ds-search-icon',
          width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
        },
          h('circle', { cx: 11, cy: 11, r: 7, stroke: 'currentColor', strokeWidth: 2 }),
          h('path', { d: 'M16.5 16.5 21 21', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
        h('input', {
          className: 'ds-input',
          type: 'search',
          placeholder: '搜索标题、话题、原文或解析',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索阅读文章',
        })),
      h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
      query ? h('button', {
        className: 'ds-btn ds-btn2',
        type: 'button',
        onClick: () => { setQuery(''); setQueryInput('') },
      }, '清除') : null),

    h('div', { className: 'ds-read-filters' },
      h('div', { className: 'ds-read-filter' },
        h('span', { className: 'ds-read-filter-label' }, '英语等级'),
        h('div', { className: 'ds-chipbar is-wrap' },
          h('button', {
            type: 'button',
            className: 'ds-chip' + (!level ? ' is-on' : ''),
            onClick: () => setLevel(''),
          }, '全部'),
          (catalog?.levels || []).map((item) =>
            h('button', {
              key: item.id,
              type: 'button',
              className: 'ds-chip' + (level === item.id ? ' is-on' : ''),
              title: item.description || '',
              onClick: () => setLevel(item.id),
            }, `${item.name} ${item.count}`)))),

      h('div', { className: 'ds-read-filter' },
        h('span', { className: 'ds-read-filter-label' }, '难度'),
        h('div', { className: 'ds-chipbar is-wrap' },
          h('button', {
            type: 'button',
            className: 'ds-chip' + (!difficulty ? ' is-on' : ''),
            onClick: () => setDifficulty(''),
          }, '全部'),
          ['简单', '中等', '困难'].map((item) =>
            h('button', {
              key: item,
              type: 'button',
              className: 'ds-chip' + (difficulty === item ? ' is-on' : ''),
              onClick: () => setDifficulty(item),
            }, item)))),

      h('div', { className: 'ds-read-filter' },
        h('span', { className: 'ds-read-filter-label' }, '题型'),
        h('div', { className: 'ds-chipbar is-wrap' },
          h('button', {
            type: 'button',
            className: 'ds-chip' + (!type ? ' is-on' : ''),
            onClick: () => setType(''),
          }, '全部'),
          (catalog?.types || []).map((item) =>
            h('button', {
              key: item.id,
              type: 'button',
              className: 'ds-chip' + (type === item.id ? ' is-on' : ''),
              title: item.description || '',
              onClick: () => setType(item.id),
            }, `${item.name} ${item.count}`)))),

      h('div', { className: 'ds-read-filter' },
        h('span', { className: 'ds-read-filter-label' }, '学习状态'),
        h('div', { className: 'ds-chipbar is-wrap' },
          STATUS_FILTERS.map((item) =>
            h('button', {
              key: item.id || 'all',
              type: 'button',
              className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
              onClick: () => setStatus(item.id),
            }, item.label))))),

    loading && !passages.length
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取阅读数据库' },
          [0, 1, 2, 3, 4, 5].map((item) =>
            h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
      : passages.length
        ? h('div', { className: 'ds-read-scroll' },
            passages.map((item) =>
              h('div', { key: item.id, className: 'ds-word-row ds-read-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-read-item' + (selectedId === item.id ? ' is-active' : ''),
                  style: { '--item-accent': levelColor(item.level) },
                  onClick: () => setSelectedId(item.id),
                  title: item.title,
                },
                  h('div', { className: 'ds-read-item-top' },
                    h('span', { className: 'ds-read-item-title' }, item.title),
                    Number.isFinite(item.lastScore)
                      ? h('span', { className: 'ds-badge' }, `${item.lastScore} 分`)
                      : null),
                  h('div', { className: 'ds-read-item-sub' },
                    h('span', { className: 'ds-read-lv is-' + item.level }, item.levelName),
                    h('span', { className: 'ds-read-pill is-diff-' + item.difficulty }, item.difficulty),
                    h('span', { className: 'ds-read-pill is-type' }, item.typeName),
                    h('span', null, `${item.wordCount} 词 · ${item.questionCount} 题`),
                    item.star ? h('span', { className: 'ds-read-date' }, '★') : null)),
                h('button', {
                  type: 'button',
                  className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                  title: item.star ? '取消收藏' : '收藏',
                  'aria-label': item.star ? '取消收藏' : '收藏',
                  disabled: Boolean(busy),
                  onClick: () => patchPassage(item.id, { star: !item.star }, true),
                }, item.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' }, '没有匹配的阅读文章')),

  h('div', { className: 'ds-card ds-read-detail', style: accentStyle },
    passage
      ? h('div', { className: 'ds-col' },
          h('div', { className: 'ds-read-head' },
            h('div', { className: 'ds-read-kicker' }, `READING · ${passage.levelName}`),
            h('div', { className: 'ds-row' },
              h('h3', { className: 'ds-read-title' }, passage.title),
              h('span', { className: 'ds-spacer' }),
              h('button', {
                type: 'button',
                className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchPassage(passage.id, { star: !selectedStar }),
              }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
            h('div', { className: 'ds-read-meta' },
              h('span', { className: 'ds-read-lv is-' + passage.level }, passage.levelName),
              h('span', { className: 'ds-read-pill is-diff-' + passage.difficulty }, passage.difficulty),
              h('span', { className: 'ds-read-pill is-type' }, passage.typeName),
              h('span', { className: 'ds-read-topic' }, passage.topic)),
            h('div', { className: 'ds-read-tools' },
              h('span', { className: 'ds-hint' },
                `${passage.wordCount} 词 · 建议 ${passage.suggestedMinutes} 分钟 · ${passage.questionCount} 题 · ${passage.source}`),
              h('span', { className: 'ds-spacer' }),
              h('span', { className: 'ds-hint' }, '字号'),
              [['small', '小'], ['normal', '中'], ['large', '大']].map(([id, label]) =>
                h('button', {
                  key: id,
                  type: 'button',
                  className: 'ds-chip' + (fontSize === id ? ' is-on' : ''),
                  onClick: () => setFontSize(id),
                }, label)))),

          h('div', { className: 'ds-read-body' + (fontSize === 'normal' ? '' : ' is-' + fontSize) },
            passage.paragraphs.map((text, index) =>
              h('p', { key: index, className: 'ds-read-para' },
                h('span', { className: 'ds-read-pnum' }, String(index + 1)),
                text))),

          h('div', { className: 'ds-read-section' },
            h('div', { className: 'ds-read-label' },
              'QUESTIONS',
              h('b', null, `${questionCount} 题`),
              h('span', { className: 'ds-spacer' }),
              h('span', { className: 'ds-hint' },
                submitted ? `答对 ${correctCount} / ${questionCount}` : `已答 ${answeredCount} / ${questionCount}`)),
            submitted
              ? h('div', { className: 'ds-read-scorecard' },
                  h('div', {
                    className: 'ds-read-ring',
                    style: { background: `conic-gradient(${levelColor(passage.level)} ${scorePct * 3.6}deg, var(--ds-line) 0)` },
                  },
                    h('div', { className: 'ds-read-ring-inner' },
                      h('b', null, scorePct),
                      h('span', null, '分'))),
                  h('div', { className: 'ds-read-score-text' },
                    h('b', null, scorePct >= 60 ? '这篇完成得不错' : '再看一遍关键句'),
                    h('span', { className: 'ds-hint' }, `答对 ${correctCount} / ${questionCount}，分数已写入阅读进度`),
                    h('button', { type: 'button', className: 'ds-btn3', onClick: retryQuiz }, '重做本篇')))
              : null,
            h('div', { className: 'ds-read-quiz' },
              questions.map((question, qIndex) => {
                const picked = answers[qIndex]
                const right = submitted && picked === question.answer
                return h('div', {
                  key: question.id || qIndex,
                  className: 'ds-read-q' + (submitted ? (right ? ' is-right' : ' is-wrong') : ''),
                },
                  h('div', { className: 'ds-read-q-head' },
                    h('span', { className: 'ds-read-q-num' }, String(qIndex + 1)),
                    h('span', { className: 'ds-read-q-stem' }, question.stem),
                    h('span', { className: 'ds-read-pill is-type' }, question.typeName)),
                  question.options.map((option, oIndex) => {
                    const chosen = picked === oIndex
                    let cls = 'ds-read-opt'
                    if (!submitted && chosen) cls += ' is-picked'
                    if (submitted && oIndex === question.answer) cls += ' is-right'
                    else if (submitted && chosen) cls += ' is-wrong'
                    return h('button', {
                      key: oIndex,
                      type: 'button',
                      className: cls,
                      disabled: submitted,
                      onClick: () => setAnswers((current) => ({ ...current, [qIndex]: oIndex })),
                    },
                      h('span', { className: 'ds-read-opt-key' }, String.fromCharCode(65 + oIndex)),
                      h('span', null, option + (submitted && oIndex === question.answer ? '  ✓' : '')))
                  }),
                  submitted && question.explain
                    ? h('div', { className: 'ds-read-explain' }, question.explain)
                    : null)
              })),
            submitted
              ? null
              : h('div', { className: 'ds-row' },
                  h('button', {
                    type: 'button',
                    className: 'ds-btn',
                    disabled: Boolean(busy),
                    onClick: submitQuiz,
                  }, '提交答案'),
                  h('span', { className: 'ds-hint' }, '提交后显示逐题解析，分数自动保存'))),

          passage.vocab.length
            ? h('div', { className: 'ds-read-section' },
                h('div', { className: 'ds-read-label' }, 'VOCABULARY'),
                h('div', { className: 'ds-read-vocab' },
                  passage.vocab.map((entry, index) =>
                    h('span', { key: index, className: 'ds-read-vocab-chip' },
                      h('b', null, entry.w),
                      h('span', null, entry.zh)))))
            : null,

          passage.tips.length
            ? h('div', { className: 'ds-read-section' },
                h('div', { className: 'ds-read-label' }, 'READING TIPS'),
                h('div', { className: 'ds-read-tips' },
                  passage.tips.map((tip, index) =>
                    h('div', { key: index, className: 'ds-read-tip' }, tip))))
            : null,

          h('div', { className: 'ds-actions' },
            h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
            STATUS_ACTIONS.map((item) =>
              h('button', {
                key: item.id,
                type: 'button',
                className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchPassage(passage.id, { status: item.id }),
              }, item.label))),

          h('div', { className: 'ds-meta' },
            `${passage.levelName} · ${passage.difficulty} · ${passage.typeName}${passage.progress.attempts ? ` · 已答 ${passage.progress.attempts} 次` : ''}${Number.isFinite(passage.progress.lastScore) ? ` · 最近 ${passage.progress.lastScore} 分` : ''}`,
            h(ScoreTrend, { history: passage.progress.history })))
      : h('div', { className: 'ds-insert' },
          h('div', { className: 'ds-insert-mark' }, '读'),
          h('div', { className: 'ds-insert-title' },
            loadingPassage ? '正在读取文章…' : '选一篇文章开始'),
          h('div', { className: 'ds-insert-text' },
            '先限时通读，再定位题干证据；提交后逐题查看解析与同义替换。'))),

h('div', { className: 'ds-hint' },
  '全部文章为原创模拟，按四级 / 六级 / 考研三档难度分级，并标注主旨、细节、推理、词义、态度与结构六类题型。'),
h('div', { className: 'ds-hint' },
  '阅读时可用字号切换调整版面；答题分数只统计真实提交的篇目，并计入阅读平均分。'),
  ))
}

export {
  READING_LEVEL_COLORS,
  ReadingPanel,
}
