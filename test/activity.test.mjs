import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-activity-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')

const activity = await import('../lib/core/activity.js')
const grammar = await import('../lib/english/grammar.js')

test('活动事件以 JSONL 追加，并可按天数读取', () => {
  const today = activity.dayKey()
  const logged = activity.logActivity({
    type: 'task',
    subject: 'english',
    module: 'grammar',
    itemId: 't1',
    title: '时态体系',
    status: 'done',
  })
  assert.ok(logged)
  assert.equal(logged.day, today)
  assert.equal(logged.type, 'task')

  const events = activity.readActivityEvents({ days: 1 })
  const found = events.find((item) => item.itemId === 't1')
  assert.ok(found)
  assert.equal(found.subject, 'english')
  assert.equal(found.module, 'grammar')
  assert.equal(found.status, 'done')

  // 缺少科目 / 模块的事件不写入，避免污染统计。
  assert.equal(activity.logActivity({ type: 'task', subject: '', module: '' }), null)

  const file = path.join(TMP, 'study', 'activity.jsonl')
  assert.ok(fs.existsSync(file), '事件日志应落盘')
  assert.ok(fs.readFileSync(file, 'utf8').trim().length > 0)
})

test('每日时长聚合与连续天数统计', () => {
  const today = activity.dayKey()
  const yesterday = activity.shiftDay(today, -1)
  const dayBefore = activity.shiftDay(today, -2)

  activity.recordActivityTime({ subject: 'english', module: 'grammar', seconds: 600 })
  activity.recordActivityTime({ subject: 'english', module: 'grammar', seconds: 300 })
  activity.recordActivityTime({ subject: 'math', module: 'higher-math', seconds: 300, at: new Date(`${yesterday}T10:00:00`) })
  activity.recordActivityTime({ subject: 'english', module: 'reading', seconds: 60, at: new Date(`${dayBefore}T10:00:00`) })

  const summary = activity.activitySummary({ days: 30, goalMin: 15 })
  assert.equal(summary.today.day, today)
  assert.equal(summary.today.seconds, 900)
  assert.equal(summary.today.minutes, 15)
  assert.equal(summary.today.goalReached, true)
  assert.equal(summary.today.percent, 100)
  assert.equal(summary.streak.current, 3)
  assert.equal(summary.streak.best, 3)
  assert.equal(summary.streak.todayActive, true)
  assert.equal(summary.month.activeDays, 3)
  assert.equal(summary.week.length, 7)
  assert.equal(summary.week[summary.week.length - 1].day, today)
  assert.equal(summary.week[summary.week.length - 1].isToday, true)
  assert.ok(summary.week.some((day) => day.active && day.day === yesterday))
  assert.equal(summary.last.subject, 'english')
  assert.equal(summary.last.module, 'grammar')

  assert.throws(() => activity.recordActivityTime({ subject: 'english', module: 'grammar', seconds: 0 }), /时长不合法/)
  assert.throws(() => activity.recordActivityTime({ subject: '', module: 'grammar', seconds: 30 }), /缺少科目/)
})

test('activitySeries 输出按日序列与科目 / 模块汇总', () => {
  const today = activity.dayKey()
  const yesterday = activity.shiftDay(today, -1)

  const series = activity.activitySeries({ days: 30 })
  assert.equal(series.days, 30)
  assert.equal(series.list.length, 30)
  assert.equal(series.list[series.list.length - 1].day, today)
  assert.equal(series.list[series.list.length - 1].seconds, 900)
  assert.ok(series.list[series.list.length - 1].subjects.english >= 900)
  assert.equal(series.list[series.list.length - 2].seconds, 300)
  assert.ok(series.activeDays >= 3)
  assert.ok(series.totalMinutes >= 21)

  const englishSeconds = series.subjectTotals.english || 0
  assert.ok(englishSeconds >= 960, '英语时长应包含今天与更早的记录')

  const week = activity.activitySeries({ days: 7 })
  assert.equal(week.list.length, 7)
  assert.ok(week.list.some((item) => item.day === yesterday && item.seconds === 300))

  // 事件数计入活跃天：quiz 事件当天即使没有心跳也算活跃。
  activity.logActivity({ type: 'quiz', subject: 'english', module: 'grammar', itemId: 'q1', title: '时态小测' })
  const after = activity.activitySeries({ days: 7 })
  assert.ok(after.list.some((item) => item.events > 0))
})

test('模块进度更新会自动写入活动事件', () => {
  const before = activity.readActivityEvents({ days: 1 }).length
  grammar.updateTopicProgress('present-perfect', { status: 'mastered' })
  const events = activity.readActivityEvents({ days: 1 })
  assert.ok(events.length > before)
  const found = events.find((item) => item.itemId === 'present-perfect')
  assert.ok(found)
  assert.equal(found.subject, 'english')
  assert.equal(found.module, 'grammar')
  assert.equal(found.type, 'review')
  assert.equal(found.status, 'mastered')

  const task = activity.logActivity({
    type: 'task', subject: 'english', module: 'vocabulary', itemId: 'vocab-daily', title: '今天背 20 词',
  })
  assert.ok(task)
  const timed = activity.activitySummary({ days: 7, goalMin: 30 })
  assert.ok(timed.recent.some((item) => item.itemId === 'vocab-daily'))
})

