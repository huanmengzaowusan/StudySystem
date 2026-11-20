/**
 * 语法自检：遍历 lib/ 与 tools/ 下的所有 .js / .mjs 做 node --check。
 * 新增文件不再需要手动维护清单。
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCAN_DIRS = ['lib', 'tools']
const EXTS = new Set(['.js', '.mjs'])
const SKIP_DIRS = new Set(['node_modules', '.git'])

const files = []

function walk(dir) {
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name))
      continue
    }
    if (entry.isFile() && EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(path.join(dir, entry.name))
    }
  }
}

for (const dir of SCAN_DIRS) walk(path.join(ROOT, dir))
files.sort()

let failed = 0
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' })
  if (result.status === 0) continue
  failed += 1
  const rel = path.relative(ROOT, file)
  const detail = (result.stderr || result.stdout || '').trim()
  console.error(`✗ ${rel}${detail ? `\n${detail}` : ''}`)
}

if (failed) {
  console.error(`语法检查失败：${failed}/${files.length} 个文件`)
  process.exit(1)
}
console.log(`语法检查通过：${files.length} 个文件`)
