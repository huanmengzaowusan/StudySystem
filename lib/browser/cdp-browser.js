/**
 * 本机浏览器 CDP 会话（精简自 dsh-video 的 spotify-browser.js）。
 *
 * 用系统里已装的 Chrome / Edge 通过 DevTools Protocol 驱动页面，不引入
 * puppeteer / playwright 这类需要额外下载浏览器的依赖。Node 22+ 自带全局
 * WebSocket，零第三方依赖。
 *
 * 目前只服务于「洛谷浏览器登录」：打开可见窗口 → 用户自己登录 → 轮询检测
 * 登录态 → 抓取 Cookie 自动关闭。所以这里没有代理认证、取消信号与 Spofity
 * 专用读取逻辑；需要更完整能力时再向 dsh-video 的实现对齐。
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const LAUNCH_TIMEOUT_MS = 25000
const SEND_TIMEOUT_MS = 30000

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isFile(file) {
  try {
    return fs.statSync(file).isFile()
  } catch {
    return false
  }
}

/** 找本机浏览器：优先显式配置（DSH_BROWSER_PATH），其次 Chrome，最后 Edge。 */
export function findBrowser(explicitPath = process.env.DSH_BROWSER_PATH || '') {
  const env = process.env
  const candidates = []
  if (explicitPath && isFile(explicitPath)) candidates.push(explicitPath)
  if (process.platform === 'win32') {
    const roots = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean)
    for (const root of roots) {
      candidates.push(path.join(root, 'Google/Chrome/Application/chrome.exe'))
      candidates.push(path.join(root, 'Microsoft/Edge/Application/msedge.exe'))
      candidates.push(path.join(root, 'Chromium/Application/chrome.exe'))
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    candidates.push('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
    candidates.push('/Applications/Chromium.app/Contents/MacOS/Chromium')
  } else {
    for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      for (const dir of String(env.PATH || '').split(path.delimiter)) {
        if (dir && isFile(path.join(dir, name))) candidates.push(path.join(dir, name))
      }
    }
  }
  return candidates.find(isFile) || null
}

class CdpConnection {
  constructor(ws) {
    this.ws = ws
    this.nextId = 1
    this.pending = new Map()
    ws.addEventListener('message', (event) => {
      let message
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject, timer } = this.pending.get(message.id)
        clearTimeout(timer)
        this.pending.delete(message.id)
        if (message.error) reject(new Error(message.error.message || '浏览器调试命令失败'))
        else resolve(message.result)
        return
      }
    })
  }

  send(method, params = {}, sessionId) {
    if (this.ws.readyState !== 1) return Promise.reject(new Error('浏览器连接已断开'))
    const id = this.nextId++
    const payload = { id, method, params }
    if (sessionId) payload.sessionId = sessionId
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`浏览器操作超时（${method}）`))
      }, SEND_TIMEOUT_MS)
      timer.unref?.()
      this.pending.set(id, { resolve, reject, timer })
      this.ws.send(JSON.stringify(payload))
    })
  }

  close() {
    try {
      this.ws.close()
    } catch { /* 已关闭 */ }
  }
}

async function connectWebSocket(url) {
  if (typeof WebSocket !== 'function') {
    throw new Error('当前 Node 运行时没有内置 WebSocket（需要 Node 22 及以上），无法启动浏览器。')
  }
  const ws = new WebSocket(url)
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('连接浏览器调试端口超时')), 10000)
    ws.addEventListener('open', () => {
      clearTimeout(timer)
      resolve()
    }, { once: true })
    ws.addEventListener('error', () => {
      clearTimeout(timer)
      reject(new Error('无法连接浏览器调试端口'))
    }, { once: true })
  })
  return new CdpConnection(ws)
}

