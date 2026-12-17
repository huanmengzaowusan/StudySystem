/** 通用课程小节学习状态存储：编程语言 / 数学 / 政治等课程型模块共用。数据写入用户 DSH_HOME。 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { writeFileAtomicSync, withFileLock } from './fsx.js'

const HOME = process.env.USERPROFILE || process.env.HOME || os.homedir()
const DATA_FILE = path.join(process.env.DSH_HOME || path.join(HOME, '.dsh'), 'study', 'course-progress.json')
const now = () => new Date().toISOString()
const empty = () => ({ version: 1, modules: {}, updated_at: null })

function read() {
  try {
    const value = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    return { ...empty(), ...value, modules: value.modules || {} }
  } catch (error) {
    if (error?.code === 'ENOENT') return empty()
    throw new Error(`课程学习记录读取失败：${error?.message ?? error}`)
  }
}

function update(mutator) {
  return withFileLock(DATA_FILE, () => {
    const data = read()
    const result = mutator(data)
    data.updated_at = now()
    writeFileAtomicSync(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`)
    return { data, result }
  })
}

const validStatus = (status) => ['not_started', 'learning', 'mastered'].includes(status)
const validModule = (module) => /^[A-Za-z0-9_-]{1,40}$/.test(String(module || ''))
// key = `${chapterId}#${sectionIndex}`，章节 id 允许中文 / 点 / 横线等
const validKey = (key) => /^[\w\u4e00-\u9fa5#.-]{1,160}$/.test(String(key || ''))

/** 读取某模块的小节状态表与汇总。 */
export function getCourseProgress(module) {
  if (!validModule(module)) throw new Error('module 标识无效')
  const data = read()
  const sections = data.modules[module]?.sections || {}
  const list = Object.values(sections)
  return {
    module,
    sections,
    summary: {
      total: list.length,
      learning: list.filter((item) => item.status === 'learning').length,
      mastered: list.filter((item) => item.status === 'mastered').length,
    },
    updated_at: data.updated_at,
  }
}

/** 设置某模块某小节的学习状态；not_started 即清除记录。 */
export function setSectionStatus(module, key, status) {
  if (!validModule(module)) throw new Error('module 标识无效')
  if (!validKey(key)) throw new Error('小节标识无效')
  if (!validStatus(status)) throw new Error('学习状态只能是 not_started、learning 或 mastered')
  return update((data) => {
    const mod = data.modules[module] || (data.modules[module] = { sections: {} })
    if (status === 'not_started') delete mod.sections[key]
    else mod.sections[key] = { key, status, updated_at: now() }
    return mod.sections[key] || { key, status: 'not_started' }
  }).result
}
