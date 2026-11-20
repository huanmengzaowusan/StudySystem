/**
 * 竞赛模块 —— 宿主侧实现（由 dsh-question 合并进 dsh-study）
 *
 * 职责：
 *   1. 设置页 UI 的接口（lib/client.js）：
 *      - 识别刷题网站的难度划分
 *      - 接收「网站 + 难度 + 题目」，交给一个专用会话里的 AI 去解
 *      - 浏览按「网站 → 难度」分好类的学习笔记本
 *   2. 解题任务：宿主逐题驱动。每次只把 1 道题投递给 agent，轮询任务文件确认
 *      已经记录后再投下一道；支持单题超时重试、手动取消、单飞（同一时间只跑一个任务）。
 *      agent 解完后必须调用 tools/question.mjs record 落盘，任务进度随之更新。
 *   3. 数据（都在 DSH home ~/.dsh 下，见 lib/paths.js）：
 *      ~/.dsh/question.config.json     配置
 *      ~/.dsh/question-notebooks/      学习笔记本（按网站/难度分目录）
 *      ~/.dsh/question-jobs/           刷题任务状态（UI 轮询用）
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { json, readJsonBody as readJsonBodyBase, createTrustFence } from '../http.js'
import { detectSite, siteInfo } from './sites.js'
import { readConfig, writeConfig, clampTimeout, DEFAULTS } from './config.js'
import { writeJob, readJob, patchJob, pruneJobs, listJobs, summarizeJob } from './jobs.js'
import { listNotebook, listNotebookBySlug, readNotebookFile, rootOf, rootLabelOf, listSites, exportNotebookMarkdown } from './notebook.js'
import { selfList, selfFile } from './selfnotes.js'
import { DSH_HOME, workDir, sessionPath } from './paths.js'
import { languageFor, languageHint } from './languages.js'
import { ensureWritableDirSync } from '../fsx.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const TOOLS = path.join(HERE, '..', '..', 'tools', 'question.mjs')
const SESSION_DEFAULT = 'dsh-question'

const MAX_ATTEMPTS = 2
const POLL_MAX_MS = 2000
const POLL_MIN_MS = 200
const MAX_COUNT = 20
const MAX_TIMEOUT_MIN = 120

class CancelledError extends Error {
  constructor() {
    super('任务已取消')
    this.cancelled = true
  }
}

// 竞赛接口的请求体上限沿用原来的 2MB
const readJsonBody = (req) => readJsonBodyBase(req, 2_000_000)

function nowIso() {
  return new Date().toISOString()
}

/** 任务生命周期日志：只是可观测性，任何异常都不能影响主流程。 */
function logJob(action, job, extra = '') {
  try {
    const id = String(job?.id ?? '').slice(0, 8)
    const name = String(job?.siteName || job?.site || '')
    const tail = extra ? ' · ' + extra : ''
    console.log(`[dsh-question] ${id || '任务'} ${action}${name ? '：' + name : ''}${tail}`)
  } catch {}
}

function readSessionState() {
  try {
    const s = JSON.parse(fs.readFileSync(sessionPath, 'utf8'))
    if (s && typeof s.id === 'string' && s.id.trim()) return { ...s, id: s.id.trim() }
  } catch {}
  return { id: SESSION_DEFAULT }
}

function saveSessionState(state) {
  try {
    fs.mkdirSync(path.dirname(sessionPath), { recursive: true })
    const tmp = sessionPath + '.' + process.pid + '.tmp'
    fs.writeFileSync(tmp, JSON.stringify({ ...state, at: nowIso() }, null, 2), 'utf8')
    fs.renameSync(tmp, sessionPath)
  } catch {}
}

// 各站题库入口提示：让她知道去哪按难度随机挑题（不依赖具体 URL 参数，避免站点改版就失效）
const SITE_HINTS = {
  leetcode: '题库列表 https://leetcode.cn/problemset/（英文站 https://leetcode.com/problemset/），按难度筛选',
  luogu: '题库列表 https://www.luogu.com.cn/problem/list，按难度筛选；难度标签就是本次选的难度',
  codeforces: '题库列表 https://codeforces.com/problemset，按 rating 筛选（本次难度是分数段）',
  acwing: '题库 https://www.acwing.com/problem/，按难度标签筛选',
  nowcoder: '题库 https://ac.nowcoder.com/acm/problem/list，按难度筛选',
  atcoder: '题库 https://atcoder.jp/contests/archive，按赛题字母难度',
  hackerrank: '题库 https://www.hackerrank.com/domains/algorithms，按难度筛选',
  codechef: '题库 https://www.codechef.com/practice，按难度筛选',
}

