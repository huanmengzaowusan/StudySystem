/**
 * 英语套题库
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { ScoreTrend } from './app.js'
import { h, useEffect, useState } from './react.js'
import { READING_LEVEL_COLORS } from './reading.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, jsonFetch, useLastId, useListShortcuts, useStyleOnce } from './shared.js'

/* ── 英语套题：写作 + 阅读 + 翻译 ─────────────────────────────────── */

const PAPER_KIND_LABELS = { mock: '原创模拟', real: '真题', custom: '导入' }

function paperKindLabel(kind) {
  return PAPER_KIND_LABELS[kind] || String(kind || '套题')
}

function formatClock(totalSeconds) {
  const value = Math.max(0, Math.trunc(Number(totalSeconds) || 0))
  const mm = String(Math.floor(value / 60)).padStart(2, '0')
  const ss = String(value % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function PapersPanel() {
  useStyleOnce()
  const [catalog, setCatalog] = useState(null)
  const [stats, setStats] = useState(null)
  const [papers, setPapers] = useState([])
  const [total, setTotal] = useState(0)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useLastId('papers')
  const [paper, setPaper] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingPaper, setLoadingPaper] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const [timerOn, setTimerOn] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [showSample, setShowSample] = useState({})
  const [fontSize, setFontSize] = useState('normal')

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2800)
return () => clearTimeout(timer)
  }, [msg])

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/papers/stats`)
    if (!alive) return
    setCatalog(data.catalog)
    setStats(data.stats)
  } catch (e) {
    if (alive) setErr(`读取套题库失败：${e.message}`)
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
  if (category) params.set('category', category)
  if (status) params.set('status', status)
  params.set('pageSize', '200')
  try {
    const data = await jsonFetch(`${API}/papers/list?${params.toString()}`)
    if (!alive) return
    const list = data.papers || []
    setCatalog(data.catalog)
    setPapers(list)
    setTotal(data.total || 0)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setLoading(false)
  } catch (e) {
    if (alive) { setErr(`读取套题列表失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [query, category, status, reloadKey])

  useEffect(() => {
setAnswers({})
setSubmitted(false)
setShowSample({})
setTimerOn(false)
setElapsed(0)
setErr('')
if (!selectedId) {
  setPaper(null)
  setLoadingPaper(false)
  return undefined
}
let alive = true
setLoadingPaper(true)
setPaper(null)
;(async () => {
  try {
    const data = await jsonFetch(`${API}/papers/paper?id=${encodeURIComponent(selectedId)}`)
    if (!alive) return
    setPaper(data.paper)
    setRemaining(Math.max(1, Number(data.paper.duration) || 80) * 60)
    setLoadingPaper(false)
  } catch (e) {
    if (alive) { setErr(`读取套题失败：${e.message}`); setLoadingPaper(false) }
  }
})()
return () => { alive = false }
  }, [selectedId])

  useEffect(() => {
if (!timerOn) return undefined
const timer = setInterval(() => {
  setElapsed((value) => value + 1)
  setRemaining((value) => Math.max(0, value - 1))
}, 1000)
return () => clearInterval(timer)
  }, [timerOn])

  useEffect(() => {
if (timerOn && remaining <= 0) setTimerOn(false)
  }, [timerOn, remaining])

  const applySearch = (event) => {
if (event) event.preventDefault()
setQuery(queryInput.trim())
  }

  const patchPaper = async (id, patch, quiet = false) => {
setBusy(id)
setErr('')
try {
  const data = await jsonFetch(`${API}/papers/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, ...patch }),
  })
  setStats(data.stats)
  setPapers((list) => list.map((item) => (
    item.id === id
      ? {
          ...item,
          status: data.progress.status,
          star: data.progress.star,
          lastScore: data.progress.lastScore,
          bestScore: data.progress.bestScore,
          attempts: data.progress.attempts,
        }
      : item
  )))
  setPaper((current) => (
    current && current.id === id ? { ...current, progress: data.progress } : current
  ))
  setReloadKey((value) => value + 1)
  if (!quiet) {
    setMsg(patch.star !== undefined
      ? (patch.star ? '已收藏' : '已取消收藏')
      : patch.score !== undefined ? '套题成绩已保存' : '学习状态已更新')
  }
  return data
} catch (e) {
  setErr(`更新套题状态失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const paperPassages = paper?.reading?.passages || []
  const questionRows = []
  paperPassages.forEach((passage) => {
passage.questions.forEach((question, qIndex) => {
  questionRows.push({ passage, question, qIndex, key: `${passage.id}:${question.id}` })
})
  })
  const questionNumber = new Map(questionRows.map((row, index) => [row.key, index + 1]))
  const questionCount = questionRows.length
  const answeredCount = questionRows.filter((row) => answers[row.key] !== undefined).length
  const correctCount = submitted
? questionRows.reduce((sum, row) => sum + (answers[row.key] === row.question.answer ? 1 : 0), 0)
: 0
  const scorePct = submitted && questionCount ? Math.round((correctCount / questionCount) * 100) : 0
  const categoryColor = (id) => READING_LEVEL_COLORS[id] || 'var(--ds-brand)'
  const accentStyle = { '--read-accent': categoryColor(paper?.category) }
  const selectedStar = paper?.progress?.star === true
  const selectedStatus = paper?.progress?.status || 'new'

  // 键盘快捷键：← / → 在套题列表里切换上一套 / 下一套（与背单词模块一致）。
  useListShortcuts({ items: papers, selectedId, onSelect: setSelectedId, disabled: Boolean(busy) })

  const clockText = formatClock(remaining)
  const totalSeconds = Math.max(1, Number(paper?.duration) || 80) * 60

  const toggleSample = (key) => {
setShowSample((current) => ({ ...current, [key]: !current[key] }))
  }

  const startTimer = () => {
if (!paper) return
if (remaining <= 0) {
  setRemaining(totalSeconds)
  setElapsed(0)
}
setTimerOn(true)
  }

  const pauseTimer = () => setTimerOn(false)

  const resetTimer = () => {
setTimerOn(false)
setRemaining(totalSeconds)
setElapsed(0)
  }

  const submitPaper = async () => {
if (!paper || !questionCount) return
if (answeredCount < questionCount) {
  setMsg(`还有 ${questionCount - answeredCount} 道题没有作答`)
  return
}
// 判分下沉服务端：按「文章id:题目id」比对答案、算分并写进度（含用时）。
setBusy(paper.id)
setErr('')
try {
  const data = await jsonFetch(`${API}/papers/grade`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: paper.id, answers, duration: elapsed }),
  })
  setTimerOn(false)
  setSubmitted(true)
  setStats(data.stats)
  setPapers((list) => list.map((item) => (
    item.id === paper.id
      ? {
          ...item,
          status: data.progress.status,
          star: data.progress.star,
          lastScore: data.progress.lastScore,
          bestScore: data.progress.bestScore,
          attempts: data.progress.attempts,
        }
      : item
  )))
  setPaper((current) => (
    current && current.id === paper.id ? { ...current, progress: data.progress } : current
  ))
  setReloadKey((value) => value + 1)
  setMsg(`本次得分 ${data.score} 分（答对 ${data.correctCount} / ${data.total}），用时 ${formatClock(elapsed)}`)
} catch (e) {
  setErr(`提交套题失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const retryPaper = () => {
setAnswers({})
setSubmitted(false)
setShowSample({})
  }

  const paperMeta = (item) => {
const parts = []
if (item.year) parts.push(`${item.year} 年${item.month ? ` ${item.month} 月` : ''}`)
parts.push(paperKindLabel(item.kind))
return parts.join(' · ')
  }

  return h('div', { className: 'ds-col' },
stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '套题 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '题目 ', h('b', null, stats.questions)),
      h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
      h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
      h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
      h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
      h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)),
      h('span', { className: 'ds-stat' }, '最好成绩 ', h('b', null, stats.bestScore || 0)))
  : null,

msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

h('div', { className: 'ds-paper' },
  h('div', { className: 'ds-card ds-paper-list' },
    h('div', { className: 'ds-row' },
      h('div', { className: 'ds-card-title' }, '套题库'),
      h('span', { className: 'ds-badge' }, `${total} 套`),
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
          placeholder: '搜索套题、原文、题干或解析',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索套题',
        })),
      h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
      query ? h('button', {
        className: 'ds-btn ds-btn2',
        type: 'button',
        onClick: () => { setQuery(''); setQueryInput('') },
      }, '清除') : null),

    h('div', { className: 'ds-read-filters' },
      h('div', { className: 'ds-read-filter' },
        h('span', { className: 'ds-read-filter-label' }, '套题分类'),
        h('div', { className: 'ds-chipbar is-wrap' },
          h('button', {
            type: 'button',
            className: 'ds-chip' + (!category ? ' is-on' : ''),
            onClick: () => setCategory(''),
          }, '全部'),
          (catalog?.categories || []).map((item) =>
            h('button', {
              key: item.id,
              type: 'button',
              className: 'ds-chip' + (category === item.id ? ' is-on' : ''),
              title: item.description || '',
              onClick: () => setCategory(item.id),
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

    loading && !papers.length
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取套题库' },
          [0, 1, 2, 3, 4].map((item) =>
            h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
      : papers.length
        ? h('div', { className: 'ds-paper-scroll' },
            papers.map((item) =>
              h('div', { key: item.id, className: 'ds-word-row ds-read-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-read-item' + (selectedId === item.id ? ' is-active' : ''),
                  style: { '--item-accent': categoryColor(item.category) },
                  onClick: () => setSelectedId(item.id),
                  title: item.title,
                },
                  h('div', { className: 'ds-read-item-top' },
                    h('span', { className: 'ds-read-item-title' }, item.title),
                    item.bestScore !== null
                      ? h('span', { className: 'ds-badge' }, `${item.bestScore} 分`)
                      : null),
                  h('div', { className: 'ds-read-item-sub' },
                    h('span', { className: 'ds-read-lv is-' + item.category }, item.categoryName),
                    h('span', { className: 'ds-read-pill is-type' }, paperKindLabel(item.kind)),
                    h('span', null, `${item.passageCount} 篇 · ${item.questionCount} 题`),
                    h('span', null, `${item.duration} 分钟`),
                    item.star ? h('span', { className: 'ds-read-date' }, '★') : null)),
                h('button', {
                  type: 'button',
                  className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                  title: item.star ? '取消收藏' : '收藏',
                  'aria-label': item.star ? '取消收藏' : '收藏',
                  disabled: Boolean(busy),
                  onClick: () => patchPaper(item.id, { star: !item.star }, true),
                }, item.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' }, '没有匹配的套题'),

    catalog?.custom?.error
      ? h('div', { className: 'ds-err' }, `自定义套题文件有误：${catalog.custom.error}`)
      : null,
    catalog?.custom?.count
      ? h('div', { className: 'ds-paper-note' }, `已导入 ${catalog.custom.count} 套自定义套题：${catalog.custom.path}`)
      : null,
    catalog?.notice
      ? h('div', { className: 'ds-paper-note' }, catalog.notice)
      : null),

  h('div', { className: 'ds-card ds-read-detail ds-paper-detail', style: accentStyle },
    paper
      ? h('div', { className: 'ds-col' },
          h('div', { className: 'ds-read-head' },
            h('div', { className: 'ds-read-kicker' }, `PAPER · ${paper.categoryName}`),
            h('div', { className: 'ds-row' },
              h('h3', { className: 'ds-read-title' }, paper.title),
              h('span', { className: 'ds-spacer' }),
              h('button', {
                type: 'button',
                className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchPaper(paper.id, { star: !selectedStar }),
              }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
            h('div', { className: 'ds-read-meta' },
              h('span', { className: 'ds-read-lv is-' + paper.category }, paper.categoryName),
              h('span', { className: 'ds-read-pill is-type' }, paperKindLabel(paper.kind)),
              paper.year
                ? h('span', { className: 'ds-read-pill' }, `${paper.year} 年${paper.month ? ` ${paper.month} 月` : ''}`)
                : null,
              h('span', { className: 'ds-read-topic' }, paper.subtitle || paper.description)),
            h('div', { className: 'ds-read-tools' },
              h('span', { className: 'ds-hint' },
                `${paper.passageCount} 篇 · ${paper.questionCount} 题 · 建议 ${paper.duration} 分钟 · ${paper.source}`),
              h('span', { className: 'ds-spacer' }),
              h('span', { className: 'ds-hint' }, '字号'),
              [['small', '小'], ['normal', '中'], ['large', '大']].map(([id, label]) =>
                h('button', {
                  key: id,
                  type: 'button',
                  className: 'ds-chip' + (fontSize === id ? ' is-on' : ''),
                  onClick: () => setFontSize(id),
                }, label)))),

          h('div', { className: 'ds-paper-timerbar' },
            h('span', { className: 'ds-paper-clock' + (remaining <= 300 ? ' is-warn' : '') }, clockText),
            h('span', { className: 'ds-paper-timer-hint' },
              timerOn ? `计时中 · 已用 ${formatClock(elapsed)}` : (remaining <= 0 ? '时间到，可继续作答或重开计时' : '尚未开始计时')),
            h('span', { className: 'ds-spacer' }),
            timerOn
              ? h('button', { type: 'button', className: 'ds-btn3', onClick: pauseTimer }, '暂停')
              : h('button', { type: 'button', className: 'ds-btn3', onClick: startTimer }, remaining <= 0 ? '重新计时' : '开始计时'),
            h('button', { type: 'button', className: 'ds-btn3', onClick: resetTimer }, '重置'),
            h('span', { className: 'ds-paper-timer-hint' },
              `写作 ${paper.writing?.minutes || 30} 分 · 阅读 ${paper.reading?.minutes || 40} 分 · 翻译 ${paper.translation?.minutes || 10} 分`)),

          paper.writing
            ? h('div', { className: 'ds-paper-section' },
                h('div', { className: 'ds-paper-section-head' },
                  h('span', { className: 'ds-paper-section-title' }, 'WRITING 写作'),
                  h('span', { className: 'ds-paper-section-meta' }, `${paper.writing.minutes} 分钟`),
                  h('span', { className: 'ds-spacer' }),
                  paper.writing.sample
                    ? h('button', {
                        type: 'button',
                        className: 'ds-btn3',
                        onClick: () => toggleSample('writing'),
                      }, showSample.writing ? '收起范文' : '查看参考范文')
                    : null),
                h('div', { className: 'ds-paper-prompt' }, paper.writing.prompt),
                showSample.writing && paper.writing.sample
                  ? h('div', { className: 'ds-paper-sample' }, paper.writing.sample)
                  : null,
                paper.writing.tips.length
                  ? h('div', { className: 'ds-read-tips' },
                      paper.writing.tips.map((tip, index) =>
                        h('div', { key: index, className: 'ds-read-tip' }, tip)))
                  : null)
            : null,

          h('div', { className: 'ds-read-section' },
            h('div', { className: 'ds-read-label' },
              'READING',
              h('b', null, `${questionCount} 题`),
              h('span', { className: 'ds-spacer' }),
              h('span', { className: 'ds-hint' },
                submitted ? `答对 ${correctCount} / ${questionCount}` : `已答 ${answeredCount} / ${questionCount}`)),
            h('div', { className: 'ds-paper-nav' },
              paperPassages.map((passage, index) =>
                h('span', { key: passage.id, className: 'ds-chip' }, `阅读 ${index + 1}`))),
            paperPassages.map((passage, pIndex) =>
              h('div', { key: passage.id, className: 'ds-paper-passage' },
                h('div', { className: 'ds-paper-passage-title' },
                  `Passage ${pIndex + 1} · ${passage.title}`,
                  h('span', null, `${passage.wordCount} 词 · ${passage.questionCount} 题`)),
                h('div', { className: 'ds-paper-passage-body' + (fontSize === 'normal' ? '' : ' is-' + fontSize) },
                  passage.paragraphs.map((text, index) =>
                    h('p', { key: index, className: 'ds-read-para' },
                      h('span', { className: 'ds-read-pnum' }, String(index + 1)),
                      text))),
                h('div', { className: 'ds-read-quiz' },
                  passage.questions.map((question) => {
                    const key = `${passage.id}:${question.id}`
                    const picked = answers[key]
                    const right = submitted && picked === question.answer
                    return h('div', {
                      key,
                      className: 'ds-read-q' + (submitted ? (right ? ' is-right' : ' is-wrong') : ''),
                    },
                      h('div', { className: 'ds-read-q-head' },
                        h('span', { className: 'ds-read-q-num' }, String(questionNumber.get(key))),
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
                          onClick: () => setAnswers((current) => ({ ...current, [key]: oIndex })),
                        },
                          h('span', { className: 'ds-read-opt-key' }, String.fromCharCode(65 + oIndex)),
                          h('span', null, option + (submitted && oIndex === question.answer ? '  ✓' : '')))
                      }),
                      submitted && question.explain
                        ? h('div', { className: 'ds-read-explain' }, question.explain)
                        : null)
                  }))))),

          submitted
            ? h('div', { className: 'ds-read-scorecard' },
                h('div', {
                  className: 'ds-read-ring',
                  style: { background: `conic-gradient(${categoryColor(paper.category)} ${scorePct * 3.6}deg, var(--ds-line) 0)` },
                },
                  h('div', { className: 'ds-read-ring-inner' },
                    h('b', null, scorePct),
                    h('span', null, '分'))),
                h('div', { className: 'ds-read-score-text' },
                  h('b', null, scorePct >= 60 ? '整套完成得不错' : '复盘错题再练一遍'),
                  h('span', { className: 'ds-hint' },
                    `答对 ${correctCount} / ${questionCount}，用时 ${formatClock(elapsed)}，分数已写入套题进度`),
                  h('div', { className: 'ds-paper-breakdown' },
                    paperPassages.map((passage) => {
                      const total = passage.questions.length
                      const right = passage.questions.reduce((sum, question) => (
                        sum + (answers[`${passage.id}:${question.id}`] === question.answer ? 1 : 0)
                      ), 0)
                      return h('div', { key: passage.id },
                        `${passage.title}：答对 `, h('b', null, `${right} / ${total}`))
                    })),
                  h('button', { type: 'button', className: 'ds-btn3', onClick: retryPaper }, '重做本套')))
            : h('div', { className: 'ds-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-btn',
                  disabled: Boolean(busy),
                  onClick: submitPaper,
                }, '提交整套答案'),
                h('span', { className: 'ds-hint' },
                  '阅读题自动评分；写作与翻译对照参考范文自查')),

          paper.translation
            ? h('div', { className: 'ds-paper-section' },
                h('div', { className: 'ds-paper-section-head' },
                  h('span', { className: 'ds-paper-section-title' }, 'TRANSLATION 翻译'),
                  h('span', { className: 'ds-paper-section-meta' }, `${paper.translation.minutes} 分钟`),
                  h('span', { className: 'ds-spacer' }),
                  paper.translation.reference
                    ? h('button', {
                        type: 'button',
                        className: 'ds-btn3',
                        onClick: () => toggleSample('translation'),
                      }, showSample.translation ? '收起参考译文' : '查看参考译文')
                    : null),
                h('div', { className: 'ds-paper-prompt' }, paper.translation.prompt),
                showSample.translation && paper.translation.reference
                  ? h('div', { className: 'ds-paper-sample' }, paper.translation.reference)
                  : null,
                paper.translation.tips.length
                  ? h('div', { className: 'ds-read-tips' },
                      paper.translation.tips.map((tip, index) =>
                        h('div', { key: index, className: 'ds-read-tip' }, tip)))
                  : null)
            : null,

          h('div', { className: 'ds-actions' },
            h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
            STATUS_ACTIONS.map((item) =>
              h('button', {
                key: item.id,
                type: 'button',
                className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchPaper(paper.id, { status: item.id }),
              }, item.label))),

          h('div', { className: 'ds-meta' },
            `${paper.categoryName} · ${paperMeta(paper)}${paper.progress.attempts ? ` · 已练 ${paper.progress.attempts} 次` : ''}${paper.progress.bestScore !== null ? ` · 最好 ${paper.progress.bestScore} 分` : ''}`,
            h(ScoreTrend, { history: paper.progress.history })))
      : h('div', { className: 'ds-insert' },
          h('div', { className: 'ds-insert-mark' }, '套'),
          h('div', { className: 'ds-insert-title' },
            loadingPaper ? '正在读取套题…' : '选一套题开始'),
          h('div', { className: 'ds-insert-text' },
            '先开始计时，按写作 → 阅读 → 翻译的顺序完成；提交后查看整卷得分与逐题解析。')))),

h('div', { className: 'ds-hint' },
  '整套练习按四级 / 六级 / 考研分类，每套含写作、3 篇阅读（12 道题）和翻译；阅读题自动评分，写作与翻译提供参考范文。'),
h('div', { className: 'ds-hint' },
  '内置套题为原创模拟；历年真题原文受版权保护，如需练习自己合法获取的真题，可用 paper-import 导入本地 JSON。'),
  )
}

export {
  PAPER_KIND_LABELS,
  PapersPanel,
  formatClock,
  paperKindLabel,
}
