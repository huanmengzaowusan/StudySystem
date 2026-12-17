/**
 * dsh-study —— 宿主侧插件
 *
 * 负责三件事：
 *   1. 提供学习面板使用的本地 API（/dsh-study/api/*）：
 *      科目 / 模块概览、笔记列表与内容、任务进度、插件设置。
 *   2. 把「科目 → 模块」注册表（lib/subjects.js）展开成 UI 需要的数据。
 *   3. 所有学习数据落在 ~/.dsh/study/（见 lib/paths.js）。
 *
 * 框架说明：
 *   - 新增科目只改 lib/subjects.js；
 *   - AI 通过 tools/study.mjs 写笔记 / 勾任务，宿主与客户端自动同步；
 *   - 当前没有直接投递 agent 的逻辑，后续接「AI 生成学习计划」时在
 *     apply(ctx) 里使用 sessionController 即可，不需要改动现有数据结构。
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { json, readJsonBody, queryOf, createTrustFence } from './lib/core/http.js'
import { listSubjects, getSubject, getModule } from './lib/core/subjects.js'
import { readConfig, writeConfig, DEFAULTS, applySettingsUpdate } from './lib/core/config.js'
import { listNotes, countNotes, readNote, saveNote, setProgress, progressSummary, readProgressAll } from './lib/core/store.js'
import { activitySummary, activitySeries, recordActivityTime } from './lib/core/activity.js'
import { todayQueue, answerToday, behaviorSummary, reportMistakeType, reviewStats } from './lib/core/daily.js'
import { LESSON_BOOKS, listLessonBooks, lessonPlan, getLesson, finishLesson } from './lib/core/lessons.js'
import { listBooks, listWords, getWord, bookStats, updateWordProgress, randomWords } from './lib/english/vocab.js'
import { audioFor, audioStats, ensureAudioFile, audioPrune } from './lib/english/audio.js'
import {
  grammarCatalog,
  listTopics as listGrammarTopics,
  getTopic as getGrammarTopic,
  grammarStats,
  updateTopicProgress,
} from './lib/english/grammar.js'
import {
  listeningCatalog,
  listMaterials as listListeningMaterials,
  getMaterial as getListeningMaterial,
  listeningStats,
  updateListeningProgress,
  gradeListening,
  listListeningMistakes,
  listeningAudioFile,
} from './lib/english/listening.js'
import {
  readingCatalog,
  listPassages as listReadingPassages,
  getPassage as getReadingPassage,
  readingStats,
  updateReadingProgress,
  gradeReading,
  listReadingMistakes,
} from './lib/english/reading.js'
import {
  papersCatalog,
  listPapers,
  getPaper,
  papersStats,
  updatePaperProgress,
  gradePaper,
  listPaperMistakes,
} from './lib/english/papers.js'
import {
  writingCatalog,
  listTopics as listWritingTopics,
  getTopic as getWritingTopic,
  writingStats,
  updateWritingProgress,
  saveWritingDraft,
} from './lib/english/writing.js'
import {
  speakingCatalog,
  listTopics as listSpeakingTopics,
  getTopic as getSpeakingTopic,
  speakingStats,
  updateSpeakingProgress,
  saveSpeakingNote,
} from './lib/english/speaking.js'
import {
  translationCatalog,
  listTranslationPassages,
  getTranslationPassage,
  translationStats,
  updateTranslationProgress,
  saveTranslationDraft,
} from './lib/english/translation.js'
import {
  cdb,
  cppdb,
  pydb,
  javadb,
  godb,
  mysqldb,
  htmldb,
  cssdb,
} from './lib/computer/cdb.js'
import {
  mathStats,
  listMathChapters,
  getMathChapter,
  listMathExercises,
  mathProblemBank,
} from './lib/math/mathdb.js'
import {
  linearStats,
  listLinearChapters,
  getLinearChapter,
  listLinearExercises,
  linearProblemBank,
} from './lib/math/lineardb.js'
import {
  politicsStats,
  politicsSources,
  listPoliticsChapters,
  getPoliticsChapter,
  listPoliticsExercises,
} from './lib/politics/politicsdb.js'
import { registerCompetition } from './lib/competition/host.js'
import * as exam408 from './lib/exam408/db.js'
import * as exam408Progress from './lib/exam408/progress.js'
import { getCourseProgress, setSectionStatus } from './lib/core/course-progress.js'

/** 语言数据库（C / C++）的通用路由：数据结构完全一致，只是前缀和进度文件不同。 */
function registerDbRoutes(route, { prefix, db, label }) {
  route('exact', `${prefix}/stats`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    try {
      json(res, 200, { ok: true, stats: db.stats() })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/chapters`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    const params = queryOf(req)
    try {
      json(res, 200, { ok: true, chapters: db.listChapters({ query: params.get('q') || '' }) })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/chapter`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    try {
      const chapter = db.getChapter(queryOf(req).get('id') || '')
      if (!chapter) { json(res, 404, { ok: false, error: '章节不存在' }); return }
      json(res, 200, { ok: true, chapter })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/problems`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    const params = queryOf(req)
    try {
      const result = db.listProblems({
        query: params.get('q') || '',
        difficulty: params.get('difficulty') || '',
        tag: params.get('tag') || '',
        knowledge: params.get('knowledge') || '',
        page: params.get('page') || 1,
        pageSize: params.get('pageSize') || 50,
      })
      json(res, 200, {
        ok: true,
        tags: db.listTags(),
        knowledgePoints: db.listKnowledgePoints(),
        ...result,
      })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/problem`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    try {
      const problem = db.getProblem(queryOf(req).get('id') || '')
      if (!problem) { json(res, 404, { ok: false, error: '题目不存在' }); return }
      json(res, 200, { ok: true, problem })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/problem/progress`, async (req, res) => {
    if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
    const body = await readJsonBody(req)
    const patch = {}
    if (body.status !== undefined) patch.status = String(body.status)
    if (body.star !== undefined) patch.star = body.star === true
    try {
      const progress = db.updateProblemProgress(body.id, patch)
      json(res, 200, { ok: true, progress, stats: db.stats() })
    } catch (e) {
      json(res, 400, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/headers`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    try {
      json(res, 200, { ok: true, headers: db.listHeaders() })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/functions`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    const params = queryOf(req)
    try {
      const result = db.listFunctions({
        query: params.get('q') || '',
        header: params.get('header') || '',
        page: params.get('page') || 1,
        pageSize: params.get('pageSize') || 100,
      })
      json(res, 200, { ok: true, ...result })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/function`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    const params = queryOf(req)
    try {
      const fn = db.getFunction(params.get('name') || '', params.get('header') || '')
      if (!fn) { json(res, 404, { ok: false, error: `${label}条目不存在` }); return }
      json(res, 200, { ok: true, function: fn })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })
}

/**
 * 数学类科目的独立习题题库：列表 / 详情 / 做题进度。
 * bank 需提供 stats / facets / listProblems / getProblem / updateProblemProgress。
 */
function registerProblemBankRoutes(route, { prefix, bank }) {
  route('exact', `${prefix}/problems`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    const params = queryOf(req)
    try {
      const result = bank.listProblems({
        chapter: params.get('chapter') || '',
        level: params.get('level') || '',
        type: params.get('type') || '',
        status: params.get('status') || '',
        query: params.get('q') || '',
        page: params.get('page') || 1,
        pageSize: params.get('pageSize') || 30,
      })
      json(res, 200, { ok: true, stats: bank.stats(), facets: bank.facets(), ...result })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/problem`, async (req, res) => {
    if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
    try {
      const problem = bank.getProblem(queryOf(req).get('id') || '')
      if (!problem) { json(res, 404, { ok: false, error: '题目不存在' }); return }
      json(res, 200, { ok: true, problem })
    } catch (e) {
      json(res, 500, { ok: false, error: String(e?.message ?? e) })
    }
  })

  route('exact', `${prefix}/problem/progress`, async (req, res) => {
    if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
    const body = await readJsonBody(req)
    const patch = {}
    if (body.status !== undefined) patch.status = String(body.status)
    if (body.star !== undefined) patch.star = body.star === true
    try {
      const progress = bank.updateProblemProgress(body.id, patch)
      json(res, 200, { ok: true, progress, stats: bank.stats() })
    } catch (e) {
      json(res, 400, { ok: false, error: String(e?.message ?? e) })
    }
  })
}

function todayIso() {
  return new Date().toISOString()
}

export default {
  name: 'dsh-study',
  inject: ['webServer', 'connection', 'sessionController'],
  apply(ctx) {
    // ── 信任栅栏：规则见 lib/http.js（与竞赛模块共用同一份实现） ──
    const { rejected } = createTrustFence(ctx)

    const PLUGIN_VERSION = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version
    const HOME = process.env.USERPROFILE || process.env.HOME || os.homedir()
    const DSH_HOME = process.env.DSH_HOME || path.join(HOME, '.dsh')
    const studyRoot = path.join(DSH_HOME, 'study')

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

    // ── 设置 ─────────────────────────────────────────────────────────────
    route('exact', '/dsh-study/api/settings', async (req, res) => {
      if (req.method === 'GET') {
        json(res, 200, { ok: true, config: readConfig(), subjects: listSubjects(), version: PLUGIN_VERSION })
        return
      }
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 GET / POST' }); return }

      const raw = await readJsonBody(req)
      if (raw && raw.reset === true) {
        writeConfig(JSON.parse(JSON.stringify(DEFAULTS)))
        json(res, 200, { ok: true, config: readConfig(), subjects: listSubjects(), version: PLUGIN_VERSION })
        return
      }

      // 业务规则（白名单过滤 / clamp / 笔记目录校验 / model 归一化）集中在 core/config.js
      const incoming = (raw && typeof raw.config === 'object' && raw.config) || raw
      const result = applySettingsUpdate(incoming)
      if (result.error) {
        json(res, 400, { ok: false, error: result.error })
        return
      }
      writeConfig(result.config)
      json(res, 200, { ok: true, config: readConfig(), subjects: listSubjects(), version: PLUGIN_VERSION })
    })

    // ── 通用课程进度：编程语言 / 数学 / 政治等课程型模块的小节学习状态 ──
    route('exact', '/dsh-study/api/course-progress', async (req, res) => {
      if (req.method === 'GET') {
        const module = queryOf(req).get('module') || ''
        try { json(res, 200, { ok: true, progress: getCourseProgress(module) }) }
        catch (e) { json(res, 400, { ok: false, error: String(e?.message ?? e) }) }
        return
      }
      if (req.method === 'POST') {
        const body = await readJsonBody(req)
        const module = String(body?.module || '')
        try {
          const item = setSectionStatus(module, String(body?.key || ''), String(body?.status || ''))
          json(res, 200, { ok: true, item, progress: getCourseProgress(module) })
        } catch (e) { json(res, 400, { ok: false, error: String(e?.message ?? e) }) }
        return
      }
      json(res, 405, { ok: false, error: '用 GET 或 POST' })
    })

    // ── 设置：本机数据目录占用（设置页「数据目录」分组展示，全部只在本机）──
    route('exact', '/dsh-study/api/settings/usage', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const cfg = readConfig()
      /** 目录总大小（递归；符号链接与无权限项跳过）。 */
      const dirSize = (dir, depth = 0) => {
        let total = 0
        if (depth > 12) return 0
        let entries = []
        try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return -1 }
        for (const entry of entries) {
          const full = path.join(dir, entry.name)
          if (entry.isSymbolicLink()) continue
          if (entry.isDirectory()) total += Math.max(0, dirSize(full, depth + 1))
          else {
            try { total += fs.statSync(full).size } catch {}
          }
        }
        return total
      }
      const displayPath = (dir) => '~/' + path.relative(HOME, dir).replace(/\\/g, '/')
      const noteDir = String(cfg.notebookDir || '').trim()
      const targets = [
        { key: 'study', label: '学习数据', desc: '学习时长、活动事件、科目进度与错题本', dir: studyRoot },
        { key: 'notebooks', label: '学习笔记', desc: '笔记 Markdown（目录可在「笔记存储」里更换）', dir: noteDir ? path.resolve(noteDir.replace(/^~(?=$|[\\/])/, HOME + '/')) : path.join(studyRoot, 'notebooks') },
        { key: 'question-bank', label: '题库缓存', desc: '竞赛刷题的题目列表、题面、样例与配图缓存', dir: path.join(DSH_HOME, 'question-bank') },
        { key: 'question-notebooks', label: '竞赛笔记本', desc: 'AI 刷题沉淀的解题笔记（按网站/难度分目录）', dir: path.join(DSH_HOME, 'question-notebooks') },
        { key: 'question-jobs', label: '刷题任务', desc: 'AI 刷题 / 抓题任务的状态文件', dir: path.join(DSH_HOME, 'question-jobs') },
        { key: 'question-work', label: '评测临时文件', desc: '本地评测与 AI 求助的临时工作目录', dir: path.join(DSH_HOME, 'question-work') },
      ]
      const items = targets.map((t) => {
        const bytes = dirSize(t.dir)
        return {
          key: t.key,
          label: t.label,
          desc: t.desc,
          path: displayPath(t.dir),
          bytes: Math.max(0, bytes),
          exists: bytes >= 0,
        }
      })
      json(res, 200, {
        ok: true,
        version: PLUGIN_VERSION,
        items,
        totalBytes: items.reduce((n, x) => n + x.bytes, 0),
      })
    })

    // ── 科目注册表 ───────────────────────────────────────────────────────
    route('exact', '/dsh-study/api/subjects', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      json(res, 200, { ok: true, subjects: listSubjects() })
    })

    // ── 学习首页：科目卡片需要的聚合数据 ────────────────────────────────
    route('exact', '/dsh-study/api/home', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const cfg = readConfig()
      const allProgress = readProgressAll()
      const subjects = listSubjects().map((subject) => {
        let noteCount = 0
        let taskDone = 0
        let taskTotal = 0
        for (const module of subject.modules) {
          noteCount += countNotes(cfg, subject.id, module.id)
          const summary = progressSummary(subject.id, module.id, allProgress)
          taskDone += summary.done
          taskTotal += summary.total
        }
        return {
          ...subject,
          stats: {
            moduleCount: subject.modules.length,
            noteCount,
            taskDone,
            taskTotal,
          },
        }
      })
      json(res, 200, {
        ok: true,
        subjects,
        pingSec: cfg.activityPingSec,
        activity: activitySummary({ days: 30, goalMin: cfg.dailyGoalMin }),
      })
    })

    // ── 学习记录：图表聚合数据（按日时长序列 + 科目/模块进度） ──────────
    route('exact', '/dsh-study/api/records', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const cfg = readConfig()
      const daysParam = Math.trunc(Number(queryOf(req).get('days'))) || 30
      const days = Math.min(90, Math.max(1, daysParam))
      const allProgress = readProgressAll()
      const subjects = listSubjects().map((subject) => {
        let noteCount = 0
        let taskDone = 0
        let taskTotal = 0
        const modules = subject.modules.map((module) => {
          const notes = countNotes(cfg, subject.id, module.id)
          const summary = progressSummary(subject.id, module.id, allProgress)
          noteCount += notes
          taskDone += summary.done
          taskTotal += summary.total
          return {
            id: module.id,
            name: module.name,
            noteCount: notes,
            done: summary.done,
            total: summary.total,
            tasks: (module.tasks || []).map((task) => ({
              id: task.id,
              title: task.title,
              done: summary.checked[task.id] === true,
            })),
          }
        })
        return {
          id: subject.id,
          name: subject.name,
          badge: subject.badge,
          description: subject.description,
          stats: { moduleCount: subject.modules.length, noteCount, taskDone, taskTotal },
          modules,
        }
      })
      json(res, 200, {
        ok: true,
        activity: activitySummary({ days, goalMin: cfg.dailyGoalMin }),
        series: activitySeries({ days }),
        engagement: behaviorSummary({ days: 7 }),
        review: reviewStats({ days: 7 }),
        subjects,
      })
    })

    // ── 学习活动：事件与时长统计 ────────────────────────────────────────
    route('exact', '/dsh-study/api/activity', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const cfg = readConfig()
      const days = Number(queryOf(req).get('days')) || 30
      json(res, 200, { ok: true, activity: activitySummary({ days, goalMin: cfg.dailyGoalMin }) })
    })

    // 客户端可见时每 30 秒上报一次，把「打开面板但没点按钮」的时间也算进来。
    route('exact', '/dsh-study/api/activity/ping', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const raw = await readJsonBody(req)
      const subjectId = String(raw?.subject ?? '').trim()
      const moduleId = String(raw?.module ?? '').trim()
      if (!getSubject(subjectId)) {
        json(res, 400, { ok: false, error: '未知科目' })
        return
      }
      if (moduleId && !getModule(subjectId, moduleId)) {
        json(res, 400, { ok: false, error: '未知模块' })
        return
      }
      const seconds = Number(raw?.seconds)
      if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 600) {
        json(res, 400, { ok: false, error: '时长需在 1–600 秒之间' })
        return
      }
      recordActivityTime({ subject: subjectId, module: moduleId, seconds })
      const cfg = readConfig()
      json(res, 200, { ok: true, activity: activitySummary({ days: 30, goalMin: cfg.dailyGoalMin }) })
    })

    // ── 今日学习：到期复习 + 错题 + 新内容的统一队列 ────────────────────
    route('exact', '/dsh-study/api/today/queue', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const limit = queryOf(req).get('limit') || 12
      try {
        const result = todayQueue({ limit })
        json(res, 200, { ok: true, ...result })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/today/answer', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const result = answerToday({
          key: body?.key,
          outcome: body?.outcome,
          answer: body?.answer,
          errorType: body?.errorType,
          variantId: body?.variantId,
          variantPassageId: body?.variantPassageId,
        })
        json(res, 200, { ok: true, ...result })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // 答错后补充 / 修改错误类型：错题必须落到具体原因上。
    route('exact', '/dsh-study/api/today/mistake', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const result = reportMistakeType({ key: body?.key, errorType: body?.errorType })
        json(res, 200, { ok: true, ...result })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 章节微课：5–8 分钟一节，诊断题 + 正文 + 即时测 + 7 / 21 天路线图 ──
    route('exact', '/dsh-study/api/lessons', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, books: listLessonBooks() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    for (const bookId of Object.keys(LESSON_BOOKS)) {
      const lessonsPrefix = `/dsh-study/api/lessons/${bookId}`

      // 书内微课列表 + 路线图；带 span 参数时设置 / 切换 7 / 21 天路线。
      route('exact', lessonsPrefix, async (req, res) => {
        if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
        const span = queryOf(req).get('span') || ''
        try {
          json(res, 200, { ok: true, ...lessonPlan({ book: bookId, span }) })
        } catch (e) {
          json(res, 400, { ok: false, error: String(e?.message ?? e) })
        }
      })

      // 单节微课详情（诊断题 + 正文 + 即时测）。
      route('exact', `${lessonsPrefix}/lesson`, async (req, res) => {
        if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
        try {
          json(res, 200, { ok: true, lesson: getLesson({ book: bookId, id: queryOf(req).get('id') || '' }) })
        } catch (e) {
          json(res, 404, { ok: false, error: String(e?.message ?? e) })
        }
      })

      // 提交一节微课：逐题自评结果 → 完成状态 + 活动事件 + 行为统计。
      route('exact', `${lessonsPrefix}/progress`, async (req, res) => {
        if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
        const body = await readJsonBody(req)
        try {
          const result = finishLesson({
            book: bookId,
            id: body?.id,
            results: body?.results,
            diagnostic: body?.diagnostic,
          })
          json(res, 200, { ok: true, ...result })
        } catch (e) {
          json(res, 400, { ok: false, error: String(e?.message ?? e) })
        }
      })
    }

    // 设置 / 切换路线图跨度（7 天速通 / 21 天稳扎）。
    route('exact', '/dsh-study/api/lessons/roadmap', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const span = Number(body?.span)
      if (!Number.isInteger(span) || ![7, 21].includes(span)) {
        json(res, 400, { ok: false, error: 'span 只能是 7 或 21' })
        return
      }
      try {
        const plan = lessonPlan({ book: String(body?.book || ''), span })
        json(res, 200, { ok: true, roadmap: plan.roadmap })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 词库：四级 / 六级 ────────────────────────────────────────────────
    route('exact', '/dsh-study/api/vocab/books', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, books: listBooks() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/vocab/words', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        const result = listWords({
          book: params.get('book') || 'cet4',
          query: params.get('q') || '',
          letter: params.get('letter') || '',
          status: params.get('status') || '',
          page: params.get('page') || 1,
          pageSize: params.get('pageSize') || 50,
          order: params.get('order') || '',
          seed: params.get('seed') || '',
        })
        json(res, 200, { ok: true, ...result })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/vocab/word', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        const word = getWord(params.get('book') || 'cet4', params.get('w') || '')
        if (!word) { json(res, 404, { ok: false, error: '词库中没有这个词' }); return }
        json(res, 200, { ok: true, word })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/vocab/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, { ok: true, stats: bookStats(params.get('book') || 'cet4') })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/vocab/random', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        const words = randomWords(
          params.get('book') || 'cet4',
          params.get('count') || 20,
          { status: params.get('status') || '' },
        )
        json(res, 200, { ok: true, words })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/vocab/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const book = String(body.book ?? 'cet4')
      const word = String(body.word ?? '')
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      try {
        const progress = updateWordProgress(book, word, patch)
        json(res, 200, { ok: true, progress, stats: bookStats(book) })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 音频缓存清理：POST /api/vocab/audio/prune { book?, accent?, olderThanDays? } ──
    route('exact', '/dsh-study/api/vocab/audio/prune', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const result = audioPrune({
          book: body.book,
          accent: body.accent,
          olderThanDays: body.olderThanDays,
        })
        json(res, 200, { ok: true, ...result, stats: audioStats(body.book || 'cet4') })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 词库发音：首次播放时下载并缓存，之后直接读本地文件 ──────────────
    route('exact', '/dsh-study/api/vocab/audio', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      const book = params.get('book') || 'cet4'
      const word = params.get('w') || ''
      const accent = (params.get('accent') || 'us').toLowerCase()

      let info
      try {
        info = audioFor(book, word)
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
        return
      }
      if (!info) { json(res, 404, { ok: false, error: '音频库中没有这个词' }); return }
      if (!info.accents[accent]) { json(res, 400, { ok: false, error: '发音口音只支持 us / uk' }); return }

      let audio
      try {
        audio = await ensureAudioFile(book, word, accent)
      } catch (e) {
        json(res, 502, { ok: false, error: String(e?.message ?? e) })
        return
      }

      try {
        const stat = fs.statSync(audio.path)
        res.writeHead(200, {
          'content-type': 'audio/mpeg',
          'content-length': stat.size,
          'cache-control': 'public, max-age=604800',
          'x-audio-cache': audio.cached ? 'hit' : 'miss',
        })
        const stream = fs.createReadStream(audio.path)
        stream.on('error', () => { try { res.destroy() } catch {} })
        stream.pipe(res)
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/vocab/audio/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, { ok: true, stats: audioStats(params.get('book') || 'cet4') })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 语法数据库：专题 / 状态 ─────────────────────────────────────────
    route('exact', '/dsh-study/api/grammar/topics', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listGrammarTopics({
            query: params.get('q') || '',
            category: params.get('category') || '',
            level: params.get('level') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/grammar/topic', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const topic = getGrammarTopic(queryOf(req).get('id') || '')
        if (!topic) { json(res, 404, { ok: false, error: '语法专题不存在' }); return }
        json(res, 200, { ok: true, topic })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/grammar/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: grammarCatalog(), stats: grammarStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/grammar/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      try {
        const progress = updateTopicProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: grammarStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 听力数据库：材料 / 状态 / 答题分数 ───────────────────────────────
    route('exact', '/dsh-study/api/listening/materials', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listListeningMaterials({
            query: params.get('q') || '',
            category: params.get('category') || '',
            level: params.get('level') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/listening/material', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const material = getListeningMaterial(queryOf(req).get('id') || '')
        if (!material) { json(res, 404, { ok: false, error: '听力材料不存在' }); return }
        json(res, 200, { ok: true, material })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 听力真人录音：支持 Range，便于浏览器拖动进度 ────────────────────
    route('exact', '/dsh-study/api/listening/audio', async (req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        json(res, 405, { ok: false, error: '用 GET / HEAD' })
        return
      }
      const info = listeningAudioFile(queryOf(req).get('id') || '')
      if (!info) { json(res, 404, { ok: false, error: '这段材料没有真人录音' }); return }

      let stat
      try {
        stat = fs.statSync(info.path)
      } catch {
        json(res, 404, { ok: false, error: '录音文件不存在' })
        return
      }

      const base = {
        'content-type': info.contentType || 'audio/mpeg',
        'accept-ranges': 'bytes',
        'cache-control': 'public, max-age=604800',
      }
      const range = String(req.headers?.range || '')
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range)
        if (!match) {
          res.writeHead(416, { 'content-range': `bytes */${stat.size}` })
          res.end()
          return
        }
        let start = match[1] === '' ? null : Number(match[1])
        let end = match[2] === '' ? null : Number(match[2])
        if (start === null && end === null) {
          res.writeHead(416, { 'content-range': `bytes */${stat.size}` })
          res.end()
          return
        }
        if (start === null) {
          start = Math.max(0, stat.size - end)
          end = stat.size - 1
        } else if (end === null || end >= stat.size) {
          end = stat.size - 1
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
          res.writeHead(416, { 'content-range': `bytes */${stat.size}` })
          res.end()
          return
        }
        res.writeHead(206, {
          ...base,
          'content-length': end - start + 1,
          'content-range': `bytes ${start}-${end}/${stat.size}`,
        })
        if (req.method === 'HEAD') { res.end(); return }
        const stream = fs.createReadStream(info.path, { start, end })
        stream.on('error', () => { try { res.destroy() } catch {} })
        stream.pipe(res)
        return
      }

      res.writeHead(200, { ...base, 'content-length': stat.size })
      if (req.method === 'HEAD') { res.end(); return }
      const stream = fs.createReadStream(info.path)
      stream.on('error', () => { try { res.destroy() } catch {} })
      stream.pipe(res)
    })

    route('exact', '/dsh-study/api/listening/stats', async (req, res) => {      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: listeningCatalog(), stats: listeningStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/listening/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      if (body.score !== undefined) patch.score = body.score
      try {
        const progress = updateListeningProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: listeningStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 听力判分：服务端比对答案、算分并写进度 ──────────────────────────
    route('exact', '/dsh-study/api/listening/grade', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const result = gradeListening(body.id, body.answers)
        json(res, 200, { ok: true, ...result, stats: listeningStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 错题本：三个客观题模块最近一次作答的错题聚合（module 可选过滤） ──
    route('exact', '/dsh-study/api/mistakes', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const moduleKey = queryOf(req).get('module') || ''
      const all = {
        listening: listListeningMistakes(),
        reading: listReadingMistakes(),
        papers: listPaperMistakes(),
      }
      const data = moduleKey && all[moduleKey] ? { [moduleKey]: all[moduleKey] } : all
      json(res, 200, { ok: true, ...data })
    })

    // ── 阅读数据库：文章 / 状态 / 答题分数 ─────────────────────────────
    route('exact', '/dsh-study/api/reading/passages', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listReadingPassages({
            query: params.get('q') || '',
            level: params.get('level') || '',
            type: params.get('type') || '',
            difficulty: params.get('difficulty') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/reading/passage', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const passage = getReadingPassage(queryOf(req).get('id') || '')
        if (!passage) { json(res, 404, { ok: false, error: '阅读文章不存在' }); return }
        json(res, 200, { ok: true, passage })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/reading/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: readingCatalog(), stats: readingStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/reading/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      if (body.score !== undefined) patch.score = body.score
      try {
        const progress = updateReadingProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: readingStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 阅读判分：服务端比对答案、算分并写进度 ──────────────────────────
    route('exact', '/dsh-study/api/reading/grade', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const result = gradeReading(body.id, body.answers)
        json(res, 200, { ok: true, ...result, stats: readingStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 英语套题：整套练习 / 状态 / 答题分数 ───────────────────────────
    route('exact', '/dsh-study/api/papers/list', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listPapers({
            query: params.get('q') || '',
            category: params.get('category') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/papers/paper', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const paper = getPaper(queryOf(req).get('id') || '')
        if (!paper) { json(res, 404, { ok: false, error: '套题不存在' }); return }
        json(res, 200, { ok: true, paper })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/papers/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: papersCatalog(), stats: papersStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/papers/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      if (body.score !== undefined) patch.score = body.score
      if (body.duration !== undefined) patch.duration = body.duration
      try {
        const progress = updatePaperProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: papersStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 套题判分：服务端按「文章id:题目id」比对答案、算分并写进度 ────────
    route('exact', '/dsh-study/api/papers/grade', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const result = gradePaper(body.id, body.answers, { duration: body.duration })
        json(res, 200, { ok: true, ...result, stats: papersStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 英语写作：题目 / 状态 / 草稿 / 自评分 ─────────────────────────
    route('exact', '/dsh-study/api/writing/topics', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listWritingTopics({
            query: params.get('q') || '',
            level: params.get('level') || '',
            type: params.get('type') || '',
            difficulty: params.get('difficulty') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/writing/topic', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const topic = getWritingTopic(queryOf(req).get('id') || '')
        if (!topic) { json(res, 404, { ok: false, error: '写作题目不存在' }); return }
        json(res, 200, { ok: true, topic })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/writing/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: writingCatalog(), stats: writingStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/writing/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      if (body.score !== undefined) patch.score = body.score
      if (body.historyRecord !== undefined && body.historyRecord && typeof body.historyRecord === "object") patch.historyRecord = body.historyRecord
      if (body.words !== undefined) patch.words = body.words
      try {
        const progress = updateWritingProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: writingStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/writing/draft', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const draft = saveWritingDraft(body.id, body.text)
        json(res, 200, { ok: true, draft })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 英语口语：话题卡 / 状态 / 复盘笔记 / 自评分 ───────────────────
    route('exact', '/dsh-study/api/speaking/topics', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listSpeakingTopics({
            query: params.get('q') || '',
            level: params.get('level') || '',
            type: params.get('type') || '',
            difficulty: params.get('difficulty') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/speaking/topic', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const topic = getSpeakingTopic(queryOf(req).get('id') || '')
        if (!topic) { json(res, 404, { ok: false, error: '口语话题不存在' }); return }
        json(res, 200, { ok: true, topic })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/speaking/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: speakingCatalog(), stats: speakingStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/speaking/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      if (body.score !== undefined) patch.score = body.score
      if (body.historyRecord !== undefined && body.historyRecord && typeof body.historyRecord === "object") patch.historyRecord = body.historyRecord
      if (body.words !== undefined) patch.words = body.words
      try {
        const progress = updateSpeakingProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: speakingStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/speaking/note', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const note = saveSpeakingNote(body.id, body.text)
        json(res, 200, { ok: true, note })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 英语翻译：段落 / 状态 / 草稿 / 自评分 ─────────────────────────
    route('exact', '/dsh-study/api/translation/passages', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      try {
        json(res, 200, {
          ok: true,
          ...listTranslationPassages({
            query: params.get('q') || '',
            level: params.get('level') || '',
            type: params.get('type') || '',
            difficulty: params.get('difficulty') || '',
            status: params.get('status') || '',
            page: params.get('page') || 1,
            pageSize: params.get('pageSize') || 100,
          }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/translation/passage', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const passage = getTranslationPassage(queryOf(req).get('id') || '')
        if (!passage) { json(res, 404, { ok: false, error: '翻译段落不存在' }); return }
        json(res, 200, { ok: true, passage })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/translation/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, catalog: translationCatalog(), stats: translationStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/translation/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const patch = {}
      if (body.status !== undefined) patch.status = String(body.status)
      if (body.star !== undefined) patch.star = body.star === true
      if (body.score !== undefined) patch.score = body.score
      if (body.historyRecord !== undefined && body.historyRecord && typeof body.historyRecord === "object") patch.historyRecord = body.historyRecord
      try {
        const progress = updateTranslationProgress(body.id, patch)
        json(res, 200, { ok: true, progress, stats: translationStats() })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/translation/draft', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      try {
        const draft = saveTranslationDraft(body.id, body.text)
        json(res, 200, { ok: true, draft })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 语言数据库：C / C++ / Python / Java / Go / MySQL / HTML / CSS ─────
    registerDbRoutes(route, { prefix: '/dsh-study/api/cdb', db: cdb, label: 'C 语言' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/cppdb', db: cppdb, label: 'C++' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/pydb', db: pydb, label: 'Python' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/javadb', db: javadb, label: 'Java' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/godb', db: godb, label: 'Go' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/mysqldb', db: mysqldb, label: 'MySQL' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/htmldb', db: htmldb, label: 'HTML' })
    registerDbRoutes(route, { prefix: '/dsh-study/api/cssdb', db: cssdb, label: 'CSS' })

    // ── 计算机考研 408：独立只读知识库 API（数据经 normalize 统一模型）──
    route('exact', '/dsh-study/api/exam408/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      json(res, 200, { ok: true, stats: exam408.stats() })
    })
    route('exact', '/dsh-study/api/exam408/courses', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      json(res, 200, { ok: true, courses: exam408.listCourses() })
    })
    route('exact', '/dsh-study/api/exam408/chapters', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      json(res, 200, { ok: true, chapters: exam408.listChapters({ course: params.get('course') || '', query: params.get('q') || '' }) })
    })
    route('exact', '/dsh-study/api/exam408/chapter', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const chapter = exam408.getChapter(queryOf(req).get('id') || '')
      if (!chapter) { json(res, 404, { ok: false, error: '章节正文尚未录入或章节不存在' }); return }
      json(res, 200, { ok: true, chapter })
    })
    route('exact', '/dsh-study/api/exam408/knowledge', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const knowledge = exam408.getKnowledge(queryOf(req).get('id') || '')
      if (!knowledge) { json(res, 404, { ok: false, error: '知识点正文尚未录入或知识点不存在' }); return }
      json(res, 200, { ok: true, knowledge })
    })
    route('exact', '/dsh-study/api/exam408/questions', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      json(res, 200, { ok: true, ...exam408.listQuestions({ query: params.get('q') || '', type: params.get('type') || '', chapter: params.get('chapter') || '', page: params.get('page') || 1, pageSize: params.get('pageSize') || 20 }) })
    })
    route('exact', '/dsh-study/api/exam408/question', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const question = exam408.getQuestion(queryOf(req).get('id') || '')
      if (!question) { json(res, 404, { ok: false, error: '题目不存在' }); return }
      json(res, 200, { ok: true, question })
    })
    route('exact', '/dsh-study/api/exam408/search', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      json(res, 200, { ok: true, ...exam408.search(params.get('q') || '', { page: params.get('page') || 1, pageSize: params.get('pageSize') || 20 }) })
    })
    route('exact', '/dsh-study/api/exam408/papers', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      json(res, 200, { ok: true, ...exam408.listPapers() })
    })

    // ── 408 学习进度与错题记录：写入用户 DSH_HOME/study ────────────────
    route('exact', '/dsh-study/api/exam408/progress', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try { json(res, 200, { ok: true, ...exam408Progress.getProgress() }) }
      catch (e) { json(res, 500, { ok: false, error: String(e?.message ?? e) }) }
    })
    route('exact', '/dsh-study/api/exam408/progress/knowledge', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      try { const body = await readJsonBody(req); json(res, 200, { ok: true, item: exam408Progress.setKnowledgeStatus(body.id, body.status) }) }
      catch (e) { json(res, 400, { ok: false, error: String(e?.message ?? e) }) }
    })
    route('exact', '/dsh-study/api/exam408/progress/attempt', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      try { const body = await readJsonBody(req); json(res, 200, { ok: true, ...exam408Progress.recordAttempt(body) }) }
      catch (e) { json(res, 400, { ok: false, error: String(e?.message ?? e) }) }
    })
    route('exact', '/dsh-study/api/exam408/progress/position', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      try { const body = await readJsonBody(req); json(res, 200, { ok: true, position: exam408Progress.saveLastPosition(body) }) }
      catch (e) { json(res, 400, { ok: false, error: String(e?.message ?? e) }) }
    })
    route('exact', '/dsh-study/api/exam408/mistakes', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      json(res, 200, { ok: true, mistakes: exam408Progress.listMistakes({ includeResolved: queryOf(req).get('all') === '1' }) })
    })
    route('exact', '/dsh-study/api/exam408/mistakes/resolve', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      try { const body = await readJsonBody(req); json(res, 200, { ok: true, mistake: exam408Progress.resolveMistake(body.question_id, body.resolved !== false) }) }
      catch (e) { json(res, 400, { ok: false, error: String(e?.message ?? e) }) }
    })

    // ── 高等数学知识库 ───────────────────────────────────────────────────
    route('exact', '/dsh-study/api/mathdb/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, stats: mathStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/mathdb/chapters', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, {
          ok: true,
          chapters: listMathChapters({ query: queryOf(req).get('q') || '' }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/mathdb/chapter', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const chapter = getMathChapter(queryOf(req).get('id') || '')
        if (!chapter) { json(res, 404, { ok: false, error: '章节不存在' }); return }
        json(res, 200, { ok: true, chapter })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    registerProblemBankRoutes(route, { prefix: '/dsh-study/api/mathdb', bank: mathProblemBank })

    route('exact', '/dsh-study/api/mathdb/exercises', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const params = queryOf(req)
        const exercises = listMathExercises({
          chapter: params.get('chapter') || '',
          query: params.get('q') || '',
          level: params.get('level') || '',
          limit: params.get('limit') || 0,
        })
        json(res, 200, { ok: true, total: exercises.length, exercises })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 线性代数知识库 ───────────────────────────────────────────────────
    route('exact', '/dsh-study/api/lineardb/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, stats: linearStats() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/lineardb/chapters', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, {
          ok: true,
          chapters: listLinearChapters({ query: queryOf(req).get('q') || '' }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/lineardb/chapter', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const chapter = getLinearChapter(queryOf(req).get('id') || '')
        if (!chapter) { json(res, 404, { ok: false, error: '章节不存在' }); return }
        json(res, 200, { ok: true, chapter })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    registerProblemBankRoutes(route, { prefix: '/dsh-study/api/lineardb', bank: linearProblemBank })

    route('exact', '/dsh-study/api/lineardb/exercises', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const params = queryOf(req)
        const exercises = listLinearExercises({
          chapter: params.get('chapter') || '',
          query: params.get('q') || '',
          level: params.get('level') || '',
          limit: params.get('limit') || 0,
        })
        json(res, 200, { ok: true, total: exercises.length, exercises })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 习概知识库 ───────────────────────────────────────────────────────
    route('exact', '/dsh-study/api/politicsdb/stats', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, { ok: true, stats: politicsStats(), sources: politicsSources() })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/politicsdb/chapters', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        json(res, 200, {
          ok: true,
          chapters: listPoliticsChapters({ query: queryOf(req).get('q') || '' }),
        })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/politicsdb/chapter', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const chapter = getPoliticsChapter(queryOf(req).get('id') || '')
        if (!chapter) { json(res, 404, { ok: false, error: '章节不存在' }); return }
        json(res, 200, { ok: true, chapter })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    route('exact', '/dsh-study/api/politicsdb/exercises', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      try {
        const params = queryOf(req)
        const exercises = listPoliticsExercises({
          chapter: params.get('chapter') || '',
          query: params.get('q') || '',
          level: params.get('level') || '',
          limit: params.get('limit') || 0,
        })
        json(res, 200, { ok: true, total: exercises.length, exercises })
      } catch (e) {
        json(res, 500, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 科目概览：模块 + 任务勾选 + 笔记数量 ────────────────────────────
    route('exact', '/dsh-study/api/overview', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const cfg = readConfig()
      const subjectId = queryOf(req).get('subject') || cfg.defaultSubject
      const subject = getSubject(subjectId)
      if (!subject) { json(res, 404, { ok: false, error: '科目不存在：' + subjectId }); return }

      const allProgress = readProgressAll()
      let totalNotes = 0
      let totalTasks = 0
      let totalDone = 0
      const modules = subject.modules.map((module) => {
        const noteCount = countNotes(cfg, subject.id, module.id)
        const summary = progressSummary(subject.id, module.id, allProgress)
        totalNotes += noteCount
        totalTasks += summary.total
        totalDone += summary.done
        return {
          id: module.id,
          name: module.name,
          short: module.short,
          intro: module.intro,
          goals: module.goals,
          tasks: module.tasks.map((task) => ({ ...task, done: summary.checked[task.id] === true })),
          noteCount,
          progress: { done: summary.done, total: summary.total },
        }
      })

      json(res, 200, {
        ok: true,
        subject: {
          id: subject.id,
          name: subject.name,
          badge: subject.badge,
          description: subject.description,
        },
        modules,
        totals: { notes: totalNotes, tasks: totalTasks, done: totalDone },
        updatedAt: todayIso(),
      })
    })

    // ── 笔记列表 / 内容 ─────────────────────────────────────────────────
    route('exact', '/dsh-study/api/notes', async (req, res) => {
      if (req.method !== 'GET') { json(res, 405, { ok: false, error: '用 GET' }); return }
      const params = queryOf(req)
      const subjectId = params.get('subject') || readConfig().defaultSubject
      const moduleId = params.get('module') || ''
      if (!getModule(subjectId, moduleId)) {
        json(res, 400, { ok: false, error: '科目或模块不存在' })
        return
      }
      // 绝对路径只在服务端和 CLI 使用，不通过 HTTP 回传。
      const { dir: _dir, ...result } = listNotes(readConfig(), subjectId, moduleId)
      json(res, 200, { ok: true, ...result })
    })

    route('exact', '/dsh-study/api/note', async (req, res) => {
      const params = queryOf(req)
      if (req.method === 'GET') {
        const subjectId = params.get('subject') || readConfig().defaultSubject
        const moduleId = params.get('module') || ''
        const name = params.get('name') || ''
        try {
          const note = readNote(readConfig(), subjectId, moduleId, name)
          json(res, 200, { ok: true, note })
        } catch (e) {
          json(res, 400, { ok: false, error: String(e?.message ?? e) })
        }
        return
      }

      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 GET / POST' }); return }
      const body = await readJsonBody(req)
      const subjectId = String(body.subject ?? params.get('subject') ?? readConfig().defaultSubject)
      const moduleId = String(body.module ?? params.get('module') ?? '')
      const title = String(body.title ?? '').trim().slice(0, 120)
      const content = String(body.content ?? '')
      const name = String(body.name ?? '').trim()
      const expectedUpdatedAt = String(body.updatedAt ?? '').trim()
      try {
        const note = saveNote(readConfig(), subjectId, moduleId, { title, content, name, expectedUpdatedAt })
        json(res, 200, { ok: true, note })
      } catch (e) {
        const status = e?.code === 'NOTE_CONFLICT' ? 409 : 400
        json(res, status, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 任务勾选 ─────────────────────────────────────────────────────────
    route('exact', '/dsh-study/api/progress', async (req, res) => {
      if (req.method !== 'POST') { json(res, 405, { ok: false, error: '用 POST' }); return }
      const body = await readJsonBody(req)
      const subjectId = String(body.subject ?? readConfig().defaultSubject)
      const moduleId = String(body.module ?? '')
      const taskId = String(body.task ?? '')
      const done = body.done !== false
      try {
        const checked = setProgress(subjectId, moduleId, taskId, done)
        json(res, 200, { ok: true, progress: checked })
      } catch (e) {
        json(res, 400, { ok: false, error: String(e?.message ?? e) })
      }
    })

    // ── 竞赛模块（由 dsh-question 合并）：刷题任务、学习笔记本、自刷笔记 ──
    registerCompetition(ctx)

    ctx.effect(() => () => {
      for (const dispose of disposers) { try { dispose() } catch {} }
    })

    try {
      console.log('[dsh-study] 学习面板已挂载：侧边栏「智能学习」/ 设置 →「学习」')
    } catch {}
  },
}
