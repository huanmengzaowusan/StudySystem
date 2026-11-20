/**
 * dsh-question —— 自刷笔记（原 dsh-cpp-competition 的宿主半边，合并进来）
 *
 * 扫描本地刷题文件夹，只读提供题目列表与代码内容；不写、不删、不改任何文件。
 * 目录来源（优先级从高到低）：
 *   1. 环境变量 DSH_CPP_DIR
 *   2. 设置 → 刷题 → 高级设置里的「自刷笔记目录」
 * 未配置时返回 configured=false，由前端给出明确提示，不再依赖某台机器的固定路径。
 *
 * 难度 = 刷题根目录下的一级子文件夹名（如 入门/普及/提高），文件直接放根目录则归为「未分类」。
 */
import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import path from 'node:path'
import { readConfig } from './config.js'

const CODE_EXTS = new Set(['.cpp', '.cc', '.cxx', '.c', '.h', '.hpp'])
const MAX_FILE_BYTES = 512 * 1024

/* 洛谷惯例的难度顺序；不在表里的名字排在后面按拼音排。 */
const DIFFICULTY_ORDER = ['入门', '普及-', '普及', '普及+', '提高-', '提高', '提高+']

function walk(dir, base, out) {
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(full, base, out)
      continue
    }
    if (!entry.isFile() || !CODE_EXTS.has(path.extname(entry.name).toLowerCase())) continue
    let stat
    try {
      stat = statSync(full)
    } catch {
      continue
    }
    const rel = path.relative(base, full).split(path.sep).join('/')
    out.push({
      name: entry.name.replace(/\.[^.]+$/, ''),
      path: rel,
      difficulty: rel.includes('/') ? rel.split('/')[0] : '',
      size: stat.size,
      modified: stat.mtime.toISOString(),
    })
  }
}

function rootOf() {
  const env = String(process.env.DSH_CPP_DIR ?? '').trim()
  if (env) return env
  return String(readConfig().selfNotesDir ?? '').trim()
}

function labelOf(root) {
  if (!root) return ''
  return path.basename(root.replace(/[\\/]+$/, '')) || '刷题目录'
}

function listProblems(root) {
  const problems = []
  walk(root, root, problems)
  // 全部按题目名平铺排序，中文按拼音习惯排。
  problems.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN') || a.path.localeCompare(b.path))
  return problems
}

// 选择按钮按刷题根目录的一级文件夹来写：空文件夹也进列表（数量 0）。
function listDifficulties(root, problems) {
  let names = []
  try {
    names = readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  } catch {
    names = []
  }
  names.sort((a, b) => {
    const ia = DIFFICULTY_ORDER.indexOf(a)
    const ib = DIFFICULTY_ORDER.indexOf(b)
    if (ia !== -1 && ib !== -1) return ia - ib
    if (ia !== -1) return -1
    if (ib !== -1) return 1
    return a.localeCompare(b, 'zh-Hans-CN')
  })
  const counts = new Map()
  for (const item of problems) {
    const key = item.difficulty || '未分类'
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  const result = names.map((name) => ({ name, count: counts.get(name) || 0 }))
  // 有文件但不在一级文件夹里的（比如直接放根目录），补一个未分类。
  for (const [key, count] of counts) {
    if (!result.some((entry) => entry.name === key)) result.push({ name: key, count })
  }
  return result
}

function resolveSafe(root, rel) {
  if (typeof rel !== 'string' || rel.trim() === '') return undefined
  const normalizedRoot = path.resolve(root)
  const resolved = path.resolve(normalizedRoot, rel)
  if (resolved !== normalizedRoot && !resolved.startsWith(normalizedRoot + path.sep)) return undefined
  if (!CODE_EXTS.has(path.extname(resolved).toLowerCase())) return undefined
  // 根目录里的软链接可能指向外部文件：解析后再校验一次（文件不存在时交给 stat 报错）
  let rootReal = normalizedRoot
  try { rootReal = realpathSync(normalizedRoot) } catch {}
  let real = resolved
  try { real = realpathSync(resolved) } catch { return resolved }
  if (real !== rootReal && !real.startsWith(rootReal + path.sep)) return undefined
  return real
}

/** 题目列表 + 难度分组（供 GET /dsh-question/api/self/list）。 */
export function selfList() {
  const root = rootOf()
  if (!root) {
    return { ok: true, configured: false, rootLabel: '', exists: false, total: 0, difficulties: [], problems: [] }
  }
  let exists = false
  try { exists = statSync(root).isDirectory() } catch {}
  const rootLabel = labelOf(root)
  if (!exists) {
    return { ok: true, configured: true, rootLabel, exists: false, total: 0, difficulties: [], problems: [] }
  }
  const problems = listProblems(root)
  return {
    ok: true,
    configured: true,
    rootLabel,
    exists: true,
    total: problems.length,
    difficulties: listDifficulties(root, problems),
    problems,
  }
}

/** 读取单个题目的代码（供 GET /dsh-question/api/self/file）。失败时抛错，由路由统一回 500。 */
export function selfFile(rel) {
  const root = rootOf()
  if (!root) throw new Error('未配置自刷笔记目录：请在 设置 → 刷题 → 高级设置 中填写')
  const file = resolveSafe(root, rel)
  if (!file) throw new Error('路径无效或不是 C++ 源文件。')
  let stat
  try {
    stat = statSync(file)
  } catch {
    throw new Error('文件不存在，可能已被移动或删除，刷新一下题库。')
  }
  if (stat.size > MAX_FILE_BYTES) throw new Error('文件超过 512KB，不做展示。')
  const raw = readFileSync(file)
  // 竞赛代码一般是 UTF-8，旧文件可能是 GBK，简单探测后解码。
  let content = raw.toString('utf8')
  if (content.includes('\uFFFD')) {
    try {
      content = new TextDecoder('gbk').decode(raw)
    } catch {
      // 保持 utf8 结果。
    }
  }
  return {
    ok: true,
    name: path.basename(file).replace(/\.[^.]+$/, ''),
    path: path.relative(root, file).split(path.sep).join('/'),
    size: stat.size,
    content,
    lines: content.split(/\r\n|\r|\n/).length,
  }
}