test('宿主提供活动查询、时长上报，并在首页返回活动摘要', async () => {
  const { EventEmitter } = await import('node:events')
  const plugin = (await import('../index.js')).default
  const routes = new Map()
  const connection = { isTrusted: () => true, requestRejection: () => false }
  const ctx = {
    effect(fn) { const dispose = fn(); return () => { try { dispose && dispose() } catch {} } },
    get(name) { return name === 'connection' ? connection : undefined },
    connection,
    webServer: {
      register(registration) {
        routes.set(registration.path, registration.handler)
        return () => routes.delete(registration.path)
      },
    },
    sessionController: {
      async create({ sessionId } = {}) { return { sessionId: sessionId || 'test-session' } },
      async selectModel() {},
      async prompt() {},
    },
  }
  plugin.apply(ctx)

  const call = (method, url, body) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = method
    req.url = url
    req.headers = { host: '127.0.0.1:1234' }
    if (body !== undefined) req.headers['content-type'] = 'application/json'
    const res = {
      statusCode: 200,
      headers: {},
      writeHead(status, headers) { this.statusCode = status; this.headers = headers || {} },
      end(payload) {
        try { resolve({ status: this.statusCode, body: JSON.parse(String(payload || '{}')) }) }
        catch (e) { reject(e) }
      },
    }
    const handler = routes.get(url.split('?')[0])
    if (!handler) { reject(new Error(`没有注册路由：${url}`)); return }
    handler(req, res).catch(reject)
    if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body)))
    req.emit('end')
  })

  const home = await call('GET', '/dsh-study/api/home')
  assert.equal(home.status, 200)
  assert.ok(home.body.activity, '首页应返回活动摘要')
  assert.equal(home.body.activity.week.length, 7)
  assert.ok(home.body.activity.today.seconds >= 900)
  assert.ok(home.body.pingSec >= 15 && home.body.pingSec <= 120, '首页应返回心跳间隔')

  const setPing = await call('POST', '/dsh-study/api/settings', {
    config: { activityPingSec: 60 },
  })
  assert.equal(setPing.status, 200)
  assert.equal(setPing.body.config.activityPingSec, 60, '心跳间隔应可配置')
  const setPingBad = await call('POST', '/dsh-study/api/settings', {
    config: { activityPingSec: 9999 },
  })
  assert.equal(setPingBad.status, 200)
  assert.equal(setPingBad.body.config.activityPingSec, 120, '心跳间隔应被限制在 15–120 秒')
  await call('POST', '/dsh-study/api/settings', { config: { activityPingSec: 30 } })

  // 设置页：版本号 + 数据目录占用统计（全部只在本机）
  const settingsGet = await call('GET', '/dsh-study/api/settings')
  assert.equal(settingsGet.status, 200)
  assert.ok(settingsGet.body.version, '设置接口应返回插件版本号')
  const usage = await call('GET', '/dsh-study/api/settings/usage')
  assert.equal(usage.status, 200)
  assert.ok(Array.isArray(usage.body.items) && usage.body.items.length >= 6, '占用统计应覆盖学习数据/笔记/题库缓存等目录')
  const studyItem = usage.body.items.find((x) => x.key === 'study')
  assert.ok(studyItem, '占用统计应包含学习数据目录')
  assert.ok(studyItem.path.startsWith('~/'), '展示路径应使用 ~ 缩写')
  assert.ok(typeof studyItem.bytes === 'number' && studyItem.bytes >= 0)
  assert.equal(usage.body.totalBytes, usage.body.items.reduce((n, x) => n + x.bytes, 0), '合计应等于各项之和')
  fs.writeFileSync(path.join(TMP, 'study', 'usage-probe.txt'), 'x'.repeat(1024), 'utf8')
  const usage2 = await call('GET', '/dsh-study/api/settings/usage')
  const study2 = usage2.body.items.find((x) => x.key === 'study')
  assert.ok(study2.bytes >= 1024, '新写入文件应计入目录占用')

  const read = await call('GET', '/dsh-study/api/activity?days=7')
  assert.equal(read.status, 200)
  assert.equal(read.body.activity.week.length, 7)

  const records = await call('GET', '/dsh-study/api/records?days=7')
  assert.equal(records.status, 200)
  assert.ok(records.body.activity, '学习记录接口应返回活动摘要')
  assert.equal(records.body.series.list.length, 7)
  assert.ok(Array.isArray(records.body.subjects), '学习记录接口应返回科目与模块进度')
  for (const subject of records.body.subjects) {
    assert.ok(subject.stats, '科目应带聚合统计')
    assert.ok(Array.isArray(subject.modules))
    for (const module of subject.modules) {
      assert.ok(typeof module.done === 'number' && typeof module.total === 'number')
    }
  }

  const recordsBad = await call('GET', '/dsh-study/api/records?days=9999')
  assert.equal(recordsBad.status, 200)
  assert.equal(recordsBad.body.series.days, 90, '天数应被限制在 90 天以内')

  const recordsMethod = await call('POST', '/dsh-study/api/records', {})
  assert.equal(recordsMethod.status, 405)

  const before = home.body.activity.today.seconds
  const ping = await call('POST', '/dsh-study/api/activity/ping', {
    subject: 'english',
    module: 'grammar',
    seconds: 120,
  })
  assert.equal(ping.status, 200)
  assert.equal(ping.body.activity.today.seconds, before + 120)

  const badSubject = await call('POST', '/dsh-study/api/activity/ping', {
    subject: 'missing', module: 'grammar', seconds: 30,
  })
  assert.equal(badSubject.status, 400)

  const badModule = await call('POST', '/dsh-study/api/activity/ping', {
    subject: 'english', module: 'missing', seconds: 30,
  })
  assert.equal(badModule.status, 400)

  const badSeconds = await call('POST', '/dsh-study/api/activity/ping', {
    subject: 'english', module: 'grammar', seconds: 0,
  })
  assert.equal(badSeconds.status, 400)

  const wrongMethod = await call('GET', '/dsh-study/api/activity/ping')
  assert.equal(wrongMethod.status, 405)
})

