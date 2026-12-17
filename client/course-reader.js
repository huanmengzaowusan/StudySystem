/**
 * 通用课程阅读器：考研 408 同款学习 UI。
 * 顶部筛选器（章节 / 小节下拉）→ 章节汇总或大字号小节阅读区；
 * 快捷键 ←/→ 切换小节、↑ 标记「学习中」、↓ 标记「已掌握」、Esc 返回章节汇总。
 * 适用于共享「章节 → 小节（body/knowledge/keypoints/formulas/examples/exercises/pitfalls/code）」
 * 模型的全部课程型模块：八门编程语言、高等数学、线性代数、习概。
 */
import { h, useEffect, useMemo, useState } from './react.js'
import { API, useStyleOnce } from './shared.js'
import { MathText } from './math-text.js'

const css = `
.ds408{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary,#20242b);min-width:0}
.ds408-toolbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ds408-btn{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));border-radius:9px;background:transparent;color:inherit;padding:8px 15px;font-size:13px;font-weight:550;cursor:pointer;transition:background .15s,border-color .15s,filter .15s}
.ds408-btn:hover{background:rgba(91,140,255,.08);border-color:rgba(91,140,255,.35)}
.ds408-btn.primary{background:var(--dsw-alias-brand-primary,#5b8cff);border-color:transparent;color:#fff;font-weight:650}
.ds408-btn:disabled{opacity:.45;cursor:default}
/* 高优先级（.ds408 .ds408-select = 0,2,0）压过宿主主题的「类+元素」select 规则；对称 padding + 自适应高度保证文字垂直居中 */
.ds408 .ds408-select{height:auto;min-height:40px;line-height:1.5;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.05));color:inherit;font:inherit;font-size:13.5px;padding:8px 12px;margin:0;outline:none;cursor:pointer;width:100%;text-overflow:ellipsis;box-sizing:border-box}
.ds408 .ds408-select:focus{border-color:var(--dsw-alias-brand-primary,#5b8cff)}
.ds408-field{flex:1;min-width:180px;max-width:440px;display:flex;align-items:center;gap:8px}
.ds408-field-label{font-size:12px;font-weight:750;letter-spacing:1px;color:var(--dsw-alias-label-tertiary,#86909c);flex:none}
.ds408-hint{margin-left:auto}
.ds408-tag{font-size:11px;padding:3.5px 10px;border-radius:99px;background:rgba(127,127,127,.12);color:var(--dsw-alias-label-secondary,#667085);white-space:nowrap}
.ds408-tag.is-learning{background:rgba(245,158,11,.16);color:#b45309}
.ds408-tag.is-mastered{background:rgba(22,163,74,.14);color:#15803d}
.ds408-topbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:14px}
.ds408-reader{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:15px;padding:24px 28px;min-height:440px;min-width:0}
.ds408-reader .ds408-prose{font-size:16.5px;line-height:2}
.ds408-reader .ds408-block{padding:16px 18px;margin-top:14px}
.ds408-reader .ds408-label{font-size:12px;margin-bottom:8px}
.ds408-heading{font-size:24px;font-weight:800;line-height:1.4;margin:0}
.ds408-label{font-size:11.5px;font-weight:750;color:var(--dsw-alias-label-tertiary,#86909c);letter-spacing:1px;text-transform:uppercase;margin-bottom:7px}
.ds408-prose{font-size:14px;line-height:1.9;white-space:pre-wrap;color:var(--dsw-alias-label-secondary,#596273);min-width:0;word-break:break-word}
.ds408-block{padding:14px 16px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.07));border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16));margin-top:12px}
.ds408-tags{display:flex;gap:7px;flex-wrap:wrap}
.ds408-section{padding:18px 0;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16))}
.ds408-section:last-child{border-bottom:0}
.ds408-section h4{font-size:17px;margin:0 0 10px;font-weight:750}
.ds408-kp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:9px;margin-top:10px}
.ds408-kp{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));border-radius:11px;background:transparent;color:inherit;padding:12px 14px;cursor:pointer;font:inherit;transition:border-color .15s,background .15s;flex-direction:column;align-items:stretch}
.ds408-kp:hover{border-color:rgba(91,140,255,.4);background:rgba(91,140,255,.07)}
.ds408-kp-top{display:flex;align-items:center;gap:8px}
.ds408-kp-title{font-size:13.5px;font-weight:650;flex:1;min-width:0;line-height:1.5}
.ds408-id{font-size:11px;color:var(--dsw-alias-label-tertiary,#86909c);font-family:ui-monospace,monospace;flex:none}
.ds408-pre{margin:10px 0 0;padding:13px 15px;border-radius:11px;background:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.1));border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16));font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:13px;line-height:1.7;overflow:auto;max-height:420px;white-space:pre}
.ds408-empty{padding:40px 14px;text-align:center;color:var(--dsw-alias-label-tertiary,#86909c);font-size:13.5px;line-height:1.8}
.ds408-error{padding:11px 14px;border-radius:10px;background:rgba(220,80,80,.1);color:#dc5050;font-size:13px;line-height:1.6}
@media(max-width:680px){.ds408-reader{padding:16px}.ds408-heading{font-size:20px}}
`

