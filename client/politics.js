/**
 * 习概面板
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { MathPanel } from './math.js'
import { h } from './react.js'
import { API } from './shared.js'

function XiGaiPanel() {
  return h(MathPanel, {
moduleId: 'xi-gai',
subject: 'politics',
apiBase: `${API}/politicsdb`,
title: '习概系统学习',
hint: '导论 + 17 章 · 核心表述 · 材料分析',
labels: {
  outline: '本章知识框架',
  examPoints: '常见考点',
  keypoints: '核心表述',
  examples: '材料分析',
  exercises: '课后思考',
  pitfalls: '易错点',
},
  })
}

export {
  XiGaiPanel,
}
