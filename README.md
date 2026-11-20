# dsh-study · 智能学习系统

面向大学课程的 DSH 学习插件。科目首页当前有四个卡片，顺序为计算机 → 大学数学 → 大学英语 → 大学政治：

- **计算机**（排在最前，包含「C 语言」「C++」「Python」「Java」「Go」与「竞赛」六个模块，五门语言课排在竞赛前面）；
- **大学数学**（排在计算机之后、大学英语之前，当前包含「高等数学」「线性代数」模块）；
- **大学英语**（自带 **四级 / 六级词库**、**77 个语法专题**、**27 段听力材料**、**18 篇四级 / 六级 / 考研阅读文章（72 道题）**与 **14 套四级 / 六级 / 考研套题**，其中 3 段听力为 VOA 真人原声）；
- **大学政治**（排在大学英语之后，当前包含「习概」模块，内置导论 + 17 章 / 62 个学习专题 / 124 道课后思考）。

界面按三层导航组织：

```
学习首页（科目卡片：计算机 / 大学数学 / 大学英语 / 大学政治）
  → 科目页（计算机：C 语言 / C++ / Python / Java / Go / 竞赛；大学数学：高等数学 / 线性代数；大学英语：词汇 / 语法 / 听力 / 口语 / 阅读 / 套题 / 写作 / 翻译；大学政治：习概）
    → 模块页（C 语言：系统学习 / 题目 / 库函数汇总；C++ / Python / Java / Go：系统学习 / 题目 / 标准库速查；竞赛：刷题 / 学习笔记 / 自刷笔记；高等数学 / 线性代数 / 习概：系统学习；词汇：四 / 六级词库；语法：77 个专题；听力：27 段材料；阅读：18 篇文章；套题：14 套整卷；其它模块：任务清单 + 学习笔记）
```

- 点首页的「计算机」卡片进入科目页，前五张模块卡依次是「C 语言」「C++」「Python」「Java」「Go」，进入后再从三个子模块中选择。
- 点「竞赛」进入算法竞赛刷题界面。
- 点首页的「大学英语」卡片进入科目页，再点「词汇」进入词库学习界面，点「语法」进入语法专题库，点「听力」进入听力材料库，点「阅读」进入英语阅读库，点「套题」进入整卷训练界面。
- 点首页的「大学政治」卡片进入科目页，再点「习概」进入系统学习知识库。
- 词汇页支持：词库切换、中英文搜索、A-Z 首字母筛选、学习状态筛选、收藏、学习状态标记、分页。
- 语法页支持：分类 / 难度 / 状态筛选、关键词搜索、规则与例句阅读、易错点提示、学习状态与收藏。
- 听力页支持：分类 / 难度 / 状态筛选、全文搜索、真人原声整段播放 / 拖动进度 / 变速、逐句合成播放、语速与美音 / 英音切换、译文开关、隐藏原文精听、理解题自动评分，以及学习状态与收藏。
- 阅读页支持：英语等级 / 难度 / 题型 / 状态四维筛选、全文搜索、限时与建议用时、字号切换、四道阅读理解题逐题作答与解析、得分环、词汇与阅读技巧、学习状态与收藏。
- 套题页支持：四级 / 六级 / 考研分类、状态与搜索筛选、整卷倒计时 / 暂停 / 重置、写作与翻译参考范文开关、三篇阅读 12 道题逐题作答、交卷自动评分与逐段得分拆解、学习状态与收藏。
- 支持「正序版 / 乱序版」切换：正序按 A-Z 排列；乱序使用固定种子洗牌，翻页不重复、不遗漏，再次点击「乱序版」可重新打乱。
- 每个单词都带**美音 / 英音发音**：列表行可直接播放，详情页可分别播放美音和英音。
- 音频首次播放时下载并缓存到本地，之后离线可复听；播放失败会自动回退到浏览器语音合成。
- 其它模块用于勾选学习任务和阅读该模块的 Markdown 笔记。
- 科目与模块由 `lib/subjects.js` 注册，界面、接口、目录结构自动展开。
- 学习数据全部落在 `~/.dsh/study/`，词库和音频索引随插件离线分发。

## 界面设计

- **科目首页**：顶部渐变区域的概览指标（科目 / 模块 / 笔记 / 任务完成度），科目卡片带专属强调色、模块标签和任务进度条。
- **科目页**：统计条展示模块、笔记、任务和总完成度；模块卡片按 词汇 / 语法 / 听力 / 阅读 / 套题 等使用不同强调色，悬停抬升并显示完成百分比。
- **页面头部**：标题上方增加 `STUDY CENTER` / `SUBJECT` / `MODULE · 词汇` 小标签，右侧叠加大号科目字标水印，形成稳定的视觉锚点。
- **词汇页**：左侧词表 + 右侧详情双栏；统计改为一条紧凑的指标带，排序、状态、首字母筛选收进独立筛选区；词条用状态圆点代替满屏「未学」标签，释义支持两行显示，发音 / 收藏按钮在悬停时提亮。
- **空状态**：未选词时提供「随机看一个」入口；「学习建议」改为左右双栏下方的通栏提示，避免右侧大面积留白。
- **质感**：卡片与头部使用半透明表面 + 背景模糊 + 顶部高光，和 DSH 的星空背景融合；状态、强调色和进度条按科目 / 模块区分。
- **细节**：首次载入使用骨架屏；隐藏筛选条的原生滚动条；焦点环、按钮按压反馈统一处理。
- **语法库**：与词汇页一致的双栏布局；左侧是统计带、搜索、分类 / 难度 / 状态筛选和专题列表，右侧展示规则、例句、易错点与关键词，底部操作区可切换未学 / 学习中 / 已掌握并收藏。
- **听力库**：左侧材料列表 + 右侧精听工作台；带真人录音的材料默认进入「真人原声」模式，支持整段播放、暂停、停止、±5 秒、拖动进度条与 0.6–1.4 倍变速，并显示来源与许可；其余材料使用「逐句合成」，支持全文连播、暂停 / 继续、停止、重播当前句、语速、美音 / 英音和系统发音人选择；原文逐句可点读，当前句高亮，译文可隐藏，也可一键隐藏原文做盲听；理解题提交后即时判分、显示解析并把分数写进进度。
- **阅读库**：左侧搜索 + 等级 / 难度 / 题型 / 状态四组筛选 + 文章列表，右侧为阅读工作台，两栏等高并各自独立滚动；标题区带等级色标、建议用时与字号切换，正文按段落编号排版并使用衬线字体，题目逐题作答后提交，显示得分环、答对数量与逐题解析，底部附生词卡与阅读技巧；列表与详情都支持收藏和学习状态。
- **套题库**：左侧为分类 / 状态筛选与套题列表，右侧为整卷工作台；顶部是倒计时与开始 / 暂停 / 重置，随后依次展示写作、三篇阅读（12 道题）与翻译，写作和翻译都可展开参考范文，交卷后显示总分环与逐篇得分拆解；列表与详情都支持收藏和学习状态。
- **C 语言 / C++ / Python / Java / Go 模块**：模块页顶部用三张子模块卡切换「系统学习 / 题目 / 库函数汇总（C++、Python、Java、Go 为标准库速查）」；系统学习为「章节列表 + 小节详情」双栏，题目和速查为「可搜索列表 + 详情」双栏；双栏高度约束在一屏内，左右两栏各自滚动，鼠标悬停在哪一栏就用滚轮滚哪一栏，不再需要先滚动整页；题目支持难度筛选、标记已做 / 收藏；C 库函数按 `.h` 头文件分组，C++ 按标准头文件、Python 按标准库模块、Java / Go 按标准库分类分组浏览，组头显示名称与条目数，并支持按组筛选。
- **高等数学 / 线性代数 / 习概**：学习任务收进章节左侧的窄栏，完成数与进度条固定在顶部，任务列表独立滚动；右侧仍为「章节列表 + 章节详情」，任务不再占用整行，章节内容获得更多横向空间；1024px 以下任务栏折回章节上方并横向铺开。
- **主题与适配**：颜色全部走 DSH 主题变量，自动适配深浅色；1024px 以下系统学习任务栏折回上方，900px 以下词汇双栏与 C 语言双栏、760px 以下页面布局自动收成单列；遵循 `prefers-reduced-motion`。

