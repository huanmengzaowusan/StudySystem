import os from 'node:os'
import path from 'node:path'

/**
 * 所有学习数据都放在 DSH home 下的 study/ 里：
 *
 *   ~/.dsh/study/
 *     config.json      插件配置（默认科目、数据目录、模型路由、每日目标）
 *     progress.json    任务勾选进度
 *     notebooks/
 *       english/       科目 id
 *         vocabulary/  模块 id
 *           2026-11-18-词表.md
 *
 * DSH_HOME 可由环境变量覆盖（默认 ~/.dsh），测试也靠它隔离数据。
 */
export const HOME = process.env.USERPROFILE || process.env.HOME || os.homedir()
export const DSH_HOME = process.env.DSH_HOME || path.join(HOME, '.dsh')

export const studyRoot = path.join(DSH_HOME, 'study')
export const configPath = path.join(studyRoot, 'config.json')
export const progressPath = path.join(studyRoot, 'progress.json')
export const vocabProgressPath = path.join(studyRoot, 'vocab-progress.json')
export const grammarProgressPath = path.join(studyRoot, 'grammar-progress.json')
export const listeningProgressPath = path.join(studyRoot, 'listening-progress.json')
export const readingProgressPath = path.join(studyRoot, 'reading-progress.json')
export const papersProgressPath = path.join(studyRoot, 'papers-progress.json')
export const papersCustomPath = path.join(studyRoot, 'papers-custom.json')
export const writingProgressPath = path.join(studyRoot, 'writing-progress.json')
export const writingDraftsPath = path.join(studyRoot, 'writing-drafts.json')
export const speakingProgressPath = path.join(studyRoot, 'speaking-progress.json')
export const speakingNotesPath = path.join(studyRoot, 'speaking-notes.json')
export const translationProgressPath = path.join(studyRoot, 'translation-progress.json')
export const translationDraftsPath = path.join(studyRoot, 'translation-drafts.json')
export const cProgressPath = path.join(studyRoot, 'c-progress.json')
export const cppProgressPath = path.join(studyRoot, 'cpp-progress.json')
export const pyProgressPath = path.join(studyRoot, 'py-progress.json')
export const javaProgressPath = path.join(studyRoot, 'java-progress.json')
export const goProgressPath = path.join(studyRoot, 'go-progress.json')
export const mysqlProgressPath = path.join(studyRoot, 'mysql-progress.json')
export const htmlProgressPath = path.join(studyRoot, 'html-progress.json')
export const cssProgressPath = path.join(studyRoot, 'css-progress.json')
export const mathProblemProgressPath = path.join(studyRoot, 'math-problem-progress.json')
export const linearProblemProgressPath = path.join(studyRoot, 'linear-problem-progress.json')
// 学习活动：事件流（JSONL）与每日时长聚合（JSON）。
export const activityPath = path.join(studyRoot, 'activity.jsonl')
export const activityTimePath = path.join(studyRoot, 'activity-time.json')
// 今日学习：复习队列的到期时间与按日行为统计。
export const dailyProgressPath = path.join(studyRoot, 'daily-progress.json')
// 章节微课：每节的学习进度与 7 / 21 天路线图。
export const lessonProgressPath = path.join(studyRoot, 'lesson-progress.json')
export const audioRoot = path.join(studyRoot, 'audio')
export const notebooksRootDefault = path.join(studyRoot, 'notebooks')
