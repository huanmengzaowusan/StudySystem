/**
 * dsh-study —— 客户端源码入口（构建产物是根目录 client.js，运行 npm run build 生成）
 *
 * 各功能模块：
 *   - shared.js：共享基础设施：请求 / 复制 / 时间与状态工具、全局样式、音频播放兜底
 *   - competition.js：竞赛刷题（dsh-question）：AI 刷题 IDE / 题库 / 学习笔记 / 自刷笔记 / 错题本
 *   - settings.js：设置页「学习」分组
 *   - computer.js：计算机知识库：C / C++ / Python / Java / Go / MySQL / HTML / CSS 八套面板与课程学习
 *   - math-text.js：数学公式与矩阵渲染组件、通用分页器
 *   - math.js：高等数学 / 线性代数面板
 *   - politics.js：习概面板
 *   - vocabulary.js：英语词汇（四 / 六级背单词）
 *   - grammar.js：英语语法库
 *   - listening.js：英语听力库
 *   - reading.js：英语阅读库
 *   - papers.js：英语套题库
 *   - writing.js：英语写作库
 *   - speaking.js：英语口语工作台
 *   - translation.js：英语翻译库
 *   - app.js：应用外壳：导航 / 首页 / 学习记录仪表盘 / 今日学习 / 错题回顾 / 全局设置 / 插件入口
 */
export { apply } from './app.js'
export { inject } from './app.js'
export { __test } from './app.js'
export { StudyIcon } from './app.js'
export { StudySettings } from './settings.js'
export { StudyPanel } from './app.js'
export { VocabularyPanel } from './vocabulary.js'
export { GrammarPanel } from './grammar.js'
export { ListeningPanel } from './listening.js'
export { SpeakingPanel } from './speaking.js'
export { ReadingPanel } from './reading.js'
export { PapersPanel } from './papers.js'
export { WritingPanel } from './writing.js'
export { TranslationPanel } from './translation.js'
export { CLanguagePanel } from './computer.js'
export { CppLanguagePanel } from './computer.js'
export { PyLanguagePanel } from './computer.js'
export { JavaLanguagePanel } from './computer.js'
export { GoLanguagePanel } from './computer.js'
export { MysqlLanguagePanel } from './computer.js'
export { HtmlLanguagePanel } from './computer.js'
export { CssLanguagePanel } from './computer.js'
export { MathPanel } from './math.js'
export { LinearAlgebraPanel } from './math.js'
export { Exam408Panel } from './exam408.js'
export { XiGaiPanel } from './politics.js'
export { QuestionSection } from './competition.js'
export { BankPage } from './competition.js'
export { NotebookPage } from './competition.js'
export { latexToPlain, helpSegments, blankLineCaretCol } from './competition.js'
export { bankStatementClean, bankStatementSegments } from './competition.js'
export { codeFramework, IDE_FRAMEWORKS } from './competition.js'
export { createCodeHistory } from './competition.js'
