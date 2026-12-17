/**
 * 英语写作库
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { ScoreTrend } from './app.js'
import { h, useEffect, useState } from './react.js'
import { READING_LEVEL_COLORS } from './reading.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, jsonFetch, useLastId, useListShortcuts, useStyleOnce } from './shared.js'

/* ── 学习主面板：科目 → 模块 → 内容 ─────────────────────────────────── */

/* ── 英语写作：题目 + 草稿 + 自评分 ──────────────────────────────── */

const countDraftWords = (text) => {
  const matches = String(text ?? '').match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)
  return matches ? matches.length : 0
}

const draftTime = (iso) => {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('zh-CN', { hour12: false })
}

function WritingPanel() {
  useStyleOnce()
  const [catalog, setCatalog] = useState(null)
  const [stats, setStats] = useState(null)
  const [topics, setTopics] = useState([])
  const [total, setTotal] = useState(0)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('')
  const [type, setType] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useLastId('writing')
  const [topic, setTopic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingTopic, setLoadingTopic] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [draft, setDraft] = useState('')
  const [showSample, setShowSample] = useState(false)
  const [scoreInput, setScoreInput] = useState('')

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2400)
return () => clearTimeout(timer)
  }, [msg])

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/writing/stats`)
    if (!alive) return
    setCatalog(data.catalog)
    setStats(data.stats)
  } catch (e) {
    if (alive) setErr(`读取写作数据库失败：${e.message}`)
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
    const data = await jsonFetch(`${API}/writing/topics?${params.toString()}`)
    if (!alive) return
    const list = data.topics || []
    setCatalog(data.catalog)
    setTopics(list)
    setTotal(data.total || 0)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setLoading(false)
  } catch (e) {
    if (alive) { setErr(`读取写作题目失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [query, level, type, difficulty, status, reloadKey])

  useEffect(() => {
setShowSample(false)
setScoreInput('')
setErr('')
if (!selectedId) {
  setTopic(null)
  setDraft('')
  setLoadingTopic(false)
  return undefined
}
let alive = true
setLoadingTopic(true)
setTopic(null)
;(async () => {
  try {
    const data = await jsonFetch(`${API}/writing/topic?id=${encodeURIComponent(selectedId)}`)
    if (!alive) return
    setTopic(data.topic)
    setDraft(data.topic?.draft?.text || '')
    setLoadingTopic(false)
  } catch (e) {
    if (alive) { setErr(`读取写作题目失败：${e.message}`); setLoadingTopic(false) }
  }
})()
return () => { alive = false }
  }, [selectedId])

  const applySearch = (event) => {
if (event) event.preventDefault()
setQuery(queryInput.trim())
  }

  const saveDraftText = async (text, quiet = false) => {
if (!topic) return null
setBusy('draft')
setErr('')
try {
  const data = await jsonFetch(`${API}/writing/draft`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: topic.id, text }),
  })
  setTopic((current) => (
    current && current.id === topic.id ? { ...current, draft: data.draft } : current
  ))
  setDraft(data.draft.text)
  if (!quiet) {
    setMsg(data.draft.text ? `草稿已保存（${data.draft.wordCount} 词）` : '草稿已清空')
  }
  return data.draft
} catch (e) {
  setErr(`保存草稿失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const patchTopic = async (id, patch, quiet = false) => {
if (topic && topic.id === id && draft !== (topic.draft?.text || '')) {
  await saveDraftText(draft, true)
}
setBusy(id)
setErr('')
try {
  const data = await jsonFetch(`${API}/writing/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, ...patch }),
  })
  setStats(data.stats)
  setTopics((list) => list.map((item) => (
    item.id === id
      ? { ...item, status: data.progress.status, star: data.progress.star, lastScore: data.progress.lastScore }
      : item
  )))
  setTopic((current) => (
    current && current.id === id ? { ...current, progress: data.progress } : current
  ))
  setReloadKey((value) => value + 1)
  if (!quiet) {
    setMsg(patch.star !== undefined
      ? (patch.star ? '已收藏' : '已取消收藏')
      : patch.score !== undefined ? '自评分已保存' : '学习状态已更新')
  }
  return data
} catch (e) {
  setErr(`更新写作状态失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const selectTopic = async (id) => {
if (id === selectedId) return
if (topic && draft !== (topic.draft?.text || '')) {
  const saved = await saveDraftText(draft, true)
  if (!saved) return
}
setSelectedId(id)
  }

  const submitScore = async () => {
if (!topic) return
const score = Number(scoreInput)
if (String(scoreInput).trim() === '' || !Number.isFinite(score) || score < 0 || score > 100) {
  setMsg('请输入 0–100 的自评分')
  return
}
if (draft !== (topic.draft?.text || '')) await saveDraftText(draft, true)
const data = await patchTopic(topic.id, {
  score: Math.round(score),
  words: countDraftWords(draft),
  historyRecord: { score: Math.round(score) },
}, true)
if (data) setMsg(`已记录自评分 ${Math.round(score)} 分`)
  }

  // 键盘快捷键：← / → 在题目列表里切换上一题 / 下一题（与背单词模块一致，切换前自动保存草稿）。
  useListShortcuts({ items: topics, selectedId, onSelect: selectTopic, disabled: Boolean(busy) })

  const levelColor = (id) => READING_LEVEL_COLORS[id] || 'var(--ds-brand)'
  const selectedStatus = topic?.progress?.status || 'new'
  const selectedStar = topic?.progress?.star === true
  const words = countDraftWords(draft)
  const accentStyle = { '--read-accent': levelColor(topic?.level) }
  const section = (label, extra, ...children) =>
h('div', { className: 'ds-read-section' },
  h('div', { className: 'ds-read-label' }, label, extra || null),
  ...children)

  return h('div', { className: 'ds-col' },
stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '题目 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
      h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
      h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
      h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
      h('span', { className: 'ds-stat' }, '练习 ', h('b', null, stats.attempts)),
      h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)))
  : null,

msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

h('div', { className: 'ds-read' },
  h('div', { className: 'ds-card ds-read-list' },
    h('div', { className: 'ds-row' },
      h('div', { className: 'ds-card-title' }, '写作题目'),
      h('span', { className: 'ds-badge' }, `${total} 题`),
      h('span', { className: 'ds-spacer' }),
      loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
      h('span', { className: 'ds-hint' }, '原创模拟')),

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
          placeholder: '搜索标题、要求、提纲或关键词',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索写作题目',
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

    loading && !topics.length
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取写作数据库' },
          [0, 1, 2, 3, 4, 5].map((item) =>
            h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
      : topics.length
        ? h('div', { className: 'ds-read-scroll' },
            topics.map((item) =>
              h('div', { key: item.id, className: 'ds-word-row ds-read-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-read-item' + (selectedId === item.id ? ' is-active' : ''),
                  style: { '--item-accent': levelColor(item.level) },
                  onClick: () => selectTopic(item.id),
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
                    h('span', null, `${item.minutes} 分钟 · ${item.wordLimit || '120+ 词'}`),
                    item.star ? h('span', { className: 'ds-read-date' }, '★') : null)),
                h('button', {
                  type: 'button',
                  className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                  title: item.star ? '取消收藏' : '收藏',
                  'aria-label': item.star ? '取消收藏' : '收藏',
                  disabled: Boolean(busy),
                  onClick: () => patchTopic(item.id, { star: !item.star }, true),
                }, item.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' }, '没有匹配的写作题目')),

  h('div', { className: 'ds-card ds-read-detail', style: accentStyle },
    topic
      ? h('div', { className: 'ds-col' },
          h('div', { className: 'ds-read-head' },
            h('div', { className: 'ds-read-kicker' }, `WRITING · ${topic.levelName}`),
            h('div', { className: 'ds-row' },
              h('h3', { className: 'ds-read-title' }, topic.title),
              h('span', { className: 'ds-spacer' }),
              h('button', {
                type: 'button',
                className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { star: !selectedStar }),
              }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
            h('div', { className: 'ds-read-meta' },
              h('span', { className: 'ds-read-lv is-' + topic.level }, topic.levelName),
              h('span', { className: 'ds-read-pill is-diff-' + topic.difficulty }, topic.difficulty),
              h('span', { className: 'ds-read-pill is-type' }, topic.typeName),
              topic.zhTitle ? h('span', { className: 'ds-read-topic' }, topic.zhTitle) : null),
            h('div', { className: 'ds-read-tools' },
              h('span', { className: 'ds-hint' },
                `建议 ${topic.minutes} 分钟 · ${topic.wordLimit || '词数不限'} · 参考范文 ${topic.sampleWords} 词`))),

          section('WRITING TASK', null,
            h('div', { className: 'ds-paper-prompt' }, topic.prompt),
            topic.situation ? h('div', { className: 'ds-hint' }, topic.situation) : null),

          topic.outline.length
            ? section('OUTLINE', h('b', null, `${topic.outline.length} 点`),
                h('div', { className: 'ds-write-outline' },
                  topic.outline.map((line, index) =>
                    h('div', { key: index }, line))))
            : null,

          section('YOUR DRAFT',
            h('b', null, `${words} 词`),
            h('span', { className: 'ds-spacer' }),
            topic.draft?.updatedAt
              ? h('span', { className: 'ds-hint' }, `上次保存 ${draftTime(topic.draft.updatedAt)}`)
              : null,
            h('div', { className: 'ds-write-editor' },
              h('textarea', {
                className: 'ds-write-textarea',
                value: draft,
                spellCheck: false,
                placeholder: '在这里写作文：先列提纲，再逐段展开，最后留两分钟检查语法与搭配。',
                onChange: (e) => setDraft(e.target.value),
                'aria-label': '作文草稿',
              }),
              h('div', { className: 'ds-write-bar' },
                h('span', { className: 'ds-write-count' + (words > 300 ? ' is-over' : '') },
                  `${words} 词${topic.wordLimit ? ` · 目标 ${topic.wordLimit}` : ''}`),
                h('span', { className: 'ds-spacer' }),
                h('button', {
                  type: 'button',
                  className: 'ds-btn3',
                  disabled: busy === 'draft',
                  onClick: () => saveDraftText(draft),
                }, busy === 'draft' ? '保存中…' : '保存草稿'),
                draft
                  ? h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: busy === 'draft',
                      onClick: () => saveDraftText(''),
                    }, '清空')
                  : null))),

          topic.structure.length
            ? section('STRUCTURE', null,
                h('div', { className: 'ds-write-grid' },
                  topic.structure.map((entry, index) =>
                    h('div', { key: index, className: 'ds-write-card' },
                      h('b', null, entry.name),
                      h('code', null, entry.pattern),
                      entry.note ? h('span', null, entry.note) : null))))
            : null,

          section('SAMPLE',
            h('b', null, `${topic.sampleWords} 词`),
            h('span', { className: 'ds-spacer' }),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              onClick: () => setShowSample((value) => !value),
            }, showSample ? '收起参考范文' : '显示参考范文'),
            h('div', { className: 'ds-write-samples' },
              showSample
                ? h('div', { className: 'ds-write-sample-text' }, topic.sample)
                : h('div', { className: 'ds-hint' }, '建议先独立完成，再对照范文检查结构与表达。'))),

          topic.sentences.length
            ? section('USEFUL SENTENCES', null,
                h('div', { className: 'ds-write-grid' },
                  topic.sentences.map((entry, index) =>
                    h('div', { key: index, className: 'ds-write-row' },
                      h('b', null, entry.en),
                      h('span', null, entry.zh)))))
            : null,

          topic.expressions.length
            ? section('EXPRESSIONS', null,
                h('div', { className: 'ds-read-vocab' },
                  topic.expressions.map((entry, index) =>
                    h('span', { key: index, className: 'ds-read-vocab-chip' },
                      h('b', null, entry.en),
                      h('span', null, entry.zh)))))
            : null,

          topic.pitfalls.length
            ? section('PITFALLS', null,
                h('div', { className: 'ds-read-tips' },
                  topic.pitfalls.map((tip, index) =>
                    h('div', { key: index, className: 'ds-read-tip' }, tip))))
            : null,

          topic.checklist.length
            ? section('CHECKLIST', null,
                h('div', { className: 'ds-trans-check' },
                  topic.checklist.map((item, index) =>
                    h('div', { key: index }, item))))
            : null,

          section('SELF ASSESSMENT',
            h('b', null, topic.progress.attempts ? `已评 ${topic.progress.attempts} 次` : ''),
            h('span', { className: 'ds-spacer' }),
            Number.isFinite(topic.progress.lastScore)
              ? h('span', { className: 'ds-hint' }, `最近 ${topic.progress.lastScore} 分`)
              : null,
            h('div', { className: 'ds-write-score' },
              h('input', {
                type: 'number',
                min: 0,
                max: 100,
                value: scoreInput,
                placeholder: '0–100',
                onChange: (e) => setScoreInput(e.target.value),
                'aria-label': '写作自评分',
              }),
              h('button', {
                type: 'button',
                className: 'ds-btn',
                disabled: Boolean(busy),
                onClick: submitScore,
              }, '记录自评分'),
              h('span', { className: 'ds-spacer' }),
              [60, 70, 80, 90].map((value) =>
                h('button', {
                  key: value,
                  type: 'button',
                  className: 'ds-chip' + (String(value) === String(scoreInput) ? ' is-on' : ''),
                  onClick: () => setScoreInput(String(value)),
                }, String(value))))),

          h('div', { className: 'ds-actions' },
            h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
            STATUS_ACTIONS.map((item) =>
              h('button', {
                key: item.id,
                type: 'button',
                className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { status: item.id }),
              }, item.label))),

          h('div', { className: 'ds-meta' },
            `${topic.levelName} · ${topic.difficulty} · ${topic.typeName}${topic.progress.attempts ? ` · 已评 ${topic.progress.attempts} 次` : ''}${Number.isFinite(topic.progress.lastScore) ? ` · 最近 ${topic.progress.lastScore} 分` : ''}`,
            h(ScoreTrend, { history: topic.progress.history })))
      : h('div', { className: 'ds-insert' },
          h('div', { className: 'ds-insert-mark' }, '写'),
          h('div', { className: 'ds-insert-title' },
            loadingTopic ? '正在读写作题目…' : '选一道题开始写'),
          h('div', { className: 'ds-insert-text' },
            '先按提纲列骨架，限时成文，再用自查清单逐项检查；草稿会保存在本机。')))),

h('div', { className: 'ds-hint' },
  '写作题库覆盖四级、六级与考研，按议论文、建议、书信、通知、图表、图画六类组织，全部为原创模拟题。'),
h('div', { className: 'ds-hint' },
  '草稿与自评分只保存在本机；切换题目时未保存的修改会自动写入草稿。'),
  )
}

export {
  WritingPanel,
  countDraftWords,
  draftTime,
}
