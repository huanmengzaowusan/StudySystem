#!/usr/bin/env node
/**
 * 生成四 / 六级词汇的音频索引数据库。
 *
 *   node tools/build-audio-index.mjs
 *
 * 输入：lib/data/cet4.json、lib/data/cet6.json
 * 输出：lib/data/cet4-audio.json、lib/data/cet6-audio.json
 *
 * 索引只保存「词表 + URL 模板」，不把音频文件塞进插件仓库：
 *   - 音频按需下载并缓存到 ~/.dsh/study/audio/<book>/<accent>/<word>.mp3；
 *   - 更换音频源时只改模板，不需要重新生成几万条 URL。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeFileAtomicSync } from '../lib/core/fsx.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.dirname(HERE)
const DATA_DIR = path.join(ROOT, 'lib', 'data')
const BOOKS = ['cet4', 'cet6']
const URL_TEMPLATE = 'https://dict.youdao.com/dictvoice?audio={word}&type={type}'

function build(bookId) {
  const vocabFile = path.join(DATA_DIR, `${bookId}.json`)
  const vocab = JSON.parse(fs.readFileSync(vocabFile, 'utf8'))
  if (!vocab || !Array.isArray(vocab.words)) {
    throw new Error(`词库格式不正确：${vocabFile}`)
  }
  const words = vocab.words.map((item) => String(item?.w ?? '').trim()).filter(Boolean)
  if (!words.length) throw new Error(`词库为空：${vocabFile}`)

  return {
    id: vocab.id || bookId,
    name: `${vocab.name || bookId}音频库`,
    description: `${vocab.description || ''}发音音频（美音 / 英音）`.trim(),
    source: 'youdao-dictvoice',
    sourceUrl: 'https://dict.youdao.com/dictvoice',
    urlTemplate: URL_TEMPLATE,
    accents: {
      us: { label: '美音', type: 2 },
      uk: { label: '英音', type: 1 },
    },
    format: { ext: 'mp3', mime: 'audio/mpeg' },
    count: words.length,
    generatedAt: new Date().toISOString(),
    words,
  }
}

for (const bookId of BOOKS) {
  const data = build(bookId)
  const out = path.join(DATA_DIR, `${bookId}-audio.json`)
  writeFileAtomicSync(out, JSON.stringify(data, null, 2) + '\n')
  console.log(`✓ ${data.name}：${data.count} 词 → ${out}`)
}
