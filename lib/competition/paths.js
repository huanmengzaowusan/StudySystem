import os from 'node:os'
import path from 'node:path'

/**
 * 路径解析：question-* 的所有数据（配置 / 笔记本 / 任务 / 工作目录 / 会话状态）
 * 都放在 DSH home（DSH_HOME，默认 ~/.dsh）下。
 * DSH_HOME 同时用于探测 DSH 的会话文件（sessions/）。
 */
export const HOME = process.env.USERPROFILE || process.env.HOME || os.homedir()
export const DSH_HOME = process.env.DSH_HOME || path.join(HOME, '.dsh')

export const configPath = path.join(DSH_HOME, 'question.config.json')
export const notebookRootDefault = path.join(DSH_HOME, 'question-notebooks')
export const workDir = path.join(DSH_HOME, 'question-work')
export const jobsDir = path.join(DSH_HOME, 'question-jobs')
export const sessionPath = path.join(DSH_HOME, 'question-session.json')
