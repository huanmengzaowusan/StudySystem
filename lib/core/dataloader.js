/**
 * 数据文件加载器：解析一次缓存 + 按文件指纹（mtime + size）失效。
 *
 * 供各知识库 / 题库模块共用：直接编辑 lib/data 下的 JSON 不用重启即可生效，
 * 同时避免每次请求重复 readFileSync + JSON.parse。
 */
import fs from 'node:fs'

export function createDataLoader({ watch, parse }) {
  let cache = null
  let stamp = ''
  const fingerprint = () => watch.map((file) => {
    try {
      const stat = fs.statSync(file)
      return `${stat.mtimeMs}:${stat.size}`
    } catch {
      return 'missing'
    }
  }).join('|')

  const load = () => {
    const current = fingerprint()
    if (cache && current === stamp) return cache
    const built = parse()
    cache = built
    stamp = current
    return built
  }
  const clear = () => {
    cache = null
    stamp = ''
  }
  return { load, clear }
}