## 安装

```bash
dsh plugin --profile desktop add "link:E:\视频创作\Al运营\大肥鱼\自制插件\dsh-study"
```

安装后：

- 侧边栏出现「智能学习」入口；
- 设置页出现「学习」分栏；
- 学习面板的接口前缀为 `/dsh-study/api`。

## 内置科目：计算机

`id: computer`，在科目注册表中排第一位。包含六个模块：

| 模块 | id | 说明 |
| --- | --- | --- |
| C 语言 | `c-lang` | C 语言学习内容，内部细分为系统学习、题目、库函数汇总三个子模块（排在模块列表首位） |
| C++ | `cpp-lang` | C++ 学习内容，内部细分为系统学习、题目、标准库速查三个子模块（排在 C 语言之后） |
| Python | `py-lang` | Python 学习内容，内部细分为系统学习、题目、标准库速查三个子模块（排在 C++ 之后） |
| Java | `java-lang` | Java 学习内容，内部细分为系统学习、题目、标准库速查三个子模块（排在 Python 之后） |
| Go | `go-lang` | Go 学习内容，内部细分为系统学习、题目、标准库速查三个子模块（排在 Java 之后） |
| 竞赛 | `competition` | 算法竞赛刷题：识别网站难度、AI 逐题解题、按「网站 → 难度」沉淀学习笔记 |

### 竞赛模块（由 dsh-question 合并）

在「计算机 → 竞赛」里分三个页签：

- **刷题**：输入刷题网站 → 识别该站难度划分 → 选难度或写自定义需求 → 指定题数开始。宿主逐题驱动 AI 解题，每解完一题自动写入笔记本；支持取消、失败续跑、单题超时重试。
- **学习笔记**：按网站 / 难度 / 知识点浏览已记录的题目，支持搜索、按知识点分组、查看带行号高亮的代码、导出整本 Markdown。
- **自刷笔记**：只读浏览本地 C++ 刷题文件夹。目录在「设置 → 刷题 → 高级设置 → 自刷笔记目录」中填写，也可用环境变量 `DSH_CPP_DIR` 覆盖；未填写时页面会给出提示，不再依赖固定路径。

原 `dsh-question` 的数据目录保持兼容，合并后不会迁移已有内容：

```
~/.dsh/question.config.json     竞赛配置
~/.dsh/question-notebooks/      学习笔记本（按网站 / 难度分目录）
~/.dsh/question-jobs/           刷题任务状态
~/.dsh/question-work/           解题临时文件
```

接口前缀仍是 `/dsh-question/api`，命令行仍是 `tools/question.mjs`，因此原有的刷题会话和笔记可以直接继续使用。

> 合并后请卸载 / 停用旧的 `dsh-question` 插件，避免两个插件同时注册同一组接口和侧边栏入口。

### C 语言模块（计算机科目下）

`id: c-lang`，是「计算机」科目下的单个模块，不再单独占据首页卡片。内容随插件离线分发，不依赖网络；进入模块后，顶部有三张子模块卡用于切换学习内容：

| 子模块 | 页签 | 内容 |
| --- | --- | --- |
| 系统学习 | `basics` | 19 章 / 65 节：编译、类型、运算符、控制流、函数、数组、指针、字符串、结构体、内存、文件、预处理、位运算、作用域与存储类、调试与错误处理、标准库与算法、链表、C 标准与可移植性、C11/C23 现代特性与并发 |
| 题目 | `problems` | 200 道练习（入门 50 / 简单 80 / 中等 70），覆盖基础语法、数组与字符串、指针、结构体、文件、链表、二叉树、排序查找、动态规划、贪心、回溯与位运算，含输入输出、样例、提示、参考代码与解析 |
| 库函数汇总 | `library` | 12 个头文件 / 95 个条目：原型、参数、返回值、示例与易错点 |

题目页一次加载全部 200 题，左侧列表可独立滚动；搜索和筛选会重新加载结果。如果后续题量超过 200，分页控件会显示在搜索栏右侧，不再藏在列表底部。

筛选区默认显示「全部 / 知识点 / 难度」三个按钮。点击「知识点」后该按钮收起，右侧展开知识点标签，点击标签即可筛选；点击「难度」后同理展开入门 / 简单 / 中等；点击「全部」清除筛选并恢复三个入口。

知识点分类严格对齐「系统学习」的章节：每题只记录一个知识点，且只会是目录中的章节（如「数组」「链表与基础数据结构」），目录外的题目统一归入「其他」。因此同一道题不会同时出现在多个知识点下，筛选结果也不会重复。

数据文件：

```
lib/data/
  c-basics.json     系统学习：章节 → 小节（要点 / 示例代码）
  c-problems.json   题目：题意 / 输入输出 / 提示 / 参考代码 / 解析
  c-library.json    库函数：头文件 → 函数（原型 / 说明 / 示例 / 易错点）
```

题目的「已做 / 收藏」状态单独存储，不写回数据文件：

```
~/.dsh/study/c-progress.json
```

扩展内容只需要编辑对应的 JSON：章节 id、题目 id、函数名在同一数据库内保持唯一，界面、搜索、分页和 CLI 会自动生效。

#### 与《C 语言程序设计（第 2 版）》的对照

课程内容已对照刘鹏辉、李广松主编的《C 语言程序设计（第 2 版）》（2013）做过一轮核对。教材共 10 章，除 Turbo C 图形章节外均已覆盖，并按现代 C 标准做了补充：

| 教材章节 | 模块对应位置 | 处理说明 |
| --- | --- | --- |
| 第 1 章 C 语言概述 | 第 1 章 · 编译与运行 | 覆盖程序结构、编译流程、调试与输入输出；新增 1.5 算法表示与结构化设计（流程图 / N-S 图 / 伪代码） |
| 第 2 章 数据类型和运算 | 第 2、3 章 | 覆盖基本类型、常量、变量、运算符与类型转换；补充 ASCII 连续区间和优先级 / 结合性 |
| 第 3 章 程序流程控制 | 第 4 章 · 控制流 | 覆盖顺序、选择、循环及 `goto` |
| 第 4 章 数组 | 第 6、8 章 | 一维 / 二维数组、字符数组与字符串函数分别展开 |
| 第 5 章 函数 | 第 5、14、16 章 | 覆盖定义、调用、递归与参数传递；作用域 / 存储类、标准库算法独立成章 |
| 第 6 章 指针 | 第 7 章 · 指针 | 覆盖指针运算、指针与数组、多级指针与函数指针；新增 7.5 命令行参数 `argc` / `argv` |
| 第 7 章 结构体、共用体与枚举 | 第 9、17 章 | 覆盖结构体、联合体、枚举、位域与内存对齐；链表独立成章 |
| 第 8 章 编译预处理及位运算 | 第 12、13 章 | 覆盖宏、条件编译、多文件工程、位运算与数据表示 |
| 第 9 章 文件 | 第 11 章 · 文件操作 | 覆盖打开关闭、文本 / 二进制读写、定位与持久化；补充 `ferror` / `clearerr` / `perror` |
| 第 10 章 C 语言图形程序设计 | 未纳入 | 教材使用 Turbo C 2.0 的 BGI 图形库，依赖 DOS 环境，已不适合现代课程；界面开发建议使用平台 API 或跨平台图形库 |

教材成书于 2013 年，示例主要面向 C89 / Turbo C 2.0 / Visual C++ 6.0；模块在此基础上补充了 C99 变长数组与 `stdint.h`、C11 泛型与原子操作、C23 新关键字等现代内容，并始终使用 `gcc -Wall -Wextra` 可编译的写法。

本次扩充后的 200 道题参考代码已用 w64devkit 自带的 GCC 16.2 以 `-std=c11 -Wall -Wextra` 全部编译通过且无警告；其中 196 道按样例输入运行，并与期望输出逐字符比对通过。剩余 4 道中，`p-table` 的样例用省略号占位，`p-file-count`、`p-word-frequency`、`p-config-parse` 依赖外部文件，未做自动比对。1.5 与 7.5 的示例另用 pycparser 做 C99 语法解析并通过。

