/**
 * 英语听力库
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { ScoreTrend } from './app.js'
import { h, useCallback, useEffect, useRef, useState } from './react.js'
import { API, STATUS_ACTIONS, STATUS_FILTERS, jsonFetch, statusLabel, useLastId, useListShortcuts, useStyleOnce } from './shared.js'

/* ── 听力数据库 ─────────────────────────────────────────────────────── */

function ListeningPanel() {
  useStyleOnce()
  const [catalog, setCatalog] = useState(null)
  const [stats, setStats] = useState(null)
  const [materials, setMaterials] = useState([])
  const [total, setTotal] = useState(0)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useLastId('listening')
  const [material, setMaterial] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingMaterial, setLoadingMaterial] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [voices, setVoices] = useState([])
  const [voiceName, setVoiceName] = useState('')
  const [rate, setRate] = useState(0.9)
  const [accent, setAccent] = useState('us')
  const [activeLine, setActiveLine] = useState(-1)
  const [playState, setPlayState] = useState('idle')
  const [showZh, setShowZh] = useState(true)
  const [hideTranscript, setHideTranscript] = useState(false)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [sourceMode, setSourceMode] = useState('tts')
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [audioTime, setAudioTime] = useState(0)
  const [audioDuration, setAudioDuration] = useState(0)
  const [audioRate, setAudioRate] = useState(1)
  const playToken = useRef(0)
  const audioRef = useRef(null)

  const fmtDur = (value) => {
const seconds = Math.max(0, Math.trunc(Number(value)) || 0)
return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  }

  const cancelSpeech = useCallback(() => {
playToken.current += 1
try {
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
} catch {}
const el = audioRef.current
if (el) {
  try { el.pause() } catch {}
}
setAudioPlaying(false)
setAudioTime(0)
setPlayState('idle')
setActiveLine(-1)
  }, [])

  useEffect(() => {
if (!msg) return undefined
const timer = setTimeout(() => setMsg(''), 2400)
return () => clearTimeout(timer)
  }, [msg])

  useEffect(() => () => {
playToken.current += 1
try {
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
} catch {}
const el = audioRef.current
if (el) { try { el.pause() } catch {} }
  }, [])

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/listening/stats`)
    if (!alive) return
    setCatalog(data.catalog)
    setStats(data.stats)
  } catch (e) {
    if (alive) setErr(`读取听力数据库失败：${e.message}`)
  }
})()
return () => { alive = false }
  }, [])

  useEffect(() => {
if (typeof window === 'undefined' || !window.speechSynthesis) return undefined
const synth = window.speechSynthesis
const loadVoices = () => {
  try {
    setVoices((synth.getVoices() || []).filter((voice) => /^en/i.test(String(voice.lang || ''))))
  } catch {}
}
loadVoices()
if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', loadVoices)
return () => {
  if (typeof synth.removeEventListener === 'function') synth.removeEventListener('voiceschanged', loadVoices)
}
  }, [])

  useEffect(() => {
let alive = true
setLoading(true)
setErr('')
;(async () => {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (category) params.set('category', category)
  if (level) params.set('level', level)
  if (status) params.set('status', status)
  params.set('pageSize', '200')
  try {
    const data = await jsonFetch(`${API}/listening/materials?${params.toString()}`)
    if (!alive) return
    const list = data.materials || []
    setCatalog(data.catalog)
    setMaterials(list)
    setTotal(data.total || 0)
    setSelectedId((prev) => (list.some((item) => item.id === prev) ? prev : (list[0]?.id || '')))
    setLoading(false)
  } catch (e) {
    if (alive) { setErr(`读取听力材料失败：${e.message}`); setLoading(false) }
  }
})()
return () => { alive = false }
  }, [query, category, level, status, reloadKey])

  useEffect(() => {
cancelSpeech()
setAnswers({})
setSubmitted(false)
setSourceMode('tts')
setAudioTime(0)
setAudioDuration(0)
setErr('')
if (!selectedId) {
  setMaterial(null)
  setLoadingMaterial(false)
  return undefined
}
let alive = true
setLoadingMaterial(true)
setMaterial(null)
;(async () => {
  try {
    const data = await jsonFetch(`${API}/listening/material?id=${encodeURIComponent(selectedId)}`)
    if (!alive) return
    setMaterial(data.material)
    setSourceMode(data.material.audio?.available ? 'human' : 'tts')
    setAudioDuration(data.material.audio?.duration || data.material.duration || 0)
    setAccent(data.material.accent === 'uk' ? 'uk' : 'us')
    setVoiceName('')
    setLoadingMaterial(false)
  } catch (e) {
    if (alive) { setErr(`读取听力材料失败：${e.message}`); setLoadingMaterial(false) }
  }
})()
return () => { alive = false }
  }, [selectedId, cancelSpeech])

  const applySearch = (event) => {
if (event) event.preventDefault()
setQuery(queryInput.trim())
  }

  const patchMaterial = async (id, patch, quiet = false) => {
setBusy(id)
setErr('')
try {
  const data = await jsonFetch(`${API}/listening/progress`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, ...patch }),
  })
  setStats(data.stats)
  setMaterials((list) => list.map((item) => (
    item.id === id
      ? {
          ...item,
          status: data.progress.status,
          star: data.progress.star,
          lastScore: data.progress.lastScore,
        }
      : item
  )))
  setMaterial((current) => (
    current && current.id === id ? { ...current, progress: data.progress } : current
  ))
  // 重新拉一次列表，让「学习中 / 已掌握 / 收藏」筛选和总数立即反映最新状态。
  setReloadKey((value) => value + 1)
  if (!quiet) {
    setMsg(patch.star !== undefined
      ? (patch.star ? '已收藏' : '已取消收藏')
      : patch.score !== undefined ? '答题分数已保存' : '学习状态已更新')
  }
  return data
} catch (e) {
  setErr(`更新听力状态失败：${e.message}`)
  return null
} finally {
  setBusy('')
}
  }

  const pickVoice = (lang) => {
const wanted = String(lang || '').toLowerCase()
if (voiceName) {
  const chosen = voices.find((voice) => voice.name === voiceName)
  if (chosen) return chosen
}
const same = voices.filter((voice) => String(voice.lang || '').toLowerCase().startsWith(wanted.slice(0, 2)))
const exact = same.find((voice) => String(voice.lang || '').toLowerCase() === wanted)
return exact || same.find((voice) => /natural|google|samantha|daniel|zira|aria/i.test(voice.name)) || same[0] || null
  }

  const speakFrom = (start = 0) => {
if (!material) return
if (typeof window === 'undefined'
  || !window.speechSynthesis
  || typeof window.SpeechSynthesisUtterance !== 'function') {
  setErr('当前浏览器不支持语音合成，无法朗读听力材料。')
  return
}
const synth = window.speechSynthesis
const lines = material.transcript
if (!lines.length) return
const token = ++playToken.current
try { synth.cancel() } catch {}
const speakAt = (index) => {
  if (playToken.current !== token) return
  if (index >= lines.length) {
    setPlayState('idle')
    setActiveLine(-1)
    return
  }
  setActiveLine(index)
  setPlayState('playing')
  const utter = new window.SpeechSynthesisUtterance(lines[index].en)
  utter.lang = accent === 'uk' ? 'en-GB' : 'en-US'
  utter.rate = Number(rate) || 0.9
  const voice = pickVoice(utter.lang)
  if (voice) utter.voice = voice
  utter.onend = () => {
    if (playToken.current !== token) return
    if (index + 1 >= lines.length) {
      setPlayState('idle')
      setActiveLine(-1)
      return
    }
    setTimeout(() => speakAt(index + 1), 150)
  }
  utter.onerror = () => {
    if (playToken.current === token) {
      setPlayState('idle')
      setActiveLine(-1)
    }
  }
  try {
    synth.speak(utter)
  } catch (e) {
    setErr(`播放失败：${e?.message || e}`)
    setPlayState('idle')
  }
}
speakAt(Math.max(0, Math.min(start, lines.length - 1)))
  }

  const togglePause = () => {
if (typeof window === 'undefined' || !window.speechSynthesis) return
try {
  if (playState === 'playing') {
    window.speechSynthesis.pause()
    setPlayState('paused')
  } else if (playState === 'paused') {
    window.speechSynthesis.resume()
    setPlayState('playing')
  }
} catch {}
  }

  const pauseHuman = () => {
const el = audioRef.current
if (el) { try { el.pause() } catch {} }
setAudioPlaying(false)
  }

  const playHuman = (restart = false) => {
const el = audioRef.current
if (!el) return
try {
  if (restart) {
    el.currentTime = 0
    setAudioTime(0)
  }
  el.playbackRate = Number(audioRate) || 1
  const task = el.play()
  if (task && typeof task.catch === 'function') {
    task.catch((e) => setErr(`播放录音失败：${e?.message || e}`))
  }
} catch (e) {
  setErr(`播放录音失败：${e?.message || e}`)
}
  }

  const toggleHuman = () => {
const el = audioRef.current
if (!el) return
if (el.paused) playHuman(false)
else pauseHuman()
  }

  const stopHuman = () => {
const el = audioRef.current
if (el) {
  try { el.pause(); el.currentTime = 0 } catch {}
}
setAudioPlaying(false)
setAudioTime(0)
  }

  const seekHumanBy = (delta) => {
const el = audioRef.current
if (!el) return
const base = el.currentTime || 0
const known = Number.isFinite(el.duration) && el.duration > 0
  ? el.duration
  : (Number(audioDuration) > 0 ? Number(audioDuration) : 0)
const next = known > 0
  ? Math.min(Math.max(0, base + delta), known)
  : Math.max(0, base + delta)
try {
  el.currentTime = next
  setAudioTime(next)
} catch {}
  }

  const seekHumanTo = (value) => {
const el = audioRef.current
if (!el) return
const next = Number(value) || 0
try { el.currentTime = next } catch {}
setAudioTime(next)
  }

  const changeAudioRate = (value) => {
const next = Number(value) || 1
setAudioRate(next)
const el = audioRef.current
if (el) {
  try { el.playbackRate = next } catch {}
}
  }

  const switchSourceMode = (mode) => {
if (mode === 'human') {
  if (!material?.audio?.available) {
    setMsg('这段材料的真人录音文件缺失，已使用逐句合成。')
    return
  }
  cancelSpeech()
  setAudioTime(0)
  setSourceMode('human')
} else {
  pauseHuman()
  setAudioTime(0)
  setSourceMode('tts')
}
  }

  const replayAll = () => {
if (sourceMode === 'human' && material?.audio?.available) playHuman(true)
else speakFrom(0)
  }

  const submitQuiz = async () => {
if (!material?.questions?.length) return
const totalQuestions = material.questions.length
const answered = Object.keys(answers).length
if (answered < totalQuestions) {
  setMsg(`还有 ${totalQuestions - answered} 道题没有作答`)
  return
}
// 判分下沉服务端：后端比对答案、算分并写进度，前端只渲染结果。
setErr('')
try {
  const data = await jsonFetch(`${API}/listening/grade`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: material.id, answers }),
  })
  setSubmitted(true)
  setStats(data.stats)
  setMaterial((current) => (
    current && current.id === material.id ? { ...current, progress: data.progress } : current
  ))
  setReloadKey((value) => value + 1)
  setMsg(`本次得分 ${data.score} 分（答对 ${data.correctCount} / ${data.total}）`)
} catch (e) {
  setErr(String(e?.message ?? e))
}
  }

  const retryQuiz = () => {
setAnswers({})
setSubmitted(false)
replayAll()
  }

  const selectedStatus = material?.progress?.status || 'new'
  const selectedStar = material?.progress?.star === true
  const audioAvailable = material?.audio?.available === true
  const questions = material?.questions || []
  const correctCount = submitted
? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0)
: 0

  // 键盘快捷键：← / → 切换材料；↑ 播放 / 暂停；↓ 停止（与背单词模块一致）。
  const humanPlaying = sourceMode === 'human' && audioAvailable
  const togglePlayByKey = () => {
if (humanPlaying) {
  toggleHuman()
  return
}
if (playState === 'playing' || playState === 'paused') {
  togglePause()
  return
}
speakFrom(0)
  }
  const stopPlayByKey = () => {
if (humanPlaying) stopHuman()
else cancelSpeech()
  }
  useListShortcuts({
items: materials,
selectedId,
onSelect: setSelectedId,
onTogglePlay: togglePlayByKey,
onStopPlay: stopPlayByKey,
  })
  const scorePct = submitted && questions.length ? Math.round((correctCount / questions.length) * 100) : 0

  return h('div', { className: 'ds-col' },
stats
  ? h('div', { className: 'ds-stats' },
      h('span', { className: 'ds-stat' }, '材料 ', h('b', null, stats.total)),
      h('span', { className: 'ds-stat' }, '未学 ', h('b', null, stats.new)),
      h('span', { className: 'ds-stat' }, '学习中 ', h('b', null, stats.learning)),
      h('span', { className: 'ds-stat' }, '已掌握 ', h('b', null, stats.mastered)),
      h('span', { className: 'ds-stat' }, '收藏 ', h('b', null, stats.starred)),
      h('span', { className: 'ds-stat' }, '平均分 ', h('b', null, stats.avgScore || 0)))
  : null,

msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err', role: 'alert' }, err) : null,

h('div', { className: 'ds-vocab ds-listen' },
  h('div', { className: 'ds-card ds-vocab-list-card' },
    h('div', { className: 'ds-row' },
      h('div', { className: 'ds-card-title' }, '听力材料'),
      h('span', { className: 'ds-badge' }, `${total} 段`),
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
          placeholder: '搜索标题、原文、词汇或场景',
          value: queryInput,
          onChange: (e) => setQueryInput(e.target.value),
          'aria-label': '搜索听力材料',
        })),
      h('button', { className: 'ds-btn', type: 'submit' }, '搜索'),
      query ? h('button', { className: 'ds-btn ds-btn2', type: 'button', onClick: () => { setQuery(''); setQueryInput('') } }, '清除') : null),

    h('div', { className: 'ds-filters' },
      h('div', { className: 'ds-filter', role: 'group', 'aria-label': '按听力分类筛选' },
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

    loading && !materials.length
      ? h('div', { className: 'ds-skeleton', 'aria-label': '正在读取听力数据库' },
          [0, 1, 2, 3, 4, 5].map((item) =>
            h('div', { key: item, className: 'ds-sk' + (item % 3 === 1 ? ' is-sm' : '') })))
      : materials.length
        ? h('div', { className: 'ds-word-list ds-listen-list' },
            materials.map((item) =>
              h('div', { key: item.id, className: 'ds-word-row' },
                h('button', {
                  type: 'button',
                  className: 'ds-word' + (selectedId === item.id ? ' is-active' : ''),
                  onClick: () => setSelectedId(item.id),
                },
                  h('div', { className: 'ds-word-main' },
                    h('span', { className: 'ds-word-name' }, item.title),
                    h('span', { className: 'ds-word-phone' },
                      `${item.categoryName} · ${item.level} · ${fmtDur(item.duration)}`)),
                  h('span', { className: 'ds-word-trans' }, item.summary),
                  Number.isFinite(item.lastScore)
                    ? h('span', { className: 'ds-badge' }, `${item.lastScore} 分`)
                    : null,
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
                  onClick: () => patchMaterial(item.id, { star: !item.star }, true),
                }, item.star ? '★' : '☆'))))
        : h('div', { className: 'ds-empty' }, '没有匹配的听力材料')),

  h('div', { className: 'ds-vocab-side' },
    h('div', { className: 'ds-card ds-detail-card' },
      material
        ? h('div', { className: 'ds-col' },
            h('div', { className: 'ds-detail-kicker' }, 'LISTENING MATERIAL'),
            h('div', { className: 'ds-word-title' },
              h('h3', null, material.title),
              h('span', { className: 'ds-badge' }, material.level),
              h('span', { className: 'ds-badge' }, material.categoryName)),
            h('div', { className: 'ds-detail-toolbar' },
              h('span', { className: 'ds-hint' },
                `${material.scene || material.categoryName} · ${fmtDur(material.duration)} · ${material.wordCount} 词 · ${material.questions.length} 题`),
              h('span', { className: 'ds-spacer' }),
              h('button', {
                type: 'button',
                className: 'ds-action' + (selectedStar ? ' is-on' : ''),
                disabled: Boolean(busy),
                onClick: () => patchMaterial(material.id, { star: !selectedStar }),
              }, selectedStar ? '★ 已收藏' : '☆ 收藏')),

            material.summary
              ? h('div', { className: 'ds-grammar-summary' }, material.summary)
              : null,

            h('div', { className: 'ds-listen-player' },
              material.audio
                ? h('div', { className: 'ds-listen-srcrow' },
                    h('span', { className: 'ds-listen-srctag' }, audioAvailable ? '真人录音' : '录音缺失'),
                    h('span', { className: 'ds-listen-credit' },
                      audioAvailable
                        ? `${material.audio.credit || material.audio.source || '真人录音'} · ${material.audio.license || 'Public Domain'}`
                        : '音频文件不可用，已自动使用逐句合成'),
                    h('span', { className: 'ds-spacer' }),
                    audioAvailable
                      ? h('button', {
                          type: 'button',
                          className: 'ds-chip' + (sourceMode === 'human' ? ' is-on' : ''),
                          onClick: () => switchSourceMode('human'),
                        }, '真人原声')
                      : h('span', { className: 'ds-hint' }, '逐句合成'),
                    audioAvailable
                      ? h('button', {
                          type: 'button',
                          className: 'ds-chip' + (sourceMode === 'tts' ? ' is-on' : ''),
                          onClick: () => switchSourceMode('tts'),
                        }, '逐句合成')
                      : null)
                : null,

              material.audio && audioAvailable && sourceMode === 'human'
                ? h('div', { className: 'ds-col' },
                    h('audio', {
                      ref: audioRef,
                      className: 'ds-listen-audio',
                      src: material.audio.src,
                      preload: 'metadata',
                      onLoadedMetadata: (e) => {
                        const value = Number(e?.currentTarget?.duration)
                        if (Number.isFinite(value) && value > 0) setAudioDuration(value)
                      },
                      onTimeUpdate: (e) => setAudioTime(Number(e?.currentTarget?.currentTime) || 0),
                      onPlay: () => {
                        setAudioPlaying(true)
                        setPlayState('idle')
                        setActiveLine(-1)
                      },
                      onPause: () => setAudioPlaying(false),
                      onEnded: (e) => {
                        setAudioPlaying(false)
                        setAudioTime(0)
                        try { e.currentTarget.currentTime = 0 } catch {}
                      },
                      onError: () => {
                        setAudioPlaying(false)
                        setErr('真人录音加载失败，已切换到逐句合成。')
                        setSourceMode('tts')
                      },
                    }),
                    h('div', { className: 'ds-listen-transport' },
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm' + (audioPlaying ? ' is-on' : ''),
                        onClick: toggleHuman,
                      }, audioPlaying ? '❚❚ 暂停' : '▶ 播放原声'),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        onClick: stopHuman,
                      }, '■ 停止'),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        onClick: () => seekHumanBy(-5),
                      }, '−5 秒'),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        onClick: () => seekHumanBy(5),
                      }, '+5 秒'),
                      h('span', { className: 'ds-spacer' }),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        onClick: () => playHuman(true),
                      }, '↻ 从头播放')),

                    h('div', { className: 'ds-listen-progress' },
                      h('input', {
                        className: 'ds-listen-range',
                        type: 'range',
                        min: 0,
                        max: Math.max(1, Math.round(audioDuration || material.duration || 0)),
                        step: 0.1,
                        value: Math.min(audioTime, Math.max(1, audioDuration || material.duration || 1)),
                        onChange: (e) => seekHumanTo(e.target.value),
                        'aria-label': '录音进度',
                      }),
                      h('span', { className: 'ds-listen-clock' },
                        `${fmtDur(audioTime)} / ${fmtDur(audioDuration || material.duration)}`)),

                    h('div', { className: 'ds-listen-meta' },
                      h('span', null, audioPlaying ? '正在播放真人录音' : '真人录音 · 可拖动进度'),
                      h('span', { className: 'ds-spacer' }),
                      h('span', null, material.audio.note || material.audio.source || '真人录音')),

                    h('div', { className: 'ds-listen-tune' },
                      h('span', { className: 'ds-hint' }, '语速'),
                      h('select', {
                        className: 'ds-listen-select',
                        value: String(audioRate),
                        onChange: (e) => changeAudioRate(e.target.value),
                        'aria-label': '录音播放语速',
                      }, [0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.4].map((value) =>
                        h('option', { key: value, value: String(value) }, `${value}×`))),
                      h('span', { className: 'ds-hint' }, '原声为美音；需要逐句跟读时切到「逐句合成」')))
                : h('div', { className: 'ds-col' },
                    h('div', { className: 'ds-listen-transport' },
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm' + (playState === 'playing' ? ' is-on' : ''),
                        onClick: () => (playState === 'playing' || playState === 'paused' ? speakFrom(activeLine >= 0 ? activeLine : 0) : speakFrom(0)),
                      }, playState === 'playing' ? '↻ 重新播放' : '▶ 播放全文'),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        disabled: playState === 'idle',
                        onClick: togglePause,
                      }, playState === 'paused' ? '▶ 继续' : '❚❚ 暂停'),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        disabled: playState === 'idle',
                        onClick: cancelSpeech,
                      }, '■ 停止'),
                      h('span', { className: 'ds-spacer' }),
                      h('button', {
                        type: 'button',
                        className: 'ds-action ds-listen-sm',
                        onClick: () => speakFrom(activeLine >= 0 ? activeLine : 0),
                      }, '重播当前句')),

                    h('div', { className: 'ds-listen-meta' },
                      h('span', null, playState === 'playing'
                        ? `正在播放第 ${activeLine + 1} / ${material.transcript.length} 句`
                        : playState === 'paused'
                        ? `已暂停在第 ${activeLine + 1} / ${material.transcript.length} 句`
                        : `共 ${material.transcript.length} 句 · ${fmtDur(material.duration)}`),
                      h('span', { className: 'ds-spacer' }),
                      h('span', null, '语音：浏览器合成')),

                    h('div', { className: 'ds-listen-tune' },
                      h('span', { className: 'ds-hint' }, '语速'),
                      h('select', {
                        className: 'ds-listen-select',
                        value: String(rate),
                        onChange: (e) => setRate(Number(e.target.value)),
                        'aria-label': '播放语速',
                      }, [0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.4].map((value) =>
                        h('option', { key: value, value: String(value) }, `${value}×`))),
                      h('span', { className: 'ds-hint' }, '口音'),
                      h('button', {
                        type: 'button',
                        className: 'ds-chip' + (accent === 'us' ? ' is-on' : ''),
                        onClick: () => { setAccent('us'); setVoiceName('') },
                      }, '美音'),
                      h('button', {
                        type: 'button',
                        className: 'ds-chip' + (accent === 'uk' ? ' is-on' : ''),
                        onClick: () => { setAccent('uk'); setVoiceName('') },
                      }, '英音'),
                      voices.length
                        ? h('select', {
                            className: 'ds-listen-select',
                            value: voiceName,
                            onChange: (e) => setVoiceName(e.target.value),
                            'aria-label': '选择发音人',
                          },
                            h('option', { value: '' }, '自动发音人'),
                            voices.map((voice) =>
                              h('option', { key: `${voice.name}:${voice.lang}`, value: voice.name },
                                `${voice.name}（${voice.lang}）`)))
                        : null))),

            h('div', { className: 'ds-grammar-section' },
              h('div', { className: 'ds-row' },
                h('div', { className: 'ds-grammar-label' }, '原文'),
                h('span', { className: 'ds-spacer' }),
                h('button', {
                  type: 'button',
                  className: 'ds-btn3',
                  onClick: () => setHideTranscript((value) => !value),
                }, hideTranscript ? '显示原文' : '隐藏原文（精听）'),
                h('button', {
                  type: 'button',
                  className: 'ds-btn3',
                  onClick: () => setShowZh((value) => !value),
                }, showZh ? '隐藏译文' : '显示译文')),

              hideTranscript
                ? h('div', { className: 'ds-listen-mask' },
                    h('b', null, '原文已隐藏'),
                    h('span', null, '先盲听 1–2 遍，抓住场景、人物和关键词，再显示原文逐句核对。'),
                    h('button', {
                      type: 'button',
                      className: 'ds-btn ds-btn2',
                      onClick: () => setHideTranscript(false),
                    }, '显示原文'))
                : h('div', { className: 'ds-listen-trans' },
                    material.transcript.map((line, index) =>
                      h('button', {
                        key: index,
                        type: 'button',
                        className: 'ds-listen-line' + (activeLine === index ? ' is-active' : ''),
                        title: '用合成语音朗读这一句',
                        onClick: () => {
                          if (sourceMode === 'human') switchSourceMode('tts')
                          speakFrom(index)
                        },
                      },
                        h('span', { className: 'ds-listen-spk' }, line.speaker || String(index + 1)),
                        h('span', null,
                          h('span', { className: 'ds-listen-en' }, line.en),
                          showZh && line.zh ? h('span', { className: 'ds-listen-zh' }, line.zh) : null))))),

            questions.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-row' },
                    h('div', { className: 'ds-grammar-label' }, `理解题（${questions.length}）`),
                    h('span', { className: 'ds-spacer' }),
                    submitted
                      ? h('span', { className: 'ds-hint' }, `答对 ${correctCount} / ${questions.length}`)
                      : h('span', { className: 'ds-hint' }, `已答 ${Object.keys(answers).length} / ${questions.length}`)),
                  submitted
                    ? h('div', { className: 'ds-listen-score' + (scorePct >= 60 ? ' is-pass' : '') },
                        h('b', null, scorePct),
                        h('span', null, `分 · 答对 ${correctCount} / ${questions.length}`),
                        h('span', { className: 'ds-spacer' }),
                        h('button', {
                          type: 'button',
                          className: 'ds-btn ds-btn2',
                          onClick: retryQuiz,
                        }, '再听一遍 / 重做'))
                    : null,
                  h('div', { className: 'ds-listen-quiz' },
                    questions.map((question, qIndex) =>
                      h('div', { key: qIndex, className: 'ds-listen-q' },
                        h('div', { className: 'ds-listen-q-title' }, `${qIndex + 1}. ${question.q}`),
                        question.options.map((option, oIndex) => {
                          const picked = answers[qIndex] === oIndex
                          let cls = 'ds-listen-opt'
                          if (!submitted && picked) cls += ' is-picked'
                          if (submitted && oIndex === question.answer) cls += ' is-right'
                          else if (submitted && picked) cls += ' is-wrong'
                          return h('button', {
                            key: oIndex,
                            type: 'button',
                            className: cls,
                            disabled: submitted,
                            onClick: () => setAnswers((current) => ({ ...current, [qIndex]: oIndex })),
                          },
                            h('span', { className: 'ds-listen-opt-key' }, String.fromCharCode(65 + oIndex)),
                            h('span', null, option + (submitted && oIndex === question.answer ? '  ✓' : '')))
                        }),
                        submitted && question.explain
                          ? h('div', { className: 'ds-listen-explain' }, question.explain)
                          : null))),
                  submitted
                    ? null
                    : h('div', { className: 'ds-row' },
                        h('button', {
                          type: 'button',
                          className: 'ds-btn',
                          disabled: Boolean(busy),
                          onClick: submitQuiz,
                        }, '提交答案'),
                        h('span', { className: 'ds-hint' }, '分数会自动保存到听力进度')))
              : null,

            material.vocab.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, '词汇'),
                  h('div', { className: 'ds-listen-vocab' },
                    material.vocab.map((entry, index) =>
                      h('span', { key: index, className: 'ds-listen-vocab-chip' },
                        h('b', null, entry.w),
                        h('span', null, entry.zh)))))
              : null,

            material.tips.length
              ? h('div', { className: 'ds-grammar-section' },
                  h('div', { className: 'ds-grammar-label' }, '听力技巧'),
                  h('div', { className: 'ds-listen-tips' },
                    material.tips.map((tip, index) =>
                      h('div', { key: index, className: 'ds-listen-tip' }, tip))))
              : null,

            h('div', { className: 'ds-actions' },
              h('span', { className: 'ds-hint', style: { alignSelf: 'center' } }, '学习状态'),
              STATUS_ACTIONS.map((item) =>
                h('button', {
                  key: item.id,
                  type: 'button',
                  className: 'ds-action' + (selectedStatus === item.id ? ' is-on' : ''),
                  disabled: Boolean(busy),
                  onClick: () => patchMaterial(material.id, { status: item.id }),
                }, item.label))),

            h('div', { className: 'ds-meta' },
              `${material.categoryName} · ${material.level}${material.progress.attempts ? ` · 已答 ${material.progress.attempts} 次` : ''}${Number.isFinite(material.progress.lastScore) ? ` · 最近 ${material.progress.lastScore} 分` : ''}`,
              h(ScoreTrend, { history: material.progress.history })))
        : h('div', { className: 'ds-insert' },
            h('div', { className: 'ds-insert-mark' }, '听'),
            h('div', { className: 'ds-insert-title' },
              loadingMaterial ? '正在读取材料…' : '选一段听力材料开始'),
            h('div', { className: 'ds-insert-text' },
              '逐句播放原文，配合译文、词汇、听力技巧和两道理解题完成精听。')))),
),

h('div', { className: 'ds-hint' },
  '标注「真人录音」的材料使用 VOA Learning English 公有领域原声；其余材料由浏览器语音合成朗读，不依赖外部音频。'),
h('div', { className: 'ds-hint' },
  '真人原声可整段播放、拖动进度和调语速；录音缺失或加载失败会自动回退逐句合成，点原文句子也可切到逐句跟读。'),
  )
}

export {
  ListeningPanel,
}
