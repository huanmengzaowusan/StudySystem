/**
 * 学习活动底座：事件流 + 每日时长聚合。
 *
 * 事件流（append-only，JSONL）：
 *   ~/.dsh/study/activity.jsonl
 *   { "v":1, "at":"ISO", "day":"YYYY-MM-DD", "type":"task",
 *     "subject":"english", "module":"vocabulary",
 *     "itemId":"cet4:cancel", "title":"cancel",
 *     "status":"mastered", "score":80, "durationSec":600 }
 *
 * 每日时长聚合（客户端每 30 秒上报一次可见时长）：
 *   ~/.dsh/study/activity-time.json
 *   { "version":1, "last": { "at":"ISO", "subject":"...", "module":"..." },
 *     "days": { "2026-11-21": { "seconds":1800, "subjects":{...}, "modules":{...} } } }
 *
 * 设计约束：
 *   - 事件日志只追加，不参与任何模块的进度计算，写失败不能影响主流程；
 *   - 文件大小超过 4MB 时轮转为 activity.jsonl.1，读取时两份都读；
 *   - 所有日期按本机时区计算，跨时区不保证连续天数一致。
 */
import fs from 'node:fs'
import { activityPath, activityTimePath } from './paths.js'
import { writeFileAtomicSync, withFileLock } from './fsx.js'

const MAX_LOG_BYTES = 4 * 1024 * 1024
const MAX_EVENTS = 20_000
const MAX_CACHED = 40_000
const MAX_DAYS = 400
const MAX_PING_SECONDS = 600
const TYPES = new Set(['task', 'note', 'practice', 'review', 'answer', 'quiz'])

// 心跳每 30 秒就会请求一次摘要，按文件大小 + mtime 缓存解析结果，
// 避免每次都重新读取和解析整个事件流。跨进程写入会改变签名，自动失效。
let eventCache = { signature: '', events: [] }

function pad(n) {
  return String(n).padStart(2, '0')
}

/** 本机时区的 YYYY-MM-DD。 */
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** day 偏移若干天，返回新的 YYYY-MM-DD。 */
export function shiftDay(day, delta) {
  const [year, month, date] = String(day).split('-').map(Number)
  const value = new Date(year, month - 1, date)
  value.setDate(value.getDate() + delta)
  return dayKey(value)
}

function clampDays(value, fallback = 30) {
  const n = Math.trunc(Number(value))
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(MAX_DAYS, Math.max(1, n))
}

function text(value, max) {
  return String(value ?? '').trim().slice(0, max)
}

/**
 * 追加一条活动事件。任何异常都被吞掉：活动日志是旁路数据，
 * 不能因为磁盘满或文件被占用让进度更新失败。
 */
export function logActivity(event = {}) {
  try {
    const at = new Date()
    const item = {
      v: 1,
      at: at.toISOString(),
      day: dayKey(at),
      type: TYPES.has(String(event.type)) ? String(event.type) : 'practice',
      subject: text(event.subject, 40),
      module: text(event.module, 60),
      itemId: text(event.itemId, 200),
      title: text(event.title, 200),
    }
    if (!item.subject || !item.module) return null
    if (event.status !== undefined) item.status = text(event.status, 20)
    if (Number.isFinite(Number(event.score))) item.score = Math.round(Number(event.score))
    if (Number.isFinite(Number(event.durationSec))) {
      item.durationSec = Math.max(0, Math.round(Number(event.durationSec)))
    }

    withFileLock(activityPath, () => {
      try {
        if (fs.statSync(activityPath).size > MAX_LOG_BYTES) {
          const rotated = activityPath + '.1'
          try { fs.rmSync(rotated, { force: true }) } catch {}
          try { fs.renameSync(activityPath, rotated) } catch {}
        }
      } catch {}
      fs.appendFileSync(activityPath, JSON.stringify(item) + '\n', 'utf8')
    })
    return item
  } catch {
    return null
  }
}

function readLines(file) {
  try {
    return fs.readFileSync(file, 'utf8').split(/\r?\n/)
  } catch {
    return []
  }
}

function fileSignature(file) {
  try {
    const stat = fs.statSync(file)
    return `${stat.size}:${stat.mtimeMs}`
  } catch {
    return '0:0'
  }
}

function readAllEvents() {
  const signature = `${fileSignature(activityPath + '.1')}|${fileSignature(activityPath)}`
  if (eventCache.signature === signature) return eventCache.events

  const events = []
  for (const file of [activityPath + '.1', activityPath]) {
    for (const line of readLines(file)) {
      if (!line.trim()) continue
      let item
      try { item = JSON.parse(line) } catch { continue }
      if (!item || typeof item !== 'object') continue
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(item.day || ''))) continue
      events.push(item)
    }
  }
  events.sort((a, b) => String(a.at).localeCompare(String(b.at)))
  eventCache = {
    signature,
    events: events.length > MAX_CACHED ? events.slice(events.length - MAX_CACHED) : events,
  }
  return eventCache.events
}