### C++ 模块（计算机科目下）

`id: cpp-lang`，在「计算机」科目中排在 C 语言之后。数据结构与 C 语言模块完全一致，但使用独立的数据文件和进度文件；进入模块后同样通过顶部三张子模块卡切换：

| 子模块 | 页签 | 内容 |
| --- | --- | --- |
| 系统学习 | `basics` | 13 章 / 39 节：从 C 到 C++、类型与引用、函数与重载、类与对象、构造析构与 RAII、继承与多态、模板、STL 容器、迭代器与算法、智能指针与移动语义、异常与 I/O、现代 C++ 实践、并发与 C++20/23 新特性 |
| 题目 | `problems` | 24 道练习（入门 6 / 简单 10 / 中等 8），覆盖 STL、类与对象、继承、模板、运算符重载、智能指针与动态规划，含参考代码与解析 |
| 标准库速查 | `library` | 8 个标准头文件 / 48 个条目：iostream、string、vector、map、set、algorithm、memory、fstream |

数据文件：

```
lib/data/
  cpp-basics.json     系统学习：章节 → 小节（要点 / 示例代码）
  cpp-problems.json   题目：题意 / 输入输出 / 提示 / 参考代码 / 解析
  cpp-library.json    标准库速查：头文件 → 条目（原型 / 说明 / 示例 / 易错点）
```

题目进度与 C 语言互不影响：

```
~/.dsh/study/cpp-progress.json
```

### Python 模块（计算机科目下）

`id: py-lang`，在「计算机」科目中排在 C++ 之后、竞赛之前。数据结构与 C / C++ 模块一致，使用独立的 `py-*` 数据文件和 `py-progress.json` 进度文件；进入模块后同样通过顶部三张子模块卡切换：

| 子模块 | 页签 | 内容 |
| --- | --- | --- |
| 系统学习 | `basics` | 13 章 / 39 节：第一个 Python 程序、数据类型、控制流、函数、类与对象、异常与上下文管理器、文件与 JSON、模块与包、常用标准库、类型注解、并发、测试与项目结构、迭代器、装饰器与模式匹配 |
| 题目 | `problems` | 24 道练习（入门 6 / 简单 10 / 中等 8），覆盖字符串 / 列表 / 字典 / 集合、Counter、deque、类与 dataclass、魔术方法、生成器、装饰器、JSON 与动态规划，含参考代码与解析 |
| 标准库速查 | `library` | 8 个模块 / 48 个条目：builtins、str、list、dict、set、collections、itertools、functools |

数据文件：

```
lib/data/
  py-basics.json      系统学习：章节 → 小节（要点 / 示例代码）
  py-problems.json    题目：题意 / 输入输出 / 提示 / 参考代码 / 解析
  py-library.json     标准库速查：模块 → 条目（原型 / 说明 / 示例 / 易错点）
```

题目进度与 C 语言、C++ 互不影响：

```
~/.dsh/study/py-progress.json
```

所有示例代码均已通过 CPython 语法检查，题目参考代码在生成阶段逐个跑过样例。

### Java 模块（计算机科目下）

`id: java-lang`，在「计算机」科目中排在 Python 之后、竞赛之前。数据结构与 C / C++ / Python 模块一致，使用独立的 `java-*` 数据文件和 `java-progress.json` 进度文件；进入模块后同样通过顶部三张子模块卡切换：

| 子模块 | 页签 | 内容 |
| --- | --- | --- |
| 系统学习 | `basics` | 13 章 / 39 节：开始使用 Java、类型 / 字符串 / 数组、控制流、方法、类与对象、泛型、集合框架、异常与资源管理、文件与 I/O、Lambda 与 Stream、并发、现代 Java 与工程实践、注解、反射与现代 Java |
| 题目 | `problems` | 24 道练习（入门 6 / 简单 10 / 中等 8），覆盖 Scanner、字符串、数组、排序、Map / Set、栈与队列、类与继承、record、Comparator、迭代器、Stream、正则与动态规划，含完整 `Main` 类与解析 |
| 标准库速查 | `library` | 8 个分类 / 48 个条目：java.lang 基础类、集合框架、函数式与 Stream、文本与正则、文件与 I/O、日期与时间、并发工具、常用工具类 |

数据文件：

```
lib/data/
  java-basics.json     系统学习：章节 → 小节（要点 / 示例代码）
  java-problems.json   题目：题意 / 输入输出 / 提示 / 参考代码 / 解析
  java-library.json    标准库速查：分类 → 条目（原型 / 说明 / 示例 / 易错点）
```

题目进度与 C 语言、C++、Python 互不影响：

```
~/.dsh/study/java-progress.json
```

系统学习示例均在生成阶段用 JDK 编译，题目参考代码逐个编译并跑过样例（24 / 24），标准库示例也全部编译运行通过（48 / 48）。

### Go 模块（计算机科目下）

`id: go-lang`，在「计算机」科目中排在 Java 之后、竞赛之前。数据结构与 C / C++ / Python / Java 模块一致，使用独立的 `go-*` 数据文件和 `go-progress.json` 进度文件；进入模块后同样通过顶部三张子模块卡切换：

| 子模块 | 页签 | 内容 |
| --- | --- | --- |
| 系统学习 | `basics` | 13 章 / 39 节：开始使用 Go、类型 / 字符串 / 常量、控制流与函数、数组 / 切片与 map、方法 / 接口与组合、错误处理与资源管理、并发基础、并发进阶、泛型与类型参数、常用标准库、测试 / 基准与工具链、工程实践、现代 Go 与性能 |
| 题目 | `problems` | 24 道练习（入门 6 / 简单 10 / 中等 8），覆盖输入输出、切片、字符串与 rune、map、结构体排序、二分查找、JSON、接口、错误包装、goroutine / channel、worker pool、context 超时、泛型、LRU 与流水线，含完整 `package main` 与解析 |
| 标准库速查 | `library` | 8 个分类 / 48 个条目：`fmt`、`strings`、`strconv`、`slices`、`maps`、`os` / `io`、`time`、`sync` / `sync/atomic` |

数据文件：

```
lib/data/
  go-basics.json     系统学习：章节 → 小节（要点 / 示例代码）
  go-problems.json   题目：题意 / 输入输出 / 提示 / 参考代码 / 解析
  go-library.json    标准库速查：分类 → 条目（原型 / 说明 / 示例 / 易错点）
```

题目进度与 C 语言、C++、Python、Java 互不影响：

```
~/.dsh/study/go-progress.json
```

系统学习示例均在生成阶段用 Go 1.27.4 编译（39 / 39），题目参考代码逐个编译并跑过样例（24 / 24），标准库条目也已对照官方文档核对签名与示例。

### 知识点完善说明

四个计算机语言模块的课程体系对照各语言的官方标准与文档做了一轮补全，重点补齐教材中容易缺失的现代特性、边界语义和工程实践：

| 模块 | 新增章节 | 主要内容 | 参考口径 |
| --- | --- | --- | --- |
| C | 第 19 章 · C11/C23 现代特性与并发 | `_Generic`、`_Static_assert`、`_Alignof`、`<stdatomic.h>`、`<threads.h>`、C23 的 `nullptr` / `typeof` / `constexpr` / `[[nodiscard]]` 等属性 | ISO/IEC 9899:2011、ISO/IEC 9899:2018、ISO/IEC 9899:2024 |
| C++ | 第 13 章 · 并发与 C++20/23 新特性 | `std::thread` / `std::jthread`、互斥量与条件变量、`std::atomic` 与内存序、ranges、协程、`std::format` / `std::span` / `std::expected` / `std::print` | ISO/IEC 14882:2020（C++20）、ISO/IEC 14882:2024（C++23） |
| Python | 第 13 章 · 迭代器、装饰器与模式匹配 | 迭代器协议与生成器、装饰器与 `contextlib`、结构化模式匹配、海象运算符、异常组与 `TaskGroup` | Python 3.10–3.11 语言参考、PEP 634/635/636、PEP 654 |
| Java | 第 13 章 · 注解、反射与现代 Java | 注解与反射、密封类、record 模式与 switch 模式匹配、虚拟线程、模块化、`BigDecimal` | JDK 21（JEP 409 / 440 / 441 / 444）与 JDK 25 文档 |

