/**
 * 语言白名单与文件映射。
 *
 * 语言设置不再只是提示词里的文字：它决定笔记本里代码文件的扩展名、
 * note.md 里的代码围栏，以及前端是否用 C++ 分词器高亮。
 *
 * 只接受明确支持的写法，避免用户填一个任意字符串后落盘出奇怪的文件名。
 */

export const DEFAULT_LANGUAGE = 'C++17'

export const LANGUAGE_OPTIONS = [
  { label: 'C++17', ext: '.cpp', fence: 'cpp' },
  { label: 'C++20', ext: '.cpp', fence: 'cpp' },
  { label: 'C++23', ext: '.cpp', fence: 'cpp' },
  { label: 'Python 3', ext: '.py', fence: 'python' },
  { label: 'Java', ext: '.java', fence: 'java' },
]

const BY_LABEL = new Map(LANGUAGE_OPTIONS.map((item) => [item.label.toLowerCase(), item]))

const ALIASES = new Map([
  ['c++', 'C++17'],
  ['cpp', 'C++17'],
  ['cpp17', 'C++17'],
  ['c++17', 'C++17'],
  ['c++20', 'C++20'],
  ['cpp20', 'C++20'],
  ['c++23', 'C++23'],
  ['cpp23', 'C++23'],
  ['python', 'Python 3'],
  ['python3', 'Python 3'],
  ['python 3', 'Python 3'],
  ['py', 'Python 3'],
  ['java', 'Java'],
])

/** 解析语言写法；不认识返回 null。 */
export function languageFor(input) {
  const raw = String(input ?? '').trim()
  if (!raw) return null
  const key = raw.toLowerCase().replace(/\s+/g, ' ').trim()
  const canonical = ALIASES.get(key) || ALIASES.get(key.replace(/\s+/g, ''))
  const label = canonical || raw
  return BY_LABEL.get(String(label).toLowerCase()) || null
}

/** 写入笔记本时使用的语言配置；非法值回退默认语言。 */
export function languageOf(input) {
  return languageFor(input) || languageFor(DEFAULT_LANGUAGE)
}

export function isCppLanguage(input) {
  const lang = languageFor(input)
  return Boolean(lang && lang.ext === '.cpp')
}

export function languageHint() {
  return LANGUAGE_OPTIONS.map((item) => item.label).join(' / ')
}