function chromeArgs(userDataDir, headless) {
  const args = []
  if (headless) args.push('--headless=new')
  args.push(
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
    '--disable-component-update',
    '--disable-sync',
    '--disable-extensions',
    '--disable-features=Translate,MediaRouter',
    '--mute-audio',
    '--window-size=1280,1000',
    '--lang=zh-CN',
    '--user-data-dir=' + userDataDir,
    '--remote-debugging-port=0',
    // 持久化 profile 跨任务保留登录态；限制缓存上限，避免 Chrome 默认策略长期写盘。
    '--disk-cache-size=52428800',
    '--media-cache-size=10485760',
  )
  if (!headless) args.push('--start-maximized')
  args.push('about:blank')
  return args
}

function launchChromium(profileDir = '', headless = true) {
  const browserPath = findBrowser()
  if (!browserPath) {
    throw new Error('没有找到 Chrome 或 Edge。浏览器登录需要本机浏览器，请先安装后重试；也可以在下方手动粘贴 Cookie。')
  }
  const persistent = Boolean(profileDir)
  const userDataDir = persistent ? profileDir : fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-study-'))
  if (persistent) fs.mkdirSync(userDataDir, { recursive: true })
  const child = spawn(browserPath, chromeArgs(userDataDir, headless), { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true })
  let stderr = ''
  let settled = false
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      reject(new Error('浏览器启动超时' + (stderr ? `：${stderr.slice(-200)}` : '')))
    }, LAUNCH_TIMEOUT_MS)
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', (chunk) => {
      stderr += chunk
      const match = /DevTools listening on (ws:\/\/\S+)/.exec(stderr)
      if (match && !settled) {
        settled = true
        clearTimeout(timer)
        resolve(match[1])
      }
    })
    child.once('error', (error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(error)
    })
    child.once('exit', (code) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(new Error(`浏览器启动失败（退出码 ${code}）`))
    })
  })
  return { child, userDataDir, persistent, ready }
}

async function stopChromium({ child, userDataDir, persistent }, connection, { force = false } = {}) {
  if (connection && !force) {
    try {
      await connection.send('Browser.close')
    } catch { /* 可能已经退出 */ }
  }
  if (force && child.exitCode === null) {
    try { child.kill() } catch { /* 已退出 */ }
  }
  if (child.exitCode === null) {
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        // 只结束我们自己启动的这个浏览器进程，不碰系统里其它浏览器实例。
        try { child.kill() } catch { /* 已退出 */ }
        resolve()
      }, 3000)
      timer.unref?.()
      child.once('exit', () => {
        clearTimeout(timer)
        resolve()
      })
    })
  }
  if (!persistent) {
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    } catch { /* 临时目录留在系统临时区，不影响使用 */ }
  }
}

/**
 * 打开一个浏览器会话。登录流程需要用户在可见窗口里操作，headless 只给
 * 纯读取场景用。调用方必须在 finally 里 close()，否则浏览器进程会残留。
 */
export async function openBrowserSession({ profileDir = '', headless = true } = {}) {
  const launched = launchChromium(profileDir, headless)
  let connection = null
  let sessionId = ''
  let targetId = ''
  try {
    const wsUrl = await launched.ready
    connection = await connectWebSocket(wsUrl)
    targetId = (await connection.send('Target.createTarget', { url: 'about:blank' })).targetId
    const attached = await connection.send('Target.attachToTarget', { targetId, flatten: true })
    sessionId = attached.sessionId
    await connection.send('Page.enable', {}, sessionId)
    await connection.send('Runtime.enable', {}, sessionId)
  } catch (error) {
    connection?.close()
    await stopChromium(launched, null, { force: true })
    throw error
  }

  async function evaluate(expression) {
    const result = await connection.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    }, sessionId)
    if (result && result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text || '页面脚本执行失败')
    }
    return result && result.result ? result.result.value : null
  }

  async function navigate(url) {
    const nav = await connection.send('Page.navigate', { url }, sessionId)
    if (nav && nav.errorText) {
      throw new Error(`页面打开失败：${nav.errorText}（请检查网络）`)
    }
  }

  return {
    targetId,
    evaluate,
    navigate,
    send(method, params = {}) {
      return connection.send(method, params, sessionId)
    },
    async close() {
      try {
        await stopChromium(launched, connection)
      } finally {
        connection.close()
      }
    },
  }
}
