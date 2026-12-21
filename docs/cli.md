# AI / 命令行入口

> 由 StudySystem README 拆分整理，内容与原 README 保持一致。

## AI / 命令行入口

`tools/study.mjs` 是为 agent 准备的数据入口，宿主和 CLI 共用同一套存储与文件锁：

```bash
# 查看科目与模块
node tools/study.mjs subjects

# 查看某科目的模块任务与进度
node tools/study.mjs overview --subject english

# 笔记
node tools/study.mjs list --subject english --module vocabulary
node tools/study.mjs show --subject english --module vocabulary --name "2026-11-18-四级高频词.md"
node tools/study.mjs save --subject english --module vocabulary --title "四级高频词" --file note.md

# 任务勾选 / 取消
node tools/study.mjs progress --subject english --module vocabulary --task vocab-daily --done
node tools/study.mjs progress --subject english --module vocabulary --task vocab-daily --undo

# 词库
node tools/study.mjs vocab-books
node tools/study.mjs vocab-list --book cet4 --q abandon
node tools/study.mjs vocab-list --book cet4 --letter A --status new --page 1
node tools/study.mjs vocab-list --book cet4 --order asc --page 1
node tools/study.mjs vocab-list --book cet4 --order random --seed demo --page 1
node tools/study.mjs vocab-word --book cet4 --word abandon
node tools/study.mjs vocab-mark --book cet4 --word abandon --status learning --star
node tools/study.mjs vocab-random --book cet6 --count 20 --status new

# 音频：查看 URL、下载单个词、统计缓存、批量预下载
node tools/study.mjs vocab-audio --book cet4 --word abandon
node tools/study.mjs vocab-audio --book cet4 --word abandon --accent uk --download
node tools/study.mjs vocab-audio-stats --book all
node tools/study.mjs vocab-audio-fetch --book cet4 --accent both --concurrency 8
node tools/study.mjs vocab-audio-fetch --book cet4 --accent us --limit 20
```

批量预下载会跳过已缓存文件，只下载缺失的音频；`--limit` 可用于小批量试跑，`--concurrency` 默认 6、最大 16。

C 语言数据库也提供命令行入口：

```bash
# 总览
node tools/study.mjs c-stats

# 系统学习
node tools/study.mjs c-chapters --q 指针
node tools/study.mjs c-chapter --id pointers

# 题目
node tools/study.mjs c-problems --difficulty 简单 --page 1
node tools/study.mjs c-problems --q 排序
node tools/study.mjs c-problems --knowledge linkedlist
node tools/study.mjs c-problem --id p-bubble

# 题目进度
node tools/study.mjs c-progress --id p-bubble --status done --star
node tools/study.mjs c-progress --id p-bubble --status todo --unstar

# 库函数
node tools/study.mjs c-functions --header stdio
node tools/study.mjs c-functions --q printf
node tools/study.mjs c-function --name printf --header stdio
```

C++ 数据库同样提供命令行入口：

```bash
# 总览
node tools/study.mjs cpp-stats

# 系统学习
node tools/study.mjs cpp-chapters --q 类
node tools/study.mjs cpp-chapter --id classes

# 题目
node tools/study.mjs cpp-problems --difficulty 中等 --page 1
node tools/study.mjs cpp-problems --q 排序
node tools/study.mjs cpp-problem --id cpp-sort-array

# 题目进度
node tools/study.mjs cpp-progress --id cpp-hello --status done --star
node tools/study.mjs cpp-progress --id cpp-hello --status todo --unstar

# 标准库速查
node tools/study.mjs cpp-functions --header algorithm
node tools/study.mjs cpp-functions --q sort
node tools/study.mjs cpp-function --name "std::sort" --header algorithm
```

Python 数据库的命令行入口与 C++ 一一对应：

```bash
# 总览
node tools/study.mjs py-stats

# 系统学习
node tools/study.mjs py-chapters --q 类
node tools/study.mjs py-chapter --id oop

# 题目
node tools/study.mjs py-problems --difficulty 中等 --page 1
node tools/study.mjs py-problems --q 排序
node tools/study.mjs py-problem --id py-sort

# 题目进度
node tools/study.mjs py-progress --id py-hello --status done --star
node tools/study.mjs py-progress --id py-hello --status todo --unstar

# 标准库速查
node tools/study.mjs py-functions --header itertools
node tools/study.mjs py-functions --q 排序
node tools/study.mjs py-function --name sorted --header builtins
```

Java 数据库的命令行入口：

```bash
# 总览
node tools/study.mjs java-stats

# 系统学习
node tools/study.mjs java-chapters --q 泛型
node tools/study.mjs java-chapter --id generics

# 题目
node tools/study.mjs java-problems --difficulty 中等 --page 1
node tools/study.mjs java-problems --q 排序
node tools/study.mjs java-problem --id java-sort

# 题目进度
node tools/study.mjs java-progress --id java-hello --status done --star
node tools/study.mjs java-progress --id java-hello --status todo --unstar

# 标准库速查
node tools/study.mjs java-functions --header collections
node tools/study.mjs java-functions --q 排序
node tools/study.mjs java-function --name Collections --header collections
```

Go 数据库的命令行入口：

```bash
# 总览
node tools/study.mjs go-stats

# 系统学习
node tools/study.mjs go-chapters --q 并发
node tools/study.mjs go-chapter --id concurrency

# 题目
node tools/study.mjs go-problems --difficulty 中等 --page 1
node tools/study.mjs go-problems --q 排序
node tools/study.mjs go-problem --id go-sort-structs

# 题目进度
node tools/study.mjs go-progress --id go-hello --status done --star
node tools/study.mjs go-progress --id go-hello --status todo --unstar

# 标准库速查
node tools/study.mjs go-functions --header strings
node tools/study.mjs go-functions --q 排序
node tools/study.mjs go-function --name strings.Split --header strings
```

MySQL 数据库的命令行入口：

```bash
# 总览
node tools/study.mjs mysql-stats

# 系统学习
node tools/study.mjs mysql-chapters --q 索引
node tools/study.mjs mysql-chapter --id mysql-index

# SQL 练习
node tools/study.mjs mysql-problems --difficulty 中等 --page 1
node tools/study.mjs mysql-problems --knowledge mysql-index
node tools/study.mjs mysql-problem --id my-explain-query

# 题目进度
node tools/study.mjs mysql-progress --id my-version --status done --star
node tools/study.mjs mysql-progress --id my-version --status todo --unstar

# 语法速查
node tools/study.mjs mysql-functions --header ops
node tools/study.mjs mysql-functions --q 索引
node tools/study.mjs mysql-function --name EXPLAIN --header ops
```

HTML 数据库的命令行入口：

```bash
# 总览
node tools/study.mjs html-stats

# 系统学习
node tools/study.mjs html-chapters --q 表单
node tools/study.mjs html-chapter --id html-forms

# HTML 练习
node tools/study.mjs html-problems --difficulty 中等 --page 1
node tools/study.mjs html-problems --knowledge html-lists
node tools/study.mjs html-problem --id html-table-span

# 练习进度
node tools/study.mjs html-progress --id html-skeleton --status done --star
node tools/study.mjs html-progress --id html-skeleton --status todo --unstar

# 标签速查
node tools/study.mjs html-functions --header media
node tools/study.mjs html-functions --q srcset
node tools/study.mjs html-function --name srcset --header media
```

CSS 数据库的命令行入口：

```bash
# 总览
node tools/study.mjs css-stats

# 系统学习
node tools/study.mjs css-chapters --q 布局
node tools/study.mjs css-chapter --id css-flex

# CSS 练习
node tools/study.mjs css-problems --difficulty 中等 --page 1
node tools/study.mjs css-problems --knowledge css-flex
node tools/study.mjs css-problem --id css-flex-center

# 练习进度
node tools/study.mjs css-progress --id css-flex-center --status done --star
node tools/study.mjs css-progress --id css-flex-center --status todo --unstar

# 属性速查
node tools/study.mjs css-functions --header color
node tools/study.mjs css-functions --q 渐变
node tools/study.mjs css-function --name linear-gradient --header color
```

高等数学知识库的命令行入口：

```bash
# 总览：章数 / 节数 / 练习题数
node tools/study.mjs math-stats

# 章节列表：按标题、知识点、公式、例题、练习搜索
node tools/study.mjs math-chapters --q 积分
node tools/study.mjs math-chapters --q 洛必达

# 章节详情：要点 / 核心公式 / 典型例题 / 配套练习 / 易错点
node tools/study.mjs math-chapter --id limits
node tools/study.mjs math-chapter --id series

# 配套练习：按章节 / 难度 / 关键词筛选
node tools/study.mjs math-exercises --chapter limits
node tools/study.mjs math-exercises --chapter limits --level 综合
node tools/study.mjs math-exercises --q 弹簧

# 独立习题库：章节 / 难度 / 题型 / 状态 / 关键词筛选
node tools/study.mjs math-problems --chapter limits --level 提高
node tools/study.mjs math-problems --status todo --pageSize 10
node tools/study.mjs math-problem --id limits-t3
node tools/study.mjs math-progress --id limits-t3 --status done --star
```

线性代数知识库的命令行入口：

```bash
# 总览：章数 / 节数 / 练习题数
node tools/study.mjs la-stats

# 章节列表：按标题、知识点、公式、例题、练习搜索
node tools/study.mjs la-chapters --q 矩阵
node tools/study.mjs la-chapters --q 特征值

# 章节详情：要点 / 核心公式 / 典型例题 / 配套练习 / 易错点
node tools/study.mjs la-chapter --id determinant
node tools/study.mjs la-chapter --id similarity-quadratic

# 配套练习：按章节 / 难度 / 关键词筛选
node tools/study.mjs la-exercises --chapter determinant
node tools/study.mjs la-exercises --chapter matrix --level 综合
node tools/study.mjs la-exercises --q 逆矩阵

# 独立习题库：章节 / 难度 / 题型 / 状态 / 关键词筛选
node tools/study.mjs la-problems --chapter matrix --type 证明
node tools/study.mjs la-problems --status starred
node tools/study.mjs la-problem --id matrix-t4
node tools/study.mjs la-progress --id matrix-t4 --status done
```

习概知识库的命令行入口：

```bash
# 总览：章数 / 专题数 / 课后思考数
node tools/study.mjs xg-stats

# 章节列表：按标题、知识框架、考点、专题内容搜索
node tools/study.mjs xg-chapters --q 中国式现代化
node tools/study.mjs xg-chapters --q 全过程人民民主

# 章节详情：知识框架 / 常见考点 / 学习要点 / 核心表述 / 材料分析 / 课后思考 / 易错点
node tools/study.mjs xg-chapter --id introduction
node tools/study.mjs xg-chapter --id whole-process-democracy

# 课后思考：按章节 / 难度 / 关键词筛选
node tools/study.mjs xg-exercises --chapter rule-of-law
node tools/study.mjs xg-exercises --chapter rule-of-law --level 提高
node tools/study.mjs xg-exercises --q 总体国家安全观
```

语法数据库的命令行入口：

```bash
# 总览：分类、专题数与学习进度
node tools/study.mjs grammar-stats

# 专题列表：关键词 / 分类 / 难度 / 状态 / 分页
node tools/study.mjs grammar-topics --q 时态 --page 1
node tools/study.mjs grammar-topics --category clause --level 进阶
node tools/study.mjs grammar-topics --status learning

# 专题详情：规则 / 例句 / 易错点 / 关键词
node tools/study.mjs grammar-topic --id present-perfect

# 学习状态与收藏
node tools/study.mjs grammar-progress --id present-perfect --status mastered --star
node tools/study.mjs grammar-progress --id present-perfect --status new --unstar
```

听力材料库的命令行入口：

```bash
# 总览：分类、材料数与学习进度
node tools/study.mjs listening-stats

# 材料列表：关键词 / 分类 / 难度 / 状态 / 分页
node tools/study.mjs listening-materials --q 图书馆 --page 1
node tools/study.mjs listening-materials --category news --level 进阶
node tools/study.mjs listening-materials --status learning

# 材料详情：原文、译文、理解题、词汇与技巧
node tools/study.mjs listening-material --id short-library

# 学习状态、收藏与答题分数
node tools/study.mjs listening-progress --id short-library --status mastered --star
node tools/study.mjs listening-progress --id short-library --score 100
```

阅读库的命令行入口：

```bash
# 总览：等级 / 题型 / 难度分布与学习进度
node tools/study.mjs reading-stats

# 文章列表：关键词 / 等级 / 题型 / 难度 / 状态 / 分页
node tools/study.mjs reading-passages --q serendipity --page 1
node tools/study.mjs reading-passages --level cet4 --difficulty 中等
node tools/study.mjs reading-passages --type infer --status learning

# 文章详情：原文、题目、解析、词汇与技巧
node tools/study.mjs reading-passage --id cet4-library

# 学习状态、收藏与答题分数
node tools/study.mjs reading-progress --id cet4-library --status mastered --star
node tools/study.mjs reading-progress --id cet4-library --score 100
```

