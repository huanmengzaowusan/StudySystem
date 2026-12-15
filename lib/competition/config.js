import fs from 'node:fs'
import { configPath } from './paths.js'
import { DEFAULT_LANGUAGE, languageOf } from './languages.js'
import { writeFileAtomicSync } from '../core/fsx.js'

export const DEFAULTS = {
  // 解题语言（见 lib/languages.js 的白名单，决定代码扩展名/围栏/高亮）
  language: DEFAULT_LANGUAGE,
  // 有 g++ 时让 AI 自己编译跑样例
  compileCheck: true,
  // 刷题会话使用的模型路由（和 dsh-bili-whale 同一个订阅路由）
  model: { provider: 'deepseek-account', model: 'deepseek-chat' },
  // 单题超时（分钟）：超过这个时间没有记录结果就重试，重试仍失败则停止任务
  problemTimeoutMin: 15,
  // 笔记本根目录；留空 = DSH home（~/.dsh）下的 question-notebooks（见 lib/paths.js）
  notebookDir: '',
  // 自刷笔记（本地刷题代码）根目录；留空 = 未配置（可用 DSH_CPP_DIR 环境变量覆盖）
  selfNotesDir: '',
  // 上次识别的网站，方便下次打开直接恢复
  lastSite: { url: '', name: '', tiers: [] },
  // 洛谷 Cookie（刷题工作台直连题库用，主要需要 __client_id；只存服务端，接口不回传明文）
  luoguCookie: '',
  // 蓝桥云课 Cookie（浏览器登录保存的登录态；蓝桥题库目前走 AI 抓题，直连能力预留）
  lanqiaoCookie: '',
}

export const HARD_MIN_TIMEOUT = 0.01
export const HARD_MAX_TIMEOUT = 120

const clone = (o) => JSON.parse(JSON.stringify(o))

export function mergeConfig(base, over) {
  const out = { ...base }
  for (const [k, v] of Object.entries(over || {})) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) ? mergeConfig(base[k] ?? {}, v) : v
  }
  return out
}

export function clampTimeout(value, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(HARD_MAX_TIMEOUT, Math.max(HARD_MIN_TIMEOUT, n))
}

/** 读配置：文件不存在或损坏时回退默认值，绝不抛错把插件拖死。 */
export function readConfig() {
  let raw = {}
  try { raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) } catch {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {}
  const cfg = mergeConfig(clone(DEFAULTS), raw)
  cfg.language = languageOf(cfg.language).label
  cfg.notebookDir = String(cfg.notebookDir ?? '').trim()
  cfg.selfNotesDir = String(cfg.selfNotesDir ?? '').trim()
  cfg.model = {
    provider: String(cfg.model?.provider ?? '').trim() || DEFAULTS.model.provider,
    model: String(cfg.model?.model ?? '').trim() || DEFAULTS.model.model,
  }
  cfg.problemTimeoutMin = clampTimeout(cfg.problemTimeoutMin, DEFAULTS.problemTimeoutMin)
  if (!Array.isArray(cfg.lastSite?.tiers)) cfg.lastSite.tiers = []
  return cfg
}

/** 原子写配置（先写临时文件再 rename，避免半截 JSON；占用时自动重试）。 */
export function writeConfig(next) {
  writeFileAtomicSync(configPath, JSON.stringify(next, null, 2))
  return configPath
}
