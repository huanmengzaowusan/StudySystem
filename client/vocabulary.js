/**
 * 英语词汇（四 / 六级背单词）
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { h, useCallback, useEffect, useRef, useState } from './react.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, VOCAB_BOOK_KEY, VOCAB_LAST_KEY, getActiveAudio, jsonFetch, setActiveAudio, speakFallback, statusLabel, stopPlayback, useStyleOnce } from './shared.js'

function VocabularyPanel() {
  useStyleOnce()
  // 首次挂载时读一次「上次背词位置」，之后不再回读（避免覆盖用户当前操作）。
  const savedLastRef = useRef(null)
  if (savedLastRef.current === null) {
savedLastRef.current = (() => {
  try { return JSON.parse(localStorage.getItem(VOCAB_LAST_KEY) || 'null') || {} } catch { return {} }
})()
  }
  const [books, setBooks] = useState([])
  const [bookId, setBookId] = useState(() => {
try { return localStorage.getItem(VOCAB_BOOK_KEY) || '' } catch { return '' }
  })
  const [stats, setStats] = useState(null)
  const [words, setWords] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(() => {
const savedPage = Number(savedLastRef.current?.page)
return Number.isFinite(savedPage) && savedPage >= 1 ? Math.floor(savedPage) : 1
  })
  const [pages, setPages] = useState(1)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState('')
  const [status, setStatus] = useState('')
  const [order, setOrder] = useState('asc')
  const [seed, setSeed] = useState('')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [playing, setPlaying] = useState('')
  // 翻页后要自动选中的位置：'first' = 新页第一个单词，'last' = 新页最后一个单词。
  const pendingSelectRef = useRef('')
  // 「恢复上次背词」只在进插件后的首次加载执行一次。
  const restoreDoneRef = useRef(false)

  // 持续记忆背词位置：词书 + 页码 + 当前选中单词，重进插件后自动恢复。
  useEffect(() => {
try {
  localStorage.setItem(VOCAB_LAST_KEY, JSON.stringify({ book: bookId, page, w: selected?.w || '' }))
} catch {}
  }, [bookId, page, selected])

  useEffect(() => () => stopPlayback(), [])

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2200)
return () => clearTimeout(timer)
  }, [msg])

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/vocab/books`)
    if (!alive) return
    const list = data.books || []
    setBooks(list)
    setBookId((prev) => (list.some((book) => book.id === prev) ? prev : (list[0]?.id || '')))
  } catch (e) {
    if (alive) { setErr(`读取词库失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [])

  // 切换词库：记住选择，并清空筛选与当前词。
  // 首次挂载不重置：页码与选中词来自 localStorage 记忆，交给恢复流程。
  const bookInitRef = useRef(false)
  useEffect(() => {
if (!bookId) return
try { localStorage.setItem(VOCAB_BOOK_KEY, bookId) } catch {}
if (!bookInitRef.current) {
  bookInitRef.current = true
  return
}
stopPlayback()
setPlaying('')
setPage(1)
setQuery('')
setQueryInput('')
setLetter('')
setStatus('')
setOrder('asc')
setSeed('')
setSelected(null)
  }, [bookId])

  const loadStats = useCallback(async () => {
if (!bookId) return
try {
  const data = await jsonFetch(`${API}/vocab/stats?book=${encodeURIComponent(bookId)}`)
  setStats(data.stats)
} catch (e) {
  setErr(`读取词库统计失败：${e.message}`)
}
  }, [bookId])

  useEffect(() => { loadStats() }, [loadStats])

  useEffect(() => {
if (!bookId) return
let alive = true
setLoading(true)
setErr('')
const params = new URLSearchParams({ book: bookId, page: String(page), pageSize: '50' })
if (query) params.set('q', query)
if (letter) params.set('letter', letter)
if (status) params.set('status', status)
if (order) params.set('order', order)
if (order === 'random' && seed) params.set('seed', seed)
jsonFetch(`${API}/vocab/words?${params.toString()}`)
  .then((data) => {
    if (!alive) return
    const list = data.words || []
    setWords(list)
    setTotal(data.total || 0)
    setPages(data.pages || 1)
    if (data.page && data.page !== page) setPage(data.page)
    // 翻页（按钮 / N 键 / ← → 跨页）后自动选中约定位置的单词。
    const pending = pendingSelectRef.current
    if (pending && list.length) {
      pendingSelectRef.current = ''
      const pick = pending === 'last' ? list[list.length - 1] : list[0]
      if (pick?.w) openWord(pick.w)
    }
    // 重进插件后恢复上次正在背的单词（详情接口按词名查询，不依赖页码）。
    if (!restoreDoneRef.current) {
      restoreDoneRef.current = true
      const savedWord = savedLastRef.current?.w
      if (savedWord && savedLastRef.current?.book === bookId && list.length && !selected) {
        openWord(savedWord)
      }
    }
  })
  .catch((e) => { if (alive) setErr(`读取词条失败：${e.message}`) })
  .finally(() => { if (alive) setLoading(false) })
return () => { alive = false }
  }, [bookId, query, letter, status, page, order, seed])

  const openWord = async (name) => {
setBusy('word')
setErr('')
try {
  const data = await jsonFetch(`${API}/vocab/word?book=${encodeURIComponent(bookId)}&w=${encodeURIComponent(name)}`)
  setSelected(data.word)
} catch (e) {
  setErr(`读取词条失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  // 右侧空状态里的「随机看一个」：从当前页结果里抽一个，不额外请求列表。
  const openRandom = () => {
if (!words.length) return
const pick = words[Math.floor(Math.random() * words.length)]
if (pick?.w) openWord(pick.w)
  }

  // ← / → 在当前页列表里按顺序切换单词；跨过页边界时翻页，
  // 下一页从第一个单词开始（← 则落在上一页最后一个单词）。
  const stepWord = (delta) => {
if (!words.length || busy) return
const index = selected ? words.findIndex((word) => word.w === selected.w) : -1
const next = index + delta
if (next >= 0 && next < words.length) {
  openWord(words[next].w)
  return
}
if (next >= words.length && page < pages) {
  pendingSelectRef.current = 'first'
  setPage(page + 1)
} else if (next < 0 && page > 1) {
  pendingSelectRef.current = 'last'
  setPage(page - 1)
}
  }

  // 键盘快捷键：→ / ← 切换单词，↑ 播放美音，↓ 播放英音，N 翻下一页；输入框聚焦时不拦截。
  useEffect(() => {
const onKeyDown = (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    stepWord(1)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    stepWord(-1)
  } else if (event.key === 'ArrowUp') {
    // ↑ 播放当前单词的美音；再按一次停止（playWord 自带开关语义）。
    event.preventDefault()
    if (selected) playWord(selected, 'us')
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (selected) playWord(selected, 'uk')
  } else if (event.key === 'n' || event.key === 'N') {
    if (page < pages && !busy) {
      pendingSelectRef.current = 'first'
      setPage(page + 1)
    }
  }
}
document.addEventListener('keydown', onKeyDown)
return () => document.removeEventListener('keydown', onKeyDown)
  }, [words, selected, page, pages, busy, playing])

  const playWord = (item, accent) => {
const name = item?.w
if (!name || !bookId) return
const key = `${name}:${accent}`

if (playing === key) {
  stopPlayback()
  setPlaying('')
  return
}

stopPlayback()
setPlaying(key)

let audio = null
let finished = false
const done = () => {
  if (finished) return
  finished = true
  if (getActiveAudio() === audio) setActiveAudio(null)
  setPlaying((prev) => (prev === key ? '' : prev))
}

const fallback = () => {
  if (finished) return
  done()
  speakFallback(name, accent, () => {})
}

try {
  const url = `${API}/vocab/audio?book=${encodeURIComponent(bookId)}`
    + `&w=${encodeURIComponent(name)}&accent=${encodeURIComponent(accent)}`
  audio = new Audio(url)
  setActiveAudio(audio)
  audio.onended = done
  audio.onerror = fallback
  const started = audio.play()
  if (started && typeof started.catch === 'function') started.catch(fallback)
} catch {
  fallback()
}
  }

  const statusOf = (item) => item?.status || item?.progress?.status || 'new'
  const starredOf = (item) => Boolean(item?.star ?? item?.progress?.star)

  const patchWord = async (item, patch) => {
if (!item || !bookId) return
const name = item.w
setBusy(`mark:${name}`)
setErr('')
try {
  const data = await jsonFetch(`${API}/vocab/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ book: bookId, word: name, ...patch }),
  })
  const progress = data.progress
  setStats(data.stats)
  setWords((prev) => prev.map((word) => (
    word.w === name ? { ...word, status: progress.status, star: progress.star } : word
  )))
  setSelected((prev) => (prev && prev.w === name ? { ...prev, progress } : prev))
  setMsg(`已更新：${name}`)
} catch (e) {
  setErr(`更新失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  const applySearch = (event) => {
if (event) event.preventDefault()
const text = queryInput.trim()
// 输入单个字母 = 按首字母筛选，例如输入 a 直接背 A 开头的单词。
if (/^[a-zA-Z]$/.test(text)) {
  setQuery('')
  setLetter(text.toUpperCase())
} else {
  setLetter('')
  setQuery(text)
}
setPage(1)
  }

  const clearSearch = () => {
setQuery('')
setQueryInput('')
setLetter('')
setPage(1)
  }

  // 正序 = A-Z；乱序 = 固定种子洗牌，翻页不会重复或遗漏。
  // 已在乱序状态下再次点击「乱序版」会生成新种子，相当于重新打乱。
  const switchOrder = (next) => {
if (next === 'random') {
  setSeed(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)
} else {
  setSeed('')
}
setOrder(next)
setPage(1)
  }

  const selectedStatus = statusOf(selected)
  const selectedStar = starredOf(selected)

  return h('div', { className: 'ds-col' },
h('div', { className: 'ds-books' },
  books.map((book) =>
    h('button', {
      key: book.id,
      type: 'button',
      className: 'ds-book' + (book.id === bookId ? ' is-active' : ''),
      onClick: () => setBookId(book.id),
      title: book.description,
    }, book.name.replace(/（[^）]*）$/, ''), h('span', { className: 'ds-book-count' }, book.count)))),

stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '总词数 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
      h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
      h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
      h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)))
  : null,

msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

h('div', { className: 'ds-vocab' },
  h('div', { className: 'ds-card ds-vocab-list-card' },
    h('div', { className: 'ds-row' },
      h('div', { className: 'ds-card-title' }, '词库浏览'),
      h('span', { className: 'ds-badge' }, `${total} 词`),
      h('span', { className: 'ds-spacer' }),
      loading ? h('span', { className: 'ds-hint' }, '读取中…') : null,
      h('span', { className: 'ds-hint' },
        order === 'asc' ? '正序 A-Z' : order === 'random' ? '乱序' : '词库顺序')),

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
          placeholder: '搜索单词 / 释义，输入单个字母按首字母筛选',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索单词',
        })),
      h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
      query || letter ? h('button', { className: 'ds-btn ds-btn2', type: 'button', onClick: clearSearch }, '清除') : null),

    h('div', { className: 'ds-filters' },
      h('div', { className: 'ds-filter', role: 'group', 'aria-label': '排序方式' },
      h('span', { className: 'ds-filter-label' }, '排序'),
      h('div', { className: 'ds-chipbar' },
        h('button', {
          type: 'button',
          className: 'ds-chip' + (order === 'asc' ? ' is-on' : ''),
          title: '按英文单词 A-Z 正序排列',
          onClick: () => switchOrder('asc'),
        }, '正序版'),
        h('button', {
          type: 'button',
          className: 'ds-chip' + (order === 'random' ? ' is-on' : ''),
          title: order === 'random' ? '点击重新打乱' : '随机顺序；翻页不会重复或遗漏',
          onClick: () => switchOrder('random'),
        }, order === 'random' ? '乱序版 ↻' : '乱序版'))),

    h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按学习状态筛选' },
      h('span', { className: 'ds-filter-label' }, '状态'),
      h('div', { className: 'ds-chipbar' },
        STATUS_FILTERS.map((item) =>
          h('button', {
            key: item.id || 'all',
            type: 'button',
            className: 'ds-chip' + (status === item.id ? ' is-on' : ''),
            onClick: () => { setStatus(item.id); setPage(1) },
          }, item.label)))),

    letter
      ? h('div', { className: 'ds-filter', role: 'status' },
          h('span', { className: 'ds-filter-label' }, '首字母'),
          h('div', { className: 'ds-chipbar' },
            h('button', {
              type: 'button',
              className: 'ds-chip is-on',
              title: '点击清除首字母筛选',
              onClick: () => { setLetter(''); setPage(1) },
            }, `${letter} ×`)))
      : null),

    loading && !words.length
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取词库' },
          [0, 1, 2, 3, 4, 5].map((item) =>
            h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
      : words.length
        ? h('div', { className: 'ds-word-list' },
            words.map((word) =>
              h('div', { key: word.w, className: 'ds-word-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-word' + (selected?.w === word.w ? ' is-active' : ''),
                  onClick: () => openWord(word.w),
                  title: (word.t || []).join('；'),
                },
                  h('span', { className: 'ds-word-main' },
                    h('span', { className: 'ds-word-name' }, word.w),
                    h('span', { className: 'ds-word-phone' }, word.p ? `/${word.p}/` : '')),
                  h('span', { className: 'ds-word-trans' }, (word.t || []).join('；')),
                  word.status === 'new'
                    ? h('span', {
                        className: 'ds-status-dot is-' + word.status,
                        title: statusLabel(word.status),
                        'aria-label': statusLabel(word.status),
                      })
                    : h('span', {
                        className: 'ds-status is-' + word.status,
                        title: statusLabel(word.status),
                      }, statusLabel(word.status))),
                h('button', {
                  type: 'button',
                  className: 'ds-speak-btn' + (playing === `${word.w}:us` ? ' is-on' : ''),
                  title: playing === `${word.w}:us` ? '停止播放美音' : '播放美音',
                  'aria-label': `${word.w} 美音发音`,
                  onClick: () => playWord(word, 'us'),
                }, playing === `${word.w}:us` ? '■' : '♪'),
                h('button', {
                  type: 'button',
                  className: 'ds-star-btn' + (word.star ? ' is-on' : ''),
                  title: word.star ? '取消收藏' : '收藏',
                  onClick: () => patchWord(word, { star: !word.star }),
                }, word.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' },
            query ? '没有匹配的单词，换个关键词试试。' : '这个筛选下没有单词。'),

    h('div', { className: 'ds-pager' },
      h('button', {
        className: 'ds-btn ds-btn2',
        type: 'button',
        disabled: page <= 1 || loading,
        onClick: () => { pendingSelectRef.current = 'last'; setPage((value) => Math.max(1, value - 1)) },
      }, '上一页'),
      h('span', { className: 'ds-hint' }, `第 ${page} / ${pages} 页 · 共 ${total} 词`),
      h('button', {
        className: 'ds-btn ds-btn2',
        type: 'button',
        disabled: page >= pages || loading,
        onClick: () => { pendingSelectRef.current = 'first'; setPage((value) => Math.min(pages, value + 1)) },
      }, '下一页')),
    h('div', { className: 'ds-hint' },
      '快捷键：→ / ← 切换单词，↑ 美音 / ↓ 英音，N 翻下一页并从本页第一个单词开始')),

  h('div', { className: 'ds-vocab-side' },
    h('div', { className: 'ds-card ds-detail-card' },
    selected
      ? h('div', { className: 'ds-col' },
          h('div', { className: 'ds-detail-kicker' }, 'WORD DETAIL'),
          h('div', { className: 'ds-word-title' },
            h('h3', null, selected.w),
            selected.p ? h('span', { className: 'ds-phone' }, `/${selected.p}/`) : null,
            h('span', { className: 'ds-badge' }, statusLabel(selectedStatus))),
          h('div', { className: 'ds-detail-toolbar' },
            h('button', {
              type: 'button',
              className: 'ds-action' + (playing === `${selected.w}:us` ? ' is-on' : ''),
              title: '播放美式发音',
              onClick: () => playWord(selected, 'us'),
            }, playing === `${selected.w}:us` ? '■ 美音' : '♪ 美音'),
            h('button', {
              type: 'button',
              className: 'ds-action' + (playing === `${selected.w}:uk` ? ' is-on' : ''),
              title: '播放英式发音',
              onClick: () => playWord(selected, 'uk'),
            }, playing === `${selected.w}:uk` ? '■ 英音' : '♪ 英音'),
            h('span', { className: 'ds-spacer' }),
            h('button', {
              type: 'button',
              className: 'ds-action' + (selectedStar ? ' is-on' : ''),
              disabled: Boolean(busy),
              onClick: () => patchWord(selected, { star: !selectedStar }),
            }, selectedStar ? '★ 已收藏' : '☆ 收藏')),
          h('div', { className: 'ds-trans-list' },
            (selected.t || []).map((line, index) => h('div', { key: index }, line))),
          selected.e?.en
            ? h('div', { className: 'ds-example' },
                h('p', { className: 'en' }, selected.e.en),
                selected.e.zh ? h('p', { className: 'zh' }, selected.e.zh) : null)
            : null,
          selected.ph?.length
            ? h('div', { className: 'ds-col' },
                h('div', { className: 'ds-label' }, '常用短语'),
                selected.ph.map((phrase, index) =>
                  h('div', { key: index, className: 'ds-phrase' }, `${phrase.en}  ${phrase.zh || ''}`)))
            : null,
          h('div', { className: 'ds-actions' },
            h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
            STATUS_ACTIONS.map((item) =>
              h('button', {
                key: item.id,
                type: 'button',
                className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchWord(selected, { status: item.id }),
              }, item.label))),
          h('div', { className: 'ds-meta' },
            `${selected.book?.name || ''}${selected.r ? ' · 词频序 ' + selected.r : ''}`))
      : h('div', { className: 'ds-insert' },
          h('div', { className: 'ds-insert-mark' }, 'Aa'),
          h('div', { className: 'ds-insert-title' }, '选一个单词开始'),
          h('div', { className: 'ds-insert-text' },
            '查看音标、词性释义、例句和常用短语，并标记学习状态。'),
          h('button', {
            type: 'button',
            className: 'ds-btn ds-btn2',
            disabled: !words.length || Boolean(busy),
            onClick: openRandom,
          }, '随机看一个'))),
  ),
),

h('div', { className: 'ds-card ds-side-tip ds-side-tip-wide' },
  h('div', { className: 'ds-card-title' }, '学习建议'),
  h('div', { className: 'ds-tip-row' }, '每天 20 个新词，先读例句再标记状态'),
  h('div', { className: 'ds-tip-row' }, '收藏词可在「收藏」筛选里集中复习'),
  h('div', { className: 'ds-tip-row' }, '乱序模式使用固定种子，翻页不重复')),

h('div', { className: 'ds-hint' },
  books.length
    ? `${books.map((item) => `${item.name.replace(/（[^）]*）$/, '')} ${item.count} 词`).join(' · ')}；六级词库按大纲收录并包含四级基础词，与四级词书存在重叠，不是互斥的两本书。`
    : '六级词库按大纲收录并包含四级基础词。'),
h('div', { className: 'ds-hint' },
  '词库数据来自公开词典项目 ECDICT（cet6 标签）与 kajweb/dict，仅供个人学习使用；学习状态保存在 ~/.dsh/study/vocab-progress.json。'),
  )
}

export {
  VocabularyPanel,
}
