import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Writable } from 'node:stream'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-listening-test-'))
process.env.DSH_HOME = TMP
process.env.USERPROFILE = TMP
process.env.HOME = TMP

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const PROGRESS_FILE = path.join(TMP, 'study', 'listening-progress.json')

const listening = await import('../lib/listening.js')

function resetProgress() {
  fs.rmSync(PROGRESS_FILE, { force: true })
}

test('听力数据库结构完整', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/data/listening.json'), 'utf8'))
  assert.equal(raw.categories.length, 7)
  assert.equal(raw.materials.length, 27)

  const categoryIds = new Set(raw.categories.map((item) => item.id))
  const ids = new Set()
  for (const material of raw.materials) {
    assert.ok(material.id && !ids.has(material.id), `材料 id 重复或缺失：${material.id}`)
    ids.add(material.id)
    assert.ok(categoryIds.has(material.category), `未知分类：${material.category}`)
    assert.ok(material.title)
    assert.ok(['us', 'uk'].includes(material.accent))
    assert.ok(material.duration > 0)
    assert.ok(material.wordCount > 0)
    assert.ok(Array.isArray(material.transcript) && material.transcript.length >= 3)
    for (const line of material.transcript) {
      assert.ok(line.en, `${material.id} 原文缺少英文`)
      assert.ok(line.zh, `${material.id} 原文缺少译文`)
    }
    assert.ok(Array.isArray(material.questions) && material.questions.length >= 2)
    for (const question of material.questions) {
      assert.ok(question.q)
      assert.ok(Array.isArray(question.options) && question.options.length >= 2)
      assert.ok(Number.isInteger(question.answer))
      assert.ok(question.answer >= 0 && question.answer < question.options.length)
      assert.ok(question.explain)
    }
    assert.ok(Array.isArray(material.vocab) && material.vocab.length >= 2)
    assert.ok(material.vocab.every((entry) => entry.w && entry.zh))
    assert.ok(Array.isArray(material.tips) && material.tips.length >= 1)
    if (material.audio) {
      assert.equal(material.audio.kind, 'human')
      assert.ok(material.audio.file.endsWith('.mp3'))
      assert.ok(material.audio.license)
      const audioPath = path.join(ROOT, 'lib', 'media', 'listening', material.audio.file)
      assert.ok(fs.existsSync(audioPath), `真人录音文件缺失：${material.audio.file}`)
      assert.ok(fs.statSync(audioPath).size > 10000)
    }
  }

  const withAudio = raw.materials.filter((material) => material.audio)
  assert.equal(withAudio.length, 3)

  const catalog = listening.listeningCatalog()
  assert.equal(catalog.total, 27)
  assert.equal(catalog.categories.length, 7)
  assert.equal(catalog.categories.reduce((sum, item) => sum + item.count, 0), 27)
})

test('听力材料支持搜索、分类、难度与状态筛选', () => {
  resetProgress()
  const short = listening.listMaterials({ category: 'short', pageSize: 200 })
  assert.equal(short.total, 5)
  assert.ok(short.materials.every((item) => item.category === 'short'))

  const basic = listening.listMaterials({ level: '基础', pageSize: 200 })
  assert.ok(basic.total > 0)
  assert.ok(basic.materials.every((item) => item.level === '基础'))

  const searched = listening.listMaterials({ query: '图书馆', pageSize: 200 })
  assert.ok(searched.total >= 1)
  assert.ok(searched.materials.some((item) => item.id === 'short-library'))

  const transcript = listening.listMaterials({ query: 'on hold', pageSize: 200 })
  assert.ok(transcript.materials.some((item) => item.id === 'short-library'))

  const material = listening.getMaterial('short-library')
  assert.ok(material)
  assert.equal(material.categoryName, '短对话')
  assert.ok(material.transcript.length >= 3)
  assert.ok(material.transcript.every((line) => line.en && line.zh))
  assert.equal(material.questions.length, 2)
  assert.ok(material.vocab.length >= 2)
  assert.ok(material.tips.length >= 1)
  assert.equal(listening.getMaterial('missing-material'), null)

  const audio = listening.listeningAudioFile('voa-lesson-1')
  assert.ok(audio, '应能定位 VOA 真人录音')
  assert.ok(fs.existsSync(audio.path))
  assert.equal(audio.materialId, 'voa-lesson-1')
  assert.equal(audio.contentType, 'audio/mpeg')
  assert.equal(listening.listeningAudioFile('short-library'), null)
})

