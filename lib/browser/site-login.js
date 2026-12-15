/**
 * 刷题站点浏览器登录（参考 dsh-video 的 kuaishou-login，但没有二维码流程）。
 *
 * 打开可见登录窗口 → 用户在窗口里自己登录 → 每 2 秒检查一次页面里是否出现
 * 「退出登录」入口 → 检测到后用 CDP 抓取该站域下全部 Cookie，拼成 Cookie 串
 * 交给宿主保存到 ~/.dsh/question.config.json，窗口自动关闭。
 *
 * 登录态放在各站独立的 Chrome 配置目录里（不碰用户日常浏览器），Cookie 由
 * 本机 DPAPI 加密保存；插件自身只落一份明文 Cookie 串供题库直连用。
 * 新增站点只需要在 LOGIN_SITES 里加一项。
 */
import os from 'node:os'
import path from 'node:path'
import { openBrowserSession, delay } from './cdp-browser.js'

const LOGIN_PROFILE_ROOT = path.join(os.homedir(), '.dsh', 'study')

export const LOGIN_SITES = {
  luogu: {
    id: 'luogu',
    name: '洛谷',
    origin: 'https://www.luogu.com.cn',
    loginPage: 'https://www.luogu.com.cn/auth/login',
    profileDir: path.join(LOGIN_PROFILE_ROOT, 'luogu', 'profile'),
    // 洛谷题库直连需要 __client_id；注意游客也会发一个，登录检测不能只看它。
    cookieNames: ['__client_id'],
    // 登录检测（多信号）：
    //   a. 页面出现「退出登录」链接；
    //   b. 登录成功后洛谷会跳转离开 /auth/* —— 回到首页且顶部没有「登录」入口
    //      （游客的首页右上角一定有 a[href="/auth/login"]，登录后就没了）。
    loggedInScript: `(() => {
      const logout = Boolean(document.querySelector('a[href*="/auth/logout"]'));
      const path = location.pathname;
      if (logout) return true;
      if (path.startsWith('/auth/')) return false;              // 还在登录页，不算
      if (path === '/' || path === '') {                        // 已跳回首页
        return !document.querySelector('a[href="/auth/login"]');
      }
      return false;
    })()`,
  },
  lanqiao: {
    id: 'lanqiao',
    name: '蓝桥云课',
    origin: 'https://www.lanqiao.cn',
    // 蓝桥登录入口不在固定路径，打开首页让用户自己点「登录」。
    loginPage: 'https://www.lanqiao.cn/',
    profileDir: path.join(LOGIN_PROFILE_ROOT, 'lanqiao', 'profile'),
    // 会话 Cookie 名不对外承诺，检测只看页面登出链接与 Cookie 差异；校验时非空即存。
    cookieNames: [],
    loggedInScript: "Boolean(document.querySelector('a[href*=\"logout\"], a[href*=\"signout\"], [class*=\"logout\"]'))",
  },
}

/** Cookie 列表或 "a=1; b=2" 串里是否带了某站点的关键 Cookie（无要求的站点恒过）。 */
export function hasSiteSession(siteId, cookies) {
  const site = LOGIN_SITES[siteId]
  const required = site ? site.cookieNames : []
  if (!required.length) return Boolean(cookies)
  const names = Array.isArray(cookies)
    ? cookies.map((item) => (typeof item === 'string' ? item : item && item.name))
    : String(cookies || '').split(';').map((part) => part.split('=')[0])
  for (const name of names) {
    if (required.includes(String(name || '').trim())) return true
  }
  return false
}

/** CDP Cookie 列表 → "name=value; name2=value2" 串（题库直连请求头用）。 */
export function cookiesToString(cookies) {
  if (!Array.isArray(cookies)) return ''
  return cookies
    .filter((item) => item && item.name)
    .map((item) => `${item.name}=${item.value ?? ''}`)
    .join('; ')
}

