import fs from 'node:fs'
import path from 'node:path'

const RETRY_CODES = new Set(['EPERM', 'EBUSY', 'EACCES'])
const RETRY_DELAYS = [20, 40, 80]

function sleepSync(ms) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
  } catch {
    const until = Date.now() + ms
    while (Date.now() < until) { /* busy wait fallback */ }
  }
}

/** 原子写文件；目录不存在时自动创建。返回写入的路径。 */
export function writeFileAtomicSync(file, content, { encoding = 'utf8' } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`
  try {
    fs.writeFileSync(tmp, content, encoding)
    for (let attempt = 0; ; attempt += 1) {
      try {
        fs.renameSync(tmp, file)
        break
      } catch (e) {
        if (!RETRY_CODES.has(e?.code) || attempt >= RETRY_DELAYS.length) throw e
        sleepSync(RETRY_DELAYS[attempt])
      }
    }
  } finally {
    try { fs.rmSync(tmp, { force: true }) } catch {}
  }
  return file
}

/** 确保目录存在且可写；不可用时抛错（由调用方转成明确的错误提示）。 */
export function ensureWritableDirSync(dir) {
  fs.mkdirSync(dir, { recursive: true })
  fs.accessSync(dir, fs.constants.W_OK)
  return dir
}