async function getJson(path) {
  const response = await fetch(path, { headers: { accept: 'application/json' } })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.ok === false) throw new Error(data.error || `请求失败（${response.status}）`)
  return data
}
async function postJson(path, body) {
  const response = await fetch(path, { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.ok === false) throw new Error(data.error || `请求失败（${response.status}）`)
  return data
}

const STATUS_TEXT = { learning: '学习中', mastered: '已掌握' }

export function CourseReader({ apiBase = `${API}/cdb`, moduleKey = '', labels = {} } = {}) {
  useStyleOnce()
  const L = {
    outline: labels.outline || '本章知识框架',
    examPoints: labels.examPoints || '常见考点',
    knowledge: labels.knowledge || '知识点',
    keypoints: labels.keypoints || '核心公式',
    examples: labels.examples || '典型例题',
    exercises: labels.exercises || '配套练习',
    pitfalls: labels.pitfalls || '易错点',
  }
  const key = moduleKey || String(apiBase || '').split('/').pop() || 'course'

  const [chapters, setChapters] = useState([])
  const [chapterId, setChapterId] = useState('')
  const [chapter, setChapter] = useState(null)
  const [sectionIndex, setSectionIndex] = useState(null)
  const [sectionStatus, setSectionStatus] = useState({})
  const [revealed, setRevealed] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (typeof document === 'undefined') return
    let style = document.getElementById('dsh-study/course-reader.css')
    if (!style) { style = document.createElement('style'); style.id = 'dsh-study/course-reader.css'; document.head.appendChild(style) }
    if (style.textContent !== css) style.textContent = css
  }, [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    getJson(`${apiBase}/chapters`)
      .then((data) => {
        if (!alive) return
        const list = data.chapters || []
        setChapters(list)
        setChapterId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
        setError('')
      })
      .catch((e) => { if (alive) setError(`读取章节失败：${e.message}`) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [apiBase])

  useEffect(() => {
    if (!chapterId) { setChapter(null); return undefined }
    let alive = true
    getJson(`${apiBase}/chapter?id=${encodeURIComponent(chapterId)}`)
      .then((data) => { if (alive) { setChapter(data.chapter); setSectionIndex(null); setRevealed({}); setError('') } })
      .catch((e) => { if (alive) { setChapter(null); setError(`读取章节失败：${e.message}`) } })
    return () => { alive = false }
  }, [chapterId, apiBase])

  useEffect(() => {
    let alive = true
    getJson(`${API}/course-progress?module=${encodeURIComponent(key)}`)
      .then((data) => { if (alive) setSectionStatus(data.progress?.sections || {}) })
      .catch(() => { /* 进度读取失败静默，不影响阅读 */ })
    return () => { alive = false }
  }, [key])

  const sections = useMemo(() => chapter?.sections || [], [chapter])
  const currentStatus = sectionIndex == null ? '' : (sectionStatus[`${chapterId}#${sectionIndex}`]?.status || '')

  const setStatus = async (status) => {
    if (sectionIndex == null || !chapter) return
    const sectionKey = `${chapterId}#${sectionIndex}`
    try {
      await postJson(`${API}/course-progress`, { module: key, key: sectionKey, status })
      setSectionStatus((prev) => {
        const next = { ...prev }
        if (status === 'not_started') delete next[sectionKey]
        else next[sectionKey] = { key: sectionKey, status }
        return next
      })
      setError('')
    } catch (e) { setError(`保存学习状态失败：${e.message}`) }
  }

  // 小节阅读时：← 上一个 / → 下一个 / ↑ 学习中 / ↓ 已掌握 / Esc 返回章节汇总（输入控件内不拦截）
  useEffect(() => {
    if (!chapter || sectionIndex == null) return undefined
    const onKey = (e) => {
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === 'ArrowRight' && sectionIndex < sections.length - 1) { e.preventDefault(); setSectionIndex(sectionIndex + 1) }
      else if (e.key === 'ArrowLeft' && sectionIndex > 0) { e.preventDefault(); setSectionIndex(sectionIndex - 1) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setStatus('learning') }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setStatus('mastered') }
      else if (e.key === 'Escape') { e.preventDefault(); setSectionIndex(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [chapter, sectionIndex, sections.length])

  const lengthOf = (value) => (Array.isArray(value) ? value.length : 0)
  const chipsOf = (section) => [
    lengthOf(section.body) ? ['要点', lengthOf(section.body)] : null,
    lengthOf(section.knowledge) ? [L.knowledge, lengthOf(section.knowledge)] : null,
    lengthOf(section.keypoints) || lengthOf(section.formulas) ? [L.keypoints, lengthOf(section.keypoints) + lengthOf(section.formulas)] : null,
    lengthOf(section.examples) ? [L.examples, lengthOf(section.examples)] : null,
    lengthOf(section.exercises) ? [L.exercises, lengthOf(section.exercises)] : null,
    lengthOf(section.pitfalls) ? [L.pitfalls, lengthOf(section.pitfalls)] : null,
    section.code ? ['代码', 0] : null,
  ].filter(Boolean)

  const stats = chapter
    ? sections.reduce((acc, section) => {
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

  const statusTag = (status) => STATUS_TEXT[status]
    ? h('span', { className: `ds408-tag ${status === 'mastered' ? 'is-mastered' : 'is-learning'}` }, STATUS_TEXT[status])
    : null

  const toggleAnswer = (answerKey) => setRevealed((prev) => ({ ...prev, [answerKey]: !prev[answerKey] }))

  // ── 章节汇总 ──────────────────────────────────────────────────────────
  const item = chapters.find((chapterItem) => chapterItem.id === chapterId)
  const overview = chapter ? h('div', null,
    h('div', { className: 'ds408-label' }, `${chapter.level || ''}${chapter.level ? ' · ' : ''}${item ? `${item.sectionCount} 节 · ${item.pointCount} 要点` : `${sections.length} 节`}`),
    h('h2', { className: 'ds408-heading' }, chapter.title),
    chapter.summary ? h('p', { className: 'ds408-prose', style: { marginTop: 10 } }, chapter.summary) : null,
    tiles.length
      ? h('div', { className: 'ds-cdb-overview', style: { marginTop: 14 } },
        ...tiles.map((tile) => h('div', { key: tile.key, className: 'ds-cdb-stat' + (tile.brand ? ' is-brand' : '') },
          h('b', null, String(tile.value)), h('span', null, tile.label))))
      : null,
    chapter.outline?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, L.outline),
        chapter.outline.map((item, index) => h('div', { className: 'ds408-prose', key: index }, `${index + 1}. `, h(MathText, { text: item }))))
      : null,
    chapter.examPoints?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, L.examPoints),
        h('div', { className: 'ds408-tags' }, chapter.examPoints.map((item, index) => h('span', { className: 'ds408-tag', key: index }, item))))
      : null,
    h('div', { className: 'ds408-section', style: { marginTop: 18 } },
      h('div', { className: 'ds408-label' }, '本节小节'),
      h('div', { className: 'ds408-kp-grid' },
        sections.map((section, index) => {
          const chips = chipsOf(section)
          const st = sectionStatus[`${chapterId}#${index}`]?.status || ''
          return h('button', { className: 'ds408-kp', type: 'button', key: index, onClick: () => setSectionIndex(index) },
            h('div', { className: 'ds408-kp-top' },
              h('span', { className: 'ds408-id' }, `${index + 1}`),
              h('span', { className: 'ds408-kp-title' }, section.title),
              statusTag(st)),
            chips.length
              ? h('div', { className: 'ds-cdb-chips' },
                ...chips.map(([label, value], chipIndex) => h('span', { key: chipIndex, className: 'ds-cdb-chip' }, label, value ? h('b', null, String(value)) : null)))
              : null)
        }))))
    : h('div', { className: 'ds408-empty' }, loading ? '正在读取章节…' : '从上方筛选器选择章节开始学习。')

  // ── 小节阅读 ──────────────────────────────────────────────────────────
  const section = sectionIndex == null ? null : sections[sectionIndex]
  const sectionView = section ? h('div', null,
    h('div', { className: 'ds408-toolbar', style: { marginBottom: 10 } },
      h('button', { className: 'ds408-btn', type: 'button', onClick: () => setSectionIndex(null) }, '← 返回章节'),
      h('button', { className: 'ds408-btn', type: 'button', disabled: sectionIndex <= 0, onClick: () => setSectionIndex(sectionIndex - 1) }, '← 上一个'),
      h('span', { className: 'ds408-id', style: { fontSize: 12.5 } }, `${sectionIndex + 1} / ${sections.length}`),
      h('button', { className: 'ds408-btn', type: 'button', disabled: sectionIndex >= sections.length - 1, onClick: () => setSectionIndex(sectionIndex + 1) }, '下一个 →'),
      h('span', { style: { flex: 1 } }),
      statusTag(currentStatus)),
    h('div', { className: 'ds408-tags', style: { marginBottom: 10 } },
      h('span', { className: 'ds408-tag' }, chapter.title),
      h('span', { className: 'ds408-tag' }, '快捷键 ←/→ 切换 · ↑ 学习中 · ↓ 已掌握 · Esc 返回')),
    h('h2', { className: 'ds408-heading' }, section.title),
    section.body?.length
      ? h('div', { className: 'ds408-block', style: { borderLeft: '3px solid var(--dsw-alias-brand-primary,#5b8cff)' } },
        h('div', { className: 'ds408-label' }, '要点正文'),
        section.body.map((line, index) => h('div', { className: 'ds408-prose', key: index }, h(MathText, { text: line }))))
      : null,
    section.knowledge?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, `${L.knowledge}（${section.knowledge.length} 条）`),
        section.knowledge.map((item, index) => h('div', { className: 'ds408-prose', key: index }, h(MathText, { text: item }))))
      : null,
    (section.keypoints || section.formulas)?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, L.keypoints),
        (section.keypoints || section.formulas).map((line, index) => h('div', { className: 'ds408-prose', key: index }, h(MathText, { text: line }))))
      : null,
    section.code
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '示例代码'), h('pre', { className: 'ds408-pre' }, section.code))
      : null,
    section.examples?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, L.examples),
        section.examples.map((example, exampleIndex) => h('div', { key: exampleIndex, style: { marginTop: exampleIndex ? 10 : 0 } },
          h('div', { className: 'ds408-prose' }, `例 ${exampleIndex + 1}：`, h(MathText, { text: example.question })),
          (example.steps || []).map((step, stepIndex) => h('div', { className: 'ds408-prose', key: stepIndex }, `第 ${stepIndex + 1} 步：`, h(MathText, { text: step }))),
          example.answer ? h('div', { className: 'ds408-prose' }, '答案：', h(MathText, { text: example.answer })) : null)))
      : null,
    section.exercises?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, `${L.exercises}（${section.exercises.length} 题）`),
        section.exercises.map((exercise, exerciseIndex) => {
          const answerKey = `${chapterId}-${sectionIndex}-${exerciseIndex}`
          return h('div', { key: exerciseIndex, style: { marginTop: exerciseIndex ? 12 : 0 } },
            h('div', { className: 'ds408-toolbar' },
              h('div', { className: 'ds408-prose', style: { flex: 1, minWidth: 0 } }, `${exerciseIndex + 1}. [${exercise.level}] `, h(MathText, { text: exercise.question })),
              h('button', { type: 'button', className: 'ds408-btn', onClick: () => toggleAnswer(answerKey) }, revealed[answerKey] ? '收起答案' : '查看答案')),
            exercise.hint ? h('div', { className: 'ds408-prose', style: { fontSize: 13.5 } }, '提示：', h(MathText, { text: exercise.hint })) : null,
            revealed[answerKey]
              ? [
                h('div', { className: 'ds408-prose', key: 'a' }, '答案：', h(MathText, { text: exercise.answer })),
                exercise.analysis?.length
                  ? h('div', { key: 'analysis', style: { marginTop: 6 } },
                    exercise.analysis.map((step, stepIndex) => h('div', { className: 'ds408-prose', key: stepIndex }, `解析 ${stepIndex + 1}：`, h(MathText, { text: step }))))
                  : null,
              ]
              : null)
        }))
      : null,
    section.pitfalls?.length
      ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, L.pitfalls),
        section.pitfalls.map((item, index) => h('div', { className: 'ds408-prose', key: index }, h(MathText, { text: item }))))
      : null,
    h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '我的学习状态（快捷键 ↑ 学习中 · ↓ 已掌握）'),
      h('div', { className: 'ds408-toolbar' },
        h('button', { className: 'ds408-btn' + (currentStatus === 'learning' ? ' primary' : ''), type: 'button', onClick: () => setStatus('learning') }, '学习中'),
        h('button', { className: 'ds408-btn' + (currentStatus === 'mastered' ? ' primary' : ''), type: 'button', onClick: () => setStatus('mastered') }, '已掌握'),
        h('button', { className: 'ds408-btn', type: 'button', onClick: () => setStatus('not_started') }, '重置状态'))))
    : null

  return h('div', { className: 'ds408' },
    error ? h('div', { className: 'ds408-error', role: 'alert' }, error) : null,
    h('div', { className: 'ds408-topbar' },
      h('label', { className: 'ds408-field' },
        h('span', { className: 'ds408-field-label' }, '章节'),
        h('select', { style: { height: 'auto', minHeight: '40px', padding: '8px 12px', lineHeight: 1.5, boxSizing: 'border-box' }, className: 'ds408-select', value: chapterId, onChange: (e) => { if (e.target.value) setChapterId(e.target.value) }, 'aria-label': '选择章节' },
          h('option', { value: '' }, loading ? '正在读取章节…' : '选择章节'),
          chapters.map((item) => h('option', { key: item.id, value: item.id }, `${item.id} ${item.title}`)))),
      h('label', { className: 'ds408-field' },
        h('span', { className: 'ds408-field-label' }, '小节'),
        h('select', { style: { height: 'auto', minHeight: '40px', padding: '8px 12px', lineHeight: 1.5, boxSizing: 'border-box' }, className: 'ds408-select', value: sectionIndex == null ? '' : String(sectionIndex), onChange: (e) => { setSectionIndex(e.target.value === '' ? null : Number(e.target.value)) }, 'aria-label': '选择小节', disabled: !chapter },
          h('option', { value: '' }, '章节汇总'),
          sections.map((item, index) => h('option', { key: index, value: index }, `${index + 1}. ${item.title}`)))),
      h('span', { className: 'ds408-tag ds408-hint' }, '←/→ 切换 · ↑ 学习中 · ↓ 已掌握 · Esc 返回')),
    h('main', { className: 'ds408-reader' },
      !chapter ? overview : (sectionIndex == null ? overview : sectionView)))
}