同时给每个原有章节补了一条易错或边界知识点，例如 C 的定宽整数与有符号溢出、C++ 的 `auto` 推导丢失引用、Python 的可变默认参数、Java 的 `try-with-resources` 抑制异常等。

验证情况：Python 新章节示例已在 CPython 3.14.6 下实际运行通过；Java 新章节示例已用 JDK 25 编译运行通过；当前构建环境没有可用的 C / C++ 编译器，因此这两门语言的新示例只做了人工审读，未在本机编译。

## 内置科目：大学数学

`id: math`，排在「计算机」之后、「大学英语」之前。当前包含两个模块：

| 模块 | id | 说明 |
| --- | --- | --- |
| 高等数学 | `higher-math` | 12 章 / 48 节系统学习知识库 + 独立习题库 288 题 + 11 项章节任务 + 学习笔记 |
| 线性代数 | `linear-algebra` | 6 章 / 30 节系统学习知识库 + 独立习题库 180 题 + 8 项章节任务 + 学习笔记 |

高等数学知识库按同济大学《高等数学》第八版的章节体系组织（上册 1–7 章、下册 8–12 章），内容随插件离线分发：

| 章 | 主题 | 节数 |
| --- | --- | --- |
| 第 1 章 | 函数与极限 | 4 |
| 第 2 章 | 导数与微分 | 4 |
| 第 3 章 | 微分中值定理与导数的应用 | 4 |
| 第 4 章 | 不定积分 | 4 |
| 第 5 章 | 定积分 | 4 |
| 第 6 章 | 定积分的应用 | 4 |
| 第 7 章 | 微分方程 | 4 |
| 第 8 章 | 向量代数与空间解析几何 | 4 |
| 第 9 章 | 多元函数微分法及其应用 | 4 |
| 第 10 章 | 重积分 | 4 |
| 第 11 章 | 曲线积分与曲面积分 | 4 |
| 第 12 章 | 无穷级数 | 4 |

每节包含五类内容：

- **核心概念**：定义、定理与判断方法；
- **核心公式**：求导、积分、级数、微分方程等常用公式；
- **典型例题**：题干、分步解答与答案；
- **配套练习**：每节 3 道（基础 / 提高 / 综合各 1 道），含提示与答案，共 144 道；
- **易错点**：使用条件、常见错误与符号陷阱。

数据文件为 `lib/data/math-basics.json`。模块页提供「系统学习 / 习题」两个页签：

- **系统学习**：左侧是 11 项可勾选的章节任务，右侧是「章节列表 + 小节详情」，支持按章节标题、知识点、公式、例题和练习内容搜索；练习题答案默认收起。
- **习题**：独立题库页，汇总章节配套练习与教材参考题，支持按章节、难度、题型、做/未做/收藏和关键词筛选，可查看提示、展开答案、标记已做与收藏；展开答案后会继续显示逐步骤的「详细解析」。做题进度单独保存在 `~/.dsh/study/math-problem-progress.json`，不影响知识库数据。

题库由 144 道章节练习和 144 道同济第八版教材题型参考题组成，共 288 题，覆盖 12 章全部知识点；每道题都配有分步解析。

### 线性代数知识库

线性代数按同济大学《线性代数》第六版的章节体系组织，并对照考研线性代数知识框架补充了各章常考内容，共 6 章 / 30 节 / 90 道练习：

| 章 | 主题 | 节数 | 补充的常考内容 |
| --- | --- | --- | --- |
| 第 1 章 | 行列式 | 5 | 范德蒙德、三角与分块三角、递推 / 加边法 |
| 第 2 章 | 矩阵及其运算 | 5 | 伴随矩阵、伴随矩阵的秩、矩阵方程、分块求逆 |
| 第 3 章 | 矩阵的初等变换与线性方程组 | 5 | 含参数方程组讨论、矩阵等价与等价标准形 |
| 第 4 章 | 向量组的线性相关性 | 5 | 向量组等价、生成子空间、基与坐标变换 |
| 第 5 章 | 相似矩阵及二次型 | 5 | 合同关系、惯性定理、规范形、正定性判定 |
| 第 6 章 | 线性空间与线性变换 | 5 | 核与值域、维数定理、不变子空间 |

每章顶部提供「本章知识框架」与「常见考点」，每节包含核心概念、核心公式、典型例题、配套练习（基础 / 提高 / 综合各 1 道）与易错点。数据文件为 `lib/data/linear-algebra.json`，接口前缀为 `/dsh-study/api/lineardb`，命令行入口为 `la-stats` / `la-chapters` / `la-chapter` / `la-exercises` / `la-problems` / `la-problem` / `la-progress`。

模块页同样提供「系统学习 / 习题」两个页签。独立习题库由 90 道章节练习和 90 道同济《线性代数》第七版教材题型参考题组成，共 180 题，每题附分步解析；做题进度单独保存在 `~/.dsh/study/linear-problem-progress.json`。

后续新增概率论等模块时，只需在 `lib/subjects.js` 的 `math.modules` 中追加一项，界面、接口、笔记目录和 CLI 会自动展开。

## 内置科目：大学政治

`id: politics`，排在「大学英语」之后。当前包含一个模块：

| 模块 | id | 说明 |
| --- | --- | --- |
| 习概 | `xi-gai` | 导论 + 17 章系统学习知识库 / 62 个学习专题 / 124 道课后思考 + 6 项模块任务 + 学习笔记 |

### 习概知识库

习概模块依据中宣部、教育部组织编写的《习近平新时代中国特色社会主义思想概论》（高等教育出版社、人民出版社 2023 年版）整理，内容随插件离线分发。章节与专题按教材目录对齐：**导论 6 个专题 + 17 章 54 节，共 62 个学习专题**：

| 部分 | 主题 | 学习专题 |
| --- | --- | --- |
| 导论 | 科学体系与历史地位 | 6 |
| 第 1 章 | 新时代坚持和发展中国特色社会主义 | 3 |
| 第 2 章 | 以中国式现代化全面推进中华民族伟大复兴 | 3 |
| 第 3 章 | 坚持党的全面领导 | 3 |
| 第 4 章 | 坚持以人民为中心 | 3 |
| 第 5 章 | 全面深化改革开放 | 3 |
| 第 6 章 | 推动高质量发展 | 4 |
| 第 7 章 | 社会主义现代化建设的教育、科技、人才战略 | 4 |
| 第 8 章 | 发展全过程人民民主 | 4 |
| 第 9 章 | 全面依法治国 | 3 |
| 第 10 章 | 建设社会主义文化强国 | 4 |
| 第 11 章 | 以保障和改善民生为重点加强社会建设 | 3 |
| 第 12 章 | 建设社会主义生态文明 | 3 |
| 第 13 章 | 维护和塑造国家安全 | 3 |
| 第 14 章 | 建设巩固国防和强大人民军队 | 3 |
| 第 15 章 | 坚持“一国两制”和推进祖国完全统一 | 3 |
| 第 16 章 | 中国特色大国外交和推动构建人类命运共同体 | 3 |
| 第 17 章 | 全面从严治党 | 4 |

每章顶部提供「本章知识框架」与「常见考点」，每个专题包含学习要点、核心表述、材料分析、课后思考（基础 / 提高各 1 道）与易错点。数据文件为 `lib/data/politics.json`，接口前缀为 `/dsh-study/api/politicsdb`，命令行入口为 `xg-stats` / `xg-chapters` / `xg-chapter` / `xg-exercises`。

内容用于课程学习与复习，不替代教材原文；课程标准表述以教材和官方发布为准。后续补充其他政治课程时，在 `lib/subjects.js` 的 `politics.modules` 中追加模块并接入对应数据库即可。

## 内置科目：大学英语

| 模块 | id | 说明 |
| --- | --- | --- |
| 词汇 | `vocabulary` | 四级 / 六级词库、搜索、收藏与掌握度 |
| 语法 | `grammar` | 77 个系统语法专题：16 种时态、句法、从句、非谓语与应试应用，支持分类 / 搜索 / 难度筛选、学习状态与收藏 |
| 听力 | `listening` | 27 段离线听力材料：短对话 / 长对话 / 短文 / 新闻 / 讲座 / 听写 / VOA 真人原声，配套原文、逐句译文、词汇、技巧与理解题，支持真人录音整段播放、逐句合成和自动评分 |
| 口语 | `speaking` | 话题卡、模仿、录音复盘、表达框架 |
| 阅读 | `reading` | 18 篇离线阅读文章（四级 / 六级 / 考研各 6 篇，72 道题），按难度与题型分类，支持筛选、搜索、逐题作答、解析、词汇、技巧、状态与收藏 |
| 套题 | `papers` | 14 套原创模拟整卷（四级 10 套 / 六级 2 套 / 考研 2 套，每套写作 + 3 篇阅读 12 题 + 翻译），支持整卷计时、交卷评分、逐篇拆解、状态与收藏，可导入本地真题 JSON |
| 写作 | `writing` | 结构模板、主体段、整篇成文、自查 |
| 翻译 | `translation` | 长句拆分、文化表达、回译、对照复盘 |

每个模块自带一组可勾选的默认任务。任务只是框架，具体内容由笔记和后续 AI 功能填充。

## 四 / 六级词库

| 词库 | id | 词数 | 文件 |
| --- | --- | --- | --- |
| 四级词汇（核心） | `cet4` | 2607 | `lib/data/cet4.json`（约 0.81 MB） |
| 六级词汇（含四级基础） | `cet6` | 5905 | `lib/data/cet6.json`（约 1.9 MB） |

> **六级词库的收录口径**：按六级大纲收录，共 5905 词，接近官方口径的 5500–6000 词。它包含四级词书中的全部 2607 词，因此与四级词书是包含关系，不是互斥关系；其中六级新增 3298 词。四级词书仍然是 2607 词的核心词表，适合先快速过一遍高频词，再用六级词库补齐大纲。
>
> 重叠词条优先保留新东方词书的音标、例句和常用短语；仅在大纲中出现的词条使用 ECDICT 的音标与中文释义，可能没有例句和短语。两本词书的单词学习进度都按单词记录在 `cet4` / `cet6` 命名空间下，升级词库不会丢失已有标记。

词条字段（紧凑格式）：

```json
{
  "w": "cancel",
  "p": "ˈkænsl",
  "t": ["vt. 取消，撤销；删去"],
  "e": { "en": "How could she abandon her own child?", "zh": "她怎么能抛弃自己的孩子呢？" },
  "ph": [{ "en": "with abandon", "zh": "恣意地，放纵地" }],
  "r": 1
}
```

- `w` 单词、`p` 音标、`t` 释义、`e` 例句、`ph` 常用短语、`r` 词频序。
- 数据来自 [kajweb/dict](https://github.com/kajweb/dict) 的 CET4_3 / CET6_3 词书，以及 [ECDICT](https://github.com/skywind3000/ECDICT) 的 `cet6` 标签词表，已转换为本地紧凑 JSON，仅供个人学习使用。
- 单词学习状态不写回词库文件，单独存在 `vocab-progress.json`，便于升级词库时保留进度。

单词状态分三种：`new`（未学）、`learning`（学习中）、`mastered`（已掌握）；另有独立的收藏标记。

### 发音音频库

| 音频库 | id | 词数 | 文件 |
| --- | --- | --- | --- |
| 四级词汇音频 | `cet4` | 2607 | `lib/data/cet4-audio.json`（约 40 KB） |
| 六级词汇音频 | `cet6` | 5905 | `lib/data/cet6-audio.json`（约 90 KB） |

音频索引保存「全量词表 + URL 模板 + 口音类型」，不把音频文件塞进插件包：

```json
{
  "source": "youdao-dictvoice",
  "urlTemplate": "https://dict.youdao.com/dictvoice?audio={word}&type={type}",
  "accents": {
    "us": { "label": "美音", "type": 2 },
    "uk": { "label": "英音", "type": 1 }
  },
  "format": { "ext": "mp3", "mime": "audio/mpeg" },
  "count": 2607,
  "words": ["cancel", "explosive", "..."]
}
```

- 音频源：有道词典发音接口 `dict.youdao.com/dictvoice`，仅供个人学习使用。
- 首次播放或执行预下载时，音频写入 `~/.dsh/study/audio/<book>/<accent>/<word>.mp3`。
- 已缓存的词再次播放直接读本地文件，不再联网。
- 词库更新后执行 `npm run audio:index` 重新生成音频索引。

按需缓存而不是预装全部音频，是因为 8512 个词 × 2 种口音约 150 MB；按需方案只保留实际听过的词，插件包保持轻量。

## 英语语法数据库

语法模块不再是空任务清单，进入「大学英语 → 语法」就是完整的语法知识库。内容随插件离线分发，共 **9 个分类 / 77 个专题**，按“词法 → 句法 → 时态 → 语态 → 非谓语 → 从句 → 特殊句式 → 构词搭配 → 应试”的系统顺序组织：

| 分类 | id | 专题数 | 覆盖内容 |
| --- | --- | --- | --- |
| 词法基础 | `parts` | 11 | 名词及复数 / 所有格、冠词、代词、限定词、数词、形容词副词、介词、动词分类、连词、主谓一致 |
| 句子与句法 | `syntax` | 7 | 句子成分、五种基本句型、句子种类、语序、否定句、简单句 / 并列句 / 复合句、标点与句子连接 |
| 时态 | `tense` | 16 | 现在 / 过去 / 将来 / 过去将来 × 一般 / 进行 / 完成 / 完成进行，完整覆盖 16 种时态 |
| 语态与情态 | `voice` | 6 | 被动语态、情态动词、情态完成式、虚拟语气、条件句与混合虚拟、使役结构 |
| 非谓语 | `nonfinite` | 7 | 不定式、动名词、分词、非谓语时态语态、动词后接 to do / doing、逻辑主语与悬垂修饰、独立主格 |
| 从句 | `clause` | 8 | 定语从句、名词性从句、状语从句及其进阶用法、从句简化、间接引语与语序 |
| 特殊句式 | `special` | 10 | There be、It 的用法、疑问句体系、反意疑问句、祈使句、感叹句、倒装、强调、省略与替代、比较结构 |
| 构词与搭配 | `lexis` | 4 | 构词法、短语动词、固定搭配与易混词、形近 / 义近词辨析 |
| 四六级应用 | `exam` | 8 | 时态一致、平行结构、长难句拆解、常见中式语法错误、语法填空、短文改错、翻译语法、写作语法 |

分类和专题顺序参考了张道真《英语语法》、薄冰《英语语法手册》、剑桥《English Grammar in Use》以及国家高等教育智慧教育平台英语语法课程的目录，再按中国学习者备考四六级的路径重新组织：先建立句子框架，再补齐词法和时态，最后落到从句、特殊句式和应试题型。

每个专题包含：

```json
{
  "id": "present-perfect",
  "category": "tense",
  "title": "现在完成时",
  "level": "高频",
  "summary": "表示过去发生但与现在有联系的动作，或从过去持续到现在的状态。",
  "rules": ["结构为 have/has + 过去分词。", "..."],
  "examples": [{ "en": "I have lived here for five years.", "zh": "我在这里住了五年。" }],
  "pitfalls": ["不能与明确的过去时间状语连用。"],
  "keywords": ["现在完成时", "since", "for", "过去分词"]
}
```

- `level` 取值为 `基础` / `进阶` / `高频`，界面按它筛选。
- 学习状态分 `new`（未学）、`learning`（学习中）、`mastered`（已掌握），另有独立的收藏标记。
- 状态不写回 `grammar.json`，单独保存在 `~/.dsh/study/grammar-progress.json`，升级词库 / 语法内容不会丢失进度。
- 搜索同时匹配标题、摘要、分类、难度、关键词、规则和易错点。

## 英语听力数据库

进入「大学英语 → 听力」是一个完整的精听工作台。材料随插件离线分发，共 **7 个分类 / 27 段材料**，其中 3 段带 VOA Learning English 公有领域真人原声：

| 分类 | id | 材料数 | 训练重点 |
| --- | --- | --- | --- |
| 短对话 | `short` | 5 | 校园、生活、旅行、工作场景的一问一答，抓取关键信息 |
| 长对话 | `long` | 4 | 课程、项目、租房、实习等多人对话，训练上下文和细节记录 |
| 短文理解 | `passage` | 5 | 健康、环境、科技、社会主题说明文，训练主旨与细节 |
| 新闻听力 | `news` | 4 | 气候、科技、教育、交通新闻，训练数字、地点和事件关系 |
| 讲座与演讲 | `lecture` | 3 | 心理学、经济学、语言学 mini-lecture，训练结构和观点 |
| 听写训练 | `dictation` | 3 | 短句听写材料，配套原文、译文和理解题 |
| VOA 真人原声 | `voa` | 3 | VOA 慢速英语完整课程原声，配套原文、译文与理解题 |

每段材料包含：

```json
{
  "id": "short-library",
  "category": "short",
  "title": "图书馆借书",
  "level": "基础",
  "scene": "校园 · 图书馆",
  "accent": "us",
  "duration": 37,
  "wordCount": 88,
  "transcript": [
    { "speaker": "W", "en": "Excuse me, ...", "zh": "打扰一下，……" }
  ],
  "questions": [
    { "q": "……", "options": ["A", "B", "C"], "answer": 1, "explain": "……" }
  ],
  "vocab": [{ "w": "on hold", "zh": "被预约、暂借保留" }],
  "tips": ["先看题干定位关键词，再回到对话里找同义替换。"]
}
```

带真人录音的材料额外包含 `audio` 字段：

```json
{
  "audio": {
    "kind": "human",
    "file": "voa-lesson-1.mp3",
    "duration": 230,
    "source": "VOA Learning English",
    "credit": "VOA Learning English",
    "license": "Public Domain",
    "sourceUrl": "https://learningenglish.voanews.com/",
    "note": "VOA 完整课程原声，含情景对话与发音练习。"
  }
}
```

- 音频采用双轨播放：有 `audio` 且录音文件存在的材料使用本地真人录音（`<audio>` + 自定义传输条），其余材料回退到浏览器 Web Speech API 的英语语音合成，所有功能离线可用。
- 真人原声模式支持整段播放、暂停、停止、±5 秒、拖动进度条和 0.6–1.4 倍变速；逐句合成模式支持全文连播、暂停 / 继续、停止、逐句点读、重播当前句、0.6–1.4 倍语速和美音 / 英音切换。
- 录音文件缺失或加载失败时，界面会明确提示并自动切到逐句合成，不会留下点了没反应的播放按钮；点原文句子也会自动从真人原声切到逐句跟读。
- 原文可逐句点击播放，当前句高亮；译文可隐藏，原文也可整体隐藏，用于先盲听再核对。
- 每段材料配 2 道理解题，提交后即时判分、显示解析，分数写入听力进度并计入平均分。
- `level` 取值为 `基础` / `进阶` / `高频`；学习状态为 `new` / `learning` / `mastered`，另有独立收藏标记。
- 搜索同时匹配标题、摘要、场景、分类、难度、原文、译文、词汇和技巧。
- 学习状态与分数不写回 `listening.json`，单独保存在 `~/.dsh/study/listening-progress.json`。
- 只有真正提交答题才会写入分数：改状态、收藏不会产生 0 分；分数只接受 0–100 的整数，`null`、空串、布尔值和越界值都会被拒绝。
- 统计只计算数据库中真实存在的材料，已删除材料遗留的进度不会污染「学习中 / 已掌握 / 平均分」。

### 真人录音来源与授权

| 材料 | 文件 | 来源 | 许可 | 时长 |
| --- | --- | --- | --- | --- |
| `voa-lesson-1` | `lib/media/listening/voa-lesson-1.mp3` | VOA Learning English《Lesson 1: Welcome!》 | Public Domain | 约 3:50 |
| `voa-lesson-2` | `lib/media/listening/voa-lesson-2.mp3` | VOA Learning English《Lesson 2: Hello, I'm Anna!》 | Public Domain | 约 4:00 |
| `voa-lesson-3` | `lib/media/listening/voa-lesson-3.mp3` | VOA Learning English《Lesson 3: I'm Here!》 | Public Domain | 约 5:00 |

- VOA Learning English 由美国之音制作，其课程内容标注为公有领域（Public Domain），允许复制、分发与改编；本项目保留来源与署名信息（`audio.source` / `audio.credit` / `audio.license` / `audio.sourceUrl`），UI 中也会显示「VOA Learning English · Public Domain」。
- 原声取自对应课程视频，已去除画面并转成单声道 22.05 kHz / 48 kbps MP3，体积控制在 1.8 MB 以内，便于随插件离线分发。
- 只引入明确可再分发的公有领域录音；不使用来源不明或受版权保护的商业教材音频。其余材料继续由浏览器语音合成朗读，不依赖网络。
- 如需新增真人材料，在 `lib/data/listening.json` 中补充 `audio` 元数据，并把音频放到 `lib/media/listening/`；宿主会通过 `/dsh-study/api/listening/audio?id=` 提供支持 Range 请求的流式播放。

## 英语阅读数据库

进入「大学英语 → 阅读」是一个完整的阅读训练工作台。文章随插件离线分发，**只收录阅读理解题**，不混入词汇、语法或翻译练习，共 **18 篇文章 / 72 道题**：

| 英语等级 | id | 文章数 | 训练定位 |
| --- | --- | --- | --- |
| 四级 | `cet4` | 6 | 校园、生活、科技类说明文，句子结构相对直接 |
| 六级 | `cet6` | 6 | 社会、媒体、环境类议论文，强调观点与论证关系 |
| 考研 | `kaoyan` | 6 | 学术、治理、经济类长文，侧重推理、态度与篇章结构 |

题型先标在文章上（主题型），每道题再单独标注自己的题型：

| 题型 | id | 文章数 | 考查重点 |
| --- | --- | --- | --- |
| 主旨大意 | `main` | 4 | 全文中心、标题选择、作者写作目的 |
| 细节理解 | `detail` | 4 | 定位原文事实、数字、原因与例证 |
| 推理判断 | `infer` | 3 | 基于原文推出未明说的结论 |
| 词义猜测 | `vocab` | 3 | 根据上下文判断词或短语含义 |
| 态度观点 | `attitude` | 2 | 作者或文中人物的态度与立场 |
| 篇章结构 | `structure` | 2 | 段落功能、论证顺序与文章组织方式 |

难度分为 `简单` / `中等` / `困难`，当前分布为 2 / 10 / 6。每篇文章包含 4 道题，主题型一定出现在题目中。

```json
{
  "id": "cet4-library",
  "title": "The Library Without Books",
  "topic": "校园与教育",
  "level": "cet4",
  "type": "main",
  "difficulty": "简单",
  "source": "原创模拟",
  "suggestedMinutes": 6,
  "passage": ["第一段……", "第二段……"],
  "questions": [
    {
      "id": "q1",
      "type": "main",
      "stem": "What is the passage mainly about?",
      "options": ["……", "……", "……", "……"],
      "answer": 1,
      "explain": "定位末段总结句……"
    }
  ],
  "vocab": [{ "w": "serendipity", "zh": "意外发现珍奇事物的能力" }],
  "tips": ["先读题干圈定位词，再回原文找同义替换。"]
}
```

- 列表支持按英语等级、难度、主题型、学习状态筛选，也支持搜索标题、话题、原文、题干、选项、解析、词汇与技巧。
- 详情页按段落编号展示原文，支持小 / 中 / 大三档字号；题目全部作答后才能提交，提交后逐题标出正确 / 错误选项并展开解析。
- 分数按答对题数折算为 0–100 分，只在真实提交时写入；改状态、收藏不会产生 0 分。
- 学习状态为 `new` / `learning` / `mastered`，另有独立收藏标记；统计只计算数据库里真实存在的文章。
- 学习状态与分数不写回 `reading.json`，单独保存在 `~/.dsh/study/reading-progress.json`。

## 英语套题库

进入「大学英语 → 套题」是一套完整的整卷训练工作台。套题按英语等级归为一类，内置 **14 套原创模拟卷 / 168 道阅读题**：

| 分类 | id | 套题数 | 套题 |
| --- | --- | --- | --- |
| 四级套题 | `cet4` | 10 | 校园与成长、健康与城市、学习与修复、城市与表达、城市与健康、社区与边界、自我管理、社区与出行、校园与健康、学习与社区 |
| 六级套题 | `cet6` | 2 | 技术与判断、环境与公共空间 |
| 考研套题 | `kaoyan` | 2 | 效率与治理、大学与劳动 |

四级 10 套共用阅读库中的 6 篇四级文章，按不同主题组合，因此部分题目会在套题之间重复出现；这样可以在不重复编写文章的前提下提供多轮整卷训练。导入真题后，真题套题会单独归入「四级真题（自备）」。

每套题包含三个部分，总时长 80 分钟（写作 30 + 阅读 40 + 翻译 10）：

- **写作**：题目、参考范文与写作提示，范文默认折叠。
- **阅读**：组合阅读数据库中的 3 篇文章，共 12 道题；原文按段落编号，题目逐题作答。
- **翻译**：翻译题目、参考译文与提示，参考答案默认折叠。

整卷工作台提供倒计时、开始 / 暂停 / 重置；12 道阅读题全部作答后才能交卷，分数按答对题数折算为 0–100 分。交卷后显示总分环和逐篇得分拆解，并把得分与用时写入进度。学习状态为 `new` / `learning` / `mastered`，另有独立收藏标记；只改状态或收藏不会产生 0 分。

> **关于历年真题**：历年大学英语四级真题原文属于考试机构的版权内容，插件不内置、也不随附任何真题原文。内置 14 套题均为原创模拟题，已在 `kind` / `source` 字段和数据说明中明确标注。如需练习自己合法获取的真题，可用 `paper-import` 导入本地 JSON 文件。

内置模拟题只用于演示整卷流程，数量不冒充真题。真题套数取决于你导入的文件：把 2015–2024 年每年 6 月 / 12 月的真题分别存成 JSON，放进同一个目录，一次就能导入 20 套，并在「四级真题（自备）」分类下集中显示。

```bash
# 先生成一份可填写的模板
node tools/study.mjs paper-template --out ./papers/cet4-2024-06.json

# 把同一目录下的所有 JSON 合并导入（按文件名排序）
node tools/study.mjs paper-import --dir ./papers
```

导入文件格式与内置数据一致：

```json
{
  "categories": [{ "id": "real-cet4", "name": "四级真题（自备）" }],
  "papers": [
    {
      "id": "custom-real-set",
      "category": "real-cet4",
      "title": "自备四级真题",
      "kind": "real",
      "year": 2024,
      "month": 6,
      "duration": 90,
      "passages": [
        {
          "id": "custom-p1",
          "title": "Passage One",
          "paragraphs": ["第一段……", "第二段……"],
          "questions": [
            {
              "id": "q1",
              "type": "detail",
              "typeName": "细节理解",
              "stem": "……",
              "options": ["……", "……", "……", "……"],
              "answer": 0,
              "explain": "……"
            }
          ]
        }
      ],
      "writing": { "prompt": "……", "sample": "……", "tips": ["……"] },
      "translation": { "prompt": "……", "reference": "……", "tips": ["……"] }
    }
  ]
}
```

也可以用 `passageIds` 直接引用阅读数据库中的文章。导入前会先合并校验，校验失败会恢复原文件，避免写坏已有数据。自定义套题保存在 `~/.dsh/study/papers-custom.json`，进度保存在 `~/.dsh/study/papers-progress.json`。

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
  c-progress.json        C 语言题目状态与收藏（键：p-bubble）
  cpp-progress.json      C++ 题目状态与收藏（键：cpp-hello）
  py-progress.json       Python 题目状态与收藏（键：py-hello）
  java-progress.json     Java 题目状态与收藏（键：java-hello）
  go-progress.json       Go 题目状态与收藏（键：go-hello）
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

## HTTP 接口

宿主侧接口都带 Host / Origin 信任栅栏，只接受本机或 DSH 信任的来源。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/dsh-study/api/settings` | 配置 + 科目列表 |
| POST | `/dsh-study/api/settings` | 保存配置；`{ "reset": true }` 恢复默认 |
| GET | `/dsh-study/api/subjects` | 科目注册表 |
| GET | `/dsh-study/api/home` | 首页科目卡片：模块数、笔记数、任务完成度 |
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
| GET | `/dsh-study/api/mathdb/stats` | 高等数学知识库总览：章数 / 节数 / 练习题数 |
| GET | `/dsh-study/api/mathdb/chapters?q=` | 高等数学章节列表，支持关键词搜索 |
| GET | `/dsh-study/api/mathdb/chapter?id=` | 高等数学章节详情：要点 / 公式 / 例题 / 练习 / 易错点 |
| GET | `/dsh-study/api/mathdb/exercises?chapter=&q=&level=&limit=` | 高等数学配套练习，支持章节 / 关键词 / 难度 / 数量筛选 |
| GET | `/dsh-study/api/lineardb/stats` | 线性代数知识库总览：章数 / 节数 / 练习题数 |
| GET | `/dsh-study/api/lineardb/chapters?q=` | 线性代数章节列表，支持关键词搜索 |
| GET | `/dsh-study/api/lineardb/chapter?id=` | 线性代数章节详情：知识框架 / 常见考点 / 要点 / 公式 / 例题 / 练习 / 易错点 |
| GET | `/dsh-study/api/lineardb/exercises?chapter=&q=&level=&limit=` | 线性代数配套练习，支持章节 / 关键词 / 难度 / 数量筛选 |
| GET | `/dsh-study/api/politicsdb/stats` | 习概知识库总览：章数 / 专题数 / 课后思考数与资料来源 |
| GET | `/dsh-study/api/politicsdb/chapters?q=` | 习概章节列表，支持关键词搜索 |
| GET | `/dsh-study/api/politicsdb/chapter?id=` | 习概章节详情：知识框架 / 常见考点 / 学习要点 / 核心表述 / 材料分析 / 课后思考 / 易错点 |
| GET | `/dsh-study/api/politicsdb/exercises?chapter=&q=&level=&limit=` | 习概课后思考，支持章节 / 关键词 / 难度 / 数量筛选 |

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

## 扩展新科目

通用任务清单型科目只改 `lib/subjects.js`：在 `SUBJECTS` 数组里追加一项。

```js
{
  id: 'data-structure',
  name: '数据结构',
  badge: 'DS',
  description: '……',
  modules: [
    {
      id: 'linear',
      name: '线性表',
      short: '线',
      intro: '……',
      goals: ['……'],
      tasks: [
        { id: 'linear-array', title: '手写动态数组' },
      ],
    },
  ],
}
```

保存后重启插件，首页科目卡片、模块页、笔记目录、CLI 和接口会自动支持这种通用科目，不需要改 `lib/index.js` 或 `lib/client.js`。

如果新科目需要独立的数据文件或专属界面（例如题库、阅读器、计时套题），仍需要在 `lib/index.js` 注册数据接口、在 `lib/client.js` 注册对应面板；`subjects.js` 只负责科目与模块的元数据和任务清单。

## 开发自检

```bash
npm run check       # 遍历 lib/ 与 tools/ 下所有 .js / .mjs 做语法检查
npm test            # 全量测试：科目 / 笔记 / 路径安全 / 进度 / 词库排序 / 单词状态 / 音频索引 + 竞赛模块（语言映射 / 编译校验 / 高亮分词 / 笔记筛选 / 任务编排 / 设置校验 / 来源栅栏）+ C / C++ / Python / Java / Go 数据库（数据完整性 / 搜索筛选 / 题目进度 / 宿主接口 / 客户端注册）+ 高等数学知识库（12 章 / 48 节 / 144 道练习数据完整性 / 搜索筛选 / 命令行 / 宿主接口 / 客户端注册）+ 线性代数知识库（6 章 / 30 节 / 90 道练习数据完整性 / 知识框架与考点 / 搜索筛选 / 命令行 / 宿主接口 / 客户端注册）+ 数学独立习题库（288 / 180 题数据完整性 / 章节、难度、题型、状态筛选 / 做题进度 / 命令行 / 宿主接口 / 客户端页签 / 行列式与矩阵排版）+ 习概知识库（导论 + 17 章 / 62 个专题 / 124 道课后思考数据完整性 / 搜索筛选 / 命令行 / 宿主接口 / 客户端注册 / 科目顺序）+ 语法数据库（数据完整性 / 搜索筛选 / 进度统计 / 宿主接口）+ 听力数据库（数据完整性 / 搜索筛选 / 分数与状态 / 空分数与命令行校验 / 孤儿进度统计 / 真人录音文件与 Range 流式接口 / 宿主接口 / 客户端注册）+ 阅读数据库（18 篇文章 / 72 道题数据完整性 / 等级、难度、题型、状态与全文搜索 / 分数与状态 / 空分数与命令行校验 / 孤儿进度统计 / 宿主接口 / 客户端注册）+ 英语套题库（14 套题 / 168 道题数据完整性 / 分类、状态、搜索与分页 / 分数、用时与收藏 / 本地 JSON 导入与失败恢复 / 命令行 / 宿主接口 / 客户端注册）
npm run audio:index # 词库更新后重新生成四六级音频索引
```

## 目录结构

```
dsh-study/
  package.json          DSH 插件清单（bundle patch + client slots）
  cordis.patch.yml      挂载声明
  icon.svg              侧边栏图标
  lib/
    index.js            宿主：/dsh-study/api + /dsh-question/api 路由挂载 + 信任栅栏
    client.js           客户端：设置页 / 侧边栏 / 导航、词汇学习、语法库、听力库、阅读库、套题库、竞赛刷题、高等数学 / 线性代数 / 习概知识库与 C / C++ / Python / Java / Go 数据库界面
    subjects.js         科目注册表（扩展点）
    vocab.js            四 / 六级词库服务与单词进度
    grammar.js          英语语法数据库服务（专题 / 筛选 / 学习进度）
    listening.js        英语听力数据库服务（材料 / 筛选 / 状态 / 答题分数 / 真人录音元数据与文件定位）
    reading.js          英语阅读数据库服务（文章 / 等级 / 难度 / 题型 / 筛选 / 状态与答题分数）
    papers.js           英语套题服务（整卷 / 写作 / 阅读 / 翻译 / 计时得分 / 本地真题导入）
    cdb.js              C / C++ / Python / Java / Go 数据库服务（章节 / 题目 / 速查 / 题目进度）
    mathdb.js           高等数学知识库服务（12 章 / 48 节：要点 / 公式 / 例题 / 练习 / 易错点，含练习筛选）
    lineardb.js         线性代数知识库服务（6 章 / 30 节：知识框架 / 考点 / 要点 / 公式 / 例题 / 练习 / 易错点，含练习筛选）
    politicsdb.js       习概知识库服务（导论 + 17 章 / 62 个专题：知识框架 / 考点 / 要点 / 核心表述 / 材料分析 / 课后思考 / 易错点，含筛选）
    audio.js            发音 URL 构建、按需下载与本地缓存
    store.js            笔记与任务进度存储
    config.js           配置读写
    paths.js            数据目录解析
    fsx.js              原子写与目录检查
    competition/        竞赛模块（合并自 dsh-question）
      host.js           宿主路由 + 任务编排 + 信任栅栏
      config.js         竞赛设置读写
      jobs.js           任务状态存储
      notebook.js       学习笔记本（网站 → 难度 → 条目）
      sites.js          刷题网站识别与默认分级
      languages.js      语言映射
      verify.js         编译 / 样例校验
      selfnotes.js      自刷笔记目录浏览
      paths.js          ~/.dsh/question-* 数据目录解析
    data/
      cet4.json         四级词库（2607 词）
      cet6.json         六级词库（5905 词，含四级基础）
      cet4-audio.json   四级音频索引（2607 词）
      cet6-audio.json   六级音频索引（5905 词）
      grammar.json      英语语法（9 个分类 / 77 个专题）
      listening.json    英语听力（7 个分类 / 27 段材料，含 3 段 VOA 真人原声）
      reading.json      英语阅读（18 篇文章 / 72 道阅读理解题，四级 / 六级 / 考研各 6 篇）
      papers.json       英语套题（14 套原创模拟整卷，每套写作 + 3 篇阅读 12 题 + 翻译）
      c-basics.json     C 语言系统学习（19 章 / 65 节）
      c-problems.json   C 语言题目（200 题，含参考代码与解析）
      c-library.json    C 标准库速查（12 个头文件 / 95 个条目）
      cpp-basics.json   C++ 系统学习（13 章 / 39 节）
      cpp-problems.json C++ 题目（24 题，含参考代码与解析）
      cpp-library.json  C++ 标准库速查（8 个头文件 / 48 个条目）
      py-basics.json    Python 系统学习（13 章 / 39 节）
      py-problems.json  Python 题目（24 题，含参考代码与解析）
      py-library.json   Python 标准库速查（8 个模块 / 48 个条目）
      java-basics.json   Java 系统学习（13 章 / 39 节）
      java-problems.json Java 题目（24 题，含参考代码与解析）
      java-library.json  Java 标准库速查（8 个分类 / 48 个条目）
      go-basics.json     Go 系统学习（13 章 / 39 节）
      go-problems.json   Go 题目（24 题，含参考代码与解析）
      go-library.json    Go 标准库速查（8 个分类 / 48 个条目）
      math-basics.json   高等数学系统学习（12 章 / 48 节 / 144 道练习 + 144 道教材参考题，含公式 / 例题 / 易错点）
      linear-algebra.json 线性代数系统学习（6 章 / 30 节 / 90 道练习 + 90 道教材参考题，含知识框架 / 考点 / 公式 / 例题 / 易错点）
      politics.json     习概系统学习（导论 + 17 章 / 62 个专题 / 124 道课后思考，含知识框架 / 考点 / 核心表述 / 材料分析 / 易错点）
    media/
      listening/
        voa-lesson-1.mp3  VOA Learning English 真人原声（Public Domain）
        voa-lesson-2.mp3
        voa-lesson-3.mp3
  tools/
    study.mjs           AI / 终端命令行（科目 / 笔记 / 词库 / 音频 / 语法 / 听力 / 阅读 / 套题 / 高等数学 / 线性代数 / 习概 / C / C++ / Python / Java / Go 数据库）
    question.mjs        AI / 终端命令行（竞赛：detect / record / list / show）
    build-audio-index.mjs  从词库生成音频索引
  test/
    p0.test.mjs           科目 / 笔记 / 词库等单元测试
    competition.test.mjs  竞赛模块测试
    cdb.test.mjs          C 语言数据库、接口与客户端注册测试
    cppdb.test.mjs        C++ 数据库、接口与客户端注册测试
    pydb.test.mjs         Python 数据库、接口与客户端注册测试
    javadb.test.mjs       Java 数据库、接口与客户端注册测试
    godb.test.mjs         Go 数据库、接口与客户端注册测试
    grammar.test.mjs      语法数据库、筛选、进度与接口测试
    listening.test.mjs    听力数据库、筛选、分数、进度、真人录音与 Range 接口测试
    reading.test.mjs      阅读数据库、等级 / 难度 / 题型筛选、分数、进度、命令行与接口测试
    papers.test.mjs       套题库、分类筛选、整卷分数与用时、本地导入、命令行与接口测试
    mathdb.test.mjs       高等数学知识库、搜索、命令行、接口与客户端注册测试
    lineardb.test.mjs     线性代数知识库、搜索、命令行、接口与客户端注册测试
    politicsdb.test.mjs   习概知识库、搜索、命令行、接口、客户端注册与科目顺序测试
```

## 后续可接的能力

- 在宿主里注入 `sessionController`，让 agent 生成学习计划、批改作文、按词库出测验；
- 词汇页加入拼写测试、听音辨词、错词本和每日打卡；
- 继续扩充 C / C++ / Python / Java / Go 题库与标准库条目，数据文件结构保持不变；
- 按科目注册表增加更多大学计算机科目。
