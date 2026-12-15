import fs from 'node:fs'
import { configPath } from './paths.js'
import { defaultSubjectId, getSubject } from './subjects.js'
import { writeFileAtomicSync } from './fsx.js'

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

/** 读配置：文件不存在或损坏时回退默认值，绝不抛错把插件拖死。 */
export function readConfig() {
  let raw = {}
  try { raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) } catch {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {}

  const cfg = mergeConfig(clone(DEFAULTS), raw)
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