test('听力进度记录状态、收藏与答题分数', () => {
  resetProgress()

  const first = listening.updateListeningProgress('short-library', { score: 50 })
  assert.equal(first.status, 'learning')
  assert.equal(first.attempts, 1)
  assert.equal(first.lastScore, 50)

  const second = listening.updateListeningProgress('short-library', { score: 100 })
  assert.equal(second.status, 'learning')
  assert.equal(second.attempts, 2)
  assert.equal(second.lastScore, 100)

  let stats = listening.listeningStats()
  assert.equal(stats.total, 27)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.attempts, 2)
  assert.equal(stats.avgScore, 100)

  listening.updateListeningProgress('short-library', { status: 'mastered', star: true })
  stats = listening.listeningStats()
  assert.equal(stats.learning, 0)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)

  const detail = listening.getMaterial('short-library')
  assert.equal(detail.progress.status, 'mastered')
  assert.equal(detail.progress.star, true)
  assert.equal(detail.progress.lastScore, 100)

  const starred = listening.listMaterials({ status: 'starred', pageSize: 200 })
  assert.deepEqual(starred.materials.map((item) => item.id), ['short-library'])
  const mastered = listening.listMaterials({ status: 'mastered', pageSize: 200 })
  assert.deepEqual(mastered.materials.map((item) => item.id), ['short-library'])

  assert.throws(() => listening.updateListeningProgress('missing-material', { status: 'learning' }), /不存在/)
  assert.throws(() => listening.updateListeningProgress('short-library', { status: 'bad' }), /不合法/)
  assert.throws(() => listening.updateListeningProgress('short-library', { score: 101 }), /0–100/)
})

test('状态更新不会把未答题材料写成 0 分', () => {
  resetProgress()

  const progress = listening.updateListeningProgress('short-cafe', { status: 'mastered', star: true })
  assert.equal(progress.lastScore, null)
  assert.equal(progress.attempts, 0)

  const detail = listening.getMaterial('short-cafe')
  assert.equal(detail.progress.lastScore, null)
  assert.equal(detail.progress.attempts, 0)

  const row = listening.listMaterials({ category: 'short', pageSize: 200 })
    .materials.find((item) => item.id === 'short-cafe')
  assert.equal(row.lastScore, null)

  const stats = listening.listeningStats()
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  for (const bad of [null, '', false, -1, 101, 'abc']) {
    assert.throws(
      () => listening.updateListeningProgress('short-cafe', { score: bad }),
      /0–100/,
      `非法分数应被拒绝：${String(bad)}`,
    )
  }
})

test('命令行更新听力进度会拒绝空分数与非法参数', async () => {
  resetProgress()
  const { execFileSync } = await import('node:child_process')
  const TOOL = path.join(ROOT, 'tools', 'study.mjs')

  const ok = execFileSync(process.execPath, [
    TOOL, 'listening-progress', '--id', 'short-cafe', '--score', '75', '--json',
  ], { encoding: 'utf8' })
  assert.equal(JSON.parse(ok).progress.lastScore, 75)
  assert.equal(JSON.parse(ok).progress.attempts, 1)

  for (const extra of [['--score'], ['--score', ''], ['--score', 'abc']]) {
    assert.throws(
      () => execFileSync(process.execPath, [
        TOOL, 'listening-progress', '--id', 'short-cafe', ...extra, '--json',
      ], { encoding: 'utf8', stdio: 'pipe' }),
      (e) => /0–100/.test(String(e?.stderr || '')),
      `命令行应拒绝非法分数：${JSON.stringify(extra)}`,
    )
  }

  const detail = listening.getMaterial('short-cafe')
  assert.equal(detail.progress.lastScore, 75)
  assert.equal(detail.progress.attempts, 1)
})

test('孤儿进度不会污染听力统计', () => {
  resetProgress()
  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({
    ghost: { status: 'mastered', star: true, attempts: 9, lastScore: 100 },
    'short-library': { status: 'learning', star: false, attempts: 0, lastScore: null },
  }, null, 2))

  const stats = listening.listeningStats()
  assert.equal(stats.total, 27)
  assert.equal(stats.new, 26)
  assert.equal(stats.learning, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(stats.starred, 0)
  assert.equal(stats.attempts, 0)
  assert.equal(stats.avgScore, 0)

  const starred = listening.listMaterials({ status: 'starred', pageSize: 200 })
  assert.equal(starred.total, 0)
  assert.equal(listening.getMaterial('ghost'), null)
})

