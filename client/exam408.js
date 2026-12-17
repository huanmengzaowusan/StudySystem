/** 408 专属学习面板：课程入口卡片 → 顶部筛选器（章节/知识点）→ 大字号阅读区。 */
import { h, useCallback, useEffect, useMemo, useState } from './react.js'
import { API, useStyleOnce } from './shared.js'

const BASE = `${API}/exam408`
const COURSE_META = {
  DS: { short: 'DS', color: '#3b82f6', tagline: '线性结构 · 树与图 · 查找与排序' },
  CO: { short: 'CO', color: '#8b5cf6', tagline: '数据表示 · 运算器 · 存储器 · 指令系统' },
  OS: { short: 'OS', color: '#10b981', tagline: '进程线程 · 内存管理 · 文件与 I/O' },
  NW: { short: 'NW', color: '#f59e0b', tagline: '体系结构 · 物理层 · 网络层 · 传输层' },
}
const STATUS_TEXT = { draft: '待审核内容', in_review: '审核中', approved: '已审核', published: '已发布' }
const DIFFICULTY_TEXT = { L1: '基础', L2: '简单', L3: '中等', L4: '较难', L5: '综合' }
const TAG_TEXT = { syllabus_core: '大纲核心', teaching_explanation: '教学讲解', platform_extension: '拓展内容' }

