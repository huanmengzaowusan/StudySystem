# 目录结构

> 由 StudySystem README 拆分整理，内容与原 README 保持一致。

## 目录结构

```
dsh-study/
  package.json          DSH 插件清单（bundle patch + client slots）
  index.js              宿主半边：/dsh-study/api + /dsh-question/api 路由挂载 + 信任栅栏
  client.js             客户端构建产物（宿主加载入口；由 client/ 源码经 npm run build 打包生成，不要手改）
  client/               客户端源码：react.js（React 运行时）、shared.js（请求 / 样式 / 播放等共享设施）、course-reader.js（通用课程阅读器：408 同款「筛选器 + 大字阅读区 + ←/→/↑/↓/Esc」UI，编程语言 / 数学 / 政治共用）、competition.js（竞赛刷题 IDE）、computer.js（八套语言知识库面板）、exam408.js（考研 408 阅读与练习界面）、math-text.js（数学公式渲染）、math.js / politics.js、settings.js、英语八个模块（vocabulary / grammar / listening / reading / papers / writing / speaking / translation）、app.js（导航 / 仪表盘 / 今日学习 / 设置页 / 插件入口）
  eslint.config.js      ESLint 检查配置（npm run lint）
  cordis.patch.yml      挂载声明
  icon.svg              侧边栏图标
  lib/
    core/
      http.js           JSON 响应 / 请求体 / 查询串 / 信任栅栏
      subjects.js       科目注册表（扩展点）
      store.js          笔记与任务进度存储
      config.js         配置读写
      paths.js          数据目录解析
      fsx.js            原子写与目录检查
      activity.js       学习活动时长统计
      daily.js          今日学习队列、复习间隔（box / dueAt）、错题库（错误类型 / 变式题重做）与按日行为统计
      lessons.js        章节微课：11 本书统一注册、诊断题 / 即时测生成、完成进度与 7 / 21 天路线图
      exercisebank.js   独立习题库引擎（章节 / 难度 / 题型 / 状态筛选与做题进度）
    english/
      vocab.js          四 / 六级词库服务与单词进度
      audio.js          发音 URL 构建、按需下载与本地缓存
      grammar.js        英语语法数据库服务（专题 / 筛选 / 学习进度）
      listening.js      英语听力数据库服务（材料 / 筛选 / 状态 / 答题分数 / 真人录音元数据与文件定位）
      reading.js        英语阅读数据库服务（文章 / 等级 / 难度 / 题型 / 筛选 / 状态与答题分数）
      papers.js         英语套题服务（整卷 / 写作 / 阅读 / 翻译 / 计时得分 / 本地真题导入）
      writing.js        英语写作服务（题目 / 筛选 / 状态 / 自评分 / 词数 / 草稿）
      translation.js    英语翻译服务（段落 / 筛选 / 状态 / 自评分 / 草稿与字数）
    math/
      mathdb.js         高等数学知识库服务（12 章 / 48 节：要点 / 公式 / 例题 / 练习 / 易错点，含练习筛选）
      lineardb.js       线性代数知识库服务（6 章 / 30 节：知识框架 / 考点 / 知识点 / 公式 / 例题 / 练习 / 易错点，含练习筛选）
    computer/
      cdb.js            C / C++ / Python / Java / Go 数据库服务（章节 / 题目 / 速查 / 题目进度）
    politics/
      politicsdb.js     习概知识库服务（导论 + 17 章 / 62 个专题：知识框架 / 考点 / 要点 / 核心表述 / 材料分析 / 课后思考 / 易错点，含筛选）
    competition/        竞赛模块（合并自 dsh-question）
      host.js           宿主路由 + 任务编排 + 信任栅栏
      config.js         竞赛设置读写
      jobs.js           任务状态存储
      notebook.js       学习笔记本（网站 → 难度 → 条目）
      sites.js          刷题网站识别与默认分级
      languages.js      语言映射（C++17/20/23、Python 3、Java）
      verify.js         编译 / 样例校验
      bank.js           刷题工作台题库（洛谷 / 蓝桥直连官方接口 + 缓存读写，蓝桥 oj.content 题面解析，样例解析兼容多种排版，配图 URL 白名单校验）
      judge.js          本地评测内核（编译/运行两段式，多语言、自定义 stdin 自测 runCustomCode）
      submissions.js    提交历史存储（按站点/题目归档 + 汇总统计，原子写 + 文件锁）
      selfnotes.js      自刷笔记目录浏览
      paths.js          ~/.dsh/question-* 数据目录解析
    exam408/            考研 408 服务层
      normalize.js      数据归一化（题干 / 选项 / 解析 / 推导字段差异兼容）
      db.js             章节加载与内存缓存（normalizeChapter 统一模型）
      progress.js       学习进度（知识点状态 / 作答 / 错题 / 阅读位置，文件锁 + 原子写）
      schema.js         数据契约校验
      assessment-core.js 试卷与评分核心
    browser/
      cdp-browser.js    CDP 驱动本机 Chrome / Edge 的登录窗口
      site-login.js     站点登录态管理（LOGIN_SITES 注册表、登录检测、Cookie 抓取落盘）
    data/
      cet4.json         四级词库（5546 词，ECDICT zk / gk / cet4 标签合并的大纲口径）
      cet6.json         六级词库（5905 词，含四级基础）
      cet4-audio.json   四级音频索引（5546 词）
      cet6-audio.json   六级音频索引（5905 词）
      grammar.json      英语语法（9 个分类 / 77 个专题）
      listening.json    英语听力（7 个分类 / 27 段材料，含 3 段 VOA 真人原声）
      reading.json      英语阅读（18 篇文章 / 72 道阅读理解题，四级 / 六级 / 考研各 6 篇）
      papers.json       英语套题（14 套原创模拟整卷，每套写作 + 3 篇阅读 12 题 + 翻译）
      writing.json      英语写作（13 道四级 / 六级 / 考研题，含提纲 / 模板 / 范文 / 句型 / 自查清单）
      translation.json  英语翻译（13 篇原创模拟段落，含参考译文 / 逐句拆解 / 短语 / 句式 / 易错点）
      speaking.json     英语口语（12 张话题卡：六类场景 × 三级难度，含表达框架 / 示范回答 / 句型 / 自查清单）
      c-basics.json     C 语言系统学习（19 章 / 65 节 / 260 条知识点 / 130 道练习）
      c-problems.json   C 语言题目（228 题，含参考代码与解析）
      c-library.json    C 标准库速查（12 个头文件 / 95 个条目）
      cpp-basics.json   C++ 系统学习（13 章 / 39 节 / 156 条知识点 / 78 道练习）
      cpp-problems.json C++ 题目（24 题，含参考代码与解析）
      cpp-library.json  C++ 标准库速查（8 个头文件 / 48 个条目）
      py-basics.json    Python 系统学习（13 章 / 39 节 / 156 条知识点 / 78 道练习）
      py-problems.json  Python 题目（24 题，含参考代码与解析）
      py-library.json   Python 标准库速查（8 个模块 / 48 个条目）
      java-basics.json   Java 系统学习（13 章 / 39 节 / 156 条知识点 / 78 道练习）
      java-problems.json Java 题目（24 题，含参考代码与解析）
      java-library.json  Java 标准库速查（8 个分类 / 48 个条目）
      go-basics.json     Go 系统学习（13 章 / 39 节 / 156 条知识点 / 78 道练习）
      go-problems.json   Go 题目（24 题，含参考代码与解析）
      go-library.json    Go 标准库速查（8 个分类 / 48 个条目）
      mysql-basics.json  MySQL 系统学习（12 章 / 36 节 / 144 条知识点 / 72 道练习）
      mysql-problems.json MySQL SQL 练习（24 题，每题一个知识点，含参考 SQL 与解析）
      mysql-library.json MySQL 语法速查（8 个分类 / 48 个条目）
      html-basics.json   HTML 系统学习（12 章 / 36 节 / 144 条知识点 / 72 道练习）
      html-problems.json HTML 练习（24 题，每题一个知识点，含参考代码与解析）
      html-library.json  HTML 标签与属性速查（8 个分类 / 48 个条目）
      css-basics.json    CSS 系统学习（12 章 / 36 节 / 144 条知识点 / 72 道练习）
      css-problems.json  CSS 练习（24 题，每题一个知识点，含参考代码与解析）
      css-library.json   CSS 属性与规则速查（8 个分类 / 48 个条目）
      math-basics.json   高等数学系统学习（12 章 / 48 节 / 192 条知识点 / 144 道练习 + 144 道教材参考题，含知识框架 / 考点 / 知识点 / 公式 / 例题 / 易错点）
      linear-algebra.json 线性代数系统学习（6 章 / 30 节 / 90 道练习 + 90 道教材参考题，含知识框架 / 考点 / 知识点 / 公式 / 例题 / 易错点）
      politics.json     习概系统学习（导论 + 17 章 / 62 个专题 / 187 条核心表述 / 124 道课后思考，含知识框架 / 考点 / 核心表述 / 材料分析 / 易错点）
      exam408/          考研 408（curriculum.json 四门课目录 + DS/CO/OS/NW 共 20 个章节 JSON，每个含知识点 / 例题 / 练习 / 学习目标 / 考点）
      exam408/assessment/  408 样卷与评分细则
      exam408/outlines/    CO / OS / NW 概念内容包（tools/build-exam408-outlines.mjs 的生成源）
    media/
      listening/
        voa-lesson-1.mp3  VOA Learning English 真人原声（Public Domain）
        voa-lesson-2.mp3
        voa-lesson-3.mp3
  tools/
    study.mjs           AI / 终端命令行（科目 / 笔记 / 词库 / 音频 / 语法 / 听力 / 阅读 / 套题 / 写作 / 翻译 / 高等数学 / 线性代数 / 习概 / C / C++ / Python / Java / Go / MySQL / HTML / CSS 数据库）
    question.mjs        AI / 终端命令行（竞赛：detect / record / list / show）
    build-client.mjs    由 client/ 源码打包生成 client.js
    build-audio-index.mjs  从词库生成音频索引
    build-exam408-outlines.mjs  合并 408 概念内容包，产出章节 JSON
    p1-expand-c.mjs     把 tools/p1-fragments/ 的 C 课程片段合并进 lib/data/c-basics.json
    p1-fragments/       C 课程增量片段（c-<chapterId>.json）
  test/
    activity.test.mjs     学习活动时长统计测试
    daily.test.mjs        今日学习（队列 / 作答 / 复习间隔 / 错题回退）测试
    lessons.test.mjs      章节微课（生成 / 进度 / 路线图 / 宿主路由）测试
    base.test.mjs         词汇等基础库的历史 / 错题 / 音频清理测试
    speaking.test.mjs     口语模块（数据结构 / 进度 / 复盘笔记 / 宿主路由 / 前端面板）测试
    site-login.test.mjs   站点登录（LOGIN_SITES / Cookie 检测）测试
    content-density.test.mjs 章节框架 / 考点 / 知识点数量与前端密度测试
    p0.test.mjs           科目 / 笔记 / 词库等单元测试
    security.test.mjs     信任栅栏与请求头安全测试
    sites.test.mjs        刷题网站识别测试
    competition.test.mjs  竞赛模块测试
    bank.test.mjs         刷题工作台测试（题库缓存 / 洛谷与蓝桥直连 / oj.content 解析 / 本地评测 / 自测 / 交卷 / 提交历史 / IDE 分词 / 配图代理 / AI 补样例）
    exam408.test.mjs      考研 408 宿主路由、进度与错题本集成测试
    exam408-content.test.mjs 考研 408 数据契约与内容完整性测试
    exam408-progress.test.mjs 考研 408 进度存储测试
    cdb.test.mjs          C 语言数据库、接口与客户端注册测试
    cppdb.test.mjs        C++ 数据库、接口与客户端注册测试
    pydb.test.mjs         Python 数据库、接口与客户端注册测试
    javadb.test.mjs       Java 数据库、接口与客户端注册测试
    godb.test.mjs         Go 数据库、接口与客户端注册测试
    mysqldb.test.mjs      MySQL 数据库、知识点筛选、命令行、接口与客户端注册测试
    html.test.mjs         HTML 数据库、知识点筛选、命令行、接口与客户端注册测试
    css.test.mjs          CSS 数据库、知识点筛选、命令行、接口与客户端注册测试
    grammar.test.mjs      语法数据库、筛选、进度与接口测试
    listening.test.mjs    听力数据库、筛选、分数、进度、真人录音与 Range 接口测试
    reading.test.mjs      阅读数据库、等级 / 难度 / 题型筛选、分数、进度、命令行与接口测试
    papers.test.mjs       套题库、分类筛选、整卷分数与用时、本地导入、命令行与接口测试
    writing.test.mjs      写作库数据、筛选搜索、分数与词数、草稿、命令行、接口与客户端渲染测试
    translation.test.mjs  翻译库数据、筛选搜索、分数与草稿、命令行、接口与客户端渲染测试
    mathdb.test.mjs       高等数学知识库、搜索、命令行、接口与客户端注册测试
    lineardb.test.mjs     线性代数知识库、搜索、命令行、接口与客户端注册测试
    exercisebank.test.mjs 数学独立习题库、筛选、做题进度与命令行测试
    politicsdb.test.mjs   习概知识库、搜索、命令行、接口、客户端注册与科目顺序测试
```