/** 读取当前会话在某站点域下的 Cookie（Chrome 已解密，只在内存里用）。 */
export async function readSiteCookies(session, siteId) {
  const site = LOGIN_SITES[siteId]
  if (!site) throw new Error(`未知的登录站点：${siteId}`)
  const result = await session.send('Network.getCookies', { urls: [site.origin] })
  return Array.isArray(result && result.cookies) ? result.cookies : []
}

// 在登录页 DOM 里找二维码图片（data:image/png 或 canvas），读出来给面板显示。
const QR_SCRIPT = `(() => {
  const media = Array.from(document.querySelectorAll('img, canvas'));
  for (const el of media) {
    const r = el.getBoundingClientRect();
    if (r.width < 100 || r.height < 100 || r.width > 320 || r.height > 320) continue;
    if (Math.abs(r.width - r.height) > 24) continue;
    if (el.tagName === 'CANVAS') {
      try {
        const data = el.toDataURL('image/png');
        if (/^data:image\\//.test(data)) return data;
      } catch { /* 被跨域图片污染的画布读不了 */ }
      continue;
    }
    const src = String(el.currentSrc || el.src || '');
    if (/^data:image\\//i.test(src)) return src;
  }
  return '';
})()`

/** 读取登录页里的二维码（没有就返回空串，不影响主流程）。 */
export async function readLoginQr(session) {
  try {
    return String((await session.evaluate(QR_SCRIPT)) || '')
  } catch {
    return ''
  }
}

/**
 * 用 Cookie 差异判断是否登录：打开页面先记一份「游客基线」，登录成功后
 * 关键 Cookie 会出现或变值。不依赖页面 DOM 结构，比只认退出链接可靠。
 */
export function detectLoginByCookies(siteId, baseline, current) {
  const site = LOGIN_SITES[siteId]
  if (!site) return false
  const before = new Map(
    (Array.isArray(baseline) ? baseline : [])
      .filter((item) => item && item.name)
      .map((item) => [item.name, String(item.value ?? '')]),
  )
  const names = (Array.isArray(current) ? current : []).filter((item) => item && item.name)
  if (!names.length) return false
  if (site.cookieNames.length) {
    // 有明确登录 Cookie 的站点（洛谷 __client_id）：出现或变值都算登录。
    for (const item of names) {
      if (site.cookieNames.includes(item.name) && before.get(item.name) !== String(item.value ?? '')) return true
    }
    return false
  }
  // 没有明确登录 Cookie 的站点（蓝桥云课）：出现了基线里没有的新 Cookie 算登录。
  for (const item of names) {
    if (!before.has(item.name)) return true
  }
  return false
}

/**
 * 打开某站点的登录窗口并等待登录完成。检测到登录后抓 Cookie 返回
 * { loggedIn: true, cookie, error: '' }；窗口被用户关掉 / 超时则返回失败原因。
 */
