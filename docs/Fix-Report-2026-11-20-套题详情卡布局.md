# Fix Report - 套题详情卡掉出两栏布局（2026-11-20）

## Bug 描述

用户反馈「套题中点击题目，右边没有题目显示」。

进入「大学英语 → 套题」后，左侧套题列表正常显示，但选中套题后右侧详情区看不到内容，页面上只剩左侧列表。

## 问题根因

`lib/client.js` 的 `PapersPanel` 中，`.ds-paper` 两栏容器的括号闭合位置错误：

- 左侧列表卡片在 `没有匹配的套题` 分支后多闭合了一层，提前结束；
- 右侧详情卡片在 `.ds-paper` 之后才创建，实际成为根 `.ds-col` 的子节点，而不是网格的第二列。

由于 `.ds-paper` 只包住了左侧卡片和提示文案，`display:grid` 的两栏布局没有作用到详情卡。详情卡被排到列表下方、整页滚动区域之外，用户视觉上就是「右边没有题目」。

这个问题不会被 `node --check` 发现：括号数量仍然能构成合法 JavaScript，只是 React 元素树的层级错了。

## 排查记录

### 尝试 1：检查后端数据与接口

- 结果：排除。
- 原因：`paper-get` 与宿主接口均返回完整的 `reading.passages`，每套 12 道题；不是数据缺失。

### 尝试 2：检查套题 CSS

- 结果：排除。
- 原因：`.ds-paper` 的 `display:grid`、两列宽度、详情卡 `overflow` 规则都正确。

### 尝试 3：静态渲染复现真实布局

- 结果：成功定位。
- 方法：用最小 React 桩渲染 `PapersPanel`，接入真实 CSS，再用 Chrome headless 截图并读取 `getBoundingClientRect()` 与 `getComputedStyle()`。
- 修复前数据：
  - `.ds-paper` 只有 2 个子节点，第二个是 `ds-paper-note`；
  - 详情卡位于 `x=43.5, y=685, width=1200`，在列表下方，而不是右侧；
  - 页面 DOM 里确实有 12 道题，只是详情卡不在可视两栏内。

## 最终方案

调整 `PapersPanel` 的 JSX 括号：

1. 删除左侧列表卡片后多余的闭合括号，让导入提示继续作为左侧卡片的内容；
2. 在详情卡分支结束后补一个闭合括号，让 `.ds-paper` 同时包住左侧列表和右侧详情。

修复后结构：

```text
.ds-paper (grid, 360px + 1fr)
├── .ds-card.ds-paper-list
│   ├── 搜索 / 筛选 / 套题列表
│   └── 导入提示
└── .ds-card.ds-paper-detail
    └── 写作 / 阅读题目 / 翻译 / 评分
```

## 检查清单

- [x] 检查数据层：`lib/papers.js`、`lib/data/papers.json`，套题详情包含 12 道题。
- [x] 检查宿主接口：`/dsh-study/api/papers/paper` 返回完整 `reading.passages`。
- [x] 检查客户端结构：`PapersPanel` 的 `.ds-paper` 子节点数量与层级。
- [x] 检查 CSS：`.ds-paper` 网格、`.ds-paper-detail` 滚动、移动端单列断点。
- [x] 浏览器渲染验证：Chrome headless 截图 + 计算样式。
- [x] 性能检查：仅修正元素树层级，无新增请求、定时器或重复渲染。

## 验证结果

Chrome headless 计算布局（1320 × 1000）：

```text
修复前：.ds-paper children = 2（列表 + 提示），详情卡在 y=685 的下一行
修复后：.ds-paper children = 2（列表 + 详情）
        display = grid
        columns = 360px 826px
        left  = x:51  y:73  width:360  height:604
        right = x:425 y:73  width:826  height:604
        .ds-read-q 数量 = 12
```

自动化检查：

```text
npm run check   # 语法检查通过：32 个文件
npm test        # 163 tests / 163 pass / 0 fail
```

新增回归测试：`test/papers.test.mjs` 的客户端渲染测试现在会遍历 React 元素树，断言：

- `.ds-paper` 只有一个；
- 它恰好包含左侧列表和右侧详情两个子节点；
- 详情卡位于 `.ds-paper` 内部，而不是根节点；
- 详情卡渲染 12 道阅读题。

## 经验教训

1. 括号数量正确、语法检查通过，不代表 React 元素树正确。多一个或少一个 `)` 可能悄悄改变组件层级，必须用结构断言或真实渲染兜底。
2. 两栏布局失效时，先看容器的直接子节点，而不是先怀疑 CSS；`display:grid` 只有在两个卡片都是同一个 grid 的子元素时才生效。
3. 对 UI 类 Bug，最小 React 桩 + 真实 CSS + headless 截图可以低成本复现，比只读代码更可靠。
4. 同类面板（阅读、听力、套题）可以共用「容器子节点数量与关键卡片归属」的回归断言，防止后续改动再次把详情卡挤出网格。