/** 读取最近 days 天的事件，时间正序；损坏行直接跳过。 */
export function readActivityEvents({ days = 30, limit = MAX_EVENTS } = {}) {
  const span = clampDays(days)
  const since = shiftDay(dayKey(), -(span - 1))
  const events = readAllEvents().filter((item) => String(item.day || '') >= since)
  const cap = Math.max(1, Math.trunc(Number(limit)) || MAX_EVENTS)
  return events.length > cap ? events.slice(events.length - cap) : events
}

function readTimes() {
  try {
    const value = JSON.parse(fs.readFileSync(activityTimePath, 'utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { version: 1, days: {} }
    if (!value.days || typeof value.days !== 'object' || Array.isArray(value.days)) value.days = {}
    return value
  } catch {
    return { version: 1, days: {} }
  }
}

function bump(map, key, seconds) {
  if (!key) return
  map[key] = Math.max(0, Math.round(Number(map[key]) || 0)) + seconds
}

/**
 * 累加一段学习时长。seconds 限制在 1–600 秒之间，避免客户端异常值污染统计。
 * 返回当日聚合；参数非法时返回 null。
 */
export function recordActivityTime({ subject, module, seconds, at = new Date() } = {}) {
  const subjectId = text(subject, 40)
  const moduleId = text(module, 60)
  const value = Math.round(Number(seconds))
  if (!subjectId) throw new Error('缺少科目')
  if (!Number.isFinite(value) || value <= 0 || value > MAX_PING_SECONDS) throw new Error('时长不合法')

  const day = dayKey(at)
  return withFileLock(activityTimePath, () => {
    const all = readTimes()
    const bucket = all.days[day] && typeof all.days[day] === 'object'
      ? all.days[day]
      : { seconds: 0, subjects: {}, modules: {} }
    bucket.seconds = Math.max(0, Math.round(Number(bucket.seconds) || 0)) + value
    if (!bucket.subjects || typeof bucket.subjects !== 'object') bucket.subjects = {}
    if (!bucket.modules || typeof bucket.modules !== 'object') bucket.modules = {}
    bump(bucket.subjects, subjectId, value)
    bump(bucket.modules, moduleId, value)
    all.days[day] = bucket
    all.version = 1
    all.last = { at: at.toISOString(), subject: subjectId, module: moduleId }

    pruneTimes(all, day)
    writeFileAtomicSync(activityTimePath, JSON.stringify(all, null, 2) + '\n')
    return bucket
  })
}

function pruneTimes(all, today) {
  const oldest = shiftDay(today, -MAX_DAYS)
  for (const day of Object.keys(all.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < oldest) delete all.days[day]
  }
}

function secondsOf(times, day) {
  const bucket = times.days?.[day]
  return Math.max(0, Math.round(Number(bucket?.seconds) || 0))
}

function currentStreak(active, today) {
  let cursor = active.has(today) ? today : shiftDay(today, -1)
  let count = 0
  while (active.has(cursor)) {
    count += 1
    cursor = shiftDay(cursor, -1)
  }
  return count
}

function bestStreak(active, today) {
  let best = 0
  let run = 0
  let cursor = shiftDay(today, -(MAX_DAYS - 1))
  const last = today
  while (cursor <= last) {
    if (active.has(cursor)) {
      run += 1
      if (run > best) best = run
    } else {
      run = 0
    }
    cursor = shiftDay(cursor, 1)
  }
  return best
}

/**
 * 学习记录页使用的按日序列：每天时长 + 科目分布 + 事件数，
 * 以及区间内的科目 / 模块时长汇总。图表数据一次拿齐，避免前端多请求。
 * @param {{days?: number, now?: Date}} [options]
 */
export function activitySeries({ days = 30, now = new Date() } = {}) {
  const span = clampDays(days)
  const today = dayKey(now)
  const times = readTimes()
  const events = readActivityEvents({ days: span })

  const eventsByDay = new Map()
  for (const event of events) {
    const day = String(event.day || '')
    if (!day) continue
    eventsByDay.set(day, (eventsByDay.get(day) || 0) + 1)
  }

  const daysList = []
  const subjectTotals = {}
  for (let offset = span - 1; offset >= 0; offset -= 1) {
    const day = shiftDay(today, -offset)
    const bucket = times.days?.[day] && typeof times.days[day] === 'object' ? times.days[day] : {}
    const subjects = {}
    for (const [key, value] of Object.entries(bucket.subjects || {})) {
      const seconds = Math.max(0, Math.round(Number(value) || 0))
      if (!seconds || !key) continue
      subjects[key] = seconds
      subjectTotals[key] = (subjectTotals[key] || 0) + seconds
    }
    daysList.push({
      day,
      seconds: Math.max(0, Math.round(Number(bucket.seconds) || 0)),
      minutes: Math.round((Number(bucket.seconds) || 0) / 60),
      subjects,
      events: eventsByDay.get(day) || 0,
    })
  }

  const moduleTotals = {}
  for (const event of events) {
    const key = String(event.module || '')
    if (!key) continue
    const seconds = Math.max(0, Math.round(Number(event.durationSec) || 0))
    moduleTotals[key] = (moduleTotals[key] || 0) + seconds
  }

  return {
    days: span,
    list: daysList,
    subjectTotals,
    moduleTotals,
    totalMinutes: daysList.reduce((sum, item) => sum + item.minutes, 0),
    activeDays: daysList.filter((item) => item.seconds > 0 || item.events > 0).length,
  }
}

/**
 * 首页 / 活动接口使用的聚合结果。
 * @param {{days?: number, goalMin?: number, now?: Date}} [options]
 */
export function activitySummary({ days = 30, goalMin = 30, now = new Date() } = {}) {
  const span = clampDays(days)
  const goal = Math.max(1, Math.round(Number(goalMin) || 30))
  const today = dayKey(now)
  const times = readTimes()
  const events = readActivityEvents({ days: Math.max(span, MAX_DAYS) })

  const eventsByDay = new Map()
  for (const event of events) {
    const day = String(event.day || '')
    if (!day) continue
    eventsByDay.set(day, (eventsByDay.get(day) || 0) + 1)
  }
  const active = new Set(Object.keys(times.days || {}).filter((day) => secondsOf(times, day) > 0))
  for (const day of eventsByDay.keys()) active.add(day)

  const todaySeconds = secondsOf(times, today)
  const goalSeconds = goal * 60
  const percent = goalSeconds ? Math.min(100, Math.round((todaySeconds / goalSeconds) * 100)) : 0

  const week = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = shiftDay(today, -offset)
    const seconds = secondsOf(times, day)
    const count = eventsByDay.get(day) || 0
    week.push({
      day,
      seconds,
      minutes: Math.round(seconds / 60),
      events: count,
      active: seconds > 0 || count > 0,
      isToday: day === today,
    })
  }

  const recent = events.slice(-12).reverse().map((event) => ({
    at: String(event.at || ''),
    day: String(event.day || ''),
    type: String(event.type || ''),
    subject: String(event.subject || ''),
    module: String(event.module || ''),
    itemId: String(event.itemId || ''),
    title: String(event.title || ''),
    status: event.status === undefined ? '' : String(event.status),
    score: Number.isFinite(Number(event.score)) ? Number(event.score) : null,
  }))

  let lastEvent = null
  for (let i = events.length - 1; i >= 0; i -= 1) {
    if (events[i].subject && events[i].module) { lastEvent = events[i]; break }
  }
  const eventLast = lastEvent
    ? {
        at: String(lastEvent.at || ''),
        subject: String(lastEvent.subject || ''),
        module: String(lastEvent.module || ''),
        itemId: String(lastEvent.itemId || ''),
        title: String(lastEvent.title || ''),
        type: String(lastEvent.type || ''),
      }
    : null
  const pingLast = times.last && times.last.subject
    ? {
        at: String(times.last.at || ''),
        subject: String(times.last.subject || ''),
        module: String(times.last.module || ''),
        itemId: '',
        title: '',
        type: 'study',
      }
    : null
  // 只打开不操作也会产生心跳，因此按时间取更近的一条。
  const last = pingLast && (!eventLast || String(pingLast.at) > String(eventLast.at))
    ? pingLast
    : eventLast

  let activeDays = 0
  let monthSeconds = 0
  for (let offset = 0; offset < span; offset += 1) {
    const day = shiftDay(today, -offset)
    monthSeconds += secondsOf(times, day)
    if (active.has(day)) activeDays += 1
  }

  return {
    goalMin: goal,
    today: {
      day: today,
      seconds: todaySeconds,
      minutes: Math.round(todaySeconds / 60),
      goalSeconds,
      percent,
      goalReached: todaySeconds >= goalSeconds,
      events: eventsByDay.get(today) || 0,
      active: active.has(today),
    },
    streak: {
      current: currentStreak(active, today),
      best: bestStreak(active, today),
      todayActive: active.has(today),
    },
    week,
    month: {
      days: span,
      activeDays,
      seconds: monthSeconds,
      minutes: Math.round(monthSeconds / 60),
      events: events.filter((event) => String(event.day || '') >= shiftDay(today, -(span - 1))).length,
    },
    recent,
    last,
  }
}