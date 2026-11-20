/**
 * 科目注册表 —— 整个学习框架的扩展点。
 *
 * 新增一个科目（例如「数据结构」「计算机网络」）只需要在这里追加一项：
 *   - id / name / badge / description
 *   - modules[]：学习模块（id / name / short / intro / goals / tasks）
 *
 * 数据目录、API、UI 和 tools/study.mjs 都会自动按注册表展开，不需要改其他文件。
 * task.id 在同一个模块内必须唯一，它也是 progress.json 里的勾选键。
 */

export const SUBJECTS = [
  {
    id: 'computer',
    name: '计算机',
    badge: 'CS',
    description: '计算机相关课程的学习框架。当前包含 C 语言、C++、Python、Java、Go 与竞赛六个模块。',
    modules: [
      {
        id: 'c-lang',
        name: 'C 语言',
        short: 'C',
        intro: 'C 语言学习内容，内部细分为系统学习、题目练习、库函数汇总三个子模块，内容随插件离线分发。',
        goals: ['按章节掌握 C 语言核心语法', '通过练习和库函数速查形成自己的知识索引'],
        tasks: [],
      },
      {
        id: 'cpp-lang',
        name: 'C++',
        short: 'C++',
        intro: 'C++ 学习内容，内部细分为系统学习、题目练习、标准库速查三个子模块，覆盖 C++17 核心语法与 STL。',
        goals: ['理解面向对象、RAII 与现代 C++ 特性', '熟练使用 STL 容器、算法与智能指针'],
        tasks: [],
      },
      {
        id: 'py-lang',
        name: 'Python',
        short: 'Py',
        intro: 'Python 学习内容，内部细分为系统学习、题目练习、标准库速查三个子模块，覆盖语言基础、面向对象、异常、类型注解与并发。',
        goals: ['掌握 Python 的数据模型、函数与面向对象写法', '熟练使用标准库完成文件、数据与并发任务'],
        tasks: [],
      },
      {
        id: 'java-lang',
        name: 'Java',
        short: 'Java',
        intro: 'Java 学习内容，内部细分为系统学习、题目练习、标准库速查三个子模块，覆盖语言基础、面向对象、集合、泛型、流与并发。',
        goals: ['掌握 Java 的面向对象模型、集合框架与泛型', '熟练使用 Stream、I/O 与并发工具解决实际问题'],
        tasks: [],
      },
      {
        id: 'go-lang',
        name: 'Go',
        short: 'Go',
        intro: 'Go 学习内容，内部细分为系统学习、题目练习、标准库速查三个子模块，覆盖语言基础、接口、错误处理、并发、泛型、测试与工程实践。',
        goals: ['掌握 Go 的类型系统、接口与错误处理惯例', '熟练使用 goroutine、channel 与标准库构建并发服务'],
        tasks: [],
      },
      {
        id: 'competition',
        name: '竞赛',
        short: '赛',
        intro: '算法竞赛刷题：识别刷题网站的难度划分，AI 逐题解题并把中文思考过程写进学习笔记本。',
        goals: ['按网站难度稳定刷题', '把解题思路沉淀成可复习的笔记'],
        tasks: [],
      },
    ],
  },
  {
    id: 'math',
    name: '大学数学',
    badge: 'MA',
    description: '大学数学学习框架：当前包含高等数学、线性代数模块，笔记与进度按模块分别归档。',
    modules: [
      {
        id: 'higher-math',
        name: '高等数学',
        short: '数',
        intro: '高等数学学习内容：以极限为起点，串联一元与多元微积分、无穷级数和常微分方程；系统学习与独立习题库（288 题）双页签，按章节任务推进并沉淀公式速查与错题。',
        goals: ['系统掌握极限、微分、积分与级数的核心方法', '形成可复习的题型清单、公式速查与错题记录'],
        tasks: [
          { id: 'math-limit', title: '整理极限计算：等价无穷小、洛必达法则、泰勒展开各 3 例' },
          { id: 'math-derivative', title: '梳理一元微分学：导数公式表，复合 / 隐函数 / 参数方程求导' },
          { id: 'math-mean-value', title: '整理中值定理：罗尔、拉格朗日、柯西的适用条件与常见题型' },
          { id: 'math-indefinite', title: '归纳不定积分方法：换元、分部、有理函数积分' },
          { id: 'math-definite', title: '练习定积分应用：面积、体积、弧长各 2 题' },
          { id: 'math-multivariate', title: '整理多元微分：偏导、全微分、极值与拉格朗日乘数法' },
          { id: 'math-multiple-integral', title: '练习重积分：直角坐标与极坐标互换，各做 2 题' },
          { id: 'math-series', title: '判断级数敛散性：正项、交错、幂级数收敛域各 3 题' },
          { id: 'math-ode', title: '掌握一阶微分方程与二阶常系数线性方程解法' },
          { id: 'math-vector', title: '复习向量代数与空间解析几何：平面、直线、曲面方程' },
          { id: 'math-review', title: '每周整理 1 份错题与公式速查' },
        ],
      },
      {
        id: 'linear-algebra',
        name: '线性代数',
        short: '线',
        intro: '线性代数学习内容：以行列式与矩阵为起点，串联线性方程组、向量组、特征值与二次型，最后抽象到线性空间与线性变换；每章附知识框架与常见考点，并提供独立习题库（180 题）。',
        goals: ['系统掌握行列式、矩阵运算与线性方程组的解法', '理解线性相关、秩、特征值与对角化的判定方法', '能完成二次型标准化与线性变换的矩阵表示', '按知识框架与考点清单自查掌握情况'],
        tasks: [
          { id: 'la-determinant', title: '整理行列式性质与按行（列）展开，完成 3 道计算题' },
          { id: 'la-matrix', title: '熟练掌握矩阵乘法、转置、逆矩阵与分块矩阵' },
          { id: 'la-rank', title: '练习初等变换求秩，判断线性方程组解的情况' },
          { id: 'la-vector', title: '判断向量组线性相关性，求秩与最大无关组' },
          { id: 'la-equation', title: '掌握齐次 / 非齐次线性方程组解的结构与通解写法' },
          { id: 'la-eigen', title: '求特征值与特征向量，判断矩阵能否对角化' },
          { id: 'la-quadratic', title: '用正交变换化二次型为标准形，判断正定性' },
          { id: 'la-space', title: '理解线性空间、基、坐标与基变换' },
          { id: 'la-review', title: '每周整理 1 份线性代数公式与错题' },
        ],
      },
    ],
  },
  {
    id: 'english',
    name: '大学英语',
    badge: 'EN',
    description: '大学英语学习框架：词汇、语法、听力、口语、阅读、套题、写作、翻译八个模块，笔记与进度按模块分别归档。',
    modules: [
      {
        id: 'vocabulary',
        name: '词汇',
        short: '词',
        intro: '按主题与词频积累核心词汇，建立自己的词表、复习节奏和例句库。',
        goals: ['覆盖四级 / 六级高频词', '新词能在句子里主动使用'],
        tasks: [
          { id: 'vocab-daily', title: '每天新词 20 个，并复习昨天的词表' },
          { id: 'vocab-root', title: '整理 1 组词根 / 词缀，例词不少于 5 个' },
          { id: 'vocab-sentence', title: '为每个新词写 1 个完整例句' },
          { id: 'vocab-review', title: '每周做一次错词回顾，更新易错词表' },
        ],
      },
      {
        id: 'grammar',
        name: '语法',
        short: '法',
        intro: '把语法拆成可复用的小专题，配合错句本，避免同一类错误反复出现。',
        goals: ['建立语法专题清单', '形成个人错句本与改写记录'],
        tasks: [
          { id: 'grammar-tense', title: '整理时态体系，写出每种的典型用法与例句' },
          { id: 'grammar-clause', title: '梳理从句：定语 / 状语 / 名词性从句各 3 例' },
          { id: 'grammar-nonfinite', title: '总结非谓语动词的判定步骤' },
          { id: 'grammar-errors', title: '把本周错句抄进错句本并改写' },
        ],
      },
      {
        id: 'listening',
        name: '听力',
        short: '听',
        intro: '离线听力材料库：短对话、长对话、短文、新闻、讲座与听写，并附 VOA Learning English 真人原声，逐句精听、译文核对、理解题自测。',
        goals: ['适应四六级听力语速', '能对听力材料做结构化笔记', '能通过逐句精听定位漏听的音变'],
        tasks: [
          { id: 'listen-intensive', title: '精听 1 段材料，逐句核对原文' },
          { id: 'listen-dictation', title: '听写 3 个句子，标注听不出的音变' },
          { id: 'listen-shadow', title: '跟读 1 段材料，录音并对比' },
          { id: 'listen-notes', title: '用关键词缩写做一页听力笔记' },
        ],
      },
      {
        id: 'speaking',
        name: '口语',
        short: '说',
        intro: '用话题卡和复述训练开口，积累可迁移的表达框架而不是背整段答案。',
        goals: ['能就常见话题连续表达 1 分钟', '建立自己的口语表达框架库'],
        tasks: [
          { id: 'speak-topic', title: '抽 1 个话题卡，准备 30 秒后说 1 分钟' },
          { id: 'speak-imitate', title: '模仿 1 段原声，重点练重音与语调' },
          { id: 'speak-record', title: '录音并复盘：卡顿点、口头禅、语法错' },
          { id: 'speak-framework', title: '整理 1 个通用表达框架（观点 / 原因 / 例子）' },
        ],
      },
      {
        id: 'reading',
        name: '阅读',
        short: '读',
        intro: '离线阅读题库：18 篇四级 / 六级 / 考研文章、72 道阅读理解题，按难度与主旨 / 细节 / 推理 / 词义 / 态度 / 结构六类题型组织；先练结构再抠细节，定位、同义替换、长难句拆解三件事反复练。',
        goals: ['稳定控制阅读用时', '能快速定位段落主旨与题目证据', '按题型积累可复用的解题步骤'],
        tasks: [
          { id: 'read-skim', title: '限时通读 1 篇，写出每段一句话主旨' },
          { id: 'read-close', title: '精读 1 段，拆解 3 个长难句' },
          { id: 'read-paraphrase', title: '整理 5 组题目与原文的同义替换' },
          { id: 'read-summary', title: '用 100 词复述全文结构' },
        ],
      },
      {
        id: 'papers',
        name: '套题',
        short: '套',
        intro: '整套限时训练：四级 10 套、六级 2 套、考研 2 套，每套由写作、3 篇阅读（12 道题）和翻译组成，支持整卷计时、自动评分与逐题解析；也可导入自己合法获取的真题 JSON。',
        goals: ['能在限定时间内完成一整卷', '按套题复盘错题、用时与答题顺序'],
        tasks: [
          { id: 'paper-timed', title: '限时完成 1 套题，记录各部分的实际用时' },
          { id: 'paper-review', title: '复盘错题：定位原文证据，写出错误原因' },
          { id: 'paper-writing', title: '对照参考范文，改写 1 篇写作' },
          { id: 'paper-import', title: '整理 1 套自己的真题并导入套题库' },
        ],
      },
      {
        id: 'writing',
        name: '写作',
        short: '写',
        intro: '从段落骨架练到整篇成文，重点是可复用的论证结构与准确表达。',
        goals: ['形成 2–3 套可迁移的文章结构', '减少中式表达与语法硬伤'],
        tasks: [
          { id: 'write-template', title: '整理 1 套议论文结构模板（开头 / 主体 / 结尾）' },
          { id: 'write-paragraph', title: '写 1 个主体段：观点 + 解释 + 例子' },
          { id: 'write-essay', title: '限时完成 1 篇完整作文' },
          { id: 'write-review', title: '自查并改写：语法、搭配、连接词' },
        ],
      },
      {
        id: 'translation',
        name: '翻译',
        short: '译',
        intro: '以四六级段落翻译为主，练信息拆分、语序重组和文化表达。',
        goals: ['准确拆分中文长句', '积累中国文化类固定表达'],
        tasks: [
          { id: 'trans-sentence', title: '翻译 5 个中文长句，先拆主干再组句' },
          { id: 'trans-culture', title: '整理 10 个文化类表达（节日 / 饮食 / 传统）' },
          { id: 'trans-back', title: '做 1 段回译：中文 → 英文 → 中文对照' },
          { id: 'trans-review', title: '对照参考译文，记录 3 处可改进表达' },
        ],
      },
    ],
  },
  {
    id: 'politics',
    name: '大学政治',
    badge: '政',
    description: '大学政治学习框架：当前包含「习概」模块，按 2023 年版统编教材的导论与 17 章体系整理，笔记与进度按模块分别归档。',
    modules: [
      {
        id: 'xi-gai',
        name: '习概',
        short: '习',
        intro: '习近平新时代中国特色社会主义思想概论：依据 2023 年版统编教材整理，专题与教材分节对齐（导论 6 个专题、17 章 54 节），覆盖学习要点、核心表述、材料分析与课后思考，内容随插件离线分发。',
        goals: [
          '按导论与 17 章框架建立完整知识地图',
          '掌握每章核心表述，能用于简答与材料分析',
          '形成自己的考点清单、易错点与答题框架',
        ],
        tasks: [
          { id: 'xg-intro', title: '通读导论，梳理“十个明确”“十四个坚持”“十三个方面成就”' },
          { id: 'xg-framework', title: '画出导论 + 17 章的知识框架图' },
          { id: 'xg-keypoints', title: '每章整理 3 条核心表述并标注适用题型' },
          { id: 'xg-material', title: '每周完成 1 道材料分析题，按“原理 + 材料 + 结论”作答' },
          { id: 'xg-pitfalls', title: '整理易错点清单，区分易混概念与表述' },
          { id: 'xg-review', title: '每月完成 1 次章节自测并复盘错题' },
        ],
      },
    ],
  },
]

const byId = new Map(SUBJECTS.map((subject) => [subject.id, subject]))

export function listSubjects() {
  return SUBJECTS.map((subject) => ({
    id: subject.id,
    name: subject.name,
    badge: subject.badge,
    description: subject.description,
    modules: subject.modules.map((module) => ({
      id: module.id,
      name: module.name,
      short: module.short,
      intro: module.intro,
      taskCount: module.tasks.length,
    })),
  }))
}

export function getSubject(subjectId) {
  return byId.get(String(subjectId ?? '').trim()) || null
}

export function getModule(subjectId, moduleId) {
  const subject = getSubject(subjectId)
  if (!subject) return null
  const id = String(moduleId ?? '').trim()
  return subject.modules.find((module) => module.id === id) || null
}

/** 默认科目固定为大学英语；UI 顺序由 SUBJECTS 决定，两者互不影响。 */
const DEFAULT_SUBJECT_ID = 'english'

export function defaultSubjectId() {
  return byId.has(DEFAULT_SUBJECT_ID) ? DEFAULT_SUBJECT_ID : (SUBJECTS[0]?.id || '')
}
