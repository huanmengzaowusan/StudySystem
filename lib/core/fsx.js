import fs from 'node:fs'
import path from 'node:path'

const RETRY_CODES = new Set(['EPERM', 'EBUSY', 'EACCES'])
const RETRY_DELAYS = [20, 40, 80]
const LOCK_STALE_MS = 10_000
// 同步锁等待会阻塞事件循环，2 秒足够覆盖正常写入；超时让调用方重试。
const LOCK_WAIT_MS = 2_000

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

/**
 * 跨进程文件锁：宿主、CLI 与测试可能同时读改写同一个 JSON 文件。
 * 用 O_EXCL 创建 .lock，超时或持有者崩溃留下的旧锁会被清理。
 */
export function withFileLock(file, fn) {
  const lock = file + '.lock'
  fs.mkdirSync(path.dirname(file), { recursive: true })
  let fd = null
  const started = Date.now()
  for (;;) {
    try {
      fd = fs.openSync(lock, 'wx')
      break
    } catch (e) {
      if (e?.code !== 'EEXIST') throw e
      try {
        const stat = fs.statSync(lock)
        if (Date.now() - stat.mtimeMs > LOCK_STALE_MS) {
          fs.rmSync(lock, { force: true })
          continue
        }
      } catch {}
      if (Date.now() - started > LOCK_WAIT_MS) throw new Error('数据文件被占用，请稍后重试')
      sleepSync(15)
    }
  }
  try {
    return fn()
  } finally {
    try { if (fd !== null) fs.closeSync(fd) } catch {}
    try { fs.rmSync(lock, { force: true }) } catch {}
  }
}
