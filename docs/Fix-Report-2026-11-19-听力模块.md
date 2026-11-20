# Fix Report - 听力模块缺陷修复（2026-11-19）

## 背景

用户反馈「Bug 很多，需要修复」，未提供具体报错与复现步骤。按 bug-reflection 流程，先圈定最近改动最大的听力模块（真人录音接入、Range 流式接口、双轨播放 UI、分数与进度存储），再逐层检查数据读取、写入校验、宿主路由、客户端渲染，定位并修复可复现缺陷。

## Bug 清单

### 1. 改学习状态 / 收藏会把未答题材料写成 0 分

- **表现**：材料从未答题，只点了「已掌握」或「收藏」，列表和详情却显示「0 分」，并计入平均分。
- **根因**：`lib/listening.js` 的 `normalizeEntry()` 用 `Number(value?.lastScore)` 归一化。`Number(null) === 0`、`Number('') === 0`、`Number(false) === 0`，历史数据里的空分数被当成了真实的 0 分。
- **修复**：新增 `storedScore()`，显式区分 `null` / `undefined` / 布尔值 / 空串与数字 0，只有合法数字才返回分数；`normalizeEntry()` 改用该函数。

### 2. 非法分数被静默转成 0 分

- **表现**：接口传入 `{ score: null }`、`{ score: '' }`、`{ score: false }` 时，被记为 0 分；命令行 `listening-progress --score` 不带值时，`Number(true)` 变成 1 分，直接污染进度。
- **根因**：写入路径只判断 `Number.isFinite`，但 `null` / `''` / `false` 在 `Number()` 之后都是 0；CLI 又多做了一次 `Number(args.score)`，把布尔值 `true` 转成 1。
- **修复**：
  - 服务层新增 `inputScore()`：空值、布尔值、非数字、越界值一律返回 `null` 并抛出「分数需在 0–100 之间」，不再静默夹值。
  - `tools/study.mjs` 不再自行 `Number()`，把原始参数交给服务层统一校验。
- **回归测试**：覆盖 `null`、`''`、`false`、`-1`、`101`、`'abc'`，以及 CLI 的 `--score`、`--score ''`、`--score abc`。

### 3. 已删除材料的遗留进度污染统计

- **表现**：材料从数据库移除后，`listening-progress.json` 里的孤儿记录仍计入「学习中 / 已掌握 / 收藏 / 答题次数 / 平均分」。
- **根因**：`listeningStats()` 直接遍历进度文件，没有和当前材料列表求交集。
- **修复**：先用材料 id 建 `Set`，统计时跳过不存在的 id；列表筛选仍按原逻辑读取对应进度。

### 4. 录音文件缺失时仍进入「真人原声」模式，播放按钮点了没反应

- **表现**：材料带 `audio` 元数据但 MP3 缺失时，UI 仍渲染播放条；点播放没有任何反应，进度条和语速调节全是死控件。
- **根因**：渲染条件只判断 `material.audio`，没有判断 `audio.available`；切换模式函数也没有兜底。
- **修复**：
  - 新增 `audioAvailable = material?.audio?.available === true`，播放器、来源切换按钮、空态文案全部以它为条件。
  - 录音缺失时展示「录音缺失 / 已自动使用逐句合成」，并直接走 TTS 分支。
  - `<audio>` 增加 `onError`：加载失败时提示并自动切回逐句合成。
  - 点击原文句子时，如果当前是真人原声，先切到逐句合成再朗读。

### 5. 取消选中材料后一直显示「正在读取材料…」

- **表现**：搜索或筛选把当前材料过滤掉、且结果为空时，右侧详情区卡在「正在读取材料…」。
- **根因**：详情 effect 在 `selectedId` 为空时提前 `return`，但没有把 `loadingMaterial` 置回 `false`。
- **修复**：空选中分支显式 `setMaterial(null)` + `setLoadingMaterial(false)`。

### 6. 切换播放模式后进度时间残留、暂停时拖动不刷新

- **表现**：真人原声 → 逐句合成 → 再切回真人原声，进度条仍停在旧时间；暂停状态下点 ±5 秒，滑块不动。
- **根因**：切换模式只改 `sourceMode`，没有重置 `audioTime`；`seekHumanBy` 只改元素 `currentTime`，没有同步 React 状态。
- **修复**：切换模式时统一 `setAudioTime(0)`；`seekHumanBy` / `seekHumanTo` 同步更新状态；音频时长未知时不再把目标位置错误夹到 0，改为按已知时长（元素 `duration` → 元数据时长）兜底，未知则不设上限。
- **卸载清理**：面板卸载时暂停 `<audio>` 并取消语音合成，避免离开页面后继续出声。

### 7. 音频路由 MIME 写死为 `audio/mpeg`

- **表现**：以后接入 `.m4a` / `.ogg` / `.wav` 时，响应头仍声明 MP3，部分浏览器可能拒绝播放或错误解码。
- **根因**：`lib/index.js` 的音频路由固定 `'content-type': 'audio/mpeg'`，忽略了 `normalizeAudio()` 已允许的扩展名。
- **修复**：`normalizeAudio()` 维护扩展名 → MIME 映射并返回 `contentType`；`listeningAudioFile()` 透传；路由优先使用该值。

### 8. 筛选「学习中 / 已掌握」时列表不刷新

- **表现**：在「学习中」筛选下把材料标记为「已掌握」，该材料仍留在列表里，统计数字也不更新。
- **根因**：`patchMaterial()` 只就地 patch 当前行，没有重新拉取按状态筛选后的列表。
- **修复**：新增 `reloadKey`，状态 / 收藏 / 分数更新后自增，触发列表重新请求；`setSelectedId` 会自动纠正已不在结果中的选中项。

### 9. 命令行分数参数缺少校验

- **表现**：`listening-progress --id short-library --score`（不带值）被记为 1 分。
- **修复**：同第 2 条，CLI 只透传原始值，由服务层统一拒绝。

## 尝试记录

### 尝试 1：只在客户端过滤 0 分

- 结果：失败。
- 原因：0 是合法分数，客户端无法区分「真实 0 分」和「空值被转成的 0 分」，必须回到数据归一化层修复。

### 尝试 2：用 `Number(value) || null` 修正空分数

- 结果：失败。
- 原因：真实 0 分也会变成 `null`，属于反向错误。

### 尝试 3：补充第 4 段 VOA 真人录音

- 结果：放弃。
- 原因：源站 HEAD 请求返回 503；已下载文件中 AAC 流损坏，321 秒的容器只解出 147.84 秒音频。为避免交付残缺音频，保留 3 段完整课程，残留文件移出媒体目录。

### 尝试 4：客户端渲染冒烟（无 React 依赖）

- 结果：成功。
- 原因：用最小 `React.createElement` / hook 桩在 Node 中直接执行 `lib/client.js` 并渲染 `ListeningPanel`，可验证不同状态下是否输出 `<audio>`、进度条数量。首次运行时 hook 状态数组少插了 `reloadKey`，导致状态错位；修正后四种场景均符合预期。

## 检查清单

- [x] 对比 MDN `HTMLMediaElement`：`play()` 返回 Promise 需 catch；元数据加载前 `duration` 为 `NaN`；`currentTime` 赋值需在可寻址范围内。
- [x] 对比 RFC 7233 / MDN Range Requests：单区间、开放区间、后缀区间、不可满足区间（416 + `bytes */size`）语义。
- [x] 对比 Node.js HTTP / `fs.createReadStream`：`start` / `end` 闭区间、HEAD 只回头不回体、流错误需销毁响应。
- [x] 对比 React Hooks 规则：effect 清理、依赖数组、避免在卸载后 setState。
- [x] 检查模块：`lib/listening.js`、`lib/index.js`（听力 4 条路由 + Range）、`lib/client.js`（ListeningPanel 全部状态与事件）、`tools/study.mjs`（听力命令）、`test/listening.test.mjs`。
- [x] 性能检查：
  - 数据库仍为进程内一次性加载 + 缓存，列表/详情不重复读盘。
  - `listeningStats()` 的孤儿过滤为 O(n) 哈希判断，27 条材料无压力。
  - 音频走 `createReadStream` + Range，只读取请求片段，不整段载入内存。
  - 状态更新后的列表刷新为一次 27 条的小请求，可接受。
  - 新增定时器仅沿用 2.4 秒消息自动消失，无泄漏。

## 验证结果

```text
npm run check   # 26 个入口文件语法检查通过
npm test        # 106 tests / 106 pass / 0 fail
```

客户端渲染冒烟（伪造 React hook）：

```text
human        OK  nodes 158  audio 1  range 2
tts          OK  nodes 155  audio 0  range 1
no-audio     OK  nodes 149  audio 0  range 1
missing-file OK  nodes 154  audio 0  range 1   # 修复前为 1，存在死控件
```

宿主音频接口覆盖：

- `GET bytes=0-99` → 206，100 字节，`audio/mpeg`。
- `GET bytes=-100` → 206，末尾 100 字节。
- `HEAD` → 200，空响应体，`content-length` 为完整文件大小。
- `GET bytes=abc` → 416，`content-range: bytes */size`。
- 无录音材料 → 404 JSON。

## 经验教训

1. `Number()` 对 `null` / `''` / `false` 都返回 0。凡是「可空数字」字段，读写两侧都必须显式区分空值与 0，写入侧宁可报错也不要静默夹值。
2. 布尔型配置（`star`、`--unstar`）和数值参数共用解析器时，必须在最靠近数据层的位置做类型校验，避免 `true` 被算术转换成 1。
3. UI 渲染条件要和后端可用性字段对齐（`audio.available`），否则会生成「看起来能点、实际没反应」的死控件。
4. 统计类接口不能假设存储里的 key 仍然存在，和当前数据集求交集是廉价且必要的防御。
5. effect 提前 `return` 时，要把对应的 loading 状态一并收尾，否则会出现永久加载态。
6. 媒体类组件要在卸载时主动 `pause()` / `cancel()`，不能依赖 DOM 移除替我们停止播放。
