/**
 * 英语语法库
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { h, useEffect, useState } from './react.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, jsonFetch, statusLabel, useLastId, useListShortcuts, useStyleOnce } from './shared.js'

/* ── 语法数据库 ─────────────────────────────────────────────────────── */

function GrammarPanel() {
  useStyleOnce()
  const [catalog, setCatalog] = useState(null)
  const [stats, setStats] = useState(null)
  const [topics, setTopics] = useState([])
  const [total, setTotal] = useState(0)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useLastId('grammar')
  const [topic, setTopic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingTopic, setLoadingTopic] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2200)
return () => clearTimeout(timer)
  }, [msg])

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/grammar/stats`)
    if (!alive) return
    setCatalog(data.catalog)
    setStats(data.stats)
  } catch (e) {
    if (alive) setErr(`读取语法数据库失败：${e.message}`)
  }
})()
return () => { alive = false }
  }, [])

  useEffect(() => {
let alive = true
setLoading(true)
;(async () => {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (category) params.set('category', category)
  if (level) params.set('level', level)
  if (status) params.set('status', status)
  params.set('pageSize', '200')
  try {
    const data = await jsonFetch(`${API}/grammar/topics?${params.toString()}`)
    if (!alive) return
    const list = data.topics || []
    setCatalog(data.catalog)
    setTopics(list)
    setTotal(data.total || 0)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setLoading(false)
  } catch (e) {
    if (alive) { setErr(`读取语法专题失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [query, category, level, status])

  useEffect(() => {
if (!selectedId) { setTopic(null); return undefined }
let alive = true
setLoadingTopic(true)
;(async () => {
  try {
    const data = await jsonFetch(`${API}/grammar/topic?id=${encodeURIComponent(selectedId)}`)
    if (!alive) return
    setTopic(data.topic)
    setLoadingTopic(false)
  } catch (e) {
    if (alive) { setErr(`读取专题失败：${e.message}`); setLoadingTopic(false) }
  }
})()
return () => { alive = false }
  }, [selectedId])

  const applySearch = (event) => {
if (event) event.preventDefault()
setQuery(queryInput.trim())
  }

  const patchTopic = async (id, patch, quiet = false) => {
setBusy(id)
setErr('')
try {
  const data = await jsonFetch(`${API}/grammar/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, ...patch }),
  })
  setStats(data.stats)
  setTopics((list) => list.map((item) => (
    item.id === id ? { ...item, status: data.progress.status, star: data.progress.star } : item
  )))
  setTopic((current) => (
    current && current.id === id ? { ...current, progress: data.progress } : current
  ))
  if (!quiet) setMsg(patch.star !== undefined ? (patch.star ? '已收藏' : '已取消收藏') : '学习状态已更新')
} catch (e) {
  setErr(`更新状态失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  // 键盘快捷键：← / → 在专题列表里切换上一条 / 下一条（与背单词模块一致）。
  useListShortcuts({ items: topics, selectedId, onSelect: setSelectedId, disabled: Boolean(busy) })

  const selectedStatus = topic?.progress?.status || 'new'
  const selectedStar = topic?.progress?.star === true

  return h('div', { className: 'ds-col' },
stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '专题 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
      h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
      h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
      h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)))
  : null,

msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

h('div', { className: 'ds-vocab ds-grammar' },
  h('div', { className: 'ds-card ds-vocab-list-card' },
    h('div', { className: 'ds-row' },
      h('div', { className: 'ds-card-title' }, '语法专题'),
      h('span', { className: 'ds-badge' }, `${total} 个`),
      h('span', { className: 'ds-spacer' }),
      loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
      h('span', { className: 'ds-hint' }, `${catalog?.categories?.length || 0} 个分类`)),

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
          placeholder: '搜索语法点、规则或关键词',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索语法专题',
        })),
      h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
      query ? h('button', { className: 'ds-btn ds-btn2', type: 'button', onClick: () => { setQuery(''); setQueryInput('') } }, '清除') : null),

    h('div', { className: 'ds-filters' },
      h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按语法分类筛选' },
        h('span', { className: 'ds-filter-label' }, '分类'),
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

      h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按难度筛选' },
        h('span', { className: 'ds-filter-label' }, '难度'),
        h('div', { className: 'ds-chipbar' },
          ['', '基础', '进阶', '高频'].map((item) =>
            h('button', {
              key: item || 'all',
              type: 'button',
              className: 'ds-chip' + (level === item ? ' is-on' : ''),
              onClick: () => setLevel(item),
            }, item || '全部')))),

      h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按学习状态筛选' },
        h('span', { className: 'ds-filter-label' }, '状态'),
        h('div', { className: 'ds-chipbar' },
          STATUS_FILTERS.map((item) =>
            h('button', {
              key: item.id || 'all',
              type: 'button',
              className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
              onClick: () => setStatus(item.id),
            }, item.label))))),

    loading && !topics.length
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取语法数据库' },
          [0, 1, 2, 3, 4, 5].map((item) =>
            h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
      : topics.length
        ? h('div', { className: 'ds-word-list ds-grammar-list' },
            topics.map((item) =>
              h('div', { key: item.id, className: 'ds-word-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-word' + (selectedId === item.id ? ' is-active' : ''),
                  onClick: () => setSelectedId(item.id),
                },
                  h('div', { className: 'ds-word-main' },
                    h('span', { className: 'ds-word-name' }, item.title),
                    h('span', { className: 'ds-word-phone' }, `${item.categoryName} · ${item.level}`)),
                  h('span', { className: 'ds-word-trans' }, item.summary),
                  item.status === 'new'
                    ? h('span', {
                        className: 'ds-status-dot is-new',
                        title: statusLabel('new'),
                        'aria-label': statusLabel('new'),
                      })
                    : h('span', { className: 'ds-status is-' + item.status }, statusLabel(item.status))),
                h('button', {
                  type: 'button',
                  className: 'ds-star-btn' + (item.star ? ' is-on' : ''),
                  title: item.star ? '取消收藏' : '收藏',
                  'aria-label': item.star ? '取消收藏' : '收藏',
                  disabled: Boolean(busy),
                  onClick: () => patchTopic(item.id, { star: !item.star }, true),
                }, item.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' }, '没有匹配的语法专题')),

  h('div', { className: 'ds-vocab-side' },
    h('div', { className: 'ds-card ds-detail-card' },
      topic
        ? h('div', { className: 'ds-col' },
            h('div', { className: 'ds-detail-kicker' }, 'GRAMMAR TOPIC'),
            h('div', { className: 'ds-word-title' },
              h('h3', null, topic.title),
              h('span', { className: 'ds-badge' }, topic.level),
              h('span', { className: 'ds-badge' }, topic.categoryName)),
            h('div', { className: 'ds-detail-toolbar' },
              h('span', { className: 'ds-hint' },
                `${topic.rules.length} 条规则 · ${topic.examples.length} 个例句`),
              h('span', { className: 'ds-spacer' }),
              h('button', {
                type: 'button',
                className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchTopic(topic.id, { star: !selectedStar }),
              }, selectedStar ? '★ 已收藏' : '☆ 收藏')),

            topic.summary
              ? h('div', { className: 'ds-grammar-summary' }, topic.summary)
              : null,

            topic.rules.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, '规则'),
                  h('div', { className: 'ds-grammar-rules' },
                    topic.rules.map((rule, index) =>
                      h('div', { key: index, className: 'ds-grammar-rule' }, rule))))
              : null,

            topic.examples.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, '例句'),
                  h('div', { className: 'ds-grammar-examples' },
                    topic.examples.map((example, index) =>
                      h('div', { key: index, className: 'ds-example' },
                        h('p', { className: 'en' }, example.en),
                        example.zh ? h('p', { className: 'zh' }, example.zh) : null))))
              : null,

            topic.pitfalls.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, '易错点'),
                  h('div', { className: 'ds-grammar-pitfalls' },
                    topic.pitfalls.map((item, index) =>
                      h('div', { key: index, className: 'ds-grammar-pitfall' }, item))))
              : null,

            topic.keywords.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, '关键词'),
                  h('div', { className: 'ds-grammar-kws' },
                    topic.keywords.map((item, index) =>
                      h('span', { key: index, className: 'ds-kw' }, item))))
              : null,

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
              `${topic.categoryName} · ${topic.level}${topic.rules.length ? ` · ${topic.rules.length} 条规则` : ''}`))
        : h('div', { className: 'ds-insert' },
            h('div', { className: 'ds-insert-mark' }, '法'),
            h('div', { className: 'ds-insert-title' },
              loadingTopic ? '正在读取专题…' : '选一个语法专题开始'),
            h('div', { className: 'ds-insert-text' },
              '查看规则、例句和易错点，并标记自己的掌握状态。')))),
),

h('div', { className: 'ds-hint' },
  '语法库覆盖词法、句法、16 种时态、语态情态、非谓语、从句、特殊句式、构词搭配和四六级应试应用；学习状态保存在 ~/.dsh/study/grammar-progress.json。'),
h('div', { className: 'ds-hint' },
  '建议先读规则和例句，再回到自己的作文或错句本里找同类结构，标记为「学习中 / 已掌握」方便下次复习。'),
  )
}

export {
  GrammarPanel,
}