function isActiveStatus(status) {
  return status === 'queued' || status === 'running' || status === 'pending'
}

function buildPrompt(job, jsonPath, cfg, { slot, count, attempt, maxAttempts }) {
  const tools = TOOLS.replace(/\\/g, '/')
  const jsonFile = jsonPath.replace(/\\/g, '/')
  // 任务创建时快照了语言；中途改设置不会让同一任务的文件扩展名来回变
  const lang = languageFor(job.language) || languageFor(cfg?.language) || languageFor('C++17')
  const language = lang.label
  const isCpp = lang.ext === '.cpp'
  const tiers = (job.tiers || []).map(String).filter(Boolean).join(' / ') || '未识别'
  const requirement = String(job.requirement || '').trim()
  const hasReq = Boolean(requirement)
  const hint = SITE_HINTS[job.adapter] || '该网站的题库 / 题目列表页'
  const diffText = job.difficulty || (hasReq ? '以我的需求为准' : '未指定')
  const recorded = (Array.isArray(job.entries) ? job.entries : [])
    .map((entry) => String(entry?.title || ''))
    .filter(Boolean)
  const pick = hasReq
    ? `自己去上面的题库入口，按「我的刷题需求」挑 1 道题（避开已记录过的标题）。需求里写了知识点 / 难度 / 题型等条件的，以需求为准；没写的部分按「${job.difficulty || '任意难度'}」处理。`
    : `自己去上面的题库入口，筛到「${job.difficulty}」，挑 1 道题（避开已记录过的标题）。`

  const jsonTemplate = [
    '   {',
    `     "site": "${job.site}",`,
    `     "difficulty": "${job.difficulty || '<这道题在网站上的实际难度标签>'}",`,
    '     "title": "<这道题的标题>",',
    '     "tags": ["<只写 1 个：本题最核心考察的知识点，从要求里的固定词表中选>"],',
    '     "problem": "<题目原文或题目链接>",',
    `     "code": "<完整 ${language} 代码，含中文思考注释>",`,
    '     "thinking": "<你的完整思考过程，便于复习>",',
    '     "timeComplexity": "O(...)",',
    '     "spaceComplexity": "O(...)",',
    '     "sample": "<样例输入/输出与运行结果>",',
    '     "passed": "样例通过 / 部分通过 / 未验证",',
    `     "language": "${language}"`,
    '   }',
  ]

  const lines = [
    `【刷题任务】第 ${slot} / ${count} 道题（本任务共 ${count} 道）`,
    '',
  ]
  if (attempt > 1) {
    lines.push(
      `注意：前一次尝试没有在限定时间内把结果记录进笔记本，这是第 ${attempt}/${maxAttempts} 次尝试。只补做这一道；如果已经记录过，不要再重复记录。`,
      '',
    )
  }
  lines.push(
    `网站：${job.site}`,
    `站点：${job.siteName || job.site}（该站的难度划分：${tiers}）`,
    `我选的难度：${diffText}`,
    '本次只做 1 道题（如果我的需求里写了特殊要求，以需求为准）',
    `题库入口：${hint}`,
    hasReq ? `我的刷题需求（优先满足）：${requirement}` : '',
    '',
    '要求：',
    `1. 先看看笔记本里已经记录过哪些题（避免刷到重复的）：node "${tools}" list --url "${job.site}"${recorded.length ? `；本任务已记录：${recorded.join('、')}` : ''}`,
    `2. 不要向我提问、不要等确认：${pick}`,
    '3. 本次只解这一道题。记录完成后立即停止，不要继续解下一道（下一道由程序另行通知）。',
    `4. 用 ${language} 写完整、可直接编译运行的解法（保留入口，不要省略）。`,
    '   代码里必须用中文注释完整记录你的思考过程（我要拿来学习）：',
    '   - 题意理解、输入输出约定',
    '   - 思路是怎么想出来的（为什么用这个算法；考虑过哪些其它做法、为什么放弃）',
    '   - 关键步骤逐段注释（不要只写「这里是二分」这种空话）',
    '   - 时间 / 空间复杂度',
    '   - 边界情况与容易踩的坑',
    cfg?.compileCheck === false
      ? '5. 至少用样例手动验证一遍。'
      : isCpp
        ? '5. 尽量用样例验证；如果 g++ 可用，请实际编译并跑一遍样例。'
        : '5. 用对应语言的解释器 / 编译器实际跑一遍样例。',
    '6. 解完立即记录（本次只记录 1 次）：',
    `   node "${tools}" record --job "${job.id}" --json "${jsonFile}"`,
    '   （本题的 JSON 结构：）',
    ...jsonTemplate,
    '   提示：用你的文件写入工具直接写 JSON（不要把整段代码拼进 shell 命令，转义很容易出错）。',
    '   tags 只填 1 个最核心的知识点（本题主要考什么就写什么，不要写多个），从这个固定词表里选：',
    '   ① 数据结构：栈 / 队列 / 堆 / 链表 / 哈希表 / 字符串 / 并查集 / 线段树 / 树状数组 / 字典树',
    '   ② 排序：排序（归并/快排/桶/计数等写 排序）/ 逆序对 / 第k大',
    '   ③ 算法数学：模拟 / 枚举 / 递推 / 递归 / 分治 / 贪心 / 二分（含二分答案）/ 双指针 / 滑动窗口 / 前缀和 / 差分 / 位运算 / 数论 / 组合数学 / 高精度 / 构造 / 找规律',
    '   ④ 搜索：DFS（含回溯，统一写 DFS）/ BFS / 剪枝 / 记忆化搜索 / 连通块',
    '   ⑤ 动态规划：背包（0/1、完全等统一写 背包）/ 线性DP / 路径计数 / 状压DP / 区间DP / 树形DP / 数位DP',
    '   ⑥ 图：最短路 / 最小生成树 / 拓扑排序 / 二分图 / 网络流 / LCA / 欧拉回路',
    '   列表里确实没有合适的，才允许写一个简短的算法或数据结构名称；禁止写题名、题号。',
    `   命令会自动按「${job.siteName || job.site} → ${job.difficulty || '每题在网站上的实际难度'}」存进笔记本，并更新索引和任务进度。`,
    '7. 记录完就结束本轮，用一两句话汇报：题目 / 核心思路 / 复杂度 / 笔记本是否已记录。',
  )
  return lines.join('\n')
}