test('客户端首页包含今日学习卡、连续天数、7 日趋势与继续学习', () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.ok(code.includes('activity/ping'))
  assert.ok(code.includes('visibilitychange'))
  assert.ok(code.includes('ds-activity'))
  assert.ok(code.includes('ds-activity-week'))
  assert.ok(code.includes('今日学习'))
  assert.ok(code.includes('天连续'))
  assert.ok(code.includes('继续学习'))
  // 数据面板在学习记录页，学习模块页签只保留科目导航
  assert.ok(code.includes('h(RecordsPage, { onContinue: continueTo })'))
  assert.ok(code.includes('const continueTo = (sid, mid) =>'))
  assert.ok(/setPanelTab\(.modules.\)/.test(code))
  assert.ok(!code.includes('continueLearning'))
  assert.ok(!code.includes('homeSummary'))
  // 心跳间隔来自全局设置
  assert.ok(code.includes('home?.pingSec'))
})

test('客户端主面板提供学习记录 / 学习模块 / 全局设置三页签', () => {
  const code = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  // 顶部页签
  assert.ok(code.includes('PANEL_TAB_KEY'))
  assert.ok(/PANEL_TAB_KEY\s*=\s*.dsh-study:panel:tab./.test(code))
  assert.ok(code.includes('学习记录'))
  assert.ok(code.includes('学习模块'))
  assert.ok(code.includes('全局设置'))
  assert.ok(code.includes('ds-tabs'))
  // 学习记录仪表盘
  assert.ok(code.includes('function RecordsPage'))
  assert.ok(code.includes('/records?days='))
  assert.ok(code.includes('function TrendChart'))
  assert.ok(code.includes('function Donut'))
  assert.ok(code.includes('ds-heat-cell'))
  assert.ok(code.includes('ds-stat-cards'))
  // 数据返回前 series 为 null，指标卡必须判空，否则首屏白屏
  assert.ok(code.includes('const statCards = series ? ['))
  assert.ok(code.includes('ds-dist-fill'))
  assert.ok(code.includes('最近动态'))
  assert.ok(code.includes('模块完成度排行'))
  assert.ok(code.includes('打卡热力图'))
  assert.ok(code.includes('科目时间分布'))
  // 全局设置页
  assert.ok(code.includes('function GlobalSettingsPage'))
  assert.ok(code.includes('ds-set-grid'))
  // 配置返回前 cfg 为 null，分组定义必须判空，否则首屏白屏
  assert.ok(code.includes('const sectionDefs = cfg ? ['))
  // 账号登录分组：两个站点都走浏览器登录轮询 /<site>/login，Cookie 走 /<site>/cookie
  assert.ok(code.includes('${QAPI}/${site.id}/login'))
  assert.ok(code.includes('${QAPI}/${site.id}/cookie'))
  assert.ok(code.includes('蓝桥云课'))
  assert.ok(code.includes('浏览器登录'))
  assert.ok(code.includes('activityPingSec'))
  assert.ok(code.includes('导出学习记录'))
  assert.ok(code.includes('默认打开页签'))
  assert.ok(code.includes('学习记录默认范围'))
  // 心跳只在学习模块页签计时
  assert.ok(/panelTabRef\.current\s*!==\s*.modules./.test(code))
})