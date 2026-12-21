# HTTP 接口

> 由 StudySystem README 拆分整理，内容与原 README 保持一致。

## HTTP 接口

宿主侧接口都带 Host / Origin 信任栅栏，只接受本机或 DSH 信任的来源。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/dsh-study/api/settings` | 配置 + 科目列表 + 插件 `version`（配置含 `activityPingSec` 心跳间隔） |
| POST | `/dsh-study/api/settings` | 保存配置；`{ "reset": true }` 恢复默认；`activityPingSec` 自动收敛到 15–120 秒 |
| GET | `/dsh-study/api/settings/usage` | 数据目录占用统计：学习数据 / 笔记 / 题库缓存等 6 个目录的大小与合计（懒加载，点「统计占用」才计算） |
| GET | `/dsh-study/api/subjects` | 科目注册表 |
| GET | `/dsh-study/api/home` | 首页科目卡片：模块数、笔记数、任务完成度，以及今日学习 / 连续天数 / 7 日趋势的 `activity` 摘要和心跳间隔 `pingSec` |
| GET | `/dsh-study/api/activity?days=30` | 学习活动摘要（今日时长、目标完成度、连续天数、最近活动） |
| GET | `/dsh-study/api/records?days=30` | 学习记录仪表盘聚合数据：`activity` 摘要 + `engagement` 行为统计（有效学习次数 / 正确率，心跳不计）+ 按日时长序列（含科目分布与事件数）+ 各科目 / 模块进度与笔记数（`days` 上限 90） |
| GET | `/dsh-study/api/today/queue?limit=12` | 今日学习队列：到期复习 + 今天刚错的题（出变式）+ 新词 / 阅读小题，附当天 `stats`、`engagement` 与复习统计 `review` |
| POST | `/dsh-study/api/today/answer` | 提交今日学习作答：`{ "key", "outcome", "errorType?" }`（词汇 known/fuzzy/unknown）或 `{ "key", "answer", "errorType?", "variantId?", "variantPassageId?" }`（题号，变式题带文章 id），返回复习档位、下次到期日、错题状态与最新统计 |
| POST | `/dsh-study/api/today/mistake` | 答错后补充 / 修改错因归类：`{ "key", "errorType" }`，词汇用 meaning/recall/alien，题目用 locate/vocab/grammar/careless |
| GET | `/dsh-study/api/lessons` | 微课概览：11 本书的节数、完成数、总时长、路线图状态与下一节推荐 |
| GET | `/dsh-study/api/lessons/:book?span=7` | 单本书微课列表 + 路线图分桶；带 `span`（7 / 21）时设置或切换路线 |
| GET | `/dsh-study/api/lessons/:book/lesson?id=` | 单节微课详情：诊断题、正文（要点 / 知识点 / 公式 / 代码 / 易错点）、即时测、前后节 |
| POST | `/dsh-study/api/lessons/:book/progress` | 完成一节微课：`{ "id", "results": [true,false,…], "diagnostic" }`，逐题写活动事件并计入行为统计 |
| POST | `/dsh-study/api/lessons/roadmap` | 切换路线图跨度：`{ "book", "span" }`，span 只能是 7 或 21 |
| POST | `/dsh-study/api/activity/ping` | 上报可见学习时长（`subject` / `module` / `seconds`，单次 1–600 秒） |
| GET | `/dsh-study/api/overview?subject=english` | 模块、任务、笔记数量 |
| GET | `/dsh-study/api/notes?subject=&module=` | 笔记列表 |
| GET | `/dsh-study/api/note?subject=&module=&name=` | 读取笔记 |
| POST | `/dsh-study/api/note` | 保存笔记（`subject` / `module` / `title` / `content` / 可选 `name`；覆盖时带上读取到的 `updatedAt`，文件已被改动则返回 409 并保留 `.bak`） |
| POST | `/dsh-study/api/progress` | 勾选任务（`subject` / `module` / `task` / `done`） |
| GET | `/dsh-study/api/vocab/books` | 词库列表与词数 |
| GET | `/dsh-study/api/vocab/words?book=&q=&letter=&status=&page=&pageSize=&order=&seed=` | 搜索 / 筛选 / 分页；`order=asc` 正序、`order=random` 乱序（配合 `seed` 稳定翻页） |
| GET | `/dsh-study/api/vocab/word?book=&w=` | 单词详情 |
| GET | `/dsh-study/api/vocab/stats?book=` | 总词数 / 未学 / 学习中 / 已掌握 / 收藏 |
| GET | `/dsh-study/api/vocab/random?book=&count=&status=` | 随机抽词（可用于「今日 20 词」） |
| POST | `/dsh-study/api/vocab/progress` | 更新单词状态（`book` / `word` / `status` / `star`） |
| GET | `/dsh-study/api/vocab/audio?book=&w=&accent=us|uk` | 返回 mp3 音频；未缓存时自动下载并缓存 |
| GET | `/dsh-study/api/vocab/audio/stats?book=` | 各口音的音频缓存数量 |
| GET | `/dsh-study/api/grammar/topics?q=&category=&level=&status=&page=&pageSize=` | 语法专题搜索 / 筛选 / 分页，返回分类目录 |
| GET | `/dsh-study/api/grammar/topic?id=` | 语法专题详情（规则 / 例句 / 易错点 / 关键词 / 进度） |
| GET | `/dsh-study/api/grammar/stats` | 语法总览：专题数 / 未学 / 学习中 / 已掌握 / 收藏 |
| POST | `/dsh-study/api/grammar/progress` | 更新专题状态（`id` / `status`：new、learning、mastered / `star`） |
| GET | `/dsh-study/api/listening/materials?q=&category=&level=&status=&page=&pageSize=` | 听力材料搜索 / 筛选 / 分页，返回分类目录 |
| GET | `/dsh-study/api/listening/material?id=` | 听力材料详情（原文 / 译文 / 理解题 / 词汇 / 技巧 / 进度 / 真人录音元数据） |
| GET / HEAD | `/dsh-study/api/listening/audio?id=` | 真人录音 MP3，支持 `Range` 请求（206 / 416），可拖动进度与断点续传 |
| GET | `/dsh-study/api/listening/stats` | 听力总览：材料数 / 未学 / 学习中 / 已掌握 / 收藏 / 答题次数 / 平均分 |
| POST | `/dsh-study/api/listening/progress` | 更新材料状态（`id` / `status`：new、learning、mastered / `star` / `score`：0–100） |
| GET | `/dsh-study/api/reading/passages?q=&level=&type=&difficulty=&status=&page=&pageSize=` | 阅读文章搜索 / 筛选 / 分页，返回等级、题型与难度目录 |
| GET | `/dsh-study/api/reading/passage?id=` | 阅读文章详情（段落 / 题目 / 解析 / 词汇 / 技巧 / 进度） |
| GET | `/dsh-study/api/reading/stats` | 阅读总览：文章数 / 题目数 / 未学 / 学习中 / 已掌握 / 收藏 / 答题次数 / 平均分 |
| POST | `/dsh-study/api/reading/progress` | 更新文章状态（`id` / `status`：new、learning、mastered / `star` / `score`：0–100） |
| GET | `/dsh-study/api/papers/list?q=&category=&status=&page=&pageSize=` | 套题搜索 / 筛选 / 分页，返回分类目录与自定义套题状态 |
| GET | `/dsh-study/api/papers/paper?id=` | 套题详情（写作 / 阅读文章与题目 / 翻译 / 进度） |
| GET | `/dsh-study/api/papers/stats` | 套题总览：套题数 / 题目数 / 未学 / 学习中 / 已掌握 / 收藏 / 答题次数 / 平均分 |
| POST | `/dsh-study/api/papers/progress` | 更新套题状态（`id` / `status` / `star` / `score`：0–100 / `duration`：秒） |
| GET | `/dsh-study/api/writing/topics?q=&level=&type=&difficulty=&status=&page=&pageSize=` | 写作题搜索 / 筛选 / 分页，返回等级、题型与难度目录 |
| GET | `/dsh-study/api/writing/topic?id=` | 写作题详情（指令 / 提纲 / 结构模板 / 范文 / 句型 / 易错点 / 进度 / 草稿） |
| GET | `/dsh-study/api/writing/stats` | 写作总览：题目数 / 未学 / 学习中 / 已掌握 / 收藏 / 作答次数 / 平均分 |
| POST | `/dsh-study/api/writing/progress` | 更新写作状态（`id` / `status` / `star` / `score`：0–100 / `words`：0–5000） |
| POST | `/dsh-study/api/writing/draft` | 保存写作草稿（`id` / `text`，空文本删除草稿，返回词数与更新时间） |
| GET | `/dsh-study/api/translation/passages?q=&level=&type=&difficulty=&status=&page=&pageSize=` | 翻译段落搜索 / 筛选 / 分页，返回等级、话题与难度目录 |
| GET | `/dsh-study/api/translation/passage?id=` | 翻译段落详情（中文原文 / 参考译文 / 逐句拆解 / 短语 / 句式 / 易错点 / 进度 / 草稿） |
| GET | `/dsh-study/api/translation/stats` | 翻译总览：篇数 / 中文字数 / 未学 / 学习中 / 已掌握 / 收藏 / 作答次数 / 平均分 |
| POST | `/dsh-study/api/translation/progress` | 更新翻译状态（`id` / `status` / `star` / `score`：0–100） |
| POST | `/dsh-study/api/translation/draft` | 保存翻译草稿（`id` / `text`，空文本删除草稿，返回词数、中文字数与更新时间） |
| GET | `/dsh-study/api/speaking/topics?q=&level=&type=&difficulty=&status=` | 口语话题卡列表（12 张话题卡，考研 / 四六级 / 三级 × 六类场景），返回等级 / 场景 / 难度目录 |
| GET | `/dsh-study/api/speaking/topic?id=` | 话题卡详情：情境 prompt、表达框架、示范回答、高分句型、常用表达、易错点、自查清单与进度 |
| GET | `/dsh-study/api/speaking/stats` | 口语总览：话题数 / 未练 / 练习中 / 已掌握 / 收藏 |
| POST | `/dsh-study/api/speaking/progress` | 更新话题状态（`id` / `status` / `star`） |
| POST | `/dsh-study/api/speaking/note` | 保存话题复盘笔记（`id` / `text`，含词数统计） |
| GET | `/dsh-study/api/cdb/stats` | C 语言数据库统计：章节 / 题目 / 库函数 / 已做数量 |
| GET | `/dsh-study/api/cdb/chapters?q=` | 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/cdb/chapter?id=` | 章节详情与全部小节 |
| GET | `/dsh-study/api/cdb/problems?q=&difficulty=&tag=&page=&pageSize=` | 题目搜索 / 筛选 / 分页，附带全部标签 |
| GET | `/dsh-study/api/cdb/problem?id=` | 题目详情（含参考代码与解析） |
| POST | `/dsh-study/api/cdb/problem/progress` | 更新题目进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/cdb/headers` | 库函数头文件列表与条目数 |
| GET | `/dsh-study/api/cdb/functions?q=&header=&page=&pageSize=` | 库函数搜索 / 按头文件筛选 / 分页 |
| GET | `/dsh-study/api/cdb/function?name=&header=` | 库函数详情（原型 / 参数 / 返回值 / 示例 / 易错点） |
| GET | `/dsh-study/api/cppdb/stats` | C++ 数据库统计：章节 / 题目 / 标准库条目 / 已做数量 |
| GET | `/dsh-study/api/cppdb/chapters?q=` | C++ 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/cppdb/chapter?id=` | C++ 章节详情与全部小节 |
| GET | `/dsh-study/api/cppdb/problems?q=&difficulty=&tag=&page=&pageSize=` | C++ 题目搜索 / 筛选 / 分页，附带全部标签 |
| GET | `/dsh-study/api/cppdb/problem?id=` | C++ 题目详情（含参考代码与解析） |
| POST | `/dsh-study/api/cppdb/problem/progress` | 更新 C++ 题目进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/cppdb/headers` | C++ 标准头文件列表与条目数 |
| GET | `/dsh-study/api/cppdb/functions?q=&header=&page=&pageSize=` | C++ 标准库搜索 / 按头文件筛选 / 分页 |
| GET | `/dsh-study/api/cppdb/function?name=&header=` | C++ 标准库条目详情 |
| GET | `/dsh-study/api/pydb/stats` | Python 数据库统计：章节 / 题目 / 标准库条目 / 已做数量 |
| GET | `/dsh-study/api/pydb/chapters?q=` | Python 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/pydb/chapter?id=` | Python 章节详情与全部小节 |
| GET | `/dsh-study/api/pydb/problems?q=&difficulty=&tag=&page=&pageSize=` | Python 题目搜索 / 筛选 / 分页，附带全部标签 |
| GET | `/dsh-study/api/pydb/problem?id=` | Python 题目详情（含参考代码与解析） |
| POST | `/dsh-study/api/pydb/problem/progress` | 更新 Python 题目进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/pydb/headers` | Python 标准库模块列表与条目数 |
| GET | `/dsh-study/api/pydb/functions?q=&header=&page=&pageSize=` | Python 标准库搜索 / 按模块筛选 / 分页 |
| GET | `/dsh-study/api/pydb/function?name=&header=` | Python 标准库条目详情 |
| GET | `/dsh-study/api/javadb/stats` | Java 数据库统计：章节 / 题目 / 标准库条目 / 已做数量 |
| GET | `/dsh-study/api/javadb/chapters?q=` | Java 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/javadb/chapter?id=` | Java 章节详情与全部小节 |
| GET | `/dsh-study/api/javadb/problems?q=&difficulty=&tag=&page=&pageSize=` | Java 题目搜索 / 筛选 / 分页，附带全部标签 |
| GET | `/dsh-study/api/javadb/problem?id=` | Java 题目详情（含参考代码与解析） |
| POST | `/dsh-study/api/javadb/problem/progress` | 更新 Java 题目进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/javadb/headers` | Java 标准库分类列表与条目数 |
| GET | `/dsh-study/api/javadb/functions?q=&header=&page=&pageSize=` | Java 标准库搜索 / 按分类筛选 / 分页 |
| GET | `/dsh-study/api/javadb/function?name=&header=` | Java 标准库条目详情 |
| GET | `/dsh-study/api/godb/stats` | Go 数据库统计：章节 / 题目 / 标准库条目 / 已做数量 |
| GET | `/dsh-study/api/godb/chapters?q=` | Go 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/godb/chapter?id=` | Go 章节详情与全部小节 |
| GET | `/dsh-study/api/godb/problems?q=&difficulty=&tag=&page=&pageSize=` | Go 题目搜索 / 筛选 / 分页，附带全部标签 |
| GET | `/dsh-study/api/godb/problem?id=` | Go 题目详情（含参考代码与解析） |
| POST | `/dsh-study/api/godb/problem/progress` | 更新 Go 题目进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/godb/headers` | Go 标准库分类列表与条目数 |
| GET | `/dsh-study/api/godb/functions?q=&header=&page=&pageSize=` | Go 标准库搜索 / 按分类筛选 / 分页 |
| GET | `/dsh-study/api/godb/function?name=&header=` | Go 标准库条目详情 |
| GET | `/dsh-study/api/mysqldb/stats` | MySQL 数据库统计：章节 / 题目 / 语法条目 / 已做数量 |
| GET | `/dsh-study/api/mysqldb/chapters?q=` | MySQL 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/mysqldb/chapter?id=` | MySQL 章节详情与全部小节 |
| GET | `/dsh-study/api/mysqldb/problems?q=&difficulty=&tag=&knowledge=&page=&pageSize=` | MySQL 题目搜索 / 难度 / 标签 / 知识点筛选 / 分页，附带知识点分类 |
| GET | `/dsh-study/api/mysqldb/problem?id=` | MySQL 题目详情（含参考 SQL、知识点与解析） |
| POST | `/dsh-study/api/mysqldb/problem/progress` | 更新 MySQL 题目进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/mysqldb/headers` | MySQL 语法分类列表与条目数 |
| GET | `/dsh-study/api/mysqldb/functions?q=&header=&page=&pageSize=` | MySQL 语法搜索 / 按分类筛选 / 分页 |
| GET | `/dsh-study/api/mysqldb/function?name=&header=` | MySQL 语法条目详情 |
| GET | `/dsh-study/api/htmldb/stats` | HTML 数据库统计：章节 / 练习 / 标签条目 / 已做数量 |
| GET | `/dsh-study/api/htmldb/chapters?q=` | HTML 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/htmldb/chapter?id=` | HTML 章节详情与全部小节 |
| GET | `/dsh-study/api/htmldb/problems?q=&difficulty=&tag=&knowledge=&page=&pageSize=` | HTML 练习搜索 / 难度 / 标签 / 知识点筛选 / 分页，附带知识点分类 |
| GET | `/dsh-study/api/htmldb/problem?id=` | HTML 练习详情（含参考代码、知识点与解析） |
| POST | `/dsh-study/api/htmldb/problem/progress` | 更新 HTML 练习进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/htmldb/headers` | HTML 标签分类列表与条目数 |
| GET | `/dsh-study/api/htmldb/functions?q=&header=&page=&pageSize=` | HTML 标签与属性搜索 / 按分类筛选 / 分页 |
| GET | `/dsh-study/api/htmldb/function?name=&header=` | HTML 标签与属性条目详情 |
| GET | `/dsh-study/api/cssdb/stats` | CSS 数据库统计：章节 / 练习 / 属性条目 / 已做数量 |
| GET | `/dsh-study/api/cssdb/chapters?q=` | CSS 系统学习章节列表，支持关键词过滤 |
| GET | `/dsh-study/api/cssdb/chapter?id=` | CSS 章节详情与全部小节 |
| GET | `/dsh-study/api/cssdb/problems?q=&difficulty=&tag=&knowledge=&page=&pageSize=` | CSS 练习搜索 / 难度 / 标签 / 知识点筛选 / 分页，附带知识点分类 |
| GET | `/dsh-study/api/cssdb/problem?id=` | CSS 练习详情（含参考代码、知识点与解析） |
| POST | `/dsh-study/api/cssdb/problem/progress` | 更新 CSS 练习进度（`id` / `status`：done 或 todo / `star`） |
| GET | `/dsh-study/api/cssdb/headers` | CSS 属性分类列表与条目数 |
| GET | `/dsh-study/api/cssdb/functions?q=&header=&page=&pageSize=` | CSS 属性与规则搜索 / 按分类筛选 / 分页 |
| GET | `/dsh-study/api/cssdb/function?name=&header=` | CSS 属性与规则条目详情 |
| GET | `/dsh-study/api/mathdb/stats` | 高等数学知识库总览：章数 / 节数 / 练习题数 |
| GET | `/dsh-study/api/mathdb/chapters?q=` | 高等数学章节列表，支持关键词搜索 |
| GET | `/dsh-study/api/mathdb/chapter?id=` | 高等数学章节详情：要点 / 公式 / 例题 / 练习 / 易错点 |
| GET | `/dsh-study/api/mathdb/exercises?chapter=&q=&level=&limit=` | 高等数学配套练习，支持章节 / 关键词 / 难度 / 数量筛选 |
| GET | `/dsh-study/api/lineardb/stats` | 线性代数知识库总览：章数 / 节数 / 练习题数 |
| GET | `/dsh-study/api/lineardb/chapters?q=` | 线性代数章节列表，支持关键词搜索 |
| GET | `/dsh-study/api/lineardb/chapter?id=` | 线性代数章节详情：知识框架 / 常见考点 / 知识点 / 公式 / 例题 / 练习 / 易错点 |
| GET | `/dsh-study/api/lineardb/exercises?chapter=&q=&level=&limit=` | 线性代数配套练习，支持章节 / 关键词 / 难度 / 数量筛选 |
| GET | `/dsh-study/api/politicsdb/stats` | 习概知识库总览：章数 / 专题数 / 课后思考数与资料来源 |
| GET | `/dsh-study/api/politicsdb/chapters?q=` | 习概章节列表，支持关键词搜索 |
| GET | `/dsh-study/api/politicsdb/chapter?id=` | 习概章节详情：知识框架 / 常见考点 / 学习要点 / 核心表述 / 材料分析 / 课后思考 / 易错点 |
| GET | `/dsh-study/api/politicsdb/exercises?chapter=&q=&level=&limit=` | 习概课后思考，支持章节 / 关键词 / 难度 / 数量筛选 |
| GET | `/dsh-study/api/exam408/stats` | 考研 408 总览：课程数 / 章节数 / 知识点数 / 例题练习数 |
| GET | `/dsh-study/api/exam408/courses` | 四门课程列表（DS / CO / OS / NW） |
| GET | `/dsh-study/api/exam408/chapters?course=&q=` | 章节列表，按课程筛选、关键词搜索 |
| GET | `/dsh-study/api/exam408/chapter?id=` | 章节详情：知识点 / 例题 / 练习 / 学习目标 / 考点 |
| GET | `/dsh-study/api/exam408/knowledge?id=` | 知识点详情（大字阅读区内容） |
| GET | `/dsh-study/api/exam408/questions?q=&type=&chapter=&page=&pageSize=` | 例题 / 练习列表（类型与章节筛选、分页） |
| GET | `/dsh-study/api/exam408/question?id=` | 题目详情（题干 / 选项 / 解析 / 推导） |
| GET | `/dsh-study/api/exam408/search?q=&page=` | 跨章节全文搜索 |
| GET | `/dsh-study/api/exam408/papers` | 内置卷清单（assessment 目录：样卷与评分细则） |
| GET | `/dsh-study/api/exam408/progress` | 学习进度：知识点状态 / 例题练习作答 / 错题 / 上次阅读位置 |
| POST | `/dsh-study/api/exam408/progress/knowledge` | 更新知识点学习状态（`id` / `status`） |
| POST | `/dsh-study/api/exam408/progress/attempt` | 记录一次例题 / 练习作答（自动归类错题） |
| POST | `/dsh-study/api/exam408/progress/position` | 保存上次阅读位置（课程 / 章节 / 知识点） |
| GET | `/dsh-study/api/exam408/mistakes?all=1` | 错题本列表（默认只看未解决，`all=1` 含已解决） |

通用课程进度（编程语言 / 数学 / 政治等课程型模块的小节学习状态，支撑 ↑ 学习中 / ↓ 已掌握 快捷键）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/dsh-study/api/course-progress?module=` | 某模块的小节状态表与汇总（`module` 如 cdb / mathdb / lineardb / politicsdb） |
| POST | `/dsh-study/api/course-progress` | 设置小节状态（`module` / `key` = `章节#小节序号` / `status` = learning / mastered / not_started） |

竞赛模块（合并自原 dsh-question，路径保持不变，旧客户端与工具无需改地址）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET / POST | `/dsh-question/api/settings` | 读取 / 保存设置（模型、语言、超时、重试、自定义分级等） |
| POST | `/dsh-question/api/detect` | 识别刷题网站、难度分级与笔记本落点 |
| POST | `/dsh-question/api/solve` | 创建解题任务并启动编排（单飞、逐题超时、失败重试） |
| GET | `/dsh-question/api/job?id=` | 任务状态与结果 |
| GET | `/dsh-question/api/jobs` | 任务列表 |
| POST | `/dsh-question/api/job/cancel` | 取消任务 |
| POST | `/dsh-question/api/job/resume` | 续跑中断的任务 |
| GET | `/dsh-question/api/notebook?url=&difficulty=` | 读取某难度下的学习笔记本 |
| GET | `/dsh-question/api/sites` | 内置刷题网站与默认难度分级 |
| POST | `/dsh-question/api/export` | 导出笔记条目 |
| POST | `/dsh-question/api/entry` | 写入单条笔记（供工具调用） |
| GET | `/dsh-question/api/self/list` | 自刷笔记目录列表 |
| GET | `/dsh-question/api/self/file?path=` | 读取自刷笔记文件 |
| GET | `/dsh-question/api/bank/meta` | 刷题工作台题库元信息（站点 / 洛谷难度表 / Cookie 状态） |
| GET/POST | `/dsh-question/api/luogu/login`、`/dsh-question/api/lanqiao/login` | 站点浏览器登录：POST 启动可见登录窗口（CDP 驱动本机 Chrome/Edge），GET 轮询进度；检测到登录后自动抓取 Cookie 落盘并关窗 |
| POST | `/dsh-question/api/luogu/cookie`、`/dsh-question/api/lanqiao/cookie` | 手动保存 / 清除站点 Cookie（洛谷校验 `__client_id`，蓝桥非空即存；明文不回传） |
| GET | `/dsh-question/api/bank/list` | 题库列表（洛谷 / 蓝桥均直连官方接口：洛谷解析 SSR 页面内嵌 JSON（WAF 要求浏览器头 + Set-Cookie 重试）；蓝桥走公开 `/api/v2/problems/`，支持 `name` 搜索与 `difficulty_level`（LV0–LV15）筛选。远程失败回退缓存并带 warning。返回 `solved` 已通过映射） |
| GET | `/dsh-question/api/bank/problem` | 题目详情（题面 / 样例 / 草稿 / 最佳成绩；洛谷未缓存时在线抓取入库，蓝桥题面需登录态、按 `oj.content` Markdown 解析题面与样例） |
| POST | `/dsh-question/api/bank/draft` | 保存题目代码草稿 |
| POST | `/dsh-question/api/bank/judge` | 本地评测：编译 + 逐样例运行 + 逐测试点对比报告（AC/WA/TLE/RE/CE），支持指定语言 |
| POST | `/dsh-question/api/bank/run` | 自测运行：按自定义 stdin 编译运行一次，返回程序输出 / 耗时 / 判定（RUN_OK / RE / TLE） |
| POST | `/dsh-question/api/bank/submit` | 交卷：按通过率计分（0–100），代码快照与评测报告写入提交历史 |
| GET | `/dsh-question/api/bank/submissions` | 提交历史列表（按站点 / 题目归档，含得分与判定） |
| GET | `/dsh-question/api/bank/submission` | 单条提交详情（可取回代码快照恢复编辑） |
| POST | `/dsh-question/api/bank/assist` | AI 求助（hint = 思路提示 / solution = 完整题解，支持追问） |
| POST | `/dsh-question/api/bank/ingest` | AI 抓题入库（无直连题面时的缓存兜底手段） |
| POST | `/dsh-question/api/bank/samples` | AI 补样例：读取页面样例后按题目推演 2–5 组不同输入输出，页面样例优先、自动去重，返回来源统计 |
| GET | `/dsh-question/api/bank/image?url=` | 题面配图代理：https + 域名白名单校验后拉取图片并写磁盘缓存（`question-bank/images/<sha1>.<ext>`），只放行位图 content-type |

