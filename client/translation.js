/**
 * 英语翻译库
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { ScoreTrend } from './app.js'
import { h, useEffect, useState } from './react.js'
import { READING_LEVEL_COLORS } from './reading.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, jsonFetch, useLastId, useListShortcuts, useStyleOnce } from './shared.js'
import { countDraftWords, draftTime } from './writing.js'

/* ── 英语翻译：中文段落 + 译文草稿 + 参考译文 ────────────────────── */

function TranslationPanel() {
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
  const [selectedId, setSelectedId] = useLastId('translation')
  const [passage, setPassage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingPassage, setLoadingPassage] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [draft, setDraft] = useState('')
  const [showReference, setShowReference] = useState(false)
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
    const data = await jsonFetch(`${API}/translation/stats`)
    if (!alive) return
    setCatalog(data.catalog)
    setStats(data.stats)
  } catch (e) {
    if (alive) setErr(`读取翻译数据库失败：${e.message}`)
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
    const data = await jsonFetch(`${API}/translation/passages?${params.toString()}`)
    if (!alive) return
    const list = data.passages || []
    setCatalog(data.catalog)
    setPassages(list)
    setTotal(data.total || 0)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setLoading(false)
  } catch (e) {
    if (alive) { setErr(`读取翻译段落失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [query, level, type, difficulty, status, reloadKey])

  useEffect(() => {
setShowReference(false)
setScoreInput('')
setErr('')
if (!selectedId) {
  setPassage(null)
  setDraft('')
  setLoadingPassage(false)
  return undefined
}
let alive = true
setLoadingPassage(true)
setPassage(null)
;(async () => {
  try {
    const data = await jsonFetch(`${API}/translation/passage?id=${encodeURIComponent(selectedId)}`)
    if (!alive) return
    setPassage(data.passage)
    setDraft(data.passage?.draft?.text || '')
    setLoadingPassage(false)
  } catch (e) {
    if (alive) { setErr(`读取翻译段落失败：${e.message}`); setLoadingPassage(false) }
  }
})()
return () => { alive = false }
  }, [selectedId])

  const applySearch = (event) => {
if (event) event.preventDefault()
setQuery(queryInput.trim())
  }

  const saveDraftText = async (text, quiet = false) => {
if (!passage) return null
setBusy('draft')
setErr('')
try {
  const data = await jsonFetch(`${API}/translation/draft`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: passage.id, text }),
  })
  setPassage((current) => (
    current && current.id === passage.id ? { ...current, draft: data.draft } : current
  ))
  setDraft(data.draft.text)
  if (!quiet) {
    setMsg(data.draft.text ? `译文已保存（${data.draft.wordCount} 词）` : '译文草稿已清空')
  }
  return data.draft
} catch (e) {
  setErr(`保存译文失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const patchPassage = async (id, patch, quiet = false) => {
if (passage && passage.id === id && draft !== (passage.draft?.text || '')) {
  await saveDraftText(draft, true)
}
setBusy(id)
setErr('')
try {
  const data = await jsonFetch(`${API}/translation/progress`, {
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
      : patch.score !== undefined ? '自评分已保存' : '学习状态已更新')
  }
  return data
} catch (e) {
  setErr(`更新翻译状态失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const selectPassage = async (id) => {
if (id === selectedId) return
if (passage && draft !== (passage.draft?.text || '')) {
  const saved = await saveDraftText(draft, true)
  if (!saved) return
}
setSelectedId(id)
  }

  const submitScore = async () => {
if (!passage) return
const score = Number(scoreInput)
if (String(scoreInput).trim() === '' || !Number.isFinite(score) || score < 0 || score > 100) {
  setMsg('请输入 0–100 的自评分')
  return
}
if (draft !== (passage.draft?.text || '')) await saveDraftText(draft, true)
const data = await patchPassage(passage.id, {
  score: Math.round(score),
  historyRecord: { score: Math.round(score) },
}, true)
if (data) setMsg(`已记录自评分 ${Math.round(score)} 分`)
  }

  // 键盘快捷键：← / → 在文章列表里切换上一篇 / 下一篇（与背单词模块一致，切换前自动保存译文）。
  useListShortcuts({ items: passages, selectedId, onSelect: selectPassage, disabled: Boolean(busy) })

  const levelColor = (id) => READING_LEVEL_COLORS[id] || 'var(--ds-brand)'
  const selectedStatus = passage?.progress?.status || 'new'
  const selectedStar = passage?.progress?.star === true
  const words = countDraftWords(draft)
  const accentStyle = { '--read-accent': levelColor(passage?.level) }
  const section = (label, extra, ...children) =>
h('div', { className: 'ds-read-section' },
  h('div', { className: 'ds-read-label' }, label, extra || null),
  ...children)

  return h('div', { className: 'ds-col' },
stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '段落 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '原文 ', h('b', null, `${stats.chars} 字`)),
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
      h('div', { className: 'ds-card-title' }, '翻译段落'),
      h('span', { className: 'ds-badge' }, `${total} 段`),
      h('span', { className: 'ds-spacer' }),
      loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
      h('span', { className: 'ds-hint' }, `${catalog?.charTotal || 0} 字`)),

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
          placeholder: '搜索标题、原文或关键词',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索翻译段落',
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
        h('span', { className: 'ds-read-filter-label' }, '话题'),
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
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取翻译数据库' },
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
                  onClick: () => selectPassage(item.id),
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
                    h('span', null, `${item.charCount} 字 · ${item.minutes} 分钟`),
                    item.star ? h('span', { className: 'ds-read-date' }, '★') : null)),
                h('button', {
                  type: 'button',
                  className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                  title: item.star ? '取消收藏' : '收藏',
                  'aria-label': item.star ? '取消收藏' : '收藏',
                  disabled: Boolean(busy),
                  onClick: () => patchPassage(item.id, { star: !item.star }, true),
                }, item.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' }, '没有匹配的翻译段落')),

  h('div', { className: 'ds-card ds-read-detail', style: accentStyle },
    passage
      ? h('div', { className: 'ds-col' },
          h('div', { className: 'ds-read-head' },
            h('div', { className: 'ds-read-kicker' }, `TRANSLATION · ${passage.levelName}`),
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
              h('span', { className: 'ds-read-topic' }, passage.source)),
            h('div', { className: 'ds-read-tools' },
              h('span', { className: 'ds-hint' },
                `${passage.charCount} 字 · 建议 ${passage.minutes} 分钟 · 参考译文 ${passage.referenceWords} 词`))),

          section('SOURCE', null,
            h('div', { className: 'ds-trans-src' },
              passage.paragraphs.map((text, index) =>
                h('p', { key: index }, text)))),

          section('YOUR TRANSLATION',
            h('b', null, `${words} 词`),
            h('span', { className: 'ds-spacer' }),
            passage.draft?.updatedAt
              ? h('span', { className: 'ds-hint' }, `上次保存 ${draftTime(passage.draft.updatedAt)}`)
              : null,
            h('div', { className: 'ds-write-editor' },
              h('textarea', {
                className: 'ds-write-textarea',
                value: draft,
                spellCheck: false,
                placeholder: '先拆中文长句的主干，再补充修饰成分；注意时态、单复数和固定搭配。',
                onChange: (e) => setDraft(e.target.value),
                'aria-label': '译文草稿',
              }),
              h('div', { className: 'ds-write-bar' },
                h('span', { className: 'ds-write-count' }, `${words} 词`),
                h('span', { className: 'ds-spacer' }),
                h('button', {
                  type: 'button',
                  className: 'ds-btn3',
                  disabled: busy === 'draft',
                  onClick: () => saveDraftText(draft),
                }, busy === 'draft' ? '保存中…' : '保存译文'),
                draft
                  ? h('button', {
                      type: 'button',
                      className: 'ds-btn3',
                      disabled: busy === 'draft',
                      onClick: () => saveDraftText(''),
                    }, '清空')
                  : null))),

          section('REFERENCE',
            h('span', { className: 'ds-spacer' }),
            h('button', {
              type: 'button',
              className: 'ds-btn3',
              onClick: () => setShowReference((value) => !value),
            }, showReference ? '隐藏参考译文' : '显示参考译文'),
            showReference
              ? h('div', { className: 'ds-col' },
                  h('div', { className: 'ds-trans-ref' }, passage.reference),
                  passage.segments.length
                    ? h('div', { className: 'ds-read-section' },
                        h('div', { className: 'ds-read-label' }, 'SEGMENTS', h('b', null, `${passage.segments.length} 句`)),
                        passage.segments.map((entry, index) =>
                          h('div', { key: index, className: 'ds-trans-seg' },
                            h('div', { className: 'ds-trans-seg-zh' }, entry.zh),
                            h('div', { className: 'ds-trans-seg-en' }, entry.en),
                            entry.note ? h('div', { className: 'ds-trans-seg-note' }, entry.note) : null)))
                    : null)
              : h('div', { className: 'ds-hint' }, '先独立翻译，再展开参考译文与逐句拆解。')),

          passage.phrases.length
            ? section('PHRASES', null,
                h('div', { className: 'ds-write-grid' },
                  passage.phrases.map((entry, index) =>
                    h('div', { key: index, className: 'ds-trans-phrase' },
                      h('b', null, entry.zh),
                      h('span', null, entry.en)))))
            : null,

          passage.structures.length
            ? section('STRUCTURES', null,
                h('div', { className: 'ds-write-grid' },
                  passage.structures.map((entry, index) =>
                    h('div', { key: index, className: 'ds-write-card' },
                      h('b', null, entry.pattern),
                      entry.example ? h('code', null, entry.example) : null,
                      entry.note ? h('span', null, entry.note) : null))))
            : null,

          passage.tips.length
            ? section('TIPS', null,
                h('div', { className: 'ds-read-tips' },
                  passage.tips.map((tip, index) =>
                    h('div', { key: index, className: 'ds-read-tip' }, tip))))
            : null,

          passage.pitfalls.length
            ? section('PITFALLS', null,
                h('div', { className: 'ds-read-tips' },
                  passage.pitfalls.map((tip, index) =>
                    h('div', { key: index, className: 'ds-read-tip' }, tip))))
            : null,

          passage.checklist.length
            ? section('CHECKLIST', null,
                h('div', { className: 'ds-trans-check' },
                  passage.checklist.map((item, index) =>
                    h('div', { key: index }, item))))
            : null,

          section('SELF ASSESSMENT',
            h('b', null, passage.progress.attempts ? `已评 ${passage.progress.attempts} 次` : ''),
            h('span', { className: 'ds-spacer' }),
            Number.isFinite(passage.progress.lastScore)
              ? h('span', { className: 'ds-hint' }, `最近 ${passage.progress.lastScore} 分`)
              : null,
            h('div', { className: 'ds-write-score' },
              h('input', {
                type: 'number',
                min: 0,
                max: 100,
                value: scoreInput,
                placeholder: '0–100',
                onChange: (e) => setScoreInput(e.target.value),
                'aria-label': '翻译自评分',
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
                onClick: () => patchPassage(passage.id, { status: item.id }),
              }, item.label))),

          h('div', { className: 'ds-meta' },
            `${passage.levelName} · ${passage.difficulty} · ${passage.typeName}${passage.progress.attempts ? ` · 已评 ${passage.progress.attempts} 次` : ''}${Number.isFinite(passage.progress.lastScore) ? ` · 最近 ${passage.progress.lastScore} 分` : ''}`,
            h(ScoreTrend, { history: passage.progress.history })))
      : h('div', { className: 'ds-insert' },
          h('div', { className: 'ds-insert-mark' }, '译'),
          h('div', { className: 'ds-insert-title' },
            loadingPassage ? '正在读取翻译段落…' : '选一段开始翻译'),
          h('div', { className: 'ds-insert-text' },
            '先划分意群、确定主干，再处理修饰与衔接；参考译文默认隐藏，写完再对照。')))),

h('div', { className: 'ds-hint' },
  '翻译题库覆盖四级、六级与考研，按文化、社会、教育、科技、生态、经济、历史与生活八类话题组织，全部为原创模拟。'),
h('div', { className: 'ds-hint' },
  '译文草稿与自评分只保存在本机；切换段落时未保存的修改会自动写入草稿。'),
  )
}

export {
  TranslationPanel,
}
