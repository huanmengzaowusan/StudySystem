# StudySystem · dsh-study

面向大学课程的 **DSH 桌面学习插件**：**计算机 / 大学数学 / 大学英语 / 大学政治**四大科目，内置离线知识库、考研 408 系统、竞赛刷题 IDE、章节微课与学习数据仪表盘。

- **仓库**：<https://github.com/huanmengzaowusan/StudySystem>
- **形态**：DSH 宿主插件（`cordis.patch.yml` 声明挂载），侧边栏「智能学习」入口 + 设置页「学习」分栏
- **接口**：宿主 `/dsh-study/api`，竞赛模块沿用 `/dsh-question/api`
- **规模**：约 3.3 万行源码 + 1.2 万行测试，约 11 MB 离线学习数据，356 个自动化测试全绿、ESLint 零警告
- **许可**：MIT

## 特性

- **离线知识库**：11 本系统学习教材（8 门编程语言 + 高等数学 + 线性代数 + 习概）与英语全套词库 / 语法 / 听力 / 阅读 / 套题 / 写作 / 翻译内容随插件分发，装完即用，不依赖网络。
- **考研 408**：数据结构 / 计算机组成原理 / 操作系统 / 计算机网络四门课，20 章 / 237 个知识点，大字阅读 + 例题练习 + 本地错题本。
- **刷题 IDE**：洛谷 / 蓝桥云课题库直连官方接口，IDE 风格编辑器、本地编译评测（AC / WA / TLE / RE / CE）、交卷计分与提交历史。
- **章节微课**：每本书切成 5–10 分钟一节，课前诊断 → 正文 → 课后即时测，支持 7 / 21 天路线图。
- **今日学习闭环**：先测后学、间隔重测（1/3/7/15/30 天）、错题自动生成同知识点变式题。
- **学习记录仪表盘**：学习时长、正确率、掌握趋势、复习队列、错因归类、打卡热力图。
- **站点登录态**：内置浏览器驱动登录洛谷 / 蓝桥云课，Cookie 只存服务端。

## 安装

克隆后用 DSH 的插件命令按本地路径安装（把 `<克隆目录>` 换成实际路径）：

```bash
git clone https://github.com/huanmengzaowusan/StudySystem.git
dsh plugin --profile desktop add "link:<克隆目录>"
```

要求 **Node.js ≥ 20**（见 `.nvmrc`）。刷题 IDE 的本地评测需要系统里装有 `g++`（C++）、`python`（Python）或 JDK（Java），缺哪个就只支持剩余语言，评测前会自动探测并提示。

安装后侧边栏出现「智能学习」入口，面板顶部是「学习记录 / 学习模块 / 设置」三个页签。

## 界面导航

```
主面板页签：学习记录（数据可视化仪表盘） | 学习模块 | 设置
学习模块：科目卡片（计算机 / 大学数学 / 大学英语 / 大学政治）
  → 科目页 → 模块页
    → 编程语言：先选语言（C / C++ / Python / Java / Go / MySQL / HTML / CSS），再选系统学习 / 题目 / 速查
    → 竞赛：刷题 / 学习笔记 / 自刷笔记
    → 考研 408：课程 → 章节 → 知识点（←/→ 翻页，Esc 返回）
    → 英语：词汇 / 语法 / 听力 / 口语 / 阅读 / 套题 / 写作 / 翻译
    → 其它模块：任务清单 + 学习笔记
```

界面细节（双栏工作台、主题适配、动效、空状态、筛选器行为等）见 [docs/ui.md](docs/ui.md)。

## 科目与模块

| 科目 | 模块 | 内容规模 |
| --- | --- | --- |
| 计算机 | 编程语言 | 8 门语言：C（19 章 / 260 知识点 / 228 题）、C++、Python、Java、Go（各 13 章 / 156 知识点）、MySQL、HTML、CSS（各 12 章 / 144 知识点），各含标准库 / 标签 / 属性速查 |
| 计算机 | 考研 408 | 四门专业课 20 章 / 237 个知识点，配套例题、练习与错题本 |
| 计算机 | 竞赛 | 洛谷 / 蓝桥云课题库直连，IDE 编辑器、本地评测、提交历史、AI 逐题解题与学习笔记 |
| 大学数学 | 高等数学 | 12 章 / 48 节 / 192 条知识点，配套练习 + 独立习题库 288 题 |
| 大学数学 | 线性代数 | 6 章 / 30 节 / 208 条知识点，独立习题库 180 题 |
| 大学英语 | 词汇 | 四级 5,546 词 + 六级 5,905 词（去重 7,382），美音 / 英音发音缓存 |
| 大学英语 | 语法 | 9 个分类 / 77 个专题，覆盖 16 种时态、从句、非谓语与应试句式 |
| 大学英语 | 听力 | 7 个分类 / 27 段材料，含 3 段 VOA 真人原声 |
| 大学英语 | 口语 | 12 张话题卡，六类场景 × 三级难度 |
| 大学英语 | 阅读 | 18 篇文章 / 72 道阅读理解题（四级 / 六级 / 考研各 6 篇） |
| 大学英语 | 套题 | 14 套原创模拟整卷，写作 + 3 篇阅读 + 翻译，整卷计时与交卷评分 |
| 大学英语 | 写作 | 13 道题，含提纲、结构模板、范文与草稿自评分 |
| 大学英语 | 翻译 | 13 篇段落，含参考译文、逐句拆解与草稿自评分 |
| 大学政治 | 习概 | 导论 + 17 章 / 62 个专题 / 187 条核心表述 / 124 道课后思考 |

