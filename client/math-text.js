/**
 * 数学公式与矩阵渲染组件、通用分页器
 * 由 tools/split-client.mjs 自动拆分生成（源主体来自原 client/index.js）。
 */

import { h } from './react.js'

function CDBPager({ page, pages, onPage }) {
  if (!pages || pages <= 1) return null
  return h('div', { className: 'ds-cdb-pager' },
h('button', {
  type: 'button',
  className: 'ds-btn3',
  disabled: page <= 1,
  onClick: () => onPage(page - 1),
}, '上一页'),
h('span', { className: 'ds-hint' }, `第 ${page} / ${pages} 页`),
h('button', {
  type: 'button',
  className: 'ds-btn3',
  disabled: page >= pages,
  onClick: () => onPage(page + 1),
}, '下一页'))
}

/* ── 数学排版：把行列式与矩阵渲染成竖线 / 方括号 ───────────────── */
function cleanMathCells(cells) {
  return cells.map((cell) => String(cell ?? '').trim()).filter((cell) => cell !== '')
}

function parseLatexMatrix(body) {
  return body.split(/\\\\/).map((row) => cleanMathCells(row.split('&')))
}

function parseMatrixShorthand(raw) {
  const body = raw.slice(2, -2)
  return body.split(/\]\s*,\s*\[/).map((row) => cleanMathCells(row.trim().split(/\s*[,，]\s*|\s+/)))
}

function parsePipeMatrix(body) {
  return body.split(';').map((row) => cleanMathCells(row.trim().split(/\s*[,，]\s*|\s+/)))
}

function parseMathSegments(text) {
  const source = String(text ?? '')
  const found = []
  const collect = (regex, kind, toRows) => {
regex.lastIndex = 0
let match
while ((match = regex.exec(source)) !== null) {
  const rows = toRows(match).filter((row) => row.length)
  if (!rows.length) continue
  found.push({ start: match.index, end: regex.lastIndex, kind, rows })
}
  }
  collect(/\\begin\{vmatrix\}([\s\S]*?)\\end\{vmatrix\}/g, 'vmatrix', (m) => parseLatexMatrix(m[1]))
  collect(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g, 'bmatrix', (m) => parseLatexMatrix(m[1]))
  collect(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, 'pmatrix', (m) => parseLatexMatrix(m[1]))
  collect(/\[\[[^\[\]]+\](?:,\s*\[[^\[\]]+\])*\]/g, 'bmatrix', (m) => parseMatrixShorthand(m[0]))
  collect(/\|([^|\n]*;[^|\n]*)\|/g, 'vmatrix', (m) => parsePipeMatrix(m[1]))

  if (!found.length) return [source]
  found.sort((a, b) => a.start - b.start)
  const segments = []
  let cursor = 0
  for (const item of found) {
if (item.start < cursor) continue
if (item.start > cursor) segments.push(source.slice(cursor, item.start))
segments.push(item)
cursor = item.end
  }
  if (cursor < source.length) segments.push(source.slice(cursor))
  return segments
}

function MathMatrix({ kind = 'vmatrix', rows = [] } = {}) {
  const cols = rows.reduce((max, row) => Math.max(max, row.length), 1)
  const label = rows.map((row) => row.join(' ')).join('; ')
  const isV = kind === 'vmatrix'
  const isP = kind === 'pmatrix'
  const sideStyle = (side) => {
const style = { width: '5px', flex: '0 0 auto', alignSelf: 'stretch', boxSizing: 'border-box' }
const border = '1px solid currentColor'
if (isV) {
  style[side === 'left' ? 'borderLeft' : 'borderRight'] = border
} else {
  style.borderTop = border
  style.borderBottom = border
  style[side === 'left' ? 'borderLeft' : 'borderRight'] = border
  if (isP) style.borderRadius = side === 'left' ? '5px 0 0 5px' : '0 5px 5px 0'
}
return style
  }
  return h('span', {
className: `ds-matrix is-${kind}`,
role: 'img',
'aria-label': label,
// 内联关键布局：即使样式标签尚未热更新，矩阵也必须按行显示。
style: {
  display: 'inline-flex',
  alignItems: 'stretch',
  gap: '1px',
  verticalAlign: 'middle',
  margin: '1px 3px',
  fontFamily: 'ui-monospace,Consolas,monospace',
  lineHeight: 1.45,
},
  },
h('span', { className: 'ds-matrix-delim is-left', 'aria-hidden': 'true', style: sideStyle('left') }),
h('span', {
  className: 'ds-matrix-grid',
  style: {
    display: 'inline-grid',
    gridTemplateColumns: `repeat(${cols}, auto)`,
    columnGap: '11px',
    rowGap: '1px',
    padding: isV ? '2px 6px' : '2px 4px',
    alignItems: 'center',
    justifyItems: 'center',
  },
},
  rows.flatMap((row, rowIndex) => row.map((cell, cellIndex) => h('span', {
    key: `${rowIndex}-${cellIndex}`,
    className: 'ds-matrix-cell',
    style: { whiteSpace: 'nowrap', padding: '0 1px' },
  }, cell)))),
h('span', { className: 'ds-matrix-delim is-right', 'aria-hidden': 'true', style: sideStyle('right') }))
}

function MathText({ text = '', className = '' } = {}) {
  const segments = parseMathSegments(text)
  return h('span', {
className: ('ds-math-text ' + className).trim(),
style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
  },
segments.map((segment, index) => (
  typeof segment === 'string'
    ? segment
    : h(MathMatrix, { key: `matrix-${index}`, kind: segment.kind, rows: segment.rows })
)))
}

export {
  CDBPager,
  MathMatrix,
  MathText,
  cleanMathCells,
  parseLatexMatrix,
  parseMathSegments,
  parseMatrixShorthand,
  parsePipeMatrix,
}
