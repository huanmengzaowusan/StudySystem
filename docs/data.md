# 数据目录

> 由 StudySystem README 拆分整理，内容与原 README 保持一致。

## 数据目录

```
~/.dsh/study/
  config.json            默认科目、每日目标、笔记目录、模型路由
  progress.json          任务勾选进度
  vocab-progress.json    单词学习状态与收藏（键：cet4:abandon）
  grammar-progress.json  语法专题状态与收藏（键：present-perfect）
  listening-progress.json 听力材料状态、收藏、答题次数与最近分数（键：short-library）
  reading-progress.json   阅读文章状态、收藏、答题次数与最近分数（键：cet4-library）
  papers-progress.json    套题状态、收藏、答题次数、最近 / 最好分数与用时（键：cet4-set-a）
  papers-custom.json      用户导入的自定义套题（可选，不存在时只使用内置套题）
  writing-progress.json   写作题状态、收藏、自评分、词数与作答次数（键：cet4-time-management）
  writing-drafts.json     写作草稿正文（键：cet4-time-management，切换题目时自动保存）
  translation-progress.json 翻译状态、收藏、自评分与作答次数（键：cet4-tea-culture）
  translation-drafts.json 翻译草稿正文（键：cet4-tea-culture，切换段落时自动保存）
  speaking-progress.json  口语话题状态与收藏（键：speaking-self-intro）
  speaking-notes.json     口语复盘笔记（键：speaking-self-intro，含词数与更新时间）
  c-progress.json        C 语言题目状态与收藏（键：p-bubble）
  cpp-progress.json      C++ 题目状态与收藏（键：cpp-hello）
  py-progress.json       Python 题目状态与收藏（键：py-hello）
  java-progress.json     Java 题目状态与收藏（键：java-hello）
  go-progress.json       Go 题目状态与收藏（键：go-hello）
  mysql-progress.json    MySQL 题目状态与收藏（键：my-version）
  html-progress.json     HTML 练习状态与收藏（键：html-skeleton）
  css-progress.json      CSS 练习状态与收藏（键：css-flex-center）
  activity.jsonl         学习活动事件流（任务 / 笔记 / 练习 / 答题，超过 4MB 轮转为 .1）
  activity-time.json     每日学习时长聚合与最近学习位置（首页 / 学习记录页的今日目标、连续天数、趋势图、热力图）
  daily-progress.json    今日学习：按日作答统计、复习间隔（box / dueAt / lapses）与错题库（errorType / count / resolvedAt）
  lesson-progress.json   章节微课：每节完成状态与即时测自评结果（results / diagnostic）、7 / 21 天路线图（span / startedAt）
  exam408-progress.json  考研 408：知识点学习状态、例题练习作答、错题本与上次阅读位置
  audio/
    cet4/
      us/abandon.mp3     美音缓存
      uk/abandon.mp3     英音缓存
    cet6/
      us/...
  notebooks/
    math/                科目 id
      higher-math/       模块 id
        2026-11-19-极限.md
    english/             科目 id
      vocabulary/        模块 id
        2026-11-18-四级高频词.md
```

笔记根目录可以在「设置 → 学习」里改成任意绝对路径。

