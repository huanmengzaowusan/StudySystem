/**
 * 设置页「学习」分组
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { h, useEffect, useState } from './react.js'
import { API, jsonFetch, useStyleOnce } from './shared.js'

/* ── 设置页 ─────────────────────────────────────────────────────────── */

function StudySettings() {
  useStyleOnce()
  const [cfg, setCfg] = useState(null)
  const [subjects, setSubjects] = useState([])
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
let alive = true
;(async () => {
  try {
    const data = await jsonFetch(`${API}/settings`)
    if (!alive) return
    setCfg(data.config)
    setSubjects(data.subjects || [])
  } catch (e) {
    if (alive) setErr(`读取配置失败：${e.message}`)
  }
})()
return () => { alive = false }
  }, [])

  const patch = (value) => setCfg((prev) => ({ ...prev, ...value }))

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
    ok = window.confirm('恢复默认设置？默认科目、每日目标、笔记目录和模型都会重置。')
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
  setMsg('已恢复默认设置')
} catch (e) {
  setErr(`恢复默认失败：${e.message}`)
} finally {
  setBusy('')
}
  }

  return h('div', { className: 'ds' },
h('div', { className: 'ds-hero' },
  h('div', { className: 'ds-hero-head' }, h('h2', { className: 'ds-title' }, '学习')),
  h('p', { className: 'ds-intro' },
    '智能学习系统的基础设置。学习内容在侧边栏「智能学习」里按「科目 → 模块 → 学习内容」浏览。')),
!cfg
  ? h('div', { className: 'ds-card' }, err ? h('div', { className: 'ds-err' }, err) : h('div', { className: 'ds-empty' }, '读取中…'))
  : h('div', null,
      h('div', { className: 'ds-group' }, '默认科目与节奏'),
      h('div', { className: 'ds-card' },
        h('div', { className: 'ds-row' },
          h('span', { className: 'ds-label' }, '默认科目'),
          h('select', {
            className: 'ds-select',
            value: cfg.defaultSubject || '',
            onChange: (e) => patch({ defaultSubject: e.target.value }),
          }, subjects.map((s) => h('option', { key: s.id, value: s.id }, s.name))),
          h('span', { className: 'ds-label' }, '每日目标（分钟）'),
          h('input', {
            className: 'ds-input',
            type: 'number',
            min: 5,
            max: 480,
            step: 5,
            style: { width: '120px', minWidth: '90px' },
            value: cfg.dailyGoalMin ?? 30,
            onChange: (e) => patch({ dailyGoalMin: e.target.value }),
          })),
        h('div', { className: 'ds-hint' },
          '每日目标用于首页「今日学习」的完成度与连续天数，不限制使用；科目列表来自 lib/subjects.js 的注册表。')),

      h('div', { className: 'ds-group' }, '数据与模型'),
      h('div', { className: 'ds-card' },
        h('div', { className: 'ds-row' },
          h('span', { className: 'ds-label' }, '笔记根目录'),
          h('input', {
            className: 'ds-input ds-wide',
            placeholder: '留空 = ~/.dsh/study/notebooks',
            value: cfg.notebookDir || '',
            onChange: (e) => patch({ notebookDir: e.target.value }),
          })),
        h('div', { className: 'ds-hint' },
          '目录下按「科目 / 模块 / 日期-标题.md」存放笔记；改动后新笔记写入新目录。'),
        h('div', { className: 'ds-row' },
          h('span', { className: 'ds-label' }, '模型 provider'),
          h('input', {
            className: 'ds-input',
            value: cfg.model?.provider || '',
            onChange: (e) => patch({ model: { ...(cfg.model || {}), provider: e.target.value } }),
          }),
          h('span', { className: 'ds-label' }, '模型'),
          h('input', {
            className: 'ds-input',
            value: cfg.model?.model || '',
            onChange: (e) => patch({ model: { ...(cfg.model || {}), model: e.target.value } }),
          })),
        h('div', { className: 'ds-hint' },
          '模型路由预留给后续「AI 生成学习计划 / 批改」功能，当前框架不主动调用。')),

      h('div', { className: 'ds-row', style: { marginTop: '12px' } },
        h('button', { className: 'ds-btn', onClick: save, disabled: !!busy },
          busy === 'save' ? '保存中…' : '保存设置'),
        h('button', { className: 'ds-btn ds-btn2', onClick: reset, disabled: !!busy },
          busy === 'reset' ? '恢复中…' : '恢复默认'),
        h('span', { className: 'ds-spacer' }),
        h('span', { className: 'ds-hint' },
          '数据目录：', h('code', null, '~/.dsh/study/')))),
msg ? h('div', { className: 'ds-msg' }, msg) : null,
err ? h('div', { className: 'ds-err' }, err) : null,
  )
}

export {
  StudySettings,
}
