/**
 * 应用外壳：导航 / 首页 / 学习记录仪表盘 / 今日学习 / 错题回顾 / 设置 / 插件入口
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { CodeEditor, CodePlayground, QAPI, QuestionPanel, ideTokenize, nbFilterProblems, nbHighlight, nbHighlightJava, nbHighlightPython, nbTokenizeLine, nbTokenizePythonLine } from './competition.js'
import { CLanguagePanel, CPP_MODULE_TAB, CSS_MODULE_TAB, C_MODULE_TAB, CppLanguagePanel, CssLanguagePanel, GO_MODULE_TAB, GoLanguagePanel, HTML_MODULE_TAB, HtmlLanguagePanel, JAVA_MODULE_TAB, JavaLanguagePanel, MYSQL_MODULE_TAB, MysqlLanguagePanel, PROGRAMMING_LANG_BY_ID, PY_MODULE_TAB, ProgrammingLanguagePanel, PyLanguagePanel } from './computer.js'
import { GrammarPanel } from './grammar.js'
import { ListeningPanel } from './listening.js'
import { HigherMathPanel, LinearAlgebraPanel } from './math.js'
import { PapersPanel } from './papers.js'
import { XiGaiPanel } from './politics.js'
import { Exam408Panel } from './exam408.js'
import { h, useCallback, useEffect, useRef, useState } from './react.js'
import { ReadingPanel } from './reading.js'
import { StudySettings } from './settings.js'
import { ACCENTS, API, CopyButton, accentStyle, fmtTime, jsonFetch, statusLabel, useStyleOnce } from './shared.js'
import { SpeakingPanel } from './speaking.js'
import { TranslationPanel } from './translation.js'
import { VocabularyPanel } from './vocabulary.js'
import { WritingPanel } from './writing.js'

/* ── 学习记录页：数据可视化仪表盘 ─────────────────────────────────── */

const PANEL_TAB_KEY = 'dsh-study:panel:tab'
const RECORD_RANGE_KEY = 'dsh-study:records:days'
const ACTIVITY_TYPE_LABEL = {
  task: '任务', note: '笔记', practice: '练习', review: '复习', answer: '答题', quiz: '测验', study: '学习',
}

const fmtMinutesText = (seconds) => {
  const total = Math.max(0, Math.round((Number(seconds) || 0) / 60))
  if (total < 60) return `${total} 分钟`
  return `${Math.floor(total / 60)} 小时 ${total % 60} 分`
}

// 时长趋势图：纯 SVG 柱状图，按容器宽度缩放，带均值参考线。
function TrendChart({ list }) {
  if (!list || !list.length) return null
  const W = 760
  const H = 210
  const PAD_L = 40
  const PAD_R = 10
  const PAD_T = 14
  const PAD_B = 24
  const innerW = W - PAD_L - PAD_R
  const innerH = H - PAD_T - PAD_B
  const max = Math.max(30, ...list.map((item) => item.minutes))
  const avg = Math.round(list.reduce((sum, item) => sum + item.minutes, 0) / list.length)
  const slot = innerW / list.length
  const barW = Math.max(4, Math.min(28, slot * 0.62))
  const labelEvery = Math.max(1, Math.ceil(list.length / 8))
  const gridVals = [0.25, 0.5, 0.75, 1].map((p) => Math.round(max * p))
  const yOf = (value) => PAD_T + innerH - (value / max) * innerH
  const today = list[list.length - 1]?.isToday ? list.length - 1 : -1
  return h('div', { className: 'ds-trend-wrap' },
h('svg', {
  className: 'ds-trend', viewBox: `0 0 ${W} ${H}`, role: 'img',
  'aria-label': `近 ${list.length} 天学习时长趋势`,
},
  h('defs', null,
    h('linearGradient', { id: 'ds-trend-grad', x1: 0, y1: 0, x2: 0, y2: 1 },
      h('stop', { offset: '0%', stopColor: 'var(--ds-accent, var(--ds-brand))', stopOpacity: 0.95 }),
      h('stop', { offset: '100%', stopColor: 'var(--ds-accent, var(--ds-brand))', stopOpacity: 0.35 }))),
  gridVals.map((value) => h('g', { key: value },
    h('line', { x1: PAD_L, x2: W - PAD_R, y1: yOf(value), y2: yOf(value), stroke: 'var(--ds-line)', strokeDasharray: '3 4' }),
    h('text', { x: PAD_L - 6, y: yOf(value) + 3, textAnchor: 'end' }, String(value)))),
  list.map((item, index) => {
    const barH = item.minutes ? Math.max(3, (item.minutes / max) * innerH) : 2
    const x = PAD_L + index * slot + (slot - barW) / 2
    const y = PAD_T + innerH - barH
    const isLast = index === list.length - 1
    return h('rect', {
      key: item.day, x, y, width: barW, height: barH,
      rx: Math.min(3.5, barW / 2),
      fill: item.minutes
        ? (isLast ? 'var(--ds-accent, var(--ds-brand))' : 'url(#ds-trend-grad)')
        : 'color-mix(in srgb, var(--ds-text) 10%, transparent)',
      opacity: item.minutes && !isLast ? 0.92 : 1,
    }, h('title', null, `${item.day} · ${item.minutes} 分钟 · ${item.events} 次记录`))
  }),
  avg > 0 && avg < max
    ? h('g', null,
        h('line', {
          x1: PAD_L, x2: W - PAD_R, y1: yOf(avg), y2: yOf(avg),
          stroke: 'color-mix(in srgb, var(--ds-warn, #d97706) 75%, transparent)',
          strokeDasharray: '5 4', strokeWidth: 1.5,
        }),
        h('text', { x: W - PAD_R, y: yOf(avg) - 4, textAnchor: 'end', style: { fill: 'var(--ds-warn, #d97706)' } }, `日均 ${avg}`))
    : null,
  h('line', { x1: PAD_L, x2: W - PAD_R, y1: PAD_T + innerH, y2: PAD_T + innerH, stroke: 'var(--ds-line-strong)' }),
  list.map((item, index) => ((index % labelEvery === 0 || index === list.length - 1)
    ? h('text', {
        key: `x-${item.day}`,
        x: PAD_L + index * slot + slot / 2, y: H - 8, textAnchor: 'middle',
        style: index === today ? { fill: 'var(--ds-accent-ink, var(--ds-brand))', fontWeight: 600 } : undefined,
      }, item.day.slice(5))
    : null))))
}

// 完成度环形图。
function Donut({ percent, size = 68 }) {
  const value = Math.min(100, Math.max(0, Math.round(Number(percent) || 0)))
  const stroke = 8
  const r = (size - stroke) / 2 - 1
  const c = 2 * Math.PI * r
  const filled = (c * value) / 100
  const cx = size / 2
  return h('svg', {
width: size, height: size, viewBox: `0 0 ${size} ${size}`,
role: 'img', 'aria-label': `完成度 ${value}%`,
  },
h('circle', { cx, cy: cx, r, fill: 'none', stroke: 'rgba(127,127,127,.2)', strokeWidth: stroke }),
h('circle', {
  cx, cy: cx, r, fill: 'none', stroke: 'var(--ds-accent, var(--ds-brand))', strokeWidth: stroke,
  strokeLinecap: 'round', strokeDasharray: `${filled} ${c - filled}`,
  transform: `rotate(-90 ${cx} ${cx})`, style: { transition: 'stroke-dasharray .4s ease' },
}),
h('text', {
  x: cx, y: cx + 5, textAnchor: 'middle',
  style: { fontSize: '15px', fontWeight: 700, fill: 'var(--ds-text)' },
}, `${value}%`))
}

const heatLevelClass = (minutes) => {
  if (!minutes) return ''
  if (minutes < 15) return ' l1'
  if (minutes < 30) return ' l2'
  if (minutes < 60) return ' l3'
  return ' l4'
}

const WORD_TYPE_LABELS = { meaning: '词义记错', recall: '见过想不起', alien: '完全陌生' }
const QUESTION_TYPE_LABELS = { locate: '定位错', vocab: '词义错', grammar: '语法错', careless: '粗心' }

function TodaySession({ onExit }) {
  const [items, setItems] = useState([])
  const [stats, setStats] = useState(null)
  const [engagement, setEngagement] = useState(null)
  const [review, setReview] = useState(null)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [picked, setPicked] = useState(null)
  const [result, setResult] = useState(null)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)
  const [finished, setFinished] = useState(false)
  const [round, setRound] = useState(0)

  const load = useCallback(async () => {
setLoading(true)
setErr('')
try {
  const res = await jsonFetch(`${API}/today/queue?limit=12`)
  setItems(Array.isArray(res.items) ? res.items : [])
  setStats(res.stats || null)
  setEngagement(res.engagement || null)
  setReview(res.review || null)
  setIndex(0)
  setRevealed(false)
  setPicked(null)
  setResult(null)
  setTyped('')
  setFinished(false)
} catch (e) {
  setErr(`加载今日学习失败：${e.message}`)
} finally {
  setLoading(false)
}
  }, [])

  useEffect(() => { load() }, [load, round])

  const submit = async (payload) => {
if (busy || result) return
setBusy(true)
setErr('')
try {
  const res = await jsonFetch(`${API}/today/answer`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  setResult(res.result || null)
  setStats(res.stats || null)
  setEngagement(res.engagement || null)
  setTyped(res.result?.errorType || '')
  setRevealed(true)
} catch (e) {
  setErr(`提交失败：${e.message}`)
} finally {
  setBusy(false)
}
  }

  // 答错后归类错因：错题必须落到具体原因，复习时才知道练什么。
  const pickType = async (errorType) => {
if (!result || result.correct) return
const labels = current?.kind === 'word' ? WORD_TYPE_LABELS : QUESTION_TYPE_LABELS
if (!labels[errorType]) return
setTyped(errorType)
try {
  await jsonFetch(`${API}/today/mistake`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key: current.key, errorType }),
  })
} catch (e) {
  setErr(`错因归类失败：${e.message}`)
}
  }

  const next = () => {
if (!result) return
if (index + 1 >= items.length) { setFinished(true); return }
setIndex(index + 1)
setRevealed(false)
setPicked(null)
setResult(null)
setTyped('')
  }

  const accuracy = stats && stats.answered
? Math.round((Number(stats.correct) / Number(stats.answered)) * 100)
: 0

  if (loading) {
return h('div', { className: 'ds-session' },
  h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在生成今日学习队列…')))
  }

  if (!items.length) {
return h('div', { className: 'ds-session' },
  h('div', { className: 'ds-card' },
    h('div', { className: 'ds-card-title' }, '今日学习'),
    h('div', { className: 'ds-empty' }, err || '暂时没有可学习的内容。'),
    h('div', { className: 'ds-session-actions' },
      h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: onExit }, '返回学习记录'))))
  }

  const current = items[index]
  const head = h('div', { className: 'ds-session-head' },
h('h2', { className: 'ds-title' }, '今日学习'),
h('span', { className: 'ds-badge' }, `${Math.min(index + 1, items.length)} / ${items.length}`),
h('span', { className: 'ds-session-tag' }, `待复习 ${review?.dueTotal ?? 0} · 错题 ${review?.unresolvedMistakes ?? 0}`),
h('div', { className: 'ds-session-track' },
  h('i', { style: { width: `${((index + (result ? 1 : 0)) / items.length) * 100}%` } })),
h('button', { type: 'button', className: 'ds-btn ds-btn3', onClick: onExit }, '返回记录'))

  if (finished) {
return h('div', { className: 'ds-session' },
  head,
  h('div', { className: 'ds-card ds-session-done' },
    h('div', { className: 'ds-session-done-num' }, String(stats?.answered ?? 0)),
    h('div', { className: 'ds-today-entry-title' }, '这一轮完成了'),
    h('div', { className: 'ds-today-entry-meta' },
      `今日累计作答 ${stats?.answered ?? 0} 项 · 新词 ${stats?.newWords ?? 0} 个 · 正确率 ${accuracy}%`
      + ` · 有效学习 ${engagement?.today?.actions ?? 0}/${engagement?.goal ?? 20} 次`),
    h('div', { className: 'ds-session-actions' },
      h('button', { type: 'button', className: 'ds-btn', onClick: () => setRound((value) => value + 1) }, '再练一轮'),
      h('button', { type: 'button', className: 'ds-btn ds-btn2', onClick: onExit }, '返回学习记录'))))
  }

  const sourceTag = h('span', {
className: 'ds-session-tag' + (current.source === 'review' ? ' is-review' : ''),
  }, current.source === 'review' ? '到期复习' : '新内容')

  const typeLabels = current.kind === 'word' ? WORD_TYPE_LABELS : QUESTION_TYPE_LABELS

  const feedback = result