套题库的命令行入口：

```bash
# 总览：套题数 / 题目数 / 分类分布与学习进度
node tools/study.mjs paper-stats

# 套题列表：关键词 / 分类 / 状态 / 分页
node tools/study.mjs paper-list --category cet4
node tools/study.mjs paper-list --q 校园 --status learning

# 套题详情：写作、阅读原文与题目、翻译
node tools/study.mjs paper-get --id cet4-set-a

# 状态、收藏、分数与用时
node tools/study.mjs paper-progress --id cet4-set-a --score 75 --duration 2100
node tools/study.mjs paper-progress --id cet4-set-a --status mastered --star

# 导入自己合法获取的真题 JSON（合并校验失败会恢复原文件）
node tools/study.mjs paper-import --file ./my-cet4-papers.json

# 生成一份待填写的真题模板
node tools/study.mjs paper-template --out ./papers/cet4-2024-06.json

# 批量导入整个目录（按年份 / 场次存放，一次合并）
node tools/study.mjs paper-import --dir ./papers
```

写作库的命令行入口：

```bash
# 总览：等级 / 题型 / 难度分布与学习进度
node tools/study.mjs writing-stats

# 题目列表：关键词 / 等级 / 题型 / 难度 / 状态 / 分页
node tools/study.mjs writing-topics --q 时间管理 --page 1
node tools/study.mjs writing-topics --level cet4 --type proposal
node tools/study.mjs writing-topics --difficulty 中等 --status learning

# 题目详情：指令 / 提纲 / 结构模板 / 范文 / 句型 / 易错点 / 草稿
node tools/study.mjs writing-topic --id cet4-time-management

# 状态、收藏、自评分与词数
node tools/study.mjs writing-progress --id cet4-time-management --status mastered --star
node tools/study.mjs writing-progress --id cet4-time-management --score 80 --words 136

# 草稿：保存 / 读取时返回词数，传空文本即删除草稿
node tools/study.mjs writing-draft --id cet4-time-management --text "Recently, ..."
node tools/study.mjs writing-draft --id cet4-time-management --file ./my-essay.txt
```

翻译库的命令行入口：

```bash
# 总览：等级 / 话题 / 难度分布与学习进度
node tools/study.mjs translation-stats

# 段落列表：关键词 / 等级 / 话题 / 难度 / 状态 / 分页
node tools/study.mjs translation-passages --q 茶文化 --page 1
node tools/study.mjs translation-passages --level cet4 --type culture
node tools/study.mjs translation-passages --difficulty 困难 --status learning

# 段落详情：中文原文 / 参考译文 / 逐句拆解 / 短语 / 句式 / 易错点 / 草稿
node tools/study.mjs translation-passage --id cet4-tea-culture

# 状态、收藏与自评分
node tools/study.mjs translation-progress --id cet4-tea-culture --status mastered --star
node tools/study.mjs translation-progress --id cet4-tea-culture --score 85

# 草稿：保存 / 读取时返回词数与中文字数，传空文本即删除草稿
node tools/study.mjs translation-draft --id cet4-tea-culture --text "China is the hometown of tea ..."
node tools/study.mjs translation-draft --id cet4-tea-culture --file ./my-translation.txt
```

所有命令都支持 `--json`，便于 agent 解析结果。

`tools/question.mjs` 是竞赛模块的数据入口，AI 刷完题后用它把结果写进学习笔记本：

```bash
# 识别网站、难度分级与笔记本落点
node tools/question.mjs detect --url https://www.luogu.com.cn/
node tools/question.mjs detect --url https://leetcode.cn/problems/two-sum/ --custom-tiers "简单,中等,困难"

# 记录一题（任务 id 可选；带 --job 时同时更新任务状态）
node tools/question.mjs record --job <任务id> --json result.json
node tools/question.mjs record --json result.json

# 浏览笔记本
node tools/question.mjs list --url https://www.luogu.com.cn/
node tools/question.mjs show --path "luogu/普及/P1002-过河卒/solution.cpp"
```

`record` 的 `result.json` 字段：`site` / `difficulty` / `title` / `tags` / `problem` / `code` / `thinking` / `timeComplexity` / `spaceComplexity` / `sample` / `passed` / `language`。

