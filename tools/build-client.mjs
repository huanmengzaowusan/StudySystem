#!/usr/bin/env node
/**
 * 把 client/ 目录的源码打包成宿主加载的单文件 client.js。
 *
 *   npm run build
 *
 * 产物保持宿主约定的形状：
 *   window.__ModuleLoader__.load({ id: 'dsh-study', factory: (require) => { ... } })
 * react 由宿主的 require 提供（external），其余源码全部内联打包。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(HERE, '..')
const ENTRY = path.join(ROOT, 'client', 'index.js')
const OUT = path.join(ROOT, 'client.js')

const result = await esbuild.build({
  entryPoints: [ENTRY],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  external: ['react'],
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
  charset: 'utf8',
  // 与源码一致的语义：宿主 factory 里拿到的 require 只用于解析 react。
  define: { 'process.env.NODE_ENV': '"production"' },
})

const bundle = result.outputFiles[0].text
const output = `/**
 * dsh-study —— 客户端构建产物（宿主加载入口）
 *
 * 源码在 client/ 目录，修改源码后运行 npm run build 重新生成此文件，不要手改。
 */
window.__ModuleLoader__.load({
  id: 'dsh-study',
  factory: (require) => {
    const module = { exports: {} }
    Object.defineProperty(module.exports, Symbol.toStringTag, { value: 'Module' })
${bundle}
    return module.exports
  },
})
`

fs.writeFileSync(OUT, output)
console.log(`client.js 构建完成：${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`)