? h('div', { className: 'ds-session-feedback' },
    h('b', null, result.correct ? '答对了' : '需要再练'),
    ` · ${current.kind === 'word' ? result.status === 'mastered' ? '已掌握' : '学习中' : `正确答案 ${String.fromCharCode(65 + result.answer)}`}`
    + ` · ${result.box} 档，${result.dueAt} 再见`
    + (!result.correct && typed ? ` · 错因：${typeLabels[typed] || typed}` : '')
    + (result.correct && result.errorType ? ' · 错题已解决' : ''),
    current.kind === 'question' && result.explain
      ? h('div', null, result.explain)
      : null)
: null

  // 答错后让用户归类错因（定位错 / 词义错 / 语法错 / 粗心…），写进错题库。
  const typePicker = result && !result.correct
? h('div', { className: 'ds-type-pick' },
    h('span', { className: 'ds-type-pick-label' }, '这次错在哪？'),
    Object.entries(typeLabels).map(([type, label]) => h('button', {
      key: type, type: 'button',
      className: 'ds-type-chip' + (typed === type ? ' is-on' : ''),
      onClick: () => pickType(type),
    }, label)))
: null

  const actions = result
? h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' } },
    feedback,
    typePicker,
    h('div', { className: 'ds-session-actions' },
      h('button', { type: 'button', className: 'ds-btn', disabled: busy, onClick: next },
        index + 1 >= items.length ? '查看结果' : '下一项')))
: null

  return h('div', { className: 'ds-session' },
head,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
h('div', { className: 'ds-card' },
  h('div', { className: 'ds-session-body' },
    h('div', { className: 'ds-row' },
      sourceTag,
      h('span', { className: 'ds-session-tag' }, current.label || ''),
      current.variant
        ? h('span', { className: 'ds-session-tag is-review' }, `变式题 · ${current.variantScope || '同知识点'}`)
        : null,
      current.lapses ? h('span', { className: 'ds-session-tag is-mistake' }, `错过 ${current.lapses} 次`) : null),
    current.kind === 'word'
      ? h('div', null,
          h('div', { className: 'ds-session-word' }, current.title),
          current.phonetic ? h('div', { className: 'ds-session-phonetic' }, current.phonetic) : null,
          h('div', { className: 'ds-session-meanings' + (revealed ? '' : ' ds-session-blur') },
            (current.meanings || []).map((meaning, i) => h('div', { key: i }, meaning))),
          revealed && current.example?.en
            ? h('div', { className: 'ds-session-example' },
                h('span', null, current.example.en),
                current.example.zh ? h('span', null, current.example.zh) : null)
            : null,
          !result && !revealed
            ? h('div', { className: 'ds-session-actions' },
                h('button', { type: 'button', className: 'ds-btn', onClick: () => setRevealed(true) }, '想好了，翻面'))
            : null,
          !result && revealed
            ? h('div', { className: 'ds-session-actions' },
                h('span', { className: 'ds-hint' }, '刚才想起来了吗？'),
                h('button', { type: 'button', className: 'ds-btn', disabled: busy, onClick: () => submit({ key: current.key, outcome: 'known' }) }, '认识'),
                h('button', { type: 'button', className: 'ds-btn ds-btn2', disabled: busy, onClick: () => submit({ key: current.key, outcome: 'fuzzy' }) }, '模糊'),
                h('button', { type: 'button', className: 'ds-btn ds-btn2', disabled: busy, onClick: () => submit({ key: current.key, outcome: 'unknown' }) }, '不认识'))
            : null,
          actions)
      : h('div', null,
          current.context ? h('div', { className: 'ds-session-context' }, current.context) : null,
          h('div', { className: 'ds-session-stem' }, current.stem),
          h('div', { className: 'ds-session-options' },
            (current.options || []).map((option, i) => {
              let cls = 'ds-read-opt'
              if (picked === i) cls += ' is-picked'
              if (result) {
                if (i === current.answer) cls += ' is-right'
                else if (i === picked) cls += ' is-wrong'
              }
              return h('button', {
                key: i, type: 'button', className: cls,
                disabled: Boolean(result) || busy,
                onClick: () => setPicked(i),
              },
                h('span', { className: 'ds-read-opt-key' }, String.fromCharCode(65 + i)),
                h('span', null, option))
            })),
          !result
            ? h('div', { className: 'ds-session-actions' },
                h('button', {
                  type: 'button', className: 'ds-btn', disabled: picked === null || busy,
                  onClick: () => submit({
                    key: current.key,
                    answer: picked,
                    variantId: current.variantId || undefined,
                    variantPassageId: current.variantPassageId || undefined,
                  }),
                }, '提交答案'))
            : null,
          actions))))
}

/* ── 进步曲线：最近作答分数的迷你条形图（错题本页与详情面板共用） ──── */

function ScoreTrend({ history, label = '最近成绩' }) {
  const scores = (Array.isArray(history) ? history : [])
.map((record) => Number(record?.score))
.filter((score) => Number.isFinite(score))
.slice(-12)
  if (!scores.length) return null
  return h('div', { className: 'ds-trend', 'aria-label': label },
h('span', { className: 'ds-trend-label' }, label),
h('div', { className: 'ds-trend-bars' },
  scores.map((score, index) => h('div', {
    key: index,
    className: 'ds-trend-bar',
    style: { height: `${Math.max(8, score)}%` },
    title: `第 ${index + 1} 次：${score} 分`,
  }))),
h('span', { className: 'ds-trend-label' }, `${scores.length} 次 · 最新 ${scores[scores.length - 1]} 分`))
}

/* ── 错题本页：听力 / 阅读 / 套题最近一次作答的错题聚合 ─────────────── */

const MISTAKE_LABELS = { listening: '听力', reading: '阅读', papers: '套题' }
const MISTAKE_ACCENTS = { listening: 2, reading: 3, papers: 4 }

/* 错题回顾卡片：嵌入听力 / 阅读 / 套题各学习模块页底部，只展示本模块的错题。 */
function MistakeReviewCard({ moduleId }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const load = useCallback(async (silent) => {
if (!silent) setLoading(true)
try {
  const res = await jsonFetch(`${API}/mistakes?module=${encodeURIComponent(moduleId)}`)
  setData(res)
  setErr('')
} catch (e) {
  setErr(`读取错题回顾失败：${e.message}`)
} finally {
  if (!silent) setLoading(false)
}
  }, [moduleId])

  useEffect(() => { load() }, [load])

  const label = MISTAKE_LABELS[moduleId] || moduleId
  const entries = data?.[moduleId] || []
  const total = entries.reduce((n, entry) => n + entry.questions.length, 0)
  const accent = MISTAKE_ACCENTS[moduleId] || 0

  return h('div', { className: 'ds-card', style: { marginTop: 14 } },
h('div', { className: 'ds-card-title' },
  h('span', { className: 'ds-session-tag', style: accentStyle('english', accent) }, `${label}错题回顾`),
  h('span', { className: 'ds-rev-num' }, String(total), h('small', null, ' 题待复盘')),
  h('div', { className: 'ds-spacer' }),
  h('button', { className: 'ds-btn3', onClick: () => load(), disabled: loading },
    loading ? '刷新中…' : '刷新')),
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
loading && !data
  ? h('div', { className: 'ds-empty' }, '正在读取错题…')
  : !entries.length
    ? h('div', { className: 'ds-empty' }, '没有错题——最近一次作答全部答对，或者还没做过。继续加油！')
    : entries.map((entry) => h('div', { className: 'ds-mistake-entry', key: entry.id },
        h('div', { className: 'ds-mistake-head' },
          h('b', null, entry.title),
          h('span', { className: 'ds-hint' }, `上次 ${entry.score} 分 · 答对 ${entry.correct}/${entry.total} · ${String(entry.at).slice(0, 10)}`)),
        entry.questions.map((question) => h('div', { className: 'ds-mistake-q', key: question.key },
          h('p', { className: 'ds-mistake-stem' }, question.stem),
          h('div', { className: 'ds-mistake-opts' },
            question.options.map((option, index) => h('div', {
              key: index,
              className: 'ds-mistake-opt'
                + (index === question.answer ? ' is-answer' : '')
                + (question.picked === index && index !== question.answer ? ' is-wrong' : ''),
            }, `${index + 1}. ${option}`,
              index === question.answer ? '  ✓ 正确答案' : null,
              question.picked === index && index !== question.answer ? '  ✗ 我的选择' : null))),
          question.explain ? h('p', { className: 'ds-hint' }, `解析：${question.explain}`) : null)))))
}

function RecordsPage({ onContinue }) {
  const [days, setDays] = useState(() => {
try {
  const saved = Number(localStorage.getItem(RECORD_RANGE_KEY))
  return [7, 30, 90].includes(saved) ? saved : 30
} catch { return 30 }
  })
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [sessionOpen, setSessionOpen] = useState(false)
  const [taskSubject, setTaskSubject] = useState('')
  const [exam408Stats, setExam408Stats] = useState(null)
  const [exam408Progress, setExam408Progress] = useState(null)

  const load = useCallback(async (silent) => {
if (!silent) setLoading(true)
try {
  const res = await jsonFetch(`${API}/records?days=${days}`)
  setData(res)
  setErr('')
} catch (e) {
  setErr(`读取学习记录失败：${e.message}`)
} finally {
  if (!silent) setLoading(false)
}
  }, [days])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    // 考研 408 知识库与学习情况（模块侧统计，失败静默隐藏卡片）
    jsonFetch(`${API}/exam408/stats`).then((res) => setExam408Stats(res.stats || null)).catch(() => {})
    jsonFetch(`${API}/exam408/progress`).then((res) => setExam408Progress(res.summary || null)).catch(() => {})
  }, [])
  useEffect(() => {
try { localStorage.setItem(RECORD_RANGE_KEY, String(days)) } catch {}
  }, [days])
  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2000)