各模块的详细目录、知识点口径与教材对照见 [docs/modules.md](docs/modules.md)。

## 数据与存储

学习数据全部落在本机 `~/.dsh/study/`：

```
~/.dsh/study/
  config.json            配置：默认科目、每日目标、笔记目录、模型路由
  progress.json          任务勾选进度
  *-progress.json        各模块学习状态、收藏、答题分数与草稿
  activity.jsonl         学习活动事件流（超 4MB 轮转为 .1）
  activity-time.json     每日学习时长聚合与最近学习位置
  daily-progress.json    今日学习：作答统计、复习间隔与错题库
  lesson-progress.json   章节微课完成状态与 7 / 21 天路线图
  exam408-progress.json 考研 408 知识点状态、作答与错题本
  audio/<book>/<accent>/  发音音频缓存（按需下载，离线可复听）
  notebooks/<科目>/<模块>/  学习笔记（Markdown）
```

竞赛模块沿用 `~/.dsh/question-*` 系列目录（题库缓存、提交历史、笔记本、任务状态），合并自 `dsh-question` 后保持兼容，无需迁移。完整清单见 [docs/data.md](docs/data.md)。

## 命令行与接口

`tools/study.mjs` 与 `tools/question.mjs` 是给终端与 agent 用的数据入口，与宿主共用同一套存储和文件锁：

```bash
node tools/study.mjs subjects                 # 科目与模块清单
node tools/study.mjs overview --subject english
node tools/study.mjs list --subject english --module vocabulary
node tools/question.mjs detect --url https://www.luogu.com.cn/problem/P1002
```

完整命令清单见 [docs/cli.md](docs/cli.md)，HTTP 接口表见 [docs/api.md](docs/api.md)。

## 扩展新科目

科目注册表 `lib/core/subjects.js` 是唯一扩展点：往 `SUBJECTS` 数组追加一项，首页卡片、模块页、笔记目录、CLI 与接口会自动展开。

```js
{
  id: 'data-structure',
  name: '数据结构',
  badge: 'DS',
  description: '……',
  modules: [
    { id: 'linear', name: '线性表', short: '线', intro: '……', goals: ['……'],
      tasks: [{ id: 'linear-array', title: '手写动态数组' }] },
  ],
}
```

若新科目需要独立数据文件或专属界面（如题库、阅读器、计时套题），还需在 `index.js` 注册数据接口、在 `client.js` 注册对应面板。

## 开发

```bash
npm install
npm run build        # 由 client/ 源码打包生成 client.js（产物勿手改）
npm run lint         # ESLint，零警告门槛
npm test             # 全量测试（356 个）
npm run check        # lint + test
npm run audio:index  # 词库更新后重新生成发音音频索引
```

测试覆盖科目 / 笔记 / 信任栅栏 / 进度存储、今日学习与间隔复习、章节微课、词库与音频、语法 / 听力 / 阅读 / 套题 / 写作 / 翻译 / 口语、竞赛与刷题工作台、站点登录、考研 408，以及各语言 / 数学 / 政治数据库的完整性与前端注册。

## 目录结构

```
dsh-study/
  index.js              宿主半边：路由挂载 + 信任栅栏
  client.js             客户端构建产物（由 client/ 经 npm run build 生成）
  client/               客户端源码（导航 / 仪表盘 / 各模块面板 / 课程阅读器）
  lib/
    core/               科目注册表、存储、路径、配置、活动与今日学习
    data/               离线学习数据（知识库、词库、题库、408 章节）
    english/ math/ computer/ politics/ exam408/ competition/ browser/ media/
  tools/                命令行入口与构建脚本
  test/                 自动化测试
  docs/                 详细文档
```

逐文件说明见 [docs/structure.md](docs/structure.md)。

## 文档

| 文档 | 内容 |
| --- | --- |
| [docs/ui.md](docs/ui.md) | 界面设计与交互细节 |
| [docs/modules.md](docs/modules.md) | 各科目模块的内容规模与教材对照 |
| [docs/data.md](docs/data.md) | 数据目录逐项说明 |
| [docs/cli.md](docs/cli.md) | 命令行完整用法 |
| [docs/api.md](docs/api.md) | HTTP 接口完整列表 |
| [docs/structure.md](docs/structure.md) | 目录结构逐文件说明 |
| [docs/roadmap.md](docs/roadmap.md) | 后续可接的能力 |

## License

MIT
