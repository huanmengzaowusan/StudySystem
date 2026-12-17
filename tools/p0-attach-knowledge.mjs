/**
 * P0 数据维护脚本：给 C++ / Python / Java / Go 题库补 knowledge 字段。
 * 用法：node tools/p0-attach-knowledge.mjs
 * 可重复执行；映射不到或章节 id 不合法时只报告不写入。
 */
import fs from 'node:fs'

const MAPS = {
  cpp: {
    'cpp-hello': 'start', 'cpp-sum': 'types', 'cpp-max3': 'functions',
    'cpp-string-reverse': 'containers', 'cpp-vector-sum': 'containers', 'cpp-sort-array': 'containers',
    'cpp-word-count': 'errors', 'cpp-frequency': 'containers', 'cpp-set-unique': 'containers',
    'cpp-palindrome': 'containers', 'cpp-struct-sort': 'classes', 'cpp-vector-erase': 'containers',
    'cpp-find-count': 'iterators', 'cpp-matrix': 'containers', 'cpp-stack-brackets': 'containers',
    'cpp-queue-sim': 'containers', 'cpp-class-student': 'classes', 'cpp-inherit-shape': 'inheritance',
    'cpp-template-max': 'templates', 'cpp-operator-complex': 'raii', 'cpp-smart-pointer': 'smartptr',
    'cpp-lambda-sort': 'modern', 'cpp-word-lines': 'errors', 'cpp-dp-knapsack': 'containers',
  },
  py: {
    'py-hello': 'start', 'py-sum': 'start', 'py-max3': 'types', 'py-reverse': 'types',
    'py-list-sum': 'types', 'py-sort': 'types', 'py-word-count': 'types', 'py-frequency': 'stdlib',
    'py-unique': 'types', 'py-palindrome': 'types', 'py-struct-sort': 'types',
    'py-list-remove': 'types', 'py-find-count': 'types', 'py-matrix': 'types',
    'py-brackets': 'types', 'py-queue': 'stdlib', 'py-class-student': 'oop',
    'py-inherit-shape': 'oop', 'py-dataclass': 'oop', 'py-operator-complex': 'oop',
    'py-generator': 'advanced', 'py-decorator': 'advanced', 'py-json': 'files',
    'py-dp-knapsack': 'types',
  },
  java: {
    'java-hello': 'start', 'java-sum': 'start', 'java-max3': 'control', 'java-reverse': 'types',
    'java-list-sum': 'types', 'java-sort': 'types', 'java-word-count': 'types',
    'java-frequency': 'collections', 'java-unique': 'collections', 'java-palindrome': 'types',
    'java-struct-sort': 'oop', 'java-list-remove': 'collections', 'java-find-count': 'types',
    'java-matrix': 'types', 'java-brackets': 'collections', 'java-queue': 'collections',
    'java-class-student': 'oop', 'java-inherit-shape': 'oop', 'java-record-point': 'modern-java',
    'java-comparator-sort': 'collections', 'java-iterator-primes': 'collections',
    'java-lambda-pipeline': 'streams', 'java-regex-extract': 'modern-java',
    'java-dp-knapsack': 'types',
  },
  go: {
    'go-hello': 'start', 'go-sum': 'start', 'go-fizzbuzz': 'control', 'go-max': 'composite',
    'go-reverse-string': 'types', 'go-count-vowels': 'types', 'go-average': 'types',
    'go-palindrome': 'types', 'go-word-count': 'composite', 'go-sort-structs': 'composite',
    'go-binary-search': 'composite', 'go-fib': 'control', 'go-matrix-transpose': 'composite',
    'go-rune-count': 'types', 'go-json': 'stdlib', 'go-shape': 'interfaces',
    'go-error-wrap': 'errors', 'go-goroutine-sum': 'concurrency',
    'go-worker-pool': 'concurrency-advanced', 'go-context-timeout': 'concurrency-advanced',
    'go-generic-filter': 'generics', 'go-lru': 'stdlib', 'go-concurrent-counter': 'concurrency',
    'go-pipeline': 'concurrency-advanced',
  },
}

for (const [lang, mapping] of Object.entries(MAPS)) {
  const basics = JSON.parse(fs.readFileSync(`lib/data/${lang}-basics.json`, 'utf8'))
  const valid = new Set(basics.chapters.map((chapter) => chapter.id))
  const file = `lib/data/${lang}-problems.json`
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  let updated = 0
  const unknown = []
  for (const problem of data.problems) {
    const target = mapping[problem.id]
    if (!target) { unknown.push(problem.id); continue }
    if (!valid.has(target)) { unknown.push(`${problem.id} -> ${target}`); continue }
    problem.knowledge = target
    updated += 1
  }
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
  const dist = {}
  for (const problem of data.problems) dist[problem.knowledge] = (dist[problem.knowledge] || 0) + 1
  console.log(lang, 'updated', updated, '/', data.problems.length, 'unmapped', unknown, 'chapters', Object.keys(dist).length)
}