return () => clearTimeout(timer)
  }, [msg])

  const activity = data?.activity || null
  const series = data?.series || null
  const subjects = data?.subjects || []
  const subjectNames = Object.fromEntries(subjects.map((item) => [item.id, item.name]))

  // 学习任务中心：汇总所有科目/模块的可勾选任务，勾选后复用 /api/progress 并刷新记录。
  const taskGroups = subjects
    .map((subject) => {
      const modules = (subject.modules || []).filter((mod) => (mod.tasks || []).length)
      const total = modules.reduce((sum, mod) => sum + mod.tasks.length, 0)
      const done = modules.reduce((sum, mod) => sum + mod.tasks.filter((task) => task.done).length, 0)
      return { id: subject.id, name: subject.name, modules, total, done }
    })
    .filter((group) => group.total > 0)
  const activeTaskGroup = taskGroups.find((group) => group.id === taskSubject) || taskGroups[0] || null
  const toggleRecordTask = async (subjectId, moduleId, task) => {
    try {
      await jsonFetch(`${API}/progress`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ subject: subjectId, module: moduleId, task: task.id, done: !task.done }),
      })
      await load(true)
      setMsg(`已更新任务：${task.title}`)
    } catch (e) {
      setErr(`更新任务失败：${e.message}`)
    }
  }

  const subjectDist = Object.entries(series?.subjectTotals || {})
.map(([id, seconds]) => ({ id, seconds, name: subjectNames[id] || id }))
.sort((a, b) => b.seconds - a.seconds)
  const distMax = subjectDist[0]?.seconds || 1

  const moduleRanks = subjects
.flatMap((subject) => subject.modules.map((module) => ({
  ...module,
  subject: subject.name,
  subjectId: subject.id,
  percent: module.total ? Math.round((module.done / module.total) * 100) : 0,
})))
.filter((item) => item.total > 0)
.sort((a, b) => b.percent - a.percent || b.done - a.done)
.slice(0, 8)

  // 今日卡片里的近 7 日迷你柱状图。
  const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const week7 = series?.list?.slice(-7) || []
  const weekPeak = Math.max(1800, ...week7.map((item) => Number(item.seconds) || 0))
  const weekLabel = (day) => {
const [year, month, date] = String(day).split('-').map(Number)
return WEEK_NAMES[new Date(year, month - 1, date).getDay()] || String(day).slice(5)
  }
  const avgMinutes = series?.days ? Math.round((series.totalMinutes || 0) / series.days) : 0
  const topDay = (series?.list || []).reduce(
(best, item) => (item.minutes > (best?.minutes || 0) ? item : best),
null,
  )

  // 「继续学习」：最近一次学习位置，点击切到学习模块页签并直接进入模块。
  const lastAct = activity?.last && activity.last.subject && activity.last.module
? activity.last
: null
  const lastSub = lastAct ? subjects.find((item) => item.id === lastAct.subject) || null : null
  // 语言模块合并进「编程语言」后不再出现在注册表，用本地表补齐名称，保证「继续学习」可用。
  const lastMod = lastSub && lastAct
? (lastSub.modules || []).find((item) => item.id === lastAct.module)
  || PROGRAMMING_LANG_BY_ID.get(lastAct.module) || null