test('宿主接口可读取听力数据库并写入答题分数', async () => {
  resetProgress()
  const { EventEmitter } = await import('node:events')
  const plugin = (await import('../lib/index.js')).default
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
    if (body !== undefined) {
      req.headers['content-type'] = 'application/json'
    }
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

  const list = await call('GET', '/dsh-study/api/listening/materials?category=short&pageSize=200')
  assert.equal(list.status, 200)
  assert.equal(list.body.ok, true)
  assert.equal(list.body.total, 5)

  const detail = await call('GET', '/dsh-study/api/listening/material?id=short-library')
  assert.equal(detail.body.material.title, '图书馆借书')
  assert.equal(detail.body.material.questions.length, 2)

  const marked = await call('POST', '/dsh-study/api/listening/progress', { id: 'short-library', score: 50 })
  assert.equal(marked.body.progress.status, 'learning')
  assert.equal(marked.body.progress.lastScore, 50)
  assert.ok(marked.body.stats.attempts >= 1)

  const stats = await call('GET', '/dsh-study/api/listening/stats')
  assert.equal(stats.body.catalog.total, 27)
  assert.equal(stats.body.stats.learning, 1)

  const audioCall = (id, { method = 'GET', range } = {}) => new Promise((resolve, reject) => {
    const req = new EventEmitter()
    req.method = method
    req.url = `/dsh-study/api/listening/audio?id=${encodeURIComponent(id)}`
    req.headers = range ? { range } : {}
    const chunks = []
    const res = new Writable({
      write(chunk, _encoding, callback) { chunks.push(chunk); callback() },
    })
    res.statusCode = 200
    res.headers = {}
    res.writeHead = function writeHead(status, headers) {
      this.statusCode = status
      this.headers = headers || {}
    }
    res.on('finish', () => resolve({
      status: res.statusCode,
      headers: res.headers,
      body: Buffer.concat(chunks),
    }))
    const handler = routes.get('/dsh-study/api/listening/audio')
    if (!handler) { reject(new Error('没有注册听力音频路由')); return }
    handler(req, res).catch(reject)
  })

  const streamed = await audioCall('voa-lesson-1', { range: 'bytes=0-99' })
  assert.equal(streamed.status, 206)
  assert.equal(streamed.headers['content-type'], 'audio/mpeg')
  assert.equal(streamed.body.length, 100)
  assert.match(streamed.headers['content-range'], /^bytes 0-99\/\d+$/)

  const suffix = await audioCall('voa-lesson-1', { range: 'bytes=-100' })
  assert.equal(suffix.status, 206)
  assert.equal(suffix.body.length, 100)
  assert.match(suffix.headers['content-range'], /^bytes \d+-\d+\/\d+$/)

  const head = await audioCall('voa-lesson-1', { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(head.body.length, 0)
  assert.ok(Number(head.headers['content-length']) > 1_000_000)

  const badRange = await audioCall('voa-lesson-1', { range: 'bytes=abc' })
  assert.equal(badRange.status, 416)
  assert.match(badRange.headers['content-range'], /^bytes \*\/\d+$/)

  const missing = await audioCall('short-library')
  assert.equal(missing.status, 404)
  assert.equal(JSON.parse(missing.body.toString()).ok, false)
})

test('客户端注册听力面板并导出组件', async () => {
  const code = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8')
  assert.ok(code.includes("moduleId === 'listening'"), '模块路由应包含 listening')
  assert.ok(code.includes('exports.ListeningPanel'), '应导出 ListeningPanel')
  assert.ok(code.includes('真人原声'), '听力面板应支持真人录音模式')
  assert.ok(code.includes('ds-listen-srcrow'), '听力面板应展示录音来源')

  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load(entry) {
        captured = entry
        return entry
      },
    },
  }
  await import('../lib/client.js')
  assert.ok(captured, 'client.js 应该通过 ModuleLoader 注册')

  const React = {
    createElement: () => null,
    useCallback: (fn) => fn,
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (value) => ({ current: value }),
    useState: (value) => [value, () => {}],
  }
  const mod = captured.factory((name) => {
    if (name === 'react') return React
    throw new Error('unexpected require: ' + name)
  })
  assert.equal(typeof mod.ListeningPanel, 'function')
  assert.doesNotThrow(() => mod.ListeningPanel())
})