export async function openSiteLogin({ siteId, timeoutMs = 300000, onState } = {}) {
  const site = LOGIN_SITES[siteId]
  if (!site) throw new Error(`未知的登录站点：${siteId}`)
  const report = (state) => {
    try {
      onState && onState(state)
    } catch { /* 进度回调异常不影响登录流程 */ }
  }
  report({ phase: 'starting', message: `正在打开${site.name}登录窗口…` })

  let session = null
  try {
    session = await openBrowserSession({ profileDir: site.profileDir, headless: false })
    await session.send('Network.enable', {})
    await session.navigate(site.loginPage)
    await delay(3000)

    // 游客基线：页面加载完先记一份 Cookie，登录成功后对比差异。
    let baseline = []
    try {
      baseline = await readSiteCookies(session, siteId)
    } catch { /* 读不到就当空基线 */ }

    let qrSent = ''
    report({
      phase: 'waiting',
      message: `请在弹出的浏览器窗口里登录${site.name}账号（支持账号密码；页面里出现二维码时会同步显示在面板里），登录成功后会自动保存并关闭窗口。`,
      qr: '',
    })
    const deadline = Date.now() + timeoutMs
    let disconnected = 0
    while (Date.now() < deadline) {
      await delay(2000)
      let cookies = []
      try {
        cookies = await readSiteCookies(session, siteId)
      } catch {
        // 窗口被关掉时请求会连续失败；连挂三次才判定关闭，给页面跳转留缓冲。
        disconnected += 1
        if (disconnected >= 3) {
          return { loggedIn: false, cookie: '', error: `登录窗口已关闭，未检测到${site.name}登录成功。请重新发起浏览器登录，或在下方手动粘贴 Cookie。` }
        }
        continue
      }
      disconnected = 0

      // 登录检测：登出入口（DOM）或 Cookie 差异，任一命中即可。
      let loggedIn = false
      try {
        loggedIn = Boolean(await session.evaluate(site.loggedInScript))
      } catch { /* 页面跳转中，下一轮再看 */ }
      if (!loggedIn) loggedIn = detectLoginByCookies(siteId, baseline, cookies)

      // 二维码中继：登录页里有二维码就同步给面板（面板扫码 / 窗口操作都行）。
      if (!loggedIn) {
        const qr = await readLoginQr(session)
        if (qr && qr !== qrSent) {
          qrSent = qr
          report({ phase: 'waiting', qr, message: `检测到${site.name}登录二维码，可以直接在面板里扫码；也可以继续在浏览器窗口里登录。` })
        }
      }

      if (loggedIn) {
        await delay(1500)
        const cookie = cookiesToString(await readSiteCookies(session, siteId))
        if (!hasSiteSession(siteId, cookie)) {
          return { loggedIn: false, cookie: '', error: `登录成功但没有抓到${site.name} Cookie，请重试一次或手动粘贴 Cookie。` }
        }
        return { loggedIn: true, cookie, error: '' }
      }
    }
    return { loggedIn: false, cookie: '', error: `等待${site.name}登录超时，请重新发起浏览器登录，或在下方手动粘贴 Cookie。` }
  } finally {
    if (session) {
      try { await session.close() } catch { /* 已退出 */ }
    }
  }
}

// 登录窗口最长等 5 分钟：客户端用 GET 轮询进度，避免把 HTTP 请求一直挂着。
const loginJobs = new Map()

export function getSiteLoginJob(siteId) {
  const job = loginJobs.get(siteId)
  return job
    ? { ...job }
    : { running: false, loggedIn: false, error: '', phase: '', message: '' }
}

/** 后台启动某站点的登录窗口，立即返回；进度用 getSiteLoginJob(siteId) 查。 */
export function startSiteLogin({ siteId, timeoutMs = 300000, saveCookie } = {}) {
  if (!LOGIN_SITES[siteId]) throw new Error(`未知的登录站点：${siteId}`)
  const running = loginJobs.get(siteId)
  if (running && running.running) return { started: false, running: true }
  const job = { running: true, loggedIn: false, error: '', phase: 'starting', message: `正在打开${LOGIN_SITES[siteId].name}登录窗口…` }
  loginJobs.set(siteId, job)
  const update = (state) => {
    const cur = loginJobs.get(siteId)
    if (cur === job && state) Object.assign(job, state)
  }
  openSiteLogin({ siteId, timeoutMs, onState: update })
    .then((result) => {
      if (loginJobs.get(siteId) !== job) return
      if (result.loggedIn && typeof saveCookie === 'function') {
        try {
          saveCookie(result.cookie)
        } catch (error) {
          update({ running: false, loggedIn: false, error: `登录成功但保存 Cookie 失败：${error instanceof Error ? error.message : error}`, phase: 'error' })
          return
        }
      }
      if (result.loggedIn) update({ running: false, loggedIn: true, phase: 'done', message: '' })
      else update({ running: false, loggedIn: false, error: result.error || '', phase: 'error', message: '' })
    })
    .catch((error) => {
      if (loginJobs.get(siteId) !== job) return
      update({
        running: false,
        loggedIn: false,
        error: error instanceof Error ? error.message : String(error),
        phase: 'error',
        message: '',
      })
    })
  return { started: true, running: true, ...getSiteLoginJob(siteId) }
}