: null

  // 热力图：按周对齐的 7 行网格，一格一天。
  const heatCells = []
  if (series?.list?.length) {
const [year, month, date] = String(series.list[0].day).split('-').map(Number)
const lead = new Date(year, month - 1, date).getDay()
for (let i = 0; i < lead; i += 1) {
  heatCells.push(h('span', { key: `pad-${i}`, className: 'ds-heat-cell', style: { visibility: 'hidden' } }))
}
for (const item of series.list) {
  heatCells.push(h('span', {
    key: item.day,
    className: 'ds-heat-cell' + heatLevelClass(item.minutes),
    title: `${item.day} · ${item.minutes} 分钟`,
  }))
}
  }

  const todayBehavior = data?.engagement?.today || null
  const todayGoal = Number(data?.engagement?.goal) || 20
  const review = data?.review || null
  const MISTAKE_TYPE_LABELS = {
locate: '定位错', vocab: '词义错', grammar: '语法错', careless: '粗心',
meaning: '词义记错', recall: '见过想不起', alien: '完全陌生', unclassified: '未归类',
  }
  const mistakeChips = Object.entries(review?.mistakesByType || {})
  const reviewTrend = Array.isArray(review?.trend) ? review.trend : []
  // 指标卡区分「页面停留时长」与「真实作答次数」，后者才算有效学习。
  const statCards = series ? [
{ value: fmtMinutesText(series.totalMinutes * 60), label: '累计学习', sub: `近 ${series.days} 天`, accent: ACCENTS[0][0] },
{ value: String(series.activeDays), suffix: ' 天', label: '活跃天数', sub: `共 ${series.days} 天`, accent: ACCENTS[1][0] },
{ value: String(activity?.streak?.current ?? 0), suffix: ' 天', label: '连续打卡', sub: `最佳 ${activity?.streak?.best ?? 0} 天`, accent: ACCENTS[3][0] },
{ value: String(todayBehavior?.actions ?? 0), suffix: `/${todayGoal}`, label: '有效学习', sub: `今日作答 ${todayBehavior?.answered ?? 0} 次 · 正确率 ${todayBehavior?.accuracy ?? 0}%`, accent: ACCENTS[1][0] },
{ value: String(review?.dueTotal ?? 0), suffix: ' 项', label: '今日待复习', sub: `已复习 ${review?.reviewDone ?? 0} 项 · 完成率 ${review?.completionRate ?? 100}%`, accent: ACCENTS[4][0] },
{ value: String(review?.unresolvedMistakes ?? 0), suffix: ' 个', label: '待解决错题', sub: `已掌握 ${review?.masteredWords ?? 0} 词 · 学习中 ${review?.learningWords ?? 0} 词`, accent: ACCENTS[2][0] },
  ] : []

  if (sessionOpen) {
return h(TodaySession, {
  onExit: () => { setSessionOpen(false); load(true) },
})
  }

  return h('div', { className: 'ds' },
h('div', { className: 'ds-hero' },
  h('div', { className: 'ds-hero-head' },
    h('h2', { className: 'ds-title' }, '学习记录'),
    h('span', { className: 'ds-badge' }, 'RECORDS'),
    h('div', { className: 'ds-spacer' }),
    h('div', { className: 'ds-range', role: 'group', 'aria-label': '统计范围' },
      [7, 30, 90].map((value) => h('button', {
        key: value, type: 'button',
        className: 'ds-tab' + (days === value ? ' is-active' : ''),
        'aria-pressed': days === value,
        onClick: () => setDays(value),
      }, `近 ${value} 天`))),
    h('button', {
      className: 'ds-btn ds-btn2', disabled: loading,
      onClick: () => { load(true); setMsg('已刷新') },
    }, loading ? '刷新中…' : '刷新')),
  h('p', { className: 'ds-intro' },
    '「今日待复习」「复习完成率」「掌握趋势」是主指标：答错的题记入错题库并归类错因，重做时出同知识点变式题。学习时长来自页面心跳，仅作参考。可在右上角切换统计范围。')),

err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

loading && !data
  ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在读取学习记录…'))
  : !data
    ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '暂无可展示的学习数据。'))
    : h('div', { className: 'ds-col', style: { gap: '12px' } },

        h('div', { className: 'ds-today-entry' },
          h('div', { className: 'ds-today-entry-main' },
            h('div', { className: 'ds-today-entry-kicker' }, 'TODAY · 今日学习'),
            h('div', { className: 'ds-today-entry-title' }, '把到期复习、错题和新内容一次做完'),
            h('div', { className: 'ds-today-entry-meta' },
              `今日已作答 ${todayBehavior?.actions ?? 0}/${todayGoal} 次 · 新词 ${todayBehavior?.newWords ?? 0} 个`
              + ` · 正确率 ${todayBehavior?.accuracy ?? 0}% · 先回忆再看答案`),
            h('div', { className: 'ds-today-pips' },
              Array.from({ length: 10 }, (_, i) => h('span', {
                key: i,
                className: 'ds-today-pip' + (i < Math.min(10, Math.ceil((Number(todayBehavior?.actions) || 0) / 2)) ? ' is-on' : ''),
              })))),
          h('button', {
            type: 'button', className: 'ds-btn',
            onClick: () => setSessionOpen(true),
          }, '开始今日学习')),

        taskGroups.length
          ? h('div', { className: 'ds-card ds-task-hub', style: { gap: '10px' } },
              h('div', { className: 'ds-row' },
                h('div', { className: 'ds-card-title' }, '学习任务'),
                h('span', { className: 'ds-hint' }, '所有模块的学习任务集中在这里 · 勾选后自动保存'),
                h('span', { className: 'ds-spacer' }),
                h('span', { className: 'ds-badge' },
                  `${taskGroups.reduce((sum, g) => sum + g.done, 0)}/${taskGroups.reduce((sum, g) => sum + g.total, 0)}`)),
              h('div', { className: 'ds-task-subjects' },
                taskGroups.map((group) => h('button', {
                  key: group.id,
                  type: 'button',
                  className: 'ds-task-subject' + (activeTaskGroup?.id === group.id ? ' is-active' : ''),
                  onClick: () => setTaskSubject(group.id),
                },
                  h('span', null, group.name),
                  h('small', null, `${group.done}/${group.total}`)))),
              activeTaskGroup
                ? h('div', { className: 'ds-task-modules' },
                    activeTaskGroup.modules.map((mod) => {
                      const modDone = mod.tasks.filter((task) => task.done).length
                      const modTotal = mod.tasks.length
                      const modPercent = modTotal ? Math.round((modDone / modTotal) * 100) : 0
                      return h('div', { key: mod.id, className: 'ds-task-module' },
                        h('div', { className: 'ds-task-module-head' },
                          h('span', { className: 'ds-task-module-name' }, mod.name),
                          h('span', { className: 'ds-spacer' }),
                          h('span', { className: 'ds-task-module-num' }, `${modDone}/${modTotal}`)),
                        h('div', {
                          className: 'ds-math-task-progress',
                          role: 'progressbar',
                          'aria-valuemin': 0,
                          'aria-valuemax': modTotal,
                          'aria-valuenow': modDone,
                        }, h('i', {
                          className: modDone === modTotal ? 'is-done' : '',
                          style: { width: `${modPercent}%` },
                        })),
                        h('div', { className: 'ds-task-list' },
                          mod.tasks.map((task) => h('label', {
                            key: task.id,
                            className: 'ds-check ds-task-item' + (task.done ? ' is-done' : ''),
                          },
                            h('input', {
                              type: 'checkbox',
                              checked: !!task.done,
                              onChange: () => toggleRecordTask(activeTaskGroup.id, mod.id, task),
                            }),
                            h('span', { className: task.done ? 'is-done' : '' }, task.title)))))
                    })
                  )
                : null)
          : null,

        h('div', { className: 'ds-card', style: { gap: '12px' } },
          h('div', { className: 'ds-row' },
            h('div', { className: 'ds-card-title' }, '复习队列'),
            h('span', { className: 'ds-spacer' }),
            h('span', { className: 'ds-hint' }, '答错的题记入错题库，重做时出同知识点变式题')),
          h('div', { className: 'ds-rev-row' },
            h('span', { className: 'ds-rev-num' }, String(review?.dueTotal ?? 0), h('small', null, ' 项待复习')),
            h('span', { className: 'ds-hint' }, `词 ${review?.dueByKind?.word ?? 0} · 题 ${review?.dueByKind?.question ?? 0}`)),
          h('div', { className: 'ds-rev-bar' },
            h('i', { style: { width: `${Math.min(100, Number(review?.completionRate ?? 100))}%` } })),
          h('span', { className: 'ds-hint' },
            `今日已复习 ${review?.reviewDone ?? 0} 项 · 复习完成率 ${review?.completionRate ?? 100}%`),
          h('div', { className: 'ds-rev-row' },
            h('span', { className: 'ds-rev-num' }, String(review?.unresolvedMistakes ?? 0), h('small', null, ' 个待解决错题')),
            mistakeChips.length
              ? h('div', { className: 'ds-rev-types' },
                  mistakeChips.map(([type, count]) => h('span', {
                    key: type,
                    className: 'ds-rev-chip' + (type !== 'unclassified' ? ' is-warn' : ''),
                  }, `${MISTAKE_TYPE_LABELS[type] || type} × ${count}`)))
              : h('span', { className: 'ds-hint' }, '暂无待解决的错题'),
            h('span', { className: 'ds-hint' },
              `已掌握 ${review?.masteredWords ?? 0} 词 · 学习中 ${review?.learningWords ?? 0} 词`)),
          reviewTrend.length
            ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
                h('span', { className: 'ds-hint' }, '掌握趋势 · 近 7 日作答正确率'),
                h('div', { className: 'ds-rev-trend' },
                  reviewTrend.map((point, i) => h('div', {
                    key: point.day,
                    className: 'ds-rev-trend-col' + (i === reviewTrend.length - 1 ? ' is-today' : ''),
                    title: `${point.day} · 作答 ${point.answered} 次 · 正确率 ${point.accuracy}%`,
                  },
                    h('div', { className: 'ds-rev-trend-bar' },
                      h('i', { style: { height: `${Math.max(4, Math.min(100, point.accuracy))}%` } })),
                    h('span', null, String(point.day).slice(5))))))
            : null),

        exam408Stats
          ? h('div', { className: 'ds-card', style: { gap: '12px' } },
              h('div', { className: 'ds-row' },
                h('div', { className: 'ds-card-title' }, '考研 408 · 知识库与学习情况'),
                h('span', { className: 'ds-hint' },
                  `${exam408Stats.loaded_chapters ?? 0}/${exam408Stats.chapters ?? 0} 章已录入正文 · ${exam408Stats.knowledge ?? 0} 个知识点`)),
              h('div', { className: 'ds-stat-cards' },
                [['已掌握知识点', exam408Progress?.mastered ?? 0, '#16a34a'],
                 ['学习中', exam408Progress?.learning ?? 0, '#5b8cff'],
                 ['累计作答', exam408Progress?.attempts ?? 0, '#8b5cf6'],
                 ['待复习错题', exam408Progress?.unresolved_mistakes ?? 0, '#d97706']].map(([label, value, accent]) => h('div', {
                  key: label, className: 'ds-stat-card', style: { '--ds-accent': accent },
                },
                  h('b', null, String(value)),
                  h('span', null, label)))))
          : null,
        h('div', { className: 'ds-stat-cards' },
          statCards.map((item) => h('div', {
            key: item.label, className: 'ds-stat-card', style: { '--ds-accent': item.accent },
          },
            h('b', null, item.value, item.suffix ? h('small', null, item.suffix) : null),
            h('span', null, item.label),
            h('em', null, item.sub)))),

        h('div', { className: 'ds-rec-row' },
          h('div', { className: 'ds-card', style: { gap: '8px' } },
            h('div', { className: 'ds-row' },
              h('div', { className: 'ds-card-title' }, '学习时长趋势'),
              h('span', { className: 'ds-spacer' }),
              topDay && topDay.minutes > 0
                ? h('span', { className: 'ds-hint' },
                    `最活跃 ${String(topDay.day).slice(5)} · ${topDay.minutes} 分钟`)
                : null),
            h(TrendChart, { list: series.list }),
            h('div', { className: 'ds-trend-foot' },
              h('span', { className: 'ds-trend-avg' }, h('i'), `日均 ${avgMinutes} 分钟`),
              h('span', null, `近 ${series.days} 天共学习 ${fmtMinutesText(series.totalMinutes * 60)}`))),
          activity
            ? h('div', { className: 'ds-card ds-activity' },
                h('div', { className: 'ds-activity-top' },
                  h('div', null,
                    h('div', { className: 'ds-activity-kicker' }, '今日学习'),
                    h('div', { className: 'ds-activity-num' },
                      h('b', null,
                        activity.today.seconds > 0 && activity.today.minutes === 0
                          ? '不足 1'
                          : activity.today.minutes),
                      h('span', null, '分钟'),
                      h('span', { className: 'ds-activity-goal' },
                        activity.today.goalReached
                          ? `已达成 ${activity.goalMin} 分钟目标`
                          : `目标 ${activity.goalMin} 分钟`))),
                  h('div', {
                    className: 'ds-activity-streak' + (activity.streak.todayActive ? ' is-on' : ''),
                    title: `最佳连续 ${activity.streak.best} 天`,
                  },
                    h('b', null, activity.streak.current),
                    h('span', null, '天连续'))),
                h('div', { className: 'ds-activity-bar' },
                  h('div', {
                    className: 'ds-activity-fill' + (activity.today.goalReached ? ' is-done' : ''),
                    style: { width: activity.today.percent + '%' },
                  })),
                h('div', { className: 'ds-activity-week' },
                  week7.map((item) => h('div', {
                    key: item.day,
                    className: 'ds-activity-day'
                      + (item.day === activity.today.day ? ' is-today' : '')
                      + (item.seconds > 0 || item.events > 0 ? '' : ' is-empty'),
                    title: `${item.day} · ${item.minutes} 分钟 · ${item.events} 次记录`,
                  },
                    h('div', { className: 'ds-activity-col' },
                      h('span', {
                        style: {
                          height: Math.max(8, Math.round(((Number(item.seconds) || 0) / weekPeak) * 100)) + '%',
                        },
                      })),
                    h('span', { className: 'ds-activity-label' },
                      item.day === activity.today.day ? '今天' : weekLabel(item.day))))),
                h('div', { className: 'ds-activity-last' },
                  h('div', { className: 'ds-activity-last-title' },
                    h('span', { className: 'ds-hint' }, '上次学习'),
                    h('b', null,
                      lastSub && lastMod
                        ? `${lastSub.name} · ${lastMod.name}${lastAct.title ? ' · ' + lastAct.title : ''}`
                        : `近 ${activity.month.days} 天完成 ${activity.month.minutes} 分钟`)),
                  lastSub && lastMod
                    ? h('button', {
                        type: 'button', className: 'ds-btn',
                        onClick: () => onContinue && onContinue(lastSub.id, lastMod.id),
                      }, '继续学习')
                    : h('span', { className: 'ds-activity-foot' },
                        `近 ${activity.month.days} 天 ${activity.month.activeDays} 天有学习`)))
            : null),

        h('div', { className: 'ds-rec-row ds-rec-row-eq' },
          h('div', { className: 'ds-card' },
            h('div', { className: 'ds-card-title' }, '科目时间分布'),
            subjectDist.length
              ? h('div', { className: 'ds-dist' },
                  subjectDist.map((item) => h('div', { key: item.id, className: 'ds-dist-row', style: accentStyle(item.id) },
                    h('span', { className: 'ds-dist-name' }, item.name),
                    h('div', { className: 'ds-dist-track' },
                      h('div', { className: 'ds-dist-fill', style: { width: Math.max(6, Math.round((item.seconds / distMax) * 100)) + '%' } })),
                    h('span', { className: 'ds-dist-num' }, fmtMinutesText(item.seconds)))))
              : h('div', { className: 'ds-empty' }, '这个范围里还没有学习时长记录，进入「学习模块」开始学习吧。')),
          h('div', { className: 'ds-card' },
            h('div', { className: 'ds-card-title' }, '科目完成度'),
            subjects.length
              ? h('div', { className: 'ds-donuts' },
                  subjects.map((subject, index) => {
                    const percent = subject.stats.taskTotal
                      ? Math.round((subject.stats.taskDone / subject.stats.taskTotal) * 100)
                      : 0
                    return h('div', {
                      key: subject.id, className: 'ds-donut', style: accentStyle(subject.id, index),
                      title: subject.description,
                    },
                      h(Donut, { percent, size: 74 }),
                      h('div', { style: { minWidth: 0, maxWidth: '100%' } },
                        h('div', { className: 'ds-donut-name' }, subject.name),
                        h('div', { className: 'ds-donut-sub' },
                          `${subject.stats.taskDone}/${subject.stats.taskTotal} 任务 · ${subject.stats.noteCount} 篇笔记`)))
                  }))
              : h('div', { className: 'ds-empty' }, '还没有科目数据。'))),

        h('div', { className: 'ds-rec-row ds-rec-row-eq' },
          h('div', { className: 'ds-card' },
            h('div', { className: 'ds-card-title' }, '模块完成度排行'),
            moduleRanks.length
              ? h('div', { className: 'ds-rank' },
                  moduleRanks.map((item) => h('div', {
                    key: `${item.subjectId}:${item.id}`, className: 'ds-rank-row', style: accentStyle(item.id),
                  },
                    h('span', { className: 'ds-rank-name' }, item.name, ' ', h('small', null, item.subject)),
                    h('div', { className: 'ds-rank-track' },
                      h('div', {
                        className: 'ds-rank-fill' + (item.percent >= 100 ? ' is-done' : ''),
                        style: { width: Math.max(2, item.percent) + '%' },
                      })),
                    h('span', { className: 'ds-rank-num' },
                      `${item.percent}% · ${item.done}/${item.total}`))))
              : h('div', { className: 'ds-empty' }, '有任务进度的模块会出现在这里。')),
          h('div', { className: 'ds-card' },
            h('div', { className: 'ds-card-title' }, '打卡热力图'),
            h('div', { className: 'ds-heat' }, heatCells),
            h('div', { className: 'ds-heat-foot' },
              '少',
              ['', ' l1', ' l2', ' l3', ' l4'].map((level) =>
                h('span', { key: level || 'l0', className: 'ds-heat-cell' + level })),
              '多'))),

        h('div', { className: 'ds-card' },
          h('div', { className: 'ds-card-title' }, '最近动态'),
          activity?.recent?.length
            ? h('div', { className: 'ds-feed' },
                activity.recent.map((item, index) => h('div', {
                  key: `${item.at}-${index}`, className: 'ds-feed-item', style: accentStyle(item.module),
                },
                  h('span', { className: 'ds-feed-type' }, ACTIVITY_TYPE_LABEL[item.type] || item.type || '记录'),
                  h('span', { className: 'ds-feed-title' },
                    `${subjectNames[item.subject] || item.subject || '未知科目'} · ${item.module || '-'}`
                    + (item.title ? ` · ${item.title}` : '')
                    + (Number.isFinite(item.score) ? ` · ${item.score} 分` : '')
                    + (item.status ? ` · ${statusLabel(item.status)}` : '')),
                  h('span', { className: 'ds-feed-time' },
                    String(item.at || '').slice(5, 16).replace('T', ' ')))))
            : h('div', { className: 'ds-empty' }, '最近没有学习动态，完成一次任务或练习后这里会出现记录。'))))
}

// 设置页左侧导航（每项 = 一个独立设置界面；tone 对应彩色圆点，desc 是导航里的灰色小字）
const SETTINGS_NAV_GROUPS = [
  { id: 'general', label: '通用', tone: 'green', desc: '学习目标 · 记录统计 · 界面偏好' },
  { id: 'login', label: '账号登录', tone: 'blue', desc: '洛谷 · 蓝桥云课' },
  { id: 'model', label: 'AI 模型', tone: 'purple', desc: '服务商与模型名称' },
  { id: 'data', label: '数据存储', tone: 'teal', desc: '笔记目录 · 磁盘占用' },
  { id: 'about', label: '关于项目', tone: 'orange', desc: '版本 · 恢复默认' },
]

const fmtBytes = (n) => {
  if (!Number.isFinite(n) || n <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let v = n
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++ }
  return (i === 0 || v >= 100 ? Math.round(v) : v.toFixed(1)) + ' ' + units[i]
}

/* ── 设置页（仿 dsh-video 项目设置：左侧分类导航 + 右侧内容面板）──── */