export function registerCompetition(ctx) {
    // ── 信任栅栏：规则见 lib/http.js（与主模块共用同一份实现） ──
    const { rejected } = createTrustFence(ctx)

    const disposers = []
    function route(kind, pathname, handler) {
      disposers.push(ctx.webServer.register({
        kind,
        path: pathname,
        handler: async (req, res) => {
          if (rejected(req, res)) return
          try {
            await handler(req, res)
          } catch (err) {
            const status = Number(err?.status) >= 400 && Number(err?.status) <= 599 ? Number(err.status) : 500
            try { json(res, status, { ok: false, error: String(err?.message ?? err) }) } catch {}
          }
        },
      }))
    }

    // ── 任务编排状态 ─────────────────────────────────────────────────────
    let activeJobId = ''
    let orchestrator = Promise.resolve()
    /** 已选模型的会话 + 模型路由；设置改变时清空，下一次投递会重新选。 */
    let modelReady = null

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

    function cleanupWork(jobId) {
      try {
        const entries = fs.readdirSync(workDir)
        for (const name of entries) {
          if (!name.startsWith(jobId) || !name.endsWith('.json')) continue
          try { fs.rmSync(path.join(workDir, name), { force: true }) } catch {}
        }
      } catch {}
    }

    function finishJob(id, status, error = '') {
      const now = nowIso()
      let next = null
      try {
        next = patchJob(id, (job) => {
          // 已经手动取消的任务，不再被编排器改成 done / failed
          if (job.status === 'cancelled') return { updatedAt: now }
          if (status === 'done') {
            const count = Math.max(1, Math.trunc(Number(job.count)) || 1)
            const done = Array.isArray(job.entries) ? job.entries.length : Number(job.done) || 0
            if (done < count) return { updatedAt: now }
            return { status: 'done', done: count, error: '', updatedAt: now, finishedAt: now }
          }
          return { status, error: String(error || ''), updatedAt: now, finishedAt: now }
        })
      } catch {}
      if (next && next.status === status) {
        logJob(
          status === 'done' ? '已完成' : '已失败',
          next,
          status === 'done' ? `${Number(next.count) || 0} 题` : String(error || ''),
        )
      }
    }

    /** 兜底清理 question-work 里超过一天的临时 JSON（崩溃 / 手动结束都可能留下）。 */
    function sweepWorkDir(maxAgeMs = 24 * 60 * 60 * 1000) {
      try {
        const now = Date.now()
        for (const name of fs.readdirSync(workDir)) {
          if (!name.endsWith('.json')) continue
          const full = path.join(workDir, name)
          try {
            const st = fs.statSync(full)
            if (now - st.mtimeMs > maxAgeMs) fs.rmSync(full, { force: true })
          } catch {}
        }
      } catch {}
    }

    /** DSH 重启后，磁盘上遗留的 queued/running 任务已经没有编排器在跑，直接标记失败。 */
    function failOrphanJobs() {
      for (const job of listJobs(500)) {
        if (!isActiveStatus(job.status)) continue
        const now = nowIso()
        try {
          patchJob(job.id, {
            status: 'failed',
            error: '任务已中断（DSH 重启或进程退出），请重新开始',
            updatedAt: now,
            finishedAt: now,
          })
        } catch {}
        cleanupWork(job.id)
      }
    }

    function currentActiveJob() {
      if (!activeJobId) return null
      const job = readJob(activeJobId)
      if (job && isActiveStatus(job.status)) return job
      activeJobId = ''
      return null
    }

    function sessionFileOf(id) {
      const mangled = '--' + workDir.replace(/[\\/:]+/g, '-') + '--'
      return path.join(DSH_HOME, 'sessions', mangled, String(id), 'session.v4.jsonl.zstd')
    }

    /** 把错误还原成能看懂的样子：DSH 的 prompt 失败统一包成 "prompt rejected"，真实原因在 details.reason */
    function describeError(e) {
      const parts = [String(e?.message ?? e)]
      if (typeof e?.code === 'string' && e.code) parts.push('code=' + e.code)
      const reason = e?.details?.reason ?? e?.reason
      if (reason !== undefined && reason !== '') parts.push('reason=' + String(reason).slice(0, 300))
      if (e?.cause) parts.push('cause=' + String(e.cause?.message ?? e.cause).slice(0, 200))
      return parts.join('；')
    }

    async function deliver(text, jobId) {
      const ctl = ctx.sessionController
      if (!ctl || typeof ctl.prompt !== 'function') throw new Error('会话控制器不可用，请重启 DSH 后再试')
      fs.mkdirSync(workDir, { recursive: true })
      let state = readSessionState()
      const cfg = readConfig()
      const requestId = 'dsh-question-' + crypto.randomUUID()
      const notes = []

      // 投递过程里有若干 await；每次真正发 prompt 前再确认任务没被取消，
      // 避免「取消刚好发生在重试边界」时又发一条新指令。
      const stillActive = () => {
        if (!jobId) return true
        const job = readJob(jobId)
        return Boolean(job && isActiveStatus(job.status))
      }

      const pickModel = async () => {
        if (typeof ctl.selectModel !== 'function') return
        if (modelReady
          && modelReady.sessionId === state.id
          && modelReady.provider === cfg.model.provider
          && modelReady.model === cfg.model.model) return
        try {
          await ctl.selectModel({ sessionId: state.id, provider: cfg.model.provider, model: cfg.model.model })
          modelReady = { sessionId: state.id, provider: cfg.model.provider, model: cfg.model.model }
        } catch (e) {
          // 装不上模型不阻塞投递，但记下原因（缺它会落到要 API key 的默认路由）
          notes.push('模型：' + describeError(e))
        }
      }

      // DSH 的 prompt 第一行就是 signal.throwIfAborted()，不传 signal 会直接报错
      const send = () => ctl.prompt({
        sessionId: state.id,
        requestId,
        mode: 'queue',
        content: [{ type: 'text', text }],
      }, new AbortController().signal)

      const createFor = async (id) => {
        const created = await ctl.create({ sessionId: id, cwd: workDir })
        const realId = created && typeof created.sessionId === 'string' && created.sessionId ? created.sessionId : id
        if (realId !== state.id) {
          state = { ...state, id: realId }
          saveSessionState(state)
        }
        modelReady = null
        return realId
      }

      const attempt = async (label) => {
        if (!stillActive()) throw new CancelledError()
        try {
          await send()
          return true
        } catch (e) {
          notes.push(`${label}：${describeError(e)}`)
          return false
        }
      }

      // ① 磁盘上已有这个会话就直接沿用；没有才 create
      if (!fs.existsSync(sessionFileOf(state.id))) {
        try { await createFor(state.id) } catch (e) { notes.push('创建会话：' + describeError(e)) }
      }
      await pickModel()
      if (await attempt('沿用会话')) return state.id

      // ② 沿用失败（会话被删 / DSH 重启后内存会话表为空）：按原 ID 补 create 再投
      try {
        await createFor(state.id)
        await pickModel()
        if (await attempt('重建会话')) return state.id
      } catch (e) {
        notes.push('重建会话：' + describeError(e))
      }

      // ③ 原 ID 彻底不可用（会话损坏 / 被其它窗口占用）：换一个全新会话再投，
      //    并把新 ID 持久化，下一次投递直接沿用，不会每次都重新降级。
      state = { id: crypto.randomUUID() }
      saveSessionState(state)
      modelReady = null
      try {
        await createFor(state.id)
        await pickModel()
        if (await attempt('新会话')) return state.id
      } catch (e) {
        notes.push('新会话：' + describeError(e))
      }

      throw new Error('刷题会话不可用。' + notes.join(' | '))
    }

    /**
     * 逐题驱动：投递一道 → 等任务文件出现新记录 → 再投下一道。
     * 单题超时后重试一次，仍失败则整个任务标记 failed（不会再出现「永远 running」）。
     */
    async function runJob(job) {
      let cur = readJob(job.id)
      if (!cur) return
      while (true) {
        if (!cur || !isActiveStatus(cur.status)) {
          cleanupWork(job.id)
          return
        }
        const count = Math.max(1, Math.trunc(Number(cur.count)) || 1)
        const entries = Array.isArray(cur.entries) ? cur.entries : []
        if (entries.length >= count) {
          finishJob(job.id, 'done')
          cleanupWork(job.id)
          return
        }

        const slot = entries.length + 1
        const cfg = readConfig()
        const timeoutMin = clampTimeout(cfg.problemTimeoutMin, 15)
        const timeoutMs = Math.max(1000, timeoutMin * 60_000)
        const pollMs = Math.max(POLL_MIN_MS, Math.min(POLL_MAX_MS, Math.floor(timeoutMs / 4) || POLL_MAX_MS))
        let recorded = false
        let lastError = ''

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
          cur = readJob(job.id)
          if (!cur || !isActiveStatus(cur.status)) { cleanupWork(job.id); return }
          const doneNow = Array.isArray(cur.entries) ? cur.entries.length : 0
          if (doneNow >= slot) { recorded = true; break }

          const jsonPath = path.join(workDir, `${job.id}-${slot}.json`)
          try { fs.rmSync(jsonPath, { force: true }) } catch {}
          const text = buildPrompt(cur, jsonPath, cfg, {
            slot,
            count,
            attempt,
            maxAttempts: MAX_ATTEMPTS,
          })

          patchJob(job.id, {
            status: 'running',
            slot,
            attempt,
            error: '',
            updatedAt: nowIso(),
          })

          try {
            await deliver(text, job.id)
          } catch (e) {
            if (e?.cancelled) { cleanupWork(job.id); return }
            const message = `第 ${slot} 题投递失败：${describeError(e)}`
            finishJob(job.id, 'failed', message)
            cleanupWork(job.id)
            return
          }

          const deadline = Date.now() + timeoutMs
          while (Date.now() < deadline) {
            await sleep(pollMs)
            const now = readJob(job.id)
            if (!now || !isActiveStatus(now.status)) { cleanupWork(job.id); return }
            const done = Array.isArray(now.entries) ? now.entries.length : 0
            if (done >= slot) { recorded = true; break }
          }
          if (recorded) break

          lastError = `第 ${slot} 题在 ${Math.round(timeoutMs / 60_000 * 100) / 100} 分钟内没有记录结果（第 ${attempt}/${MAX_ATTEMPTS} 次尝试）`
          const after = readJob(job.id)
          if (!after || !isActiveStatus(after.status)) { cleanupWork(job.id); return }
          patchJob(job.id, { error: lastError, updatedAt: nowIso() })
        }

        if (!recorded) {
          finishJob(job.id, 'failed', lastError + '，任务已停止')
          cleanupWork(job.id)
          return
        }
        cur = readJob(job.id)
      }
    }

    function startOrchestrator(job) {
      activeJobId = job.id
      orchestrator = runJob(job)
        .catch((e) => {
          try { finishJob(job.id, 'failed', describeError(e)) } catch {}
        })
        .finally(() => {
          cleanupWork(job.id)
          if (activeJobId === job.id) activeJobId = ''
        })
      return orchestrator
    }

    // ── 设置：读 / 写 ─────────────────────────────────────────────────────
    route('exact', '/dsh-question/api/settings', async (req, res) => {
      if (req.method === 'GET') {
        json(res, 200, { ok: true, config: readConfig(), languages: languageHint() })
        return
      }
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }

      const raw = await readJsonBody(req)
      // 恢复默认：整体覆盖为内置默认值（前端点「恢复默认」时只发 { reset: true }）
      if (raw && raw.reset === true) {
        writeConfig(JSON.parse(JSON.stringify(DEFAULTS)))
        modelReady = null
        json(res, 200, { ok: true, config: readConfig(), languages: languageHint() })
        return
      }
      const incoming = (raw && typeof raw.config === 'object' && raw.config) || raw
      const cur = readConfig()
      const KNOWN = new Set(['language', 'compileCheck', 'model', 'notebookDir', 'selfNotesDir', 'lastSite', 'problemTimeoutMin'])
      const filtered = {}
      for (const [k, v] of Object.entries(incoming)) if (KNOWN.has(k)) filtered[k] = v
      const next = { ...cur, ...filtered }

      const lang = languageFor(next.language)
      if (!lang) {
        json(res, 400, { ok: false, error: `不支持的语言，可选：${languageHint()}` })
        return
      }
      next.language = lang.label
      next.compileCheck = next.compileCheck !== false

      const dir = String(next.notebookDir ?? '').trim().slice(0, 500)
      if (dir) {
        const normalized = path.normalize(dir)
        if (!path.isAbsolute(normalized)) {
          json(res, 400, { ok: false, error: '笔记本目录必须是绝对路径' })
          return
        }
        if (normalized === path.parse(normalized).root) {
          json(res, 400, { ok: false, error: '不能用磁盘根目录当笔记本目录' })
          return
        }
        next.notebookDir = normalized.replace(/[\\/]+$/, '') || normalized
        try {
          const st = fs.statSync(next.notebookDir)
          if (!st.isDirectory()) {
            json(res, 400, { ok: false, error: '笔记本目录指向的是一个文件，请换一个目录' })
            return
          }
        } catch {}
        try {
          ensureWritableDirSync(next.notebookDir)
        } catch (e) {
          json(res, 400, { ok: false, error: `笔记本目录不可用：${e?.message ?? e}` })
          return
        }
      } else {
        next.notebookDir = ''
      }

      const selfDir = String(next.selfNotesDir ?? '').trim().slice(0, 500)
      if (selfDir) {
        const normalized = path.normalize(selfDir)
        if (!path.isAbsolute(normalized)) {
          json(res, 400, { ok: false, error: '自刷笔记目录必须是绝对路径' })
          return
        }
        if (normalized === path.parse(normalized).root) {
          json(res, 400, { ok: false, error: '不能用磁盘根目录当刷题目录' })
          return
        }
        try {
          if (!fs.statSync(normalized).isDirectory()) {
            json(res, 400, { ok: false, error: '自刷笔记目录指向的是一个文件，请换一个目录' })
            return
          }
        } catch {
          json(res, 400, { ok: false, error: '自刷笔记目录不存在' })
          return
        }
        next.selfNotesDir = normalized.replace(/[\\/]+$/, '') || normalized
      } else {
        next.selfNotesDir = ''
      }

      const timeout = Number(next.problemTimeoutMin)
      next.problemTimeoutMin = Number.isFinite(timeout)
        ? Math.min(MAX_TIMEOUT_MIN, Math.max(1, timeout))
        : cur.problemTimeoutMin

      next.model = {
        provider: String(next.model?.provider ?? '').trim().slice(0, 80) || cur.model.provider,
        model: String(next.model?.model ?? '').trim().slice(0, 120) || cur.model.model,
      }

      // lastSite 由前端整包回传，统一收敛成纯字符串，避免脏数据影响下次打开
      const last = next.lastSite && typeof next.lastSite === 'object' ? next.lastSite : {}
      next.lastSite = {
        url: typeof last.url === 'string' ? last.url.trim().slice(0, 500) : '',
        name: typeof last.name === 'string' ? last.name.trim().slice(0, 80) : '',
        tiers: Array.isArray(last.tiers)
          ? last.tiers.map((t) => String(t ?? '').trim()).filter(Boolean).slice(0, 24)
          : [],
      }

      writeConfig(next)
      // 模型路由可能变了，下一次投递必须重新 selectModel
      modelReady = null
      json(res, 200, { ok: true, config: next, languages: languageHint() })
    })

    // ── 识别网站难度划分 ─────────────────────────────────────────────────
    route('exact', '/dsh-question/api/detect', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const url = String(body.url ?? '').trim()
      if (!url) { json(res, 400, { ok: false, error: '请先输入刷题网站地址' }); return }
      const customTiers = Array.isArray(body.customTiers) ? body.customTiers : (typeof body.customTiers === 'string' ? body.customTiers : undefined)
      const result = await detectSite(url, { customTiers })
      if (result.ok) {
        const cfg = readConfig()
        cfg.lastSite = {
          url: result.site.url,
          name: result.site.name,
          tiers: result.site.tiers.map((t) => t.label),
        }
        try { writeConfig(cfg) } catch {}
      }
      json(res, result.ok ? 200 : 400, result)
    })

    // ── 开始刷题：创建任务并交给编排器逐题投递 ──────────────────────────
    route('exact', '/dsh-question/api/solve', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      let siteUrl = String(body.url ?? '').trim()
      const difficulty = String(body.difficulty ?? '').trim()
      const requirement = String(body.requirement ?? '').trim().slice(0, 2000)
      const count = Math.min(MAX_COUNT, Math.max(1, Math.trunc(Number(body.count) || 1)))
      if (!difficulty && !requirement) {
        json(res, 400, { ok: false, error: '难度和自定义需求至少填一个' })
        return
      }

      const active = currentActiveJob()
      if (active) {
        json(res, 409, {
          ok: false,
          error: '已有刷题任务在进行中，请等待完成或先取消',
          job: summarizeJob(active),
        })
        return
      }

      // 没识别过网站时：用上次的网站；连上次都没有就默认 LeetCode 中国站
      const cfgNow = readConfig()
      let siteName = String(body.siteName ?? '').trim().slice(0, 80)
      let tiers = Array.isArray(body.tiers) ? body.tiers.map(String).slice(0, 24) : []
      if (!siteUrl && cfgNow.lastSite?.url) {
        siteUrl = cfgNow.lastSite.url
        siteName = siteName || cfgNow.lastSite.name || ''
        tiers = tiers.length ? tiers : (cfgNow.lastSite.tiers || [])
      }
      if (!siteUrl) siteUrl = 'https://leetcode.cn/'
      const info = siteInfo(siteUrl)
      if (!info) { json(res, 400, { ok: false, error: '网站地址无效' }); return }

      // 提前确认笔记本目录可写：目录不可用就当场报错，别等 AI 解完一题才发现存不进去
      try {
        ensureWritableDirSync(rootOf(cfgNow))
      } catch (e) {
        json(res, 400, { ok: false, error: `笔记本目录不可用：${e?.message ?? e}` })
        return
      }

      const at = nowIso()
      const job = {
        id: crypto.randomUUID(),
        at,
        updatedAt: at,
        status: 'queued',
        site: info.url,
        siteName: siteName || info.name,
        adapter: info.adapter,
        tiers,
        difficulty,
        requirement,
        count,
        done: 0,
        entries: [],
        slot: 0,
        attempt: 0,
        error: '',
        language: cfgNow.language,
      }
      writeJob(job)
      pruneJobs()
      startOrchestrator(job)
      logJob('已创建', job, `${count} 题${difficulty ? ' · ' + difficulty : (requirement ? ' · 按需求' : '')}`)

      const current = readJob(job.id) || job
      json(res, 200, {
        ok: true,
        jobId: job.id,
        job: summarizeJob(current),
        message: requirement
          ? `已开始：AI 会逐题按你的需求在${info.name}挑题来刷${difficulty ? `（默认难度「${difficulty}」）` : ''}，每完成一题就写进笔记本。`
          : `已开始：AI 会逐题在${info.name}按「${difficulty}」随机挑题来刷，每完成一题就写进笔记本。`,
      })
    })

    // ── 任务状态（UI 轮询）──────────────────────────────────────────────
    function jobFromQuery(req) {
      const id = new URL(req.url, 'http://x').searchParams.get('id') || ''
      return readJob(id)
    }

    route('exact', '/dsh-question/api/job', async (req, res) => {
      const job = jobFromQuery(req)
      if (!job) { json(res, 404, { ok: false, error: '任务不存在或已过期' }); return }
      json(res, 200, { ok: true, job: summarizeJob(job) })
    })

    route('exact', '/dsh-question/api/jobs', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const limit = Math.min(50, Math.max(1, Math.trunc(Number(new URL(req.url, 'http://x').searchParams.get('limit')) || 10)))
      json(res, 200, { ok: true, jobs: listJobs(limit).map(summarizeJob) })
    })

    route('exact', '/dsh-question/api/job/cancel', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const id = String(body.id ?? '').trim()
      const job = readJob(id)
      if (!job) { json(res, 404, { ok: false, error: '任务不存在或已过期' }); return }
      if (!isActiveStatus(job.status)) {
        json(res, 409, { ok: false, error: '任务已结束，无法取消', job: summarizeJob(job) })
        return
      }
      const now = nowIso()
      const next = patchJob(id, {
        status: 'cancelled',
        error: '已手动取消',
        cancelledAt: now,
        updatedAt: now,
      })
      logJob('已取消', next || job)
      json(res, 200, { ok: true, job: summarizeJob(next || job) })
    })

    // ── 续跑：失败 / 取消的任务保留已记录条目，从下一题继续 ─────────────
    route('exact', '/dsh-question/api/job/resume', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const id = String(body.id ?? '').trim()
      const job = readJob(id)
      if (!job) { json(res, 404, { ok: false, error: '任务不存在或已过期' }); return }
      if (isActiveStatus(job.status)) {
        json(res, 409, { ok: false, error: '任务仍在进行中', job: summarizeJob(job) })
        return
      }
      const count = Math.max(1, Math.trunc(Number(job.count)) || 1)
      const entries = Array.isArray(job.entries) ? job.entries : []
      if (entries.length >= count) {
        json(res, 409, { ok: false, error: '任务已经完成，无需续跑', job: summarizeJob(job) })
        return
      }
      const active = currentActiveJob()
      if (active) {
        json(res, 409, {
          ok: false,
          error: '已有刷题任务在进行中，请等待完成或先取消',
          job: summarizeJob(active),
        })
        return
      }

      const now = nowIso()
      const next = patchJob(id, {
        status: 'queued',
        error: '',
        slot: entries.length,
        attempt: 0,
        updatedAt: now,
        finishedAt: '',
      })
      if (!next) { json(res, 404, { ok: false, error: '任务不存在或已过期' }); return }
      startOrchestrator(next)
      const remain = Math.max(1, count - entries.length)
      logJob('已续跑', next, `剩余 ${remain} 题`)
      json(res, 200, {
        ok: true,
        job: summarizeJob(readJob(id) || next),
        message: `已继续：还有 ${remain} 道题要刷`,
      })
    })

    // ── 笔记本浏览 ───────────────────────────────────────────────────────
    //   ?url=xxx  按网址读（设置页里用）
    //   ?site=luogu  按网站 slug 读（学习笔记页切换网站用）
    route('exact', '/dsh-question/api/notebook', async (req, res) => {
      const params = new URL(req.url, 'http://x').searchParams
      const slug = params.get('site') || ''
      const url = params.get('url') || ''
      if (!slug && !url) { json(res, 400, { ok: false, error: '缺少 url 或 site' }); return }
      const cfg = readConfig()
      const result = slug ? listNotebookBySlug(cfg, slug) : listNotebook(cfg, url)
      const { root, ...rest } = result
      json(res, result.ok ? 200 : 400, { ...rest, rootLabel: rootLabelOf(cfg) })
    })

    route('exact', '/dsh-question/api/sites', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const cfg = readConfig()
      const { root, ...rest } = listSites(cfg)
      json(res, 200, { ...rest, rootLabel: rootLabelOf(cfg) })
    })

    route('exact', '/dsh-question/api/export', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const slug = new URL(req.url, 'http://x').searchParams.get('site') || ''
      const result = exportNotebookMarkdown(readConfig(), slug)
      json(res, result.ok ? 200 : 400, result)
    })

    route('exact', '/dsh-question/api/entry', async (req, res) => {
      const rel = new URL(req.url, 'http://x').searchParams.get('path') || ''
      try {
        const cfg = readConfig()
        const file = readNotebookFile(cfg, rel)
        json(res, 200, { ok: true, ...file })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 自刷笔记（原 dsh-cpp-competition 合并进来）：本地刷题文件夹只读浏览 ──
    route('exact', '/dsh-question/api/self/list', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      json(res, 200, selfList())
    })

    route('exact', '/dsh-question/api/self/file', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const rel = new URL(req.url, 'http://x').searchParams.get('path') || ''
      try {
        json(res, 200, selfFile(rel))
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    ctx.effect(() => () => {
      for (const d of disposers) { try { d() } catch {} }
    })

    // 启动时清理上一次进程遗留的「运行中」任务，避免 UI 永远显示刷题中
    try { failOrphanJobs() } catch {}
    try { sweepWorkDir() } catch {}

    try {
      console.log('[dsh-question] 设置页已挂载：设置 → 刷题（工具：' + TOOLS + '）')
    } catch {}
}
