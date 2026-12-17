import fs from 'node:fs'
import path from 'node:path'
import { configPath } from './paths.js'
import { defaultSubjectId, getSubject } from './subjects.js'
import { writeFileAtomicSync, ensureWritableDirSync } from './fsx.js'
import { createDataLoader } from './dataloader.js'

export const DEFAULTS = {
  // 打开学习面板时默认选中的科目
  defaultSubject: defaultSubjectId(),
  // 每天学习目标时长（分钟），用于首页今日完成度与连续天数
  dailyGoalMin: 30,
  // 学习心跳上报间隔（秒），只统计停留在学习模块页签的可见时间
  activityPingSec: 30,
  // 笔记根目录；留空 = ~/.dsh/study/notebooks
  notebookDir: '',
  // 以后接 AI 生成计划 / 批改时使用的模型路由，与其它插件保持一致
  model: { provider: 'deepseek-account', model: 'deepseek-chat' },
}

export const MIN_DAILY_MIN = 5
export const MAX_DAILY_MIN = 480
export const MIN_PING_SEC = 15
export const MAX_PING_SEC = 120

const clone = (value) => JSON.parse(JSON.stringify(value))

export function mergeConfig(base, over) {
  const out = { ...base }
  for (const [key, value] of Object.entries(over || {})) {
    out[key] = value && typeof value === 'object' && !Array.isArray(value)
      ? mergeConfig(base[key] ?? {}, value)
      : value
  }
  return out
}

export function clampDailyMin(value, fallback = DEFAULTS.dailyGoalMin) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(MAX_DAILY_MIN, Math.max(MIN_DAILY_MIN, Math.round(n)))
}

export function clampPingSec(value, fallback = DEFAULTS.activityPingSec) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(MAX_PING_SEC, Math.max(MIN_PING_SEC, Math.round(n)))
}

// 配置文件缓存：readConfig 在几乎每个接口都会被调用，按 mtime + size 失效。
const configLoader = createDataLoader({
  watch: [configPath],
  parse: () => {
    let raw = {}
    try { raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) } catch {}
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {}
    return raw
  },
})

/** 读配置：文件不存在或损坏时回退默认值，绝不抛错把插件拖死。 */
export function readConfig() {
  const cfg = mergeConfig(clone(DEFAULTS), configLoader.load())
  if (!getSubject(cfg.defaultSubject)) cfg.defaultSubject = DEFAULTS.defaultSubject
  cfg.dailyGoalMin = clampDailyMin(cfg.dailyGoalMin)
  cfg.activityPingSec = clampPingSec(cfg.activityPingSec)
  cfg.notebookDir = String(cfg.notebookDir ?? '').trim()
  cfg.model = {
    provider: String(cfg.model?.provider ?? '').trim() || DEFAULTS.model.provider,
    model: String(cfg.model?.model ?? '').trim() || DEFAULTS.model.model,
  }
  return cfg
}

/** 原子写配置（先写临时文件再 rename，避免半截 JSON）。 */
export function writeConfig(next) {
  writeFileAtomicSync(configPath, JSON.stringify(next, null, 2) + '\n')
  return configPath
}

const SETTINGS_KEYS = new Set(['defaultSubject', 'dailyGoalMin', 'activityPingSec', 'notebookDir', 'model'])

/**
 * 校验并归一化一次设置更新（POST /api/settings 的业务规则集中在这里）。
 * 非法时返回 { error }，合法时返回 { config }（尚未写盘，由调用方 writeConfig）。
 * 笔记目录必须是可写绝对路径；目录不存在时按可写性检查自动创建。
 */
export function applySettingsUpdate(incoming) {
  const current = readConfig()
  const filtered = {}
  const source = incoming && typeof incoming === 'object' && !Array.isArray(incoming) ? incoming : {}
  for (const [key, value] of Object.entries(source)) {
    if (SETTINGS_KEYS.has(key)) filtered[key] = value
  }
  const next = { ...current, ...filtered }

  if (!getSubject(next.defaultSubject)) return { error: '默认科目不存在' }
  next.dailyGoalMin = clampDailyMin(next.dailyGoalMin, current.dailyGoalMin)
  next.activityPingSec = clampPingSec(next.activityPingSec, current.activityPingSec)

  const dir = String(next.notebookDir ?? '').trim()
  if (dir) {
    const normalized = path.normalize(dir)
    if (!path.isAbsolute(normalized)) return { error: '笔记目录必须是绝对路径' }
    if (normalized === path.parse(normalized).root) return { error: '不能用磁盘根目录当笔记目录' }
    try {
      const stat = fs.statSync(normalized)
      if (!stat.isDirectory()) return { error: '笔记目录指向的是一个文件，请换一个目录' }
    } catch {}
    try {
      ensureWritableDirSync(normalized)
    } catch (e) {
      return { error: '笔记目录不可写：' + String(e?.message ?? e) }
    }
    next.notebookDir = normalized.replace(/[\\/]+$/, '') || normalized
  } else {
    next.notebookDir = ''
  }

  next.model = {
    provider: String(next.model?.provider ?? '').trim().slice(0, 80) || current.model.provider,
    model: String(next.model?.model ?? '').trim().slice(0, 120) || current.model.model,
  }
  return { config: next }
}