function GlobalSettingsPage() {
  const [cfg, setCfg] = useState(null)
  const [subjects, setSubjects] = useState([])
  const [version, setVersion] = useState('')
  const [usage, setUsage] = useState(null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  // 界面偏好存在浏览器本地，不打扰服务端配置。
  const [uiTab, setUiTab] = useState(() => {
try {
  const saved = localStorage.getItem(PANEL_TAB_KEY)
  return ['records', 'mistakes', 'modules', 'settings'].includes(saved) ? saved : 'records'
} catch { return 'records' }
  })
  const [uiRange, setUiRange] = useState(() => {
try {
  const saved = Number(localStorage.getItem(RECORD_RANGE_KEY))
  return [7, 30, 90].includes(saved) ? saved : 30
} catch { return 30 }
  })
  // 左侧分组导航：高亮并切换到对应设置界面，每个分组是独立视图。
  const [activeSec, setActiveSec] = useState('general')
  const gotoSec = (id) => setActiveSec(id)

  // ── 站点账号登录（洛谷 / 蓝桥云课：浏览器登录 / 手动 Cookie）───────
  const LOGIN_UI_SITES = [
{ id: 'luogu', name: '洛谷' },
{ id: 'lanqiao', name: '蓝桥云课' },
  ]
  const metaKey = (id) => 'has' + id.charAt(0).toUpperCase() + id.slice(1) + 'Cookie'
  const [siteMeta, setSiteMeta] = useState(null)
  const [cookieInputs, setCookieInputs] = useState({})
  const [loginJob, setLoginJob] = useState({ site: '', running: false, loggedIn: false, error: '', phase: '', message: '', qr: '' })
  const [loginBusy, setLoginBusy] = useState(false)
  const loginTimer = useRef(null)

  const refreshSiteMeta = useCallback(async () => {
try {
  const data = await fetch(QAPI + "/bank/meta").then((r) => r.json())
  if (data && data.ok) setSiteMeta(data)
} catch { /* 竞赛接口暂不可用时不阻塞设置页 */ }
  }, [])

  useEffect(() => {
refreshSiteMeta()
return () => { if (loginTimer.current) clearInterval(loginTimer.current) }
  }, [refreshSiteMeta])

  const browserLogin = async (site) => {
if (loginBusy || loginJob.running) return
setLoginBusy(true)
setErr("")
try {
  const start = await fetch(`${QAPI}/${site.id}/login`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({}),
  }).then((r) => r.json())
  if (!start || !start.ok) throw new Error((start && start.error) || "启动登录窗口失败")
  setLoginJob({ site: site.id, ...start.job })
  const finalJob = await new Promise((resolve) => {
    if (loginTimer.current) clearInterval(loginTimer.current)
    loginTimer.current = setInterval(async () => {
      try {
        const data = await fetch(`${QAPI}/${site.id}/login`).then((r) => r.json())
        const job = data && data.job
        if (job) setLoginJob({ site: site.id, ...job })
        if (job && !job.running) {
          clearInterval(loginTimer.current)
          loginTimer.current = null
          resolve(job)
        }
      } catch { /* 网络抖动下一轮重试 */ }
    }, 1500)
  })
  await refreshSiteMeta()
  if (finalJob && finalJob.loggedIn) {
    setMsg(`✓ 浏览器登录成功，${site.name} Cookie 已自动保存`)
  } else if (finalJob && finalJob.error) {
    setErr(finalJob.error)
  } else {
    setErr(`${site.name}登录未完成，请重试或改用手动粘贴 Cookie`)
  }
} catch (e) {
  setErr(String((e && e.message) || e))
} finally {
  setLoginBusy(false)
  setLoginJob({ site: '', running: false, loggedIn: false, error: '', phase: '', message: '', qr: '' })
}
  }

  const saveSiteCookie = async (site) => {
const cookie = String(cookieInputs[site.id] || '').trim()
if (!cookie) { setErr(`请先粘贴${site.name} Cookie`); return }
setLoginBusy(true)
setErr("")
try {
  const data = await fetch(`${QAPI}/${site.id}/cookie`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ cookie }),
  }).then((r) => r.json())
  if (!data || !data.ok) throw new Error((data && data.error) || "保存失败")
  setCookieInputs((prev) => ({ ...prev, [site.id]: "" }))
  await refreshSiteMeta()
  setMsg(`✓ ${site.name} Cookie 已保存`)
} catch (e) {
  setErr(String((e && e.message) || e))
} finally {
  setLoginBusy(false)
}
  }

  const clearSiteCookie = async (site) => {
setLoginBusy(true)
setErr("")
try {
  const data = await fetch(`${QAPI}/${site.id}/cookie`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-dsh-study-client": "1" },
    body: JSON.stringify({ clear: true }),
  }).then((r) => r.json())
  if (!data || !data.ok) throw new Error((data && data.error) || "清除失败")
  await refreshSiteMeta()
  setMsg(`✓ ${site.name} Cookie 已清除`)
} catch (e) {
  setErr(String((e && e.message) || e))
} finally {
  setLoginBusy(false)
}
  }

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/settings`)
    if (!alive) return
    setCfg(data.config)
    setSubjects(data.subjects || [])
    if (data.version) setVersion(data.version)
  } catch (e) {
    if (alive) setErr(`读取配置失败：${e.message}`)
  }
})()
return () => { alive = false }
  }, [])

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2400)
return () => clearTimeout(timer)
  }, [msg])

  const patch = (value) => setCfg((prev) => ({ ...prev, ...value }))

  const patchUiTab = (value) => {
setUiTab(value)
try { localStorage.setItem(PANEL_TAB_KEY, value) } catch {}
setMsg('界面偏好已保存到本地')
  }

  const patchUiRange = (value) => {
setUiRange(value)
try { localStorage.setItem(RECORD_RANGE_KEY, String(value)) } catch {}
setMsg('界面偏好已保存到本地')
  }

  const save = async () => {
if (!cfg) return
setBusy('save')
setErr('')
setMsg('')
try {
  const data = await jsonFetch(`${API}/settings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ config: cfg }),
  })
  setCfg(data.config)
  setSubjects(data.subjects || [])
  if (data.version) setVersion(data.version)
  setMsg('设置已保存')
} catch (e) {
  setErr(`保存失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const reset = async () => {
if (busy) return
let ok = true
try {
  if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
    ok = window.confirm('恢复默认设置？默认科目、每日目标、心跳间隔、笔记目录和模型都会重置。')
  }
} catch { ok = true }
if (!ok) return
setBusy('reset')
setErr('')
setMsg('')
try {
  const data = await jsonFetch(`${API}/settings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ reset: true }),
  })
  setCfg(data.config)
  setSubjects(data.subjects || [])
  if (data.version) setVersion(data.version)
  setMsg('已恢复默认设置')
} catch (e) {
  setErr(`恢复默认失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const exportRecords = async () => {
setBusy('export')
setErr('')
setMsg('')
try {
  const data = await jsonFetch(`${API}/records?days=90`)
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `dsh-study-records-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
  setMsg('学习记录已导出（近 90 天 JSON）')
} catch (e) {
  setErr(`导出失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  // 数据目录占用：进入「数据目录」分组或点按钮时才统计（递归求目录大小有成本）
  const loadUsage = useCallback(async () => {
    setBusy('usage')
    setErr('')
    try {
      const data = await jsonFetch(`${API}/settings/usage`)
      setUsage(data)
    } catch (e) {
      setErr(`读取数据占用失败：${e.message}`)
    }
  }, [])

  const setRow = (label, hint, control) => h('div', { className: 'ds-set-row' },
h('div', { className: 'ds-set-label' }, h('b', null, label), h('span', null, hint)),
h('div', { className: 'ds-set-control' }, control))

  const setCard = (title, ...rows) => h('div', { className: 'ds-card ds-set-card' },
title ? h('div', { className: 'ds-card-title' }, title) : null, ...rows)

  // 六个独立设置界面：左侧导航切换，右侧只渲染当前分组。
  // cfg 在配置返回前是 null，分组定义必须等数据就绪后再计算，否则首屏白屏。
  const sectionDefs = cfg ? [
{
  id: 'login', label: '账号登录', hint: '登录态只保存在本机',
  view: setCard('',
    ...LOGIN_UI_SITES.flatMap((site) => [
      setRow(`${site.name}账号`,
        site.id === 'luogu'
          ? '推荐用浏览器登录：弹出洛谷登录窗口，登录成功后自动抓取 Cookie 并保存，窗口自动关闭；刷题工作台即可直连浏览洛谷完整题库'
          : '浏览器登录蓝桥云课，自动保存登录态；题库列表无需登录，登录后可在工作台直接打开蓝桥题面并保存草稿',
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
          h('span', { className: 'ds-hint' },
            siteMeta ? (siteMeta[metaKey(site.id)] ? '已保存 Cookie ✓' : '未登录') : '…'),
          h('button', {
            className: 'ds-btn ds-btn2', disabled: loginBusy || loginJob.running,
            onClick: () => browserLogin(site),
          }, loginJob.running && loginJob.site === site.id ? '登录中…' : '浏览器登录'))),
      setRow(`${site.name} Cookie`,
        site.id === 'luogu'
          ? '不想开浏览器时手动粘贴：洛谷页面 → F12 → 网络 → 任一请求 → 请求标头 → 复制整串 Cookie（需含 __client_id）'
          : '手动粘贴蓝桥云课的 Cookie：页面 → F12 → 网络 → 任一请求 → 请求标头 → 复制整串 Cookie',
        h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' } },
          h('input', {
            className: 'ds-input ds-wide',
            placeholder: siteMeta && siteMeta[metaKey(site.id)] ? '已保存（输入新值覆盖）' : `粘贴${site.name} Cookie`,
            value: cookieInputs[site.id] || '',
            onChange: (e) => setCookieInputs((prev) => ({ ...prev, [site.id]: e.target.value })),
          }),
          h('div', { style: { display: 'flex', gap: '8px' } },
            h('button', {
              className: 'ds-btn ds-btn2',
              disabled: loginBusy || !String(cookieInputs[site.id] || '').trim(),
              onClick: () => saveSiteCookie(site),
            }, '保存 Cookie'),
            siteMeta && siteMeta[metaKey(site.id)]
              ? h('button', { className: 'ds-btn ds-btn2', disabled: loginBusy, onClick: () => clearSiteCookie(site) }, '清除')
              : null))),
    ]),
    loginJob.running || loginJob.error
      ? h('div', { className: loginJob.error ? 'ds-err' : 'ds-hint', style: { paddingLeft: '2px' } },
          loginJob.error || loginJob.message || '登录中…')
      : null,
    loginJob.running && loginJob.qr
      ? h('div', { className: 'ds-col', style: { alignItems: 'center', gap: '6px', padding: '6px 0' } },
          h('img', {
            src: loginJob.qr, alt: '登录二维码',
            style: { width: '150px', height: '150px', borderRadius: '10px', border: '1px solid var(--ds-line)', background: '#fff' },
          }),
          h('span', { className: 'ds-hint' }, '用手机 App 扫码登录（二维码来自登录页），登录成功后自动保存'))
      : null),
},
{
  id: 'general', label: '通用', hint: '学习目标 · 记录统计 · 界面偏好',
  view: [
    setCard('学习目标',
      setRow('默认科目', '打开学习模块页签时默认选中的科目',
        h('select', {
          className: 'ds-select',
          value: cfg.defaultSubject || '',
          onChange: (e) => patch({ defaultSubject: e.target.value }),
        }, subjects.map((s) => h('option', { key: s.id, value: s.id }, s.name)))),
      setRow('每日目标（分钟）', '用于学习记录页的打卡完成度与连续天数统计，不限制使用',
        h('input', {
          className: 'ds-input ds-narrow',
          type: 'number', min: 5, max: 480, step: 5,
          value: cfg.dailyGoalMin ?? 30,
          onChange: (e) => patch({ dailyGoalMin: e.target.value }),
        }))),
    setCard('记录统计',
      setRow('心跳上报间隔（秒）', '停留在学习页面时的计时上报频率，15–120 秒，间隔越小统计越精确',
        h('input', {
          className: 'ds-input ds-narrow',
          type: 'number', min: 15, max: 120, step: 5,
          value: cfg.activityPingSec ?? 30,
          onChange: (e) => patch({ activityPingSec: e.target.value }),
        })),
      setRow('导出学习记录', '把近 90 天的时长序列、打卡与进度数据导出为 JSON 文件',
        h('button', {
          className: 'ds-btn ds-btn2', disabled: !!busy,
          onClick: exportRecords,
        }, busy === 'export' ? '导出中…' : '导出 JSON'))),
    setCard('界面偏好',
      setRow('默认打开页签', '打开智能学习面板时先显示哪个页面',
        h('select', {
          className: 'ds-select',
          value: uiTab,
          onChange: (e) => patchUiTab(e.target.value),
        },
          h('option', { value: 'records' }, '学习记录'),
          h('option', { value: 'modules' }, '学习模块'),
          h('option', { value: 'settings' }, '设置'))),
      setRow('学习记录默认范围', '学习记录页初始的统计范围',
        h('select', {
          className: 'ds-select',
          value: uiRange,
          onChange: (e) => patchUiRange(Number(e.target.value)),
        },
          h('option', { value: 7 }, '近 7 天'),
          h('option', { value: 30 }, '近 30 天'),
          h('option', { value: 90 }, '近 90 天')))),
  ],
},
{
  id: 'model', label: 'AI 模型', hint: '预留给后续 AI 功能',
  view: setCard('',
    setRow('模型 provider', '模型服务商标识，与其它插件的模型路由保持一致',
      h('input', {
        className: 'ds-input',
        value: cfg.model?.provider || '',
        onChange: (e) => patch({ model: { ...(cfg.model || {}), provider: e.target.value } }),
      })),
    setRow('模型名称', '预留给「AI 生成学习计划 / 批改」等后续功能，当前框架不主动调用',
      h('input', {
        className: 'ds-input',
        value: cfg.model?.model || '',
        onChange: (e) => patch({ model: { ...(cfg.model || {}), model: e.target.value } }),
      }))),
},
{
  id: 'data', label: '数据存储', hint: '全部数据只保存在本机，不会上传',
  view: [
    setCard('笔记存储',
      setRow('笔记根目录', '留空 = ~/.dsh/study/notebooks；目录下按「科目 / 模块 / 日期-标题.md」存放，保存后新笔记写入新目录',
        h('input', {
          className: 'ds-input ds-wide',
          placeholder: '~/.dsh/study/notebooks',
          value: cfg.notebookDir || '',
          onChange: (e) => patch({ notebookDir: e.target.value }),
        }))),
    setCard('数据目录',
      setRow('本机数据占用', '列出各数据目录的磁盘占用；所有数据只保存在本机，不会上传到任何服务器',
        h('button', {
          className: 'ds-btn ds-btn2', disabled: !!busy,
          onClick: loadUsage,
        }, busy === 'usage' ? '统计中…' : usage ? '重新统计' : '统计占用')),
      usage && usage.items
        ? usage.items.map((item) => setRow(item.label,
            item.desc,
            h('span', { className: 'ds-hint', style: { textAlign: 'right' } },
              item.exists ? fmtBytes(item.bytes) : '尚未创建',
              h('br', null),
              h('code', null, item.path))))
        : [setRow('尚未统计', '点右上「统计占用」按钮，列出学习数据、笔记、题库缓存等目录的大小',
            h('span', { className: 'ds-hint' }, '—'))],
      usage ? setRow('合计占用', '以上目录的总大小', h('b', null, fmtBytes(usage.totalBytes))) : null),
  ],
},
{
  id: 'about', label: '关于项目', hint: '版本与恢复默认',
  view: setCard('',
    setRow('版本', 'dsh-study 智能学习系统当前版本',
      h('span', { className: 'ds-hint' }, version ? `v${version}` : '…')),
    setRow('数据说明', '所有学习数据、笔记、题库缓存与登录态都只保存在本机 ~/.dsh/ 目录，不会上传到任何服务器',
      h('span', { className: 'ds-hint' }, '本机存储')),
    setRow('恢复默认设置', '默认科目、每日目标、心跳间隔、笔记目录和模型都会重置',
      h('button', {
        className: 'ds-btn ds-btn2', disabled: !!busy,
        onClick: reset,
      }, busy === 'reset' ? '恢复中…' : '恢复默认'))),
},
  ] : []
  const activeSection = sectionDefs.find((item) => item.id === activeSec) || sectionDefs[0] || null

  return h('div', { className: 'ds' },
h('div', { className: 'ds-hero' },
  h('div', { className: 'ds-hero-head' },
    h('h2', { className: 'ds-title' }, '设置'),
    h('span', { className: 'ds-badge' }, 'SETTINGS'),
    version ? h('span', { className: 'ds-hint' }, `v${version}`) : null,
    h('div', { className: 'ds-spacer' }),
    h('button', { className: 'ds-btn ds-btn2', onClick: save, disabled: !!busy },
      busy === 'save' ? '保存中…' : '保存设置')),
  h('p', { className: 'ds-intro' },
    '项目设置：学习目标、站点账号、AI 模型与数据存储集中管理。左侧按分类切换，每个分类是独立界面；数据类设置修改后点右上角保存，界面偏好即时生效；所有数据只保存在本机。')),

err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

!cfg
  ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '读取中…'))
  : h('div', { className: 'ds-set-layout' },

      // 左侧导航：5 个扁平大项，彩点 + 名称 + 灰色说明小字，层级一目了然
      h('nav', { className: 'ds-set-nav', 'aria-label': '设置分类' },
        h('div', { className: 'ds-set-nav-title' }, '设置'),
        SETTINGS_NAV_GROUPS.map((group) => h('button', {
          key: group.id, type: 'button',
          className: `ds-set-nav-item tone-${group.tone}` + (activeSec === group.id ? ' is-active' : ''),
          'aria-current': activeSec === group.id ? 'true' : undefined,
          onClick: () => gotoSec(group.id),
        },
          h('i', { 'aria-hidden': 'true' }),
          h('span', { className: 'ds-set-nav-main' },
            h('span', { className: 'ds-set-nav-label' }, group.label),
            h('span', { className: 'ds-set-nav-desc' }, group.desc))))),

      // 右侧：只渲染当前分组的独立设置界面
      h('div', { className: 'ds-col', style: { gap: '10px', minWidth: 0 } },
        h('div', { className: 'ds-set-section' },
          h('div', { className: 'ds-set-sec-head' },
            h('h3', { className: 'ds-set-sec-title' }, activeSection.label),
            h('span', { className: 'ds-spacer' }),
            h('span', { className: 'ds-hint' }, activeSection.hint)),
          activeSection.view),

        h('div', { className: 'ds-row', style: { padding: '4px 2px 0' } },
          h('button', { className: 'ds-btn', onClick: save, disabled: !!busy },
            busy === 'save' ? '保存中…' : '保存设置'),
          h('span', { className: 'ds-spacer' }),
          h('span', { className: 'ds-hint' }, '数据类设置修改后需点击保存；界面偏好即时生效'))))
  )
}

function StudyPanel() {
  useStyleOnce()
  const [home, setHome] = useState(null)
  const [subjectId, setSubjectId] = useState('')
  const [overview, setOverview] = useState(null)
  const [view, setView] = useState('subjects')
  const [moduleId, setModuleId] = useState('')
  const [notes, setNotes] = useState([])
  const [note, setNote] = useState(null)
  const [loadingHome, setLoadingHome] = useState(true)
  const [loadingSubject, setLoadingSubject] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  // 主面板三个页签：学习记录（默认）/ 学习模块 / 设置，记住上次选择。
  // 错题回顾已嵌入听力 / 阅读 / 套题各学习模块页，不再单独设页签。
  const [panelTab, setPanelTab] = useState(() => {
try {
  const saved = localStorage.getItem(PANEL_TAB_KEY)
  return ['records', 'modules', 'settings'].includes(saved) ? saved : 'records'
} catch { return 'records' }
  })
  const panelTabRef = useRef(panelTab)
  useEffect(() => {
panelTabRef.current = panelTab
try { localStorage.setItem(PANEL_TAB_KEY, panelTab) } catch {}
  }, [panelTab])

  const PANEL_TABS = [
{ id: 'records', label: '学习记录' },
{ id: 'modules', label: '学习模块' },
{ id: 'settings', label: '设置' },
  ]
  const tabBar = h('div', { className: 'ds-tabs', role: 'tablist', 'aria-label': '智能学习' },
PANEL_TABS.map((item) => h('button', {
  key: item.id, type: 'button', role: 'tab',
  className: 'ds-tab' + (panelTab === item.id ? ' is-active' : ''),
  'aria-selected': panelTab === item.id,
  onClick: () => setPanelTab(item.id),
}, item.label)))

  const loadHome = useCallback(async (silent) => {
if (!silent) setLoadingHome(true)
try {
  const data = await jsonFetch(`${API}/home`)
  setHome(data)
} catch (e) {
  setErr(`读取科目失败：${e.message}`)
} finally {
  if (!silent) setLoadingHome(false)
}
  }, [])

  useEffect(() => { loadHome() }, [loadHome])

  // 学习时长心跳：只统计页面可见、停在「学习模块」页签且已进入科目的时间，
  // 每 30 秒上报一次。切换科目 / 模块或标签页隐藏时重置计时。
  const activityCtx = useRef({ subject: '', module: '' })
  const activityLast = useRef(Date.now())
  useEffect(() => {
activityCtx.current = { subject: subjectId, module: moduleId }
activityLast.current = Date.now()
  }, [subjectId, moduleId])

  useEffect(() => {
if (typeof document === 'undefined') return undefined
const ping = () => {
  const now = Date.now()
  const ctx = activityCtx.current
  const seconds = Math.round((now - activityLast.current) / 1000)
  activityLast.current = now
  if (document.visibilityState !== 'visible' || panelTabRef.current !== 'modules' || !ctx.subject) return
  const pingSec = Math.max(15, Math.min(120, Math.round(Number(home?.pingSec) || 30)))
  if (seconds < 5 || seconds > pingSec * 3) return
  jsonFetch(`${API}/activity/ping`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ subject: ctx.subject, module: ctx.module, seconds }),
  }).then((data) => {
    if (data?.activity) setHome((prev) => (prev ? { ...prev, activity: data.activity } : prev))
  }).catch(() => {})
}
const reset = () => { activityLast.current = Date.now() }
const intervalMs = Math.max(15, Math.min(120, Math.round(Number(home?.pingSec) || 30))) * 1000
const timer = setInterval(ping, intervalMs)
document.addEventListener('visibilitychange', reset)
return () => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', reset)
}
  }, [home?.pingSec])

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2400)
return () => clearTimeout(timer)
  }, [msg])

  const fetchOverview = useCallback(async () => {
const data = await jsonFetch(`${API}/overview?subject=${encodeURIComponent(subjectId)}`)
setOverview(data)
return data
  }, [subjectId])

  useEffect(() => {
if (!subjectId) { setOverview(null); return }
let alive = true
setLoadingSubject(true)
setErr('')
fetchOverview()
  .catch((e) => { if (alive) setErr(`读取学习数据失败：${e.message}`) })
  .finally(() => { if (alive) setLoadingSubject(false) })
return () => { alive = false }
  }, [subjectId, fetchOverview])

  const enterSubject = (id) => {
setSubjectId(id)
setView('subject')
setModuleId('')
setNotes([])
setNote(null)
setErr('')
setMsg('')
  }

  const goHome = () => {
setView('subjects')
setSubjectId('')
setOverview(null)
setModuleId('')
setNotes([])
setNote(null)
setErr('')
setMsg('')
loadHome(true)
  }

  const backToSubject = () => {
setView('subject')
setModuleId('')
setNotes([])
setNote(null)
setErr('')
setMsg('')
  }

  // 这些模块有自己的数据加载逻辑，不需要再走通用笔记列表。
  const SELF_LOADING_MODULES = new Set([
'vocabulary', 'grammar', 'listening', 'reading', 'papers', 'writing', 'translation', 'competition',
'higher-math', 'linear-algebra', 'xi-gai', 'programming',
  ])

  // subjectOverride 让「继续学习」能从首页直接跳到另一个科目的模块。
  const openModule = async (id, subjectOverride) => {
const sid = String(subjectOverride || subjectId || '')
setModuleId(id)
setView('module')
setNote(null)
setNotes([])
setErr('')
setMsg('')
if (SELF_LOADING_MODULES.has(id) || C_MODULE_TAB[id] || CPP_MODULE_TAB[id] || PY_MODULE_TAB[id] || JAVA_MODULE_TAB[id] || GO_MODULE_TAB[id] || MYSQL_MODULE_TAB[id] || HTML_MODULE_TAB[id] || CSS_MODULE_TAB[id]) return
setBusy('notes')
try {
  const data = await jsonFetch(
    `${API}/notes?subject=${encodeURIComponent(sid)}&module=${encodeURIComponent(id)}`,
  )
  setNotes(data.notes || [])
} catch (e) {
  setErr(`读取笔记失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  // 学习记录页「继续学习」：切到学习模块页签并直接进入对应模块。
  const continueTo = (sid, mid) => {
setPanelTab('modules')
setSubjectId(String(sid || ''))
setView('module')
setModuleId(String(mid || ''))
setNotes([])
setNote(null)
setErr('')
setMsg('')
openModule(String(mid || ''), String(sid || ''))
  }

  const openNote = async (name) => {
setBusy('note')
setErr('')
try {
  const data = await jsonFetch(
    `${API}/note?subject=${encodeURIComponent(subjectId)}&module=${encodeURIComponent(moduleId)}&name=${encodeURIComponent(name)}`,
  )
  setNote(data.note)
} catch (e) {
  setErr(`读取笔记失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const refresh = async () => {
if (busy) return
if (view === 'subjects') {
  await loadHome(true)
  setMsg('已刷新')
  return
}
if (view === 'subject') {
  setBusy('refresh')
  setErr('')
  try {
    await fetchOverview()
    setMsg('已刷新')
  } catch (e) {
    setErr(`刷新失败：${e.message}`)
  } finally {
    setBusy('')
  }
}
  }

  const activeSubject = home?.subjects?.find((item) => item.id === subjectId) || overview?.subject || null
  // 语言模块不再出现在注册表里，从「编程语言」选择页进入时用本地表补齐名称。
  const activeModule = overview?.modules?.find((item) => item.id === moduleId)
|| PROGRAMMING_LANG_BY_ID.get(moduleId) || null

  const modulePercent = (item) => {
const totalTasks = Number(item?.progress?.total) || 0
const done = Number(item?.progress?.done) || 0
return totalTasks ? Math.round((done / totalTasks) * 100) : 0
  }

  const heroAccent = activeModule
? accentStyle(activeModule.id)
: accentStyle(activeSubject?.id || '', 0)

  // 页签① 学习记录：数据可视化仪表盘（独立组件，自带数据加载）。
  if (panelTab === 'records') {
return h('div', { className: 'ds-panel' },
  h('div', { className: 'ds-panel-inner' }, tabBar, h(RecordsPage, { onContinue: continueTo })))
  }

  // 页签③ 全局设置。
  if (panelTab === 'settings') {
return h('div', { className: 'ds-panel' },
  h('div', { className: 'ds-panel-inner' }, tabBar, h(GlobalSettingsPage)))
  }

  // 页签② 学习模块：只保留科目 / 模块导航，数据面板在学习记录页。
  // 首页：科目卡片
  if (view === 'subjects') {
return h('div', { className: 'ds-panel' },
  h('div', { className: 'ds-panel-inner' },
    tabBar,
    h('div', { className: 'ds-hero', style: accentStyle('', 0) },
      h('span', { className: 'ds-hero-mark', 'aria-hidden': 'true' }, '学'),
      h('div', { className: 'ds-hero-kicker' }, 'STUDY CENTER'),
      h('div', { className: 'ds-hero-head' },
        h('h1', { className: 'ds-title' }, '学习模块'),
        h('span', { className: 'ds-badge' }, 'MODULES'),
        h('div', { className: 'ds-spacer' }),
        h('button', { className: 'ds-btn ds-btn2', onClick: refresh, disabled: !!busy || loadingHome },
          loadingHome ? '刷新中…' : '刷新')),
      h('p', { className: 'ds-intro' },
        '按科目组织学习内容。先选科目，再进模块：词汇模块提供四级 / 六级词库，其它模块用于任务清单和学习笔记。学习数据与图表在「学习记录」页查看。')),

    err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
    msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

    loadingHome && !home
      ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在读取科目…'))
      : home?.subjects?.length
        ? h('div', { className: 'ds-subjects' },
            home.subjects.map((subject, index) => {
              const percent = subject.stats.taskTotal
                ? Math.round((subject.stats.taskDone / subject.stats.taskTotal) * 100)
                : 0
              return h('button', {
                key: subject.id,
                type: 'button',
                className: 'ds-subject',
                style: accentStyle(subject.id, index),
                onClick: () => enterSubject(subject.id),
                title: subject.description,
              },
                h('div', { className: 'ds-subject-head' },
                  h('span', { className: 'ds-badge-big' }, subject.badge),
                  h('span', { className: 'ds-subject-name' }, subject.name),
                  h('span', { className: 'ds-spacer' }),
                  h('span', { className: 'ds-badge' },
                    subject.stats.moduleCount ? `${subject.stats.moduleCount} 个模块` : '内容建设中')),
                h('div', { className: 'ds-subject-desc' }, subject.description),
                subject.modules.length
                  ? h('div', { className: 'ds-subject-mods' },
                      subject.modules.map((item) => h('span', { key: item.id, className: 'ds-mini' }, item.name)))
                  : h('div', { className: 'ds-subject-mods' },
                      h('span', { className: 'ds-mini' }, '模块规划中')),
                h('div', { className: 'ds-subject-stats' },
                  h('span', null, '笔记 ', h('b', null, subject.stats.noteCount), ' 篇'),
                  h('span', null, '任务 ', h('b', null, `${subject.stats.taskDone}/${subject.stats.taskTotal}`))),
                h('div', { className: 'ds-subject-foot' },
                  subject.stats.taskTotal
                    ? h('div', { className: 'ds-progress ds-subject-bar' },
                        h('div', {
                          className: 'ds-progress-fill' + (percent >= 100 ? ' is-done' : ''),
                          style: { width: percent + '%' },
                        }))
                    : h('span', { className: 'ds-hint' },
                        subject.stats.moduleCount ? '按模块推进学习' : '内容建设中'),
                  h('span', { className: 'ds-subject-arrow' },
                    !subject.stats.moduleCount ? '敬请期待'
                      : subject.stats.taskTotal ? `${percent}% · 进入学习 →`
                      : '进入学习 →')))
            }))
        : h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '没有可展示的科目。')),
  ))
  }

  // 科目页 / 模块页
  const widePanel = view === 'module'
&& (moduleId === 'higher-math' || moduleId === 'linear-algebra' || moduleId === 'xi-gai')
  // 做题模块全宽铺满：去掉面板限宽，做题界面空间完全放大
  const fullPanel = view === 'module' && moduleId === 'competition'
  return h('div', { className: 'ds-panel' },
h('div', { className: 'ds-panel-inner' + (widePanel ? ' is-wide' : '') + (fullPanel ? ' ds-full' : ''), style: heroAccent },
  tabBar,
  h('div', { className: 'ds-crumb' },
    h('button', { type: 'button', className: 'ds-crumb-btn', onClick: goHome }, '全部科目'),
    h('span', null, '/'),
    view === 'module'
      ? h('button', { type: 'button', className: 'ds-crumb-btn', onClick: backToSubject }, activeSubject?.name || subjectId)
      : h('span', null, activeSubject?.name || subjectId),
    view === 'module' && activeModule
      ? h('span', null, '/')
      : null,
    view === 'module' && activeModule
      ? h('span', null, activeModule.name)
      : null),

  // 大标题横幅只留在科目页；进入具体模块后不再展示 MODULE 横幅，
  // 面包屑（全部科目 / 科目 / 模块）保留用于返回导航。
  view === 'subject'
    ? h('div', { className: 'ds-hero', style: heroAccent },
        h('span', { className: 'ds-hero-mark', 'aria-hidden': 'true' },
          activeModule?.short || activeSubject?.badge || '学'),
        h('div', { className: 'ds-hero-kicker' }, 'SUBJECT'),
        h('div', { className: 'ds-hero-head' },
          h('h1', { className: 'ds-title' }, activeSubject?.name || '学习'),
          activeSubject?.badge ? h('span', { className: 'ds-badge' }, activeSubject.badge) : null,
          h('div', { className: 'ds-spacer' }),
          h('button', { className: 'ds-btn ds-btn2', onClick: refresh, disabled: !!busy || loadingSubject },
            busy === 'refresh' ? '刷新中…' : '刷新')),
        h('p', { className: 'ds-intro' },
          activeSubject?.description || '选择一个模块开始学习。'))
    : null,

  err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,
  msg ? h('div', { className: 'ds-msg', role: 'status' }, msg) : null,

  loadingSubject && !overview
    ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '正在读取学习数据…'))
    : !overview
      ? h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '还没有可展示的学习数据。'))
      : view === 'subject'
        ? h('div', { className: 'ds-col' },
            h('div', { className: 'ds-stats' },
              h('span', { className: 'ds-stat' }, '模块 ', h('b', null, overview.modules.length)),
              h('span', { className: 'ds-stat' }, '笔记 ', h('b', null, overview.totals.notes)),
              h('span', { className: 'ds-stat' }, '任务完成 ',
                h('b', null, `${overview.totals.done}/${overview.totals.tasks}`)),
              h('span', { className: 'ds-stat' }, '总完成度 ', h('b', null,
                `${overview.totals.tasks ? Math.round((overview.totals.done / overview.totals.tasks) * 100) : 0}%`))),
            overview.modules.length
              ? h('div', { className: 'ds-hint' }, '点任意模块进入学习；词汇模块内置四 / 六级词库，阅读模块内置四级 / 六级 / 考研题库，编程语言模块内置 C / C++ / Python / Java / Go / MySQL / HTML / CSS 八门语言（进入后选择语言，各含系统学习、题目与速查三个子模块），高等数学、线性代数与习概模块内置系统学习知识库。')
              : null,
            overview.modules.length === 0
              ? h('div', { className: 'ds-card' },
                  h('div', { className: 'ds-empty' },
                    '这个科目的学习内容还在建设中，后续会在这里展示模块。'))
              : h('div', { className: 'ds-grid' },
              overview.modules.map((item, index) => {
                const percent = modulePercent(item)
                return h('button', {
                  key: item.id,
                  type: 'button',
                  className: 'ds-module',
                  style: accentStyle(item.id, index),
                  onClick: () => openModule(item.id),
                  title: item.intro,
                },
                  h('div', { className: 'ds-module-head' },
                    h('span', { className: 'ds-badge-big' }, item.short),
                    h('span', { className: 'ds-module-name' }, item.name),
                    h('span', { className: 'ds-spacer' }),
                    h('span', { className: 'ds-count' },
                      item.id === 'vocabulary' ? '词库'
                        : item.id === 'grammar' ? '语法库'
                        : item.id === 'listening' ? '听力库'
                        : item.id === 'speaking' ? '口语库'
                        : item.id === 'reading' ? '阅读库'
                        : item.id === 'papers' ? '套题库'
                        : item.id === 'writing' ? '写作库'
                        : item.id === 'translation' ? '翻译库'
                        : item.id === 'competition' ? '刷题'
                        : item.id === 'higher-math' || item.id === 'linear-algebra' || item.id === 'xi-gai' ? '系统学习'
                        : item.id === 'programming' ? '8 门语言'
                        : `${item.noteCount} 篇`)),
                  h('div', { className: 'ds-module-intro' }, item.intro),
                  item.id === 'vocabulary'
                    ? h('div', { className: 'ds-hint' }, '四级核心 + 六级大纲 · 美音 / 英音')
                    : item.id === 'grammar'
                    ? h('div', { className: 'ds-hint' }, '时态 / 规则 / 例句 / 易错点')
                    : item.id === 'listening'
                    ? h('div', { className: 'ds-hint' }, 'VOA 真人原声 / 原文 / 译文 / 理解题')
                    : item.id === 'speaking'
                    ? h('div', { className: 'ds-hint' }, '话题卡 / 表达框架 / 示范回答 / 复盘笔记')
                    : item.id === 'reading'
                    ? h('div', { className: 'ds-hint' }, '四级 / 六级 / 考研 · 多题型阅读')
                    : item.id === 'papers'
                    ? h('div', { className: 'ds-hint' }, '四级 / 六级 / 考研 · 整卷计时')
                    : item.id === 'writing'
                    ? h('div', { className: 'ds-hint' }, '提纲 / 模板 / 范文 / 草稿 / 自评分')
                    : item.id === 'translation'
                    ? h('div', { className: 'ds-hint' }, '中文原文 / 参考译文 / 逐句拆解')
                    : item.id === 'competition'
                    ? h('div', { className: 'ds-hint' }, '按网站难度自动挑题 · AI 写学习笔记')
                    : item.id === 'programming'
                    ? h('div', { className: 'ds-hint' }, 'C / C++ / Python / Java / Go / MySQL / HTML / CSS · 进入后选择语言')
                    : item.id === 'higher-math'
                    ? h('div', { className: 'ds-hint' }, '系统学习 · 独立习题库 · 公式速查')
                    : item.id === 'linear-algebra'
                    ? h('div', { className: 'ds-hint' }, '系统学习 · 习题库 · 知识框架 / 考点')
                    : item.id === 'xi-gai'
                    ? h('div', { className: 'ds-hint' }, '导论 + 17 章 · 核心表述 / 材料分析')
                    : h('div', { className: 'ds-module-foot' },
                        h('div', { className: 'ds-progress', style: { flex: 1 } },
                          h('div', {
                            className: 'ds-progress-fill' + (item.progress.done >= item.progress.total && item.progress.total ? ' is-done' : ''),
                            style: { width: percent + '%' },
                          })),
                        h('span', { className: 'ds-module-pct' }, `${percent}%`)),
                  h('div', { className: 'ds-meta' },
                    item.id === 'vocabulary' ? '进入词库学习 →'
                      : item.id === 'grammar' ? '进入语法库 →'
                      : item.id === 'listening' ? '进入听力库 →'
                      : item.id === 'speaking' ? '进入口语库 →'
                      : item.id === 'reading' ? '进入阅读库 →'
                      : item.id === 'papers' ? '进入套题库 →'
                      : item.id === 'writing' ? '进入写作库 →'
                      : item.id === 'translation' ? '进入翻译库 →'
                      : item.id === 'competition' ? '进入竞赛刷题 →'
                      : item.id === 'programming' ? '选择编程语言 →'
                      : item.id === 'higher-math' ? '进入高等数学学习 →'
                      : item.id === 'linear-algebra' ? '进入线性代数学习 →'
                      : item.id === 'xi-gai' ? '进入习概学习 →'
                      : `任务 ${item.progress.done} / ${item.progress.total}`))
              })))
        : moduleId === 'vocabulary'
          ? h(VocabularyPanel)
          : moduleId === 'grammar'
          ? h(GrammarPanel)
          : moduleId === 'listening'
          ? h('div', { className: 'ds-col' }, h(ListeningPanel), h(MistakeReviewCard, { moduleId: 'listening' }))
          : moduleId === 'speaking'
          ? h(SpeakingPanel)
          : moduleId === 'reading'
          ? h('div', { className: 'ds-col' }, h(ReadingPanel), h(MistakeReviewCard, { moduleId: 'reading' }))
          : moduleId === 'papers'
          ? h('div', { className: 'ds-col' }, h(PapersPanel), h(MistakeReviewCard, { moduleId: 'papers' }))
          : moduleId === 'writing'
          ? h(WritingPanel)
          : moduleId === 'translation'
          ? h(TranslationPanel)
          : moduleId === 'competition'
            ? h(QuestionPanel)
            : moduleId === 'higher-math'
            ? h(HigherMathPanel)
            : moduleId === 'linear-algebra'
            ? h(LinearAlgebraPanel)
            : moduleId === 'xi-gai'
            ? h(XiGaiPanel)
            : moduleId === 'exam408'
            ? h(Exam408Panel)
            : moduleId === 'programming'
            ? h(ProgrammingLanguagePanel, { key: moduleId, onOpen: openModule })
            : CSS_MODULE_TAB[moduleId]
            ? h(CssLanguagePanel, { key: moduleId, moduleId })
            : HTML_MODULE_TAB[moduleId]
            ? h(HtmlLanguagePanel, { key: moduleId, moduleId })
            : MYSQL_MODULE_TAB[moduleId]
            ? h(MysqlLanguagePanel, { key: moduleId, moduleId })
            : GO_MODULE_TAB[moduleId]
            ? h(GoLanguagePanel, { key: moduleId, moduleId })
            : JAVA_MODULE_TAB[moduleId]
            ? h(JavaLanguagePanel, { key: moduleId, moduleId })
            : PY_MODULE_TAB[moduleId]
            ? h(PyLanguagePanel, { key: moduleId, moduleId })
            : CPP_MODULE_TAB[moduleId]
            ? h(CppLanguagePanel, { key: moduleId, moduleId })
            : C_MODULE_TAB[moduleId]
            ? h(CLanguagePanel, { key: moduleId, moduleId })
            : activeModule
            ? h('div', { className: 'ds-card ds-detail' },
                h('div', { className: 'ds-detail-head' },
                  h('h3', { className: 'ds-detail-title' }, `${activeModule.name} · 学习框架`),
                  h('span', { className: 'ds-badge' }, `完成度 ${modulePercent(activeModule)}%`),
                  h('span', { className: 'ds-spacer' }),
                  h('button', { className: 'ds-btn3', onClick: backToSubject }, '返回模块')),
                activeModule.goals?.length
                  ? h('div', { className: 'ds-goals' },
                      h('div', { className: 'ds-label', style: { marginBottom: '2px' } }, '阶段目标'),
                      activeModule.goals.map((goal, index) => h('div', { key: index, className: 'ds-goal' }, goal)))
                  : null,
                h('div', { className: 'ds-note-card' },
                  h('div', { className: 'ds-row' },
                    h('div', { className: 'ds-card-title' }, `学习笔记（${notes.length}）`),
                    h('span', { className: 'ds-spacer' }),
                    h('span', { className: 'ds-hint' }, busy === 'notes' ? '读取中…' : '')),
                  notes.length
                    ? h('div', { className: 'ds-notes' },
                        notes.map((item) =>
                          h('button', {
                            key: item.name,
                            type: 'button',
                            className: 'ds-note' + (note?.name === item.name ? ' is-active' : ''),
                            onClick: () => openNote(item.name),
                            title: item.name,
                          },
                            h('span', { className: 'ds-note-title' }, item.title || item.name),
                            h('span', { className: 'ds-meta' }, fmtTime(item.updatedAt)))))
                    : h('div', { className: 'ds-empty' },
                        '这个模块还没有笔记。可以让 AI 通过 tools/study.mjs 写入，或把 Markdown 放进模块目录。'),
                  note
                    ? h('div', { className: 'ds-note-view' },
                        h('div', { className: 'ds-row' },
                          h('span', { className: 'ds-note-title', style: { fontWeight: 600 } }, note.title || note.name),
                          h('span', { className: 'ds-spacer' }),
                          h(CopyButton, { text: note.content || '', label: '复制笔记' }),
                          h('button', { className: 'ds-btn3', onClick: () => setNote(null) }, '关闭')),
                        h('pre', { className: 'ds-pre' }, note.content || ''))
                    : null))
            : h('div', { className: 'ds-card' }, h('div', { className: 'ds-empty' }, '模块不存在。')),
))
}

/* ── 侧边栏图标与挂载 ───────────────────────────────────────────────── */

function StudyIcon() {
  return h('svg', {
width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
  },
h('path', {
  d: 'M4 5.5C6.7 4.4 9.3 4.4 12 5.5C14.7 4.4 17.3 4.4 20 5.5V18.5C17.3 17.4 14.7 17.4 12 18.5C9.3 17.4 6.7 17.4 4 18.5V5.5Z',
  stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round',
}),
h('path', { d: 'M12 5.5V18.5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
h('path', { d: 'M7 9H9.5M7 12H9.5M14.5 9H17M14.5 12H17', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))
}

function apply(ctx) {
  ctx.effect(() =>
ctx.slots.inject('settings.section', () =>
  ctx.slots.register(
    { name: 'settings.section', id: 'study', order: 8, label: () => '学习' },
    StudySettings,
  )))

  ctx.effect(() =>
ctx.slots.inject('sidebar.panellist', () =>
  ctx.slots.register(
    { name: 'sidebar.panellist', id: 'dsh-study', order: 34, label: () => '智能学习' },
    StudyIcon,
  )))

  ctx.effect(() =>
ctx.slots.inject('main', () =>
  ctx.slots.register({ name: 'main', key: 'dsh-study' }, StudyPanel)))
}


export const inject = ['slots']
export const __test = {
  nbTokenizeLine,
  nbHighlight,
  nbTokenizePythonLine,
  nbHighlightPython,
  nbHighlightJava,
  nbFilterProblems,
  ideTokenize,
  CodeEditor,
  CodePlayground,
}

export {
  ACTIVITY_TYPE_LABEL,
  Donut,
  GlobalSettingsPage,
  MISTAKE_ACCENTS,
  MISTAKE_LABELS,
  MistakeReviewCard,
  PANEL_TAB_KEY,
  QUESTION_TYPE_LABELS,
  RECORD_RANGE_KEY,
  RecordsPage,
  ScoreTrend,
  StudyIcon,
  StudyPanel,
  TodaySession,
  TrendChart,
  WORD_TYPE_LABELS,
  apply,
  fmtMinutesText,
  heatLevelClass,
}