const css = `
.ds408{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary,#20242b);min-width:0}
.ds408-toolbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ds408-input{flex:1;min-width:200px;height:38px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));background:transparent;color:inherit;padding:0 13px;font:inherit;font-size:13.5px;outline:none;transition:border-color .15s}
.ds408-input:focus{border-color:var(--dsw-alias-brand-primary,#5b8cff)}
.ds408-btn{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));border-radius:9px;background:transparent;color:inherit;padding:8px 15px;font-size:13px;font-weight:550;cursor:pointer;transition:background .15s,border-color .15s,filter .15s}
.ds408-btn:hover{background:rgba(91,140,255,.08);border-color:rgba(91,140,255,.35)}
.ds408-btn.primary{background:var(--dsw-alias-brand-primary,#5b8cff);border-color:transparent;color:#fff;font-weight:650}
.ds408-btn.primary:hover{filter:brightness(1.06)}
.ds408-btn:disabled{opacity:.45;cursor:default}
/* 高优先级（.ds408 .ds408-select = 0,2,0）压过宿主主题的「类+元素」select 规则；对称 padding + 自适应高度保证文字垂直居中 */
.ds408 .ds408-select{height:auto;min-height:40px;line-height:1.5;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.05));color:inherit;font:inherit;font-size:13.5px;padding:8px 12px;margin:0;outline:none;cursor:pointer;width:100%;text-overflow:ellipsis;box-sizing:border-box}
.ds408 .ds408-select:focus{border-color:var(--dsw-alias-brand-primary,#5b8cff)}
.ds408-field{flex:1;min-width:180px;max-width:440px;display:flex;align-items:center;gap:8px}
.ds408-field-label{font-size:12px;font-weight:750;letter-spacing:1px;color:var(--dsw-alias-label-tertiary,#86909c);flex:none}
.ds408-entry-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.ds408-entry{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.05));border-radius:15px;padding:18px;text-align:left;color:inherit;display:flex;flex-direction:column;gap:10px;cursor:pointer;min-width:0;transition:border-color .15s,transform .15s,box-shadow .15s}
.ds408-entry:hover,.ds408-entry.active{border-color:var(--course-color,var(--dsw-alias-brand-primary,#5b8cff));transform:translateY(-2px);box-shadow:0 10px 28px rgba(15,23,42,.10)}
.ds408-course-top{display:flex;align-items:center;gap:11px}
.ds408-entry-code{width:48px;height:48px;border-radius:13px;display:grid;place-items:center;font-size:15px;font-weight:800;background:var(--course-soft);color:var(--course-color);flex:none}
.ds408-entry-name{font-size:17px;font-weight:800;line-height:1.4}
.ds408-course-meta{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-tertiary,#86909c)}
.ds408-entry-go{font-size:13px;font-weight:750;color:var(--course-color,var(--dsw-alias-brand-primary,#5b8cff))}
.ds408-progress{height:7px;background:rgba(127,127,127,.16);border-radius:8px;overflow:hidden}
.ds408-progress>i{display:block;height:100%;background:var(--course-color);border-radius:8px}
.ds408-tag{font-size:11px;padding:3.5px 10px;border-radius:99px;background:rgba(127,127,127,.12);color:var(--dsw-alias-label-secondary,#667085);white-space:nowrap}
.ds408-topbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:14px}
.ds408-topbar-title{font-size:15px;font-weight:800;flex:none}
.ds408-reader{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.04));border-radius:15px;padding:24px 28px;min-height:440px;min-width:0}
.ds408-reader .ds408-prose{font-size:16.5px;line-height:2}
.ds408-reader .ds408-block{padding:16px 18px;margin-top:14px}
.ds408-reader .ds408-label{font-size:12px;margin-bottom:8px}
.ds408-reader .ds408-option{font-size:14.5px}
.ds408-heading{font-size:24px;font-weight:800;line-height:1.4;margin:0}
.ds408-label{font-size:11.5px;font-weight:750;color:var(--dsw-alias-label-tertiary,#86909c);letter-spacing:1px;text-transform:uppercase;margin-bottom:7px}
.ds408-prose{font-size:14px;line-height:1.9;white-space:pre-wrap;color:var(--dsw-alias-label-secondary,#596273);min-width:0;word-break:break-word}
.ds408-block{padding:14px 16px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.07));border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16));margin-top:12px}
.ds408-tags{display:flex;gap:7px;flex-wrap:wrap}
.ds408-section{padding:18px 0;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16))}
.ds408-section:last-child{border-bottom:0}
.ds408-section h4{font-size:17px;margin:0 0 10px;font-weight:750}
.ds408-kp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:9px;margin-top:10px}
.ds408-kp{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));border-radius:11px;background:transparent;color:inherit;padding:12px 14px;cursor:pointer;font:inherit;transition:border-color .15s,background .15s}
.ds408-kp:hover{border-color:rgba(91,140,255,.4);background:rgba(91,140,255,.07)}
.ds408-kp-title{font-size:13.5px;font-weight:650;flex:1;min-width:0;line-height:1.5}
.ds408-id{font-size:11px;color:var(--dsw-alias-label-tertiary,#86909c);font-family:ui-monospace,monospace;flex:none}
.ds408-question{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.2));border-radius:14px;padding:16px 18px;margin:10px 0;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.035))}
.ds408-option{display:block;text-align:left;width:100%;padding:11px 14px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));background:transparent;color:inherit;font:inherit;font-size:14px;line-height:1.6;margin-top:8px;cursor:pointer;transition:border-color .15s,background .15s}
.ds408-option:hover{border-color:rgba(91,140,255,.4)}
.ds408-option.selected{border-color:var(--dsw-alias-brand-primary,#5b8cff);background:rgba(91,140,255,.1);font-weight:600}
.ds408-option.correct{border-color:#16a34a;background:rgba(22,163,74,.10)}
.ds408-option.wrong{border-color:#dc5050;background:rgba(220,80,80,.08)}
.ds408-answer{border-left:3px solid #16a34a;border-radius:12px;padding:13px 16px;background:rgba(22,163,74,.07);margin-top:12px}
.ds408-answer.bad{border-left-color:#dc5050;background:rgba(220,80,80,.06)}
.ds408-empty{padding:40px 14px;text-align:center;color:var(--dsw-alias-label-tertiary,#86909c);font-size:13.5px;line-height:1.8}
.ds408-error{padding:11px 14px;border-radius:10px;background:rgba(220,80,80,.1);color:#dc5050;font-size:13px;line-height:1.6}
@media(max-width:680px){.ds408-entry-grid{grid-template-columns:1fr}.ds408-reader{padding:16px}.ds408-heading{font-size:20px}}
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
function Chip({ children }) { return h('span', { className: 'ds408-tag' }, children) }
function PanelTitle({ eyebrow, children, right }) {
  return h('div', { className: 'ds408-toolbar' },
    h('div', { style: { flex: 1, minWidth: 0 } },
      h('div', { className: 'ds408-label' }, eyebrow),
      h('div', { style: { fontSize: 18, fontWeight: 800 } }, children)), right || null)
}

export function Exam408Panel() {
  useStyleOnce()
  useEffect(() => {
    if (typeof document === 'undefined') return
    let style = document.getElementById('dsh-study/exam408.css')
    if (!style) { style = document.createElement('style'); style.id = 'dsh-study/exam408.css'; document.head.appendChild(style) }
    if (style.textContent !== css) style.textContent = css
  }, [])

  const [courses, setCourses] = useState([])
  const [progress, setProgress] = useState(null)
  const [mistakes, setMistakes] = useState([])
  const [gradedAttempt, setGradedAttempt] = useState(null)
  const [selfAssessment, setSelfAssessment] = useState('')
  const [courseId, setCourseId] = useState('DS')
  const [chapters, setChapters] = useState([])
  const [chapterId, setChapterId] = useState('')
  const [chapter, setChapter] = useState(null)
  const [knowledge, setKnowledge] = useState(null)
  const [questionType, setQuestionType] = useState('example')
  const [questions, setQuestions] = useState([])
  const [question, setQuestion] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [showAnswer, setShowAnswer] = useState(false)
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState('home')

  const loadProgress = useCallback(async () => {
    try { const [p, m] = await Promise.all([getJson(`${BASE}/progress`), getJson(`${BASE}/mistakes`)]); setProgress(p); setMistakes(m.mistakes || []) }
    catch (e) { setError(`读取学习记录失败：${e.message}`) }
  }, [])
  const savePosition = async (id, knowledgeId = null, nextView = 'catalog') => {
    try { await postJson(`${BASE}/progress/position`, { course_id: courseId, chapter_id: id, knowledge_id: knowledgeId, view: nextView }) }
    catch (e) { setError(`保存学习位置失败：${e.message}`) }
  }
  const updateKnowledgeStatus = async (status) => {
    if (!knowledge) return
    try { await postJson(`${BASE}/progress/knowledge`, { id: knowledge.id, status }); await loadProgress() }
    catch (e) { setError(`保存知识点进度失败：${e.message}`) }
  }
  const submitAttempt = async () => {
    if (!question || !selectedAnswer) return
    try { const result = await postJson(`${BASE}/progress/attempt`, { question_id: question.id, selected_answer: selectedAnswer, ...(!(question.options || []).length ? { self_assessment: selfAssessment === 'correct' } : {}) }); setGradedAttempt(result.attempt); setShowAnswer(true); await loadProgress() }
    catch (e) { setError(`保存作答记录失败：${e.message}`) }
  }
  const resolveWrong = async (id) => {
    try { await postJson(`${BASE}/mistakes/resolve`, { question_id: id, resolved: true }); await loadProgress() }
    catch (e) { setError(`更新错题状态失败：${e.message}`) }
  }
  const loadHome = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const courseData = await getJson(`${BASE}/courses`)
      setCourses(courseData.courses || [])
    } catch (e) { setError(`读取 408 课程失败：${e.message}`) }
    finally { setLoading(false) }
  }, [])
  const loadChapters = useCallback(async (id) => {
    setDetailLoading(true); setError(''); setChapter(null); setKnowledge(null); setQuestion(null)
    try {
      const data = await getJson(`${BASE}/chapters?course=${encodeURIComponent(id)}`)
      setChapters(data.chapters || [])
      const first = (data.chapters || []).find(x => x.content_available)
      setChapterId(first?.id || '')
      if (first) {
        const detail = await getJson(`${BASE}/chapter?id=${encodeURIComponent(first.id)}`)
        setChapter(detail.chapter || null)
      }
    } catch (e) { setError(`读取章节目录失败：${e.message}`) }
    finally { setDetailLoading(false) }
  }, [])
  const openChapter = async (id) => {
    setChapterId(id); setKnowledge(null); setQuestion(null); setDetailLoading(true); setError('')
    try { const data = await getJson(`${BASE}/chapter?id=${encodeURIComponent(id)}`); setChapter(data.chapter || null); await savePosition(id) }
    catch (e) { setChapter(null); setError(`该章节正文尚未录入或读取失败：${e.message}`) }
    finally { setDetailLoading(false) }
  }
  const openKnowledge = async (id) => {
    setDetailLoading(true); setError(''); setQuestion(null)
    try { const data = await getJson(`${BASE}/knowledge?id=${encodeURIComponent(id)}`); setKnowledge(data.knowledge || null); await savePosition(data.knowledge?.chapter_id || chapterId, id, 'knowledge'); document.querySelector('.ds408-reader')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
    catch (e) { setError(`读取知识点失败：${e.message}`) }
    finally { setDetailLoading(false) }
  }
  const loadQuestions = async (type) => {
    setView('questions'); setQuestionType(type); setQuestion(null); setShowAnswer(false); setSelectedAnswer(''); setGradedAttempt(null); setSelfAssessment(''); setDetailLoading(true); setError('')
    try { const data = await getJson(`${BASE}/questions?type=${type}&chapter=${encodeURIComponent(chapterId)}&page=1&pageSize=50`); setQuestions(data.items || []) }
    catch (e) { setError(`读取题目失败：${e.message}`) }
    finally { setDetailLoading(false) }
  }
  const runSearch = async () => {
    if (!query.trim()) { setSearchResults(null); return }
    setDetailLoading(true); setError('')
    try { const data = await getJson(`${BASE}/search?q=${encodeURIComponent(query.trim())}&page=1&pageSize=50`); setSearchResults(data.items || []); setView('search') }
    catch (e) { setError(`搜索失败：${e.message}`) }
    finally { setDetailLoading(false) }
  }
  const openQuestion = async (id) => {
    setDetailLoading(true); setError(''); setShowAnswer(false); setSelectedAnswer(''); setGradedAttempt(null); setSelfAssessment(''); setView('questions')
    try { const data = await getJson(`${BASE}/question?id=${encodeURIComponent(id)}`); setQuestion(data.question || null) }
    catch (e) { setError(`读取题目详情失败：${e.message}`) }
    finally { setDetailLoading(false) }
  }


  useEffect(() => { loadHome(); loadProgress() }, [loadHome, loadProgress])
  useEffect(() => { if (courseId) loadChapters(courseId) }, [courseId, loadChapters])

  const selectedCourse = courses.find(x => x.id === courseId)
  const loadedChapters = chapters.filter(x => x.content_available).length
  const knowledgeItems = useMemo(() => chapter?.knowledge || [], [chapter])
  // 按小节顺序铺平的知识点 ID 序列，供 ←/→ 快捷键与上一个/下一个按钮使用
  const orderedKnowledgeIds = useMemo(() => {
    const ids = (chapter?.sections || []).flatMap(s => s.knowledgeIds || [])
    return ids.length ? ids : knowledgeItems.map(k => k.id)
  }, [chapter, knowledgeItems])
  const knowledgeIndex = knowledge ? orderedKnowledgeIds.indexOf(knowledge.id) : -1
  const chooseCourse = (id) => { setCourseId(id); setView('course'); setKnowledge(null); setQuestion(null); setSearchResults(null) }
  const backToHome = () => { setView('home'); setKnowledge(null); setQuestion(null); setSearchResults(null) }
  const backToCourse = () => { setView('course'); setQuestion(null); setSearchResults(null) }
  const closeKnowledge = () => { setKnowledge(null); setShowAnswer(false) }

  // 知识点阅读时：← 上一个 / → 下一个 / ↑ 标记学习中 / ↓ 标记已掌握 / Esc 返回章节汇总（输入框内不拦截）
  useEffect(() => {
    if (view !== 'course' || !knowledge || knowledgeIndex < 0) return
    const onKey = (e) => {
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === 'ArrowRight' && knowledgeIndex < orderedKnowledgeIds.length - 1) { e.preventDefault(); openKnowledge(orderedKnowledgeIds[knowledgeIndex + 1]) }
      else if (e.key === 'ArrowLeft' && knowledgeIndex > 0) { e.preventDefault(); openKnowledge(orderedKnowledgeIds[knowledgeIndex - 1]) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); updateKnowledgeStatus('learning') }
      else if (e.key === 'ArrowDown') { e.preventDefault(); updateKnowledgeStatus('mastered') }
      else if (e.key === 'Escape') { e.preventDefault(); closeKnowledge() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, knowledge, knowledgeIndex, orderedKnowledgeIds])

  // ── 首页：4 门课程入口卡片 ────────────────────────────────────────────
  const entryCards = courses.map(course => {
    const meta = COURSE_META[course.id] || { short: course.id, color: '#64748b', tagline: '' }
    const available = course.id === 'DS' ? loadedChapters : 0
    return h('button', {
      type: 'button', key: course.id,
      className: 'ds408-entry' + (courseId === course.id ? ' active' : ''),
      onClick: () => chooseCourse(course.id),
      style: { '--course-color': meta.color, '--course-soft': `${meta.color}20` },
    },
      h('div', { className: 'ds408-course-top' },
        h('span', { className: 'ds408-entry-code' }, meta.short),
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('div', { className: 'ds408-entry-name' }, course.name),
          h('div', { className: 'ds408-course-meta' }, meta.tagline)),
        h('span', { className: 'ds408-tag' }, course.id)),
      h('div', { className: 'ds408-progress' }, h('i', { style: { width: `${course.chapter_count ? available / course.chapter_count * 100 : 0}%` } })),
      h('div', { className: 'ds408-course-meta' }, `${course.chapter_count} 章 · ${course.section_count} 节 · ${course.knowledge_count} 个规划知识点`
        + (course.id === 'DS' ? ` · 已录入 ${available} 章` : '')),
      h('div', { className: 'ds408-entry-go' }, `进入 ${course.name} 学习 →`))
  })

  const homeView = h('div', null,
    h(PanelTitle, { eyebrow: 'POSTGRADUATE 408 · COURSES' }, '选择课程，进入对应学习系统'),
    h('div', { className: 'ds408-toolbar' },
      h('input', { className: 'ds408-input', value: query, placeholder: '搜索全部章节、知识点或题目…', onChange: e => setQuery(e.target.value), onKeyDown: e => { if (e.key === 'Enter') runSearch() }, 'aria-label': '搜索 408 知识库' }),
      h('button', { className: 'ds408-btn primary', type: 'button', onClick: runSearch, disabled: detailLoading || !query.trim() }, '搜索'),
      h('button', { className: 'ds408-btn', type: 'button', onClick: () => setView('mistakes') }, `错题本 ${mistakes.length}`)),
    loading ? h('div', { className: 'ds408-empty' }, '正在读取课程目录…') : h('div', { className: 'ds408-entry-grid' }, entryCards))

  // ── 课程内：顶部筛选器 + 大字号阅读区 ─────────────────────────────────
  const knowledgeView = knowledge ? h('div', null,
    h('div', { className: 'ds408-toolbar', style: { marginBottom: 10 } },
      h('button', { className: 'ds408-btn', type: 'button', onClick: closeKnowledge }, '← 返回章节'),
      h('span', { className: 'ds408-tag' }, '快捷键 ←/→ 切换 · ↑ 学习中 · ↓ 已掌握 · Esc 返回'),
      h('span', { style: { flex: 1 } }),
      h('button', { className: 'ds408-btn', type: 'button', disabled: knowledgeIndex <= 0, onClick: () => openKnowledge(orderedKnowledgeIds[knowledgeIndex - 1]) }, '← 上一个'),
      h('span', { className: 'ds408-id', style: { fontSize: 12.5 } }, `${knowledgeIndex + 1} / ${orderedKnowledgeIds.length}`),
      h('button', { className: 'ds408-btn', type: 'button', disabled: knowledgeIndex < 0 || knowledgeIndex >= orderedKnowledgeIds.length - 1, onClick: () => openKnowledge(orderedKnowledgeIds[knowledgeIndex + 1]) }, '下一个 →')),
    h('div', { className: 'ds408-tags', style: { marginBottom: 10 } },
      h(Chip, null, TAG_TEXT[knowledge.tags?.[0]] || knowledge.tags?.[0] || '教学内容'),
      h(Chip, null, DIFFICULTY_TEXT[knowledge.difficulty] || knowledge.difficulty),
      h(Chip, null, knowledge.id),
      h(Chip, null, STATUS_TEXT[knowledge.reviewStatus] || '未标注')),
    h('h2', { className: 'ds408-heading' }, knowledge.title),
    h('div', { className: 'ds408-block', style: { borderLeft: '3px solid var(--dsw-alias-brand-primary,#5b8cff)' } }, h('div', { className: 'ds408-label' }, '核心定义'), h('div', { className: 'ds408-prose' }, knowledge.definition || '尚未录入')),
    h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '详细解释'), h('div', { className: 'ds408-prose' }, knowledge.explanation || '尚未录入')),
    knowledge.derivation?.length ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '推导过程'), knowledge.derivation.map((x, i) => h('div', { className: 'ds408-prose', key: i }, typeof x === 'string' ? x : x.text || JSON.stringify(x)))) : null,
    knowledge.formulas?.length ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '公式'), knowledge.formulas.map((x, i) => h('div', { className: 'ds408-prose', key: i }, typeof x === 'string' ? x : x.expression || x.name || JSON.stringify(x)))) : null,
    knowledge.pitfalls?.length ? h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '易错点'), knowledge.pitfalls.map((x, i) => h('div', { className: 'ds408-prose', key: i }, typeof x === 'string' ? x : x.point || JSON.stringify(x)))) : null,
    h('div', { className: 'ds408-block' }, h('div', { className: 'ds408-label' }, '我的学习状态（快捷键 ↑ 学习中 · ↓ 已掌握）'), h('div', { className: 'ds408-toolbar' }, h('button', { className: 'ds408-btn' + (progress?.knowledge?.[knowledge.id]?.status === 'learning' ? ' primary' : ''), type: 'button', onClick: () => updateKnowledgeStatus('learning') }, '学习中'), h('button', { className: 'ds408-btn' + (progress?.knowledge?.[knowledge.id]?.status === 'mastered' ? ' primary' : ''), type: 'button', onClick: () => updateKnowledgeStatus('mastered') }, '已掌握'), h('button', { className: 'ds408-btn', type: 'button', onClick: () => updateKnowledgeStatus('not_started') }, '重置状态'))))
    : null

  const chapterOverview = chapter ? h('div', null,
    h('div', { className: 'ds408-label' }, `${chapter.course?.title || selectedCourse?.name || ''} · ${chapter.chapter?.id || chapterId}`),
    h('h2', { className: 'ds408-heading' }, chapter.chapter?.title || chapterId),
    h('p', { className: 'ds408-prose' }, chapter.chapter?.summary || ''),
    (chapter.chapter?.examPoints || []).length ? h('div', { className: 'ds408-tags', style: { marginTop: 8 } }, (chapter.chapter?.examPoints || []).map((x, i) => h(Chip, { key: i }, `考点 · ${x}`))) : null,
    (chapter.sections || []).map(section => h('section', { className: 'ds408-section', key: section.id },
      h('h4', null, section.title),
      section.summary ? h('div', { className: 'ds408-prose' }, section.summary) : null,
      h('div', { className: 'ds408-kp-grid' },
        (section.knowledgeIds || []).map(id => {
          const item = knowledgeItems.find(k => k.id === id)
          return h('button', { className: 'ds408-kp', type: 'button', key: id, onClick: () => openKnowledge(id) },
            h('span', { className: 'ds408-id' }, id),
            h('span', { className: 'ds408-kp-title' }, item?.title || id),
            h('span', { className: 'ds408-tag' }, item ? DIFFICULTY_TEXT[item.difficulty] || item.difficulty : '待补充'))
        })))))
    : h('div', { className: 'ds408-empty' }, '从上方筛选器选择章节开始学习。')

  const courseView = h('div', null,
    h('div', { className: 'ds408-topbar' },
      h('button', { className: 'ds408-btn', type: 'button', onClick: backToHome }, '← 课程'),
      h('span', { className: 'ds408-topbar-title' }, selectedCourse?.name || ''),
      h('label', { className: 'ds408-field' },
        h('span', { className: 'ds408-field-label' }, '章节'),
        h('select', { style: { height: 'auto', minHeight: '40px', padding: '8px 12px', lineHeight: 1.5, boxSizing: 'border-box' }, className: 'ds408-select', value: chapterId, onChange: e => { if (e.target.value) openChapter(e.target.value) }, 'aria-label': '选择章节' },
          h('option', { value: '' }, '选择章节'),
          chapters.map(item => h('option', { key: item.id, value: item.id }, `${item.content_available ? '✓' : '·'} ${item.id} ${item.title}`)))),
      h('label', { className: 'ds408-field' },
        h('span', { className: 'ds408-field-label' }, '知识点'),
        h('select', { style: { height: 'auto', minHeight: '40px', padding: '8px 12px', lineHeight: 1.5, boxSizing: 'border-box' }, className: 'ds408-select', value: knowledge?.id || '', onChange: e => { e.target.value ? openKnowledge(e.target.value) : closeKnowledge() }, 'aria-label': '选择知识点', disabled: !chapter },
          h('option', { value: '' }, '选择知识点'),
          knowledgeItems.map(item => h('option', { key: item.id, value: item.id }, `${item.id} ${item.title}`)))),
      h('span', { style: { flex: 1 } }),
      h('button', { className: 'ds408-btn' + (questionType === 'example' ? ' primary' : ''), type: 'button', onClick: () => loadQuestions('example'), disabled: !chapterId }, '例题'),
      h('button', { className: 'ds408-btn' + (questionType === 'exercise' ? ' primary' : ''), type: 'button', onClick: () => loadQuestions('exercise'), disabled: !chapterId }, '练习')),
    h('main', { className: 'ds408-reader' },
      detailLoading ? h('div', { className: 'ds408-empty' }, '正在读取内容…')
        : view === 'course' && knowledge ? knowledgeView
          : chapter ? chapterOverview
            : h('div', { className: 'ds408-empty' }, chapterId ? '本章目前只有目录规划，正文尚未录入，请从筛选器切换其他章节。' : '从上方筛选器选择章节开始学习。')))

  const searchView = h('section', { className: 'ds408-reader' },
    h('div', { className: 'ds408-toolbar', style: { marginBottom: 12 } },
      h('button', { className: 'ds408-btn', type: 'button', onClick: backToHome }, '← 返回课程'),
      h('div', { style: { fontSize: 16, fontWeight: 800 } }, `搜索结果（${searchResults?.length || 0}）`)),
    searchResults?.length ? h('div', { className: 'ds408-kp-grid' }, searchResults.map(item => h('button', {
      key: `${item.type}:${item.id}`, className: 'ds408-kp', type: 'button',
      onClick: () => item.type === 'knowledge' ? openKnowledge(item.id)
        : item.type === 'example' || item.type === 'exercise' ? openQuestion(item.id)
          : item.chapter_id ? (item.course_id === courseId ? openChapter(item.chapter_id) : chooseCourse(item.course_id)) : null,
    }, h(Chip, null, item.type), h('span', { className: 'ds408-kp-title' }, item.title), h('span', { className: 'ds408-id' }, item.id))))
      : h('div', { className: 'ds408-empty' }, '没有匹配结果。'))

  const questionView = h('section', { className: 'ds408-reader' },
    h('div', { className: 'ds408-toolbar', style: { marginBottom: 12 } },
      h('button', { className: 'ds408-btn', type: 'button', onClick: backToCourse }, '← 返回课程'),
      h('button', { className: 'ds408-btn' + (questionType === 'example' ? ' primary' : ''), type: 'button', onClick: () => loadQuestions('example') }, '例题'),
      h('button', { className: 'ds408-btn' + (questionType === 'exercise' ? ' primary' : ''), type: 'button', onClick: () => loadQuestions('exercise') }, '练习')),
    question ? h('div', { className: 'ds408-question' },
      h('div', { className: 'ds408-label' }, `${question.id} · ${DIFFICULTY_TEXT[question.difficulty] || question.difficulty} · ${STATUS_TEXT[question.reviewStatus] || '待审核'}`),
      h('div', { className: 'ds408-prose', style: { fontWeight: 650, color: 'inherit' } }, question.stem),
      (question.options || []).length ? (question.options || []).map((option, i) => h('button', {
        key: i, type: 'button', className: 'ds408-option' + (selectedAnswer === option.key ? ' selected' : '') + (showAnswer && gradedAttempt ? (option.key === question.answer ? ' correct' : option.key === selectedAnswer ? ' wrong' : '') : ''),
        onClick: () => { setSelectedAnswer(option.key); setShowAnswer(false) },
      }, `${option.key}. ${option.text}`)) : h('div', { className: 'ds408-block' },
        h('textarea', { className: 'ds408-input', style: { width: '100%', minHeight: 90, padding: 10, resize: 'vertical' }, value: selectedAnswer, placeholder: '输入你的解答或关键步骤…', onChange: e => { setSelectedAnswer(e.target.value); setShowAnswer(false) } }),
        h('div', { className: 'ds408-toolbar', style: { marginTop: 8 } },
          h('button', { className: 'ds408-btn' + (selfAssessment === 'correct' ? ' primary' : ''), type: 'button', onClick: () => setSelfAssessment('correct') }, '自评正确'),
          h('button', { className: 'ds408-btn' + (selfAssessment === 'wrong' ? ' primary' : ''), type: 'button', onClick: () => setSelfAssessment('wrong') }, '自评错误'))),
      h('button', { className: 'ds408-btn primary', type: 'button', style: { marginTop: 10 }, onClick: submitAttempt, disabled: !selectedAnswer.trim() || (!(question.options || []).length && !selfAssessment) }, '提交并查看解析'),
      showAnswer ? h('div', { className: 'ds408-answer' + (gradedAttempt?.is_correct ? '' : ' bad') },
        h('div', { className: 'ds408-label' }, gradedAttempt?.is_correct ? '回答正确 · 已保存记录' : `回答错误 · 参考答案：${question.answer}`),
        (question.explanation || []).map((step, i) => h('div', { className: 'ds408-prose', key: i, style: { marginTop: 7 } }, typeof step === 'string' ? `${i + 1}. ${step}` : `${i + 1}. ${step.step || ''} ${step.reason || ''}`)),
        h('div', { className: 'ds408-prose', style: { marginTop: 8 } }, `本次作答已保存；累计作答 ${progress?.summary?.attempts ?? '—'} 次，未解决错题 ${progress?.summary?.unresolved_mistakes ?? '—'} 道。`)) : null)
      : questions.length ? h('div', { className: 'ds408-kp-grid' }, questions.map(item => h('button', { key: item.id, type: 'button', className: 'ds408-kp', onClick: () => openQuestion(item.id) },
        h('span', { className: 'ds408-id' }, item.id), h('span', { className: 'ds408-kp-title' }, item.stem), h('span', { className: 'ds408-tag' }, DIFFICULTY_TEXT[item.difficulty] || item.difficulty))))
        : h('div', { className: 'ds408-empty' }, detailLoading ? '正在读取题目…' : '点击上方「例题」或「练习」加载本章题目。'))

  const mistakesView = h('section', { className: 'ds408-reader' },
    h('div', { className: 'ds408-toolbar', style: { marginBottom: 12 } },
      h('button', { className: 'ds408-btn', type: 'button', onClick: backToCourse }, '← 返回课程'),
      h('div', { style: { fontSize: 16, fontWeight: 800 } }, `错题本（${mistakes.length}）`)),
    mistakes.length ? mistakes.map(item => h('div', { className: 'ds408-toolbar', key: item.question_id, style: { padding: '10px 0', borderBottom: '1px solid var(--dsw-alias-border-l2)' } },
      h('div', { style: { flex: 1, minWidth: 0 } }, h('div', { className: 'ds408-id' }, `${item.question_id} · 错误 ${item.wrong_count} 次`), h('div', { className: 'ds408-prose' }, `最近答案：${item.selected_answer}；参考答案：${item.correct_answer}`)),
      h('button', { className: 'ds408-btn', type: 'button', onClick: () => openQuestion(item.question_id) }, '重新练习'),
      h('button', { className: 'ds408-btn', type: 'button', onClick: () => resolveWrong(item.question_id) }, '标记已解决'))) : h('div', { className: 'ds408-empty' }, '目前没有未解决错题。'))

  return h('div', { className: 'ds408' },
    error ? h('div', { className: 'ds408-error', role: 'alert' }, error) : null,
    loading ? h('div', { className: 'ds408-empty' }, '正在读取课程目录…')
      : view === 'home' ? homeView
        : view === 'search' ? searchView
          : view === 'questions' ? questionView
            : view === 'mistakes' ? mistakesView
              : courseView)
}
