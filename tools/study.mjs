#!/usr/bin/env node
/**
 * dsh-study 命令行 —— 给 AI / 终端用的学习数据入口。
 *
 *   node tools/study.mjs subjects
 *   node tools/study.mjs overview [--subject english]
 *   node tools/study.mjs list     [--subject english] [--module vocabulary]
 *   node tools/study.mjs show     --subject english --module vocabulary --name 2026-11-18-词表.md
 *   node tools/study.mjs save     --subject english --module vocabulary --title "词表" --file note.md
 *   node tools/study.mjs save     --subject english --module vocabulary --title "词表" --text "..."
 *   node tools/study.mjs progress --subject english --module vocabulary --task vocab-daily --done
 *   node tools/study.mjs progress --subject english --module vocabulary --task vocab-daily --undo
 *
 *   node tools/study.mjs vocab-books
 *   node tools/study.mjs vocab-list  --book cet4 [--q abandon] [--letter A] [--status new] [--page 1] [--order asc|random] [--seed s]
 *   node tools/study.mjs vocab-word  --book cet4 --word abandon
 *   node tools/study.mjs vocab-mark  --book cet4 --word abandon --status learning [--star]
 *   node tools/study.mjs vocab-random --book cet4 --count 20 [--status new]
 *
 *   node tools/study.mjs c-stats
 *   node tools/study.mjs c-chapters [--q 指针]
 *   node tools/study.mjs c-chapter  --id pointers
 *   node tools/study.mjs c-problems [--q 排序] [--difficulty 简单] [--tag 数组] [--knowledge linkedlist] [--page 1]
 *   node tools/study.mjs c-problem  --id p-bubble
 *   node tools/study.mjs c-functions [--q printf] [--header stdio] [--page 1]
 *   node tools/study.mjs c-function  --name printf [--header stdio]
 *   node tools/study.mjs c-progress  --id p-bubble --status done [--star|--unstar]
 *
 *   node tools/study.mjs cpp-stats
 *   node tools/study.mjs cpp-chapters [--q 类]
 *   node tools/study.mjs cpp-chapter  --id classes
 *   node tools/study.mjs cpp-problems [--q 排序] [--difficulty 简单] [--tag vector] [--page 1]
 *   node tools/study.mjs cpp-problem  --id cpp-sort-array
 *   node tools/study.mjs cpp-functions [--q sort] [--header algorithm] [--page 1]
 *   node tools/study.mjs cpp-function  --name std::sort [--header algorithm]
 *   node tools/study.mjs cpp-progress  --id cpp-sort-array --status done [--star|--unstar]
 *
 *   node tools/study.mjs py-stats
 *   node tools/study.mjs py-chapters [--q 类]
 *   node tools/study.mjs py-chapter  --id oop
 *   node tools/study.mjs py-problems [--q 排序] [--difficulty 简单] [--tag 字典] [--page 1]
 *   node tools/study.mjs py-problem  --id py-sort
 *   node tools/study.mjs py-functions [--q sorted] [--header builtins] [--page 1]
 *   node tools/study.mjs py-function  --name sorted [--header builtins]
 *   node tools/study.mjs py-progress  --id py-sort --status done [--star|--unstar]
 *
 *   node tools/study.mjs java-stats
 *   node tools/study.mjs java-chapters [--q 泛型]
 *   node tools/study.mjs java-chapter  --id generics
 *   node tools/study.mjs java-problems [--q 排序] [--difficulty 简单] [--tag 集合] [--page 1]
 *   node tools/study.mjs java-problem  --id java-sort
 *   node tools/study.mjs java-functions [--q sort] [--header collections] [--page 1]
 *   node tools/study.mjs java-function  --name Collections.sort [--header collections]
 *   node tools/study.mjs java-progress  --id java-sort --status done [--star|--unstar]
 *
 *   node tools/study.mjs go-stats
 *   node tools/study.mjs go-chapters [--q 并发]
 *   node tools/study.mjs go-chapter  --id concurrency
 *   node tools/study.mjs go-problems [--q 排序] [--difficulty 简单] [--tag 切片] [--page 1]
 *   node tools/study.mjs go-problem  --id go-sort-structs
 *   node tools/study.mjs go-functions [--q strings] [--header strings] [--page 1]
 *   node tools/study.mjs go-function  --name strings.Split [--header strings]
 *   node tools/study.mjs go-progress  --id go-sort-structs --status done [--star|--unstar]
 *
 *   node tools/study.mjs grammar-stats
 *   node tools/study.mjs grammar-topics [--q 时态] [--category tense] [--level 进阶] [--status learning] [--page 1]
 *   node tools/study.mjs grammar-topic  --id present-perfect
 *   node tools/study.mjs grammar-progress --id present-perfect --status mastered [--star|--unstar]
 *
 *   node tools/study.mjs listening-stats
 *   node tools/study.mjs listening-materials [--q 图书馆] [--category short] [--level 基础] [--status learning] [--page 1]
 *   node tools/study.mjs listening-material  --id short-library
 *   node tools/study.mjs listening-progress  --id short-library --status mastered [--star|--unstar] [--score 100]
 *
 *   node tools/study.mjs reading-stats
 *   node tools/study.mjs reading-passages [--q 图书馆] [--level cet4] [--type main] [--difficulty 简单] [--status learning] [--page 1]
 *   node tools/study.mjs reading-passage  --id cet4-library
 *   node tools/study.mjs reading-progress  --id cet4-library --status mastered [--star|--unstar] [--score 100]
 *
 *   node tools/study.mjs paper-stats
 *   node tools/study.mjs paper-list [--q 校园] [--category cet4] [--status learning] [--page 1]
 *   node tools/study.mjs paper-get  --id cet4-set-a
 *   node tools/study.mjs paper-progress --id cet4-set-a --score 75 [--duration 2100] [--status mastered] [--star]
 *   node tools/study.mjs paper-import --file ./my-cet4-papers.json
 *   node tools/study.mjs paper-import --dir ./papers/2020-2024
 *   node tools/study.mjs paper-template --out ./papers/cet4-2024-06.json
 *
 * 任何命令都支持 --json 输出机器可读结果。
 */
import fs from 'node:fs'
import path from 'node:path'
import { listSubjects, getSubject, getModule } from '../lib/subjects.js'
import { readConfig } from '../lib/config.js'
import { listNotes, readNote, saveNote, setProgress, progressSummary } from '../lib/store.js'
import { listBooks, listWords, getWord, bookStats, updateWordProgress, randomWords } from '../lib/vocab.js'
import { audioFor, audioWords, audioStats, ensureAudioFile } from '../lib/audio.js'
import {
  cdb,
  cppdb,
  pydb,
  javadb,
  godb,
} from '../lib/cdb.js'
import {
  grammarCatalog,
  listTopics,
  getTopic,
  grammarStats,
  updateTopicProgress,
} from '../lib/grammar.js'
import {
  listeningCatalog,
  listMaterials as listListeningMaterials,
  getMaterial as getListeningMaterial,
  listeningStats,
  updateListeningProgress,
} from '../lib/listening.js'
import {
  readingCatalog,
  listPassages as listReadingPassages,
  getPassage as getReadingPassage,
  readingStats,
  updateReadingProgress,
} from '../lib/reading.js'
import {
  papersCatalog,
  listPapers,
  getPaper,
  papersStats,
  updatePaperProgress,
  importPapers,
} from '../lib/papers.js'
import {
  mathStats,
  listMathChapters,
  getMathChapter,
  listMathExercises,
  mathProblemBank,
} from '../lib/mathdb.js'
import {
  linearStats,
  listLinearChapters,
  getLinearChapter,
  listLinearExercises,
  linearProblemBank,
} from '../lib/lineardb.js'
import { politicsStats, listPoliticsChapters, getPoliticsChapter, listPoliticsExercises } from '../lib/politicsdb.js'

function parseArgs(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token === '--') { out._.push(...argv.slice(i + 1)); break }
    if (!token.startsWith('--')) { out._.push(token); continue }
    const key = token.slice(2)
    const next = argv[i + 1]
    if (next !== undefined && !next.startsWith('--')) { out[key] = next; i += 1 }
    else out[key] = true
  }
  return out
}

function fail(message, code = 2) {
  console.error(message)
  process.exitCode = code
}

function readStdin() {
  if (process.stdin.isTTY) {
    throw new Error('没有传入内容：用 --file <文件>、--text "内容"，或通过管道输入')
  }
  return fs.readFileSync(0, 'utf8')
}

function printJson(value) {
  console.log(JSON.stringify(value, null, 2))
}

function cmdSubjects(args) {
  const subjects = listSubjects()
  if (args.json) { printJson({ ok: true, subjects }); return }
  for (const subject of subjects) {
    console.log(`${subject.name}（${subject.id}）—— ${subject.description}`)
    for (const module of subject.modules) {
      console.log(`  · ${module.name}（${module.id}）：${module.intro}`)
    }
  }
}

function cmdOverview(args) {
  const cfg = readConfig()
  const subjectId = String(args.subject || cfg.defaultSubject)
  const subject = getSubject(subjectId)
  if (!subject) return fail(`未知科目：${subjectId}`)

  const modules = subject.modules.map((module) => {
    const notes = listNotes(cfg, subject.id, module.id).notes
    const summary = progressSummary(subject.id, module.id)
    return {
      id: module.id,
      name: module.name,
      noteCount: notes.length,
      done: summary.done,
      total: summary.total,
      tasks: module.tasks.map((task) => ({ ...task, done: summary.checked[task.id] === true })),
    }
  })
  if (args.json) { printJson({ ok: true, subject: subject.id, subjectName: subject.name, modules }); return }

  console.log(`${subject.name}（${subject.id}）`)
  for (const module of modules) {
    console.log(`  · ${module.name}（${module.id}）：笔记 ${module.noteCount} 篇，任务 ${module.done}/${module.total}`)
    for (const task of module.tasks) {
      console.log(`      [${task.done ? 'x' : ' '}] ${task.id}  ${task.title}`)
    }
  }
}

function cmdList(args) {
  const cfg = readConfig()
  const subjectId = String(args.subject || cfg.defaultSubject)
  const subject = getSubject(subjectId)
  if (!subject) return fail(`未知科目：${subjectId}`)

  const moduleIds = args.module ? [String(args.module)] : subject.modules.map((module) => module.id)
  const output = []
  for (const moduleId of moduleIds) {
    if (!getModule(subject.id, moduleId)) return fail(`未知模块：${moduleId}`)
    const result = listNotes(cfg, subject.id, moduleId)
    output.push({ module: moduleId, dir: result.dir, notes: result.notes })
  }

  if (args.json) { printJson({ ok: true, subject: subject.id, modules: output }); return }
  for (const item of output) {
    console.log(`[${item.module}] ${item.dir}`)
    if (!item.notes.length) { console.log('  （还没有笔记）'); continue }
    for (const note of item.notes) {
      console.log(`  · ${note.name}  ${note.updatedAt.slice(0, 16).replace('T', ' ')}  ${note.title}`)
    }
  }
}

function cmdShow(args) {
  const cfg = readConfig()
  const subjectId = String(args.subject || cfg.defaultSubject)
  if (!args.module) return fail('缺少 --module')
  if (!args.name) return fail('缺少 --name')
  try {
    const note = readNote(cfg, subjectId, args.module, args.name)
    if (args.json) { printJson({ ok: true, note }); return }
    console.log(note.content)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdSave(args) {
  const cfg = readConfig()
  const subjectId = String(args.subject || cfg.defaultSubject)
  const moduleId = String(args.module || '')
  const title = String(args.title || '').trim()
  if (!getModule(subjectId, moduleId)) return fail(`科目或模块不存在：${subjectId} / ${moduleId || '(空)'}`)
  if (!title) return fail('缺少 --title')

  let content = ''
  try {
    if (typeof args.file === 'string') content = fs.readFileSync(args.file, 'utf8')
    else if (typeof args.text === 'string') content = args.text
    else content = readStdin()
  } catch (e) {
    fail(`读取内容失败：${e?.message ?? e}`)
    return
  }

  try {
    const note = saveNote(cfg, subjectId, moduleId, {
      title,
      content,
      name: typeof args.name === 'string' ? args.name : '',
    })
    if (args.json) { printJson({ ok: true, note }); return }
    console.log(`✓ 已保存：${note.name}`)
    console.log(`  标题：${note.title}`)
    console.log(`  位置：${cfg.notebookDir || '~/.dsh/study/notebooks'}/${subjectId}/${moduleId}/${note.name}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdProgress(args) {
  const cfg = readConfig()
  const subjectId = String(args.subject || cfg.defaultSubject)
  const moduleId = String(args.module || '')
  const taskId = String(args.task || '')
  if (!getModule(subjectId, moduleId)) return fail(`科目或模块不存在：${subjectId} / ${moduleId || '(空)'}`)
  if (!taskId) return fail('缺少 --task')
  const done = args.undo !== true
  try {
    const progress = setProgress(subjectId, moduleId, taskId, done)
    const summary = progressSummary(subjectId, moduleId)
    if (args.json) { printJson({ ok: true, progress, summary }); return }
    console.log(`✓ ${taskId} 已标记为${done ? '完成' : '未完成'}（${summary.done}/${summary.total}）`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdVocabBooks(args) {
  try {
    const books = listBooks().map((book) => ({ ...book, stats: bookStats(book.id) }))
    if (args.json) { printJson({ ok: true, books }); return }
    for (const book of books) {
      console.log(`${book.name}（${book.id}）：${book.stats.total} 词 · 未学 ${book.stats.new} / 学习中 ${book.stats.learning} / 已掌握 ${book.stats.mastered} / 收藏 ${book.stats.starred}`)
      console.log(`  来源：${book.source || '未知'}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdVocabList(args) {
  try {
    const result = listWords({
      book: args.book || 'cet4',
      query: args.q || '',
      letter: args.letter || '',
      status: args.status || '',
      page: args.page || 1,
      pageSize: args['page-size'] || args.pageSize || 50,
      order: args.order || '',
      seed: args.seed || '',
    })
    if (args.json) { printJson({ ok: true, ...result }); return }
    const orderLabel = result.order === 'asc'
      ? '正序 A-Z'
      : result.order === 'random' ? `乱序（seed: ${result.seed}）` : '词库顺序'
    console.log(`${result.book.name}：${result.total} 词，第 ${result.page}/${result.pages} 页 · ${orderLabel}`)
    for (const word of result.words) {
      console.log(`  ${word.w}${word.star ? ' ★' : ''}  [${word.status}]  ${(word.t || []).join('；')}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdVocabWord(args) {
  try {
    const word = getWord(args.book || 'cet4', args.word || args._[1] || '')
    if (!word) return fail('词库中没有这个词')
    if (args.json) { printJson({ ok: true, word }); return }
    console.log(`${word.w}  ${word.p ? '/' + word.p + '/' : ''}`)
    console.log(`状态：${word.progress.status}${word.progress.star ? ' · 已收藏' : ''}`)
    for (const line of word.t || []) console.log(`  ${line}`)
    if (word.e?.en) console.log(`例句：${word.e.en}\n      ${word.e.zh || ''}`)
    for (const phrase of word.ph || []) console.log(`短语：${phrase.en}  ${phrase.zh || ''}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdVocabMark(args) {
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star === true) patch.star = true
  if (args.unstar === true) patch.star = false
  try {
    const progress = updateWordProgress(args.book || 'cet4', args.word || args._[1] || '', patch)
    const stats = bookStats(args.book || 'cet4')
    if (args.json) { printJson({ ok: true, progress, stats }); return }
    console.log(`✓ ${args.word || args._[1]} → ${progress.status}${progress.star ? ' · 已收藏' : ''}`)
    console.log(`  未学 ${stats.new} / 学习中 ${stats.learning} / 已掌握 ${stats.mastered}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdVocabRandom(args) {
  try {
    const words = randomWords(args.book || 'cet4', args.count || 20, { status: args.status || '' })
    if (args.json) { printJson({ ok: true, words }); return }
    for (const word of words) {
      const state = word.progress?.status ? ` [${word.progress.status}]` : ''
      console.log(`${word.w}${state}  ${(word.t || []).join('；')}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

async function cmdVocabAudio(args) {
  const book = String(args.book || 'cet4')
  const word = String(args.word || args._[1] || '')
  const accent = String(args.accent || 'us').toLowerCase()
  try {
    const info = audioFor(book, word)
    if (!info) return fail('音频库中没有这个词')
    if (!info.accents[accent]) return fail('发音口音只支持 us / uk')
    const item = info.accents[accent]

    if (args.download === true) {
      const result = await ensureAudioFile(book, word, accent)
      if (args.json) { printJson({ ok: true, audio: { ...item, ...result } }); return }
      console.log(`✓ ${info.word} ${item.label}：${result.cached ? '已在缓存' : '已下载'} ${result.bytes} 字节`)
      console.log(`  文件：${result.path}`)
      return
    }

    if (args.json) { printJson({ ok: true, audio: info }); return }
    console.log(`${info.word}  ${info.book.name}`)
    for (const [key, value] of Object.entries(info.accents)) {
      console.log(`  ${key}（${value.label}）：${value.url}`)
      console.log(`    缓存：${value.cached ? '有' : '无'}  ${value.cachePath}`)
    }
    console.log('提示：加 --download 立即下载并缓存当前口音。')
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

async function cmdVocabAudioFetch(args) {
  const bookArg = String(args.book || 'cet4')
  const books = bookArg === 'all' ? ['cet4', 'cet6'] : bookArg.split(',').map((s) => s.trim()).filter(Boolean)
  const accentArg = String(args.accent || 'us').toLowerCase()
  const accents = accentArg === 'both' ? ['us', 'uk'] : [accentArg]
  if (!accents.every((key) => key === 'us' || key === 'uk')) return fail('--accent 只支持 us / uk / both')

  const limit = Number(args.limit) > 0 ? Math.floor(Number(args.limit)) : Infinity
  const concurrency = Math.min(16, Math.max(1, Math.floor(Number(args.concurrency || args.c) || 6)))

  const summary = []
  for (const book of books) {
    let words
    try {
      words = audioWords(book)
    } catch (e) {
      return fail(String(e?.message ?? e))
    }
    for (const accent of accents) {
      const list = words.slice(0, limit)
      let cursor = 0
      let downloaded = 0
      let skipped = 0
      let failed = 0
      let bytes = 0
      const errors = []

      const worker = async () => {
        for (;;) {
          const index = cursor
          cursor += 1
          if (index >= list.length) return
          const word = list[index]
          try {
            const result = await ensureAudioFile(book, word, accent)
            if (result.cached) skipped += 1
            else { downloaded += 1; bytes += result.bytes }
            const done = downloaded + skipped
            if (!args.json && (done % 100 === 0 || done === list.length)) {
              console.log(`  ${book}/${accent}: ${done}/${list.length}（下载 ${downloaded} / 已有 ${skipped}）`)
            }
          } catch (e) {
            failed += 1
            if (errors.length < 10) errors.push({ word, error: String(e?.message ?? e) })
          }
        }
      }

      await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker))
      const item = {
        book,
        accent,
        total: list.length,
        downloaded,
        skipped,
        failed,
        bytes,
        errors,
      }
      summary.push(item)
      if (!args.json) {
        console.log(`✓ ${book}/${accent}：下载 ${downloaded}，已有 ${skipped}，失败 ${failed}，共 ${(bytes / 1024 / 1024).toFixed(2)} MB`)
        for (const error of errors) console.log(`  ! ${error.word}: ${error.error}`)
      }
    }
  }

  if (args.json) printJson({ ok: summary.every((item) => item.failed === 0), summary })
}

function cmdVocabAudioStats(args) {
  const bookArg = String(args.book || 'cet4')
  const books = bookArg === 'all' ? ['cet4', 'cet6'] : bookArg.split(',').map((s) => s.trim()).filter(Boolean)
  try {
    const stats = books.map((book) => audioStats(book))
    if (args.json) { printJson({ ok: true, stats }); return }
    for (const item of stats) {
      const parts = Object.entries(item.accents).map(([key, value]) =>
        `${value.label} ${value.cached}/${value.total}`)
      console.log(`${item.book.name}（${item.book.id}）：${item.total} 词 · ${parts.join(' / ')}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

// ── 语言数据库（C / C++） ───────────────────────────────────────────────
function cmdCStats(args, db = cdb, noun = '库函数') {
  try {
    const stats = db.stats()
    if (args.json) { printJson({ ok: true, stats }); return }
    console.log(`系统学习：${stats.basics.chapters} 章 / ${stats.basics.sections} 节`)
    const diff = Object.entries(stats.problems.byDifficulty)
      .map(([name, count]) => `${name} ${count}`)
      .join(' · ')
    console.log(`题目：${stats.problems.total} 题（${diff}），已做 ${stats.problems.done}，收藏 ${stats.problems.starred}`)
    console.log(`${noun}：${stats.library.headers} 个头文件 / ${stats.library.functions} 个条目`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCChapters(args, db = cdb) {
  try {
    const chapters = db.listChapters({ query: String(args.q || '') })
    if (args.json) { printJson({ ok: true, chapters }); return }
    for (const chapter of chapters) {
      console.log(`· ${chapter.id}  ${chapter.title}（${chapter.level}，${chapter.sectionCount} 节）`)
      console.log(`  ${chapter.summary}`)
    }
    if (!chapters.length) console.log('没有匹配的章节。')
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCChapter(args, db = cdb) {
  try {
    const chapter = db.getChapter(String(args.id || ''))
    if (!chapter) return fail(`章节不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, chapter }); return }
    console.log(`${chapter.title}（${chapter.level}）`)
    console.log(chapter.summary)
    for (const section of chapter.sections) {
      console.log(`\n## ${section.title}`)
      for (const line of section.body) console.log(line)
      if (section.code) {
        console.log('')
        for (const line of section.code.split('\n')) console.log(`    ${line}`)
      }
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathStats(args) {
  try {
    const stats = mathStats()
    if (args.json) { printJson({ ok: true, stats }); return }
    console.log(`高等数学系统学习：${stats.chapters} 章 / ${stats.sections} 节 / ${stats.exercises} 道练习题`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathChapters(args) {
  try {
    const chapters = listMathChapters({ query: String(args.q || '') })
    if (args.json) { printJson({ ok: true, chapters }); return }
    for (const chapter of chapters) {
      console.log(`· ${chapter.id}  ${chapter.title}（${chapter.level}，${chapter.sectionCount} 节，${chapter.exerciseCount} 题）`)
      console.log(`  ${chapter.summary}`)
    }
    if (!chapters.length) console.log('没有匹配的章节。')
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathChapter(args) {
  try {
    const chapter = getMathChapter(String(args.id || ''))
    if (!chapter) return fail(`章节不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, chapter }); return }
    console.log(`${chapter.title}（${chapter.level}）`)
    console.log(chapter.summary)
    for (const section of chapter.sections) {
      console.log(`\n## ${section.title}`)
      for (const line of section.body) console.log(line)
      if (section.formulas.length) {
        console.log('\n【核心公式】')
        for (const line of section.formulas) console.log(`    ${line}`)
      }
      for (const [index, example] of section.examples.entries()) {
        console.log(`\n【例 ${index + 1}】${example.question}`)
        for (const [stepIndex, step] of example.steps.entries()) console.log(`    第 ${stepIndex + 1} 步：${step}`)
        if (example.answer) console.log(`    答案：${example.answer}`)
      }
      if (section.exercises.length) {
        console.log('\n【配套练习】')
        for (const [index, exercise] of section.exercises.entries()) {
          console.log(`    ${index + 1}. [${exercise.level}] ${exercise.question}`)
          console.log(`       提示：${exercise.hint}`)
          console.log(`       答案：${exercise.answer}`)
        }
      }
      if (section.pitfalls.length) {
        console.log('\n【易错点】')
        for (const item of section.pitfalls) console.log(`    · ${item}`)
      }
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathExercises(args) {
  try {
    const exercises = listMathExercises({
      chapter: String(args.chapter || ''),
      query: String(args.q || ''),
      level: String(args.level || ''),
      limit: args.limit || 0,
    })
    if (args.json) { printJson({ ok: true, total: exercises.length, exercises }); return }
    if (!exercises.length) { console.log('没有匹配的练习题。'); return }
    for (const item of exercises) {
      console.log(`[${item.level}] ${item.chapterTitle} · ${item.sectionTitle}`)
      console.log(`  ${item.question}`)
      console.log(`  提示：${item.hint}`)
      console.log(`  答案：${item.answer}`)
    }
    console.log(`\n共 ${exercises.length} 题。`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdLinearStats(args) {
  try {
    const stats = linearStats()
    if (args.json) { printJson({ ok: true, stats }); return }
    console.log(`线性代数系统学习：${stats.chapters} 章 / ${stats.sections} 节 / ${stats.exercises} 道练习题`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdLinearChapters(args) {
  try {
    const chapters = listLinearChapters({ query: String(args.q || '') })
    if (args.json) { printJson({ ok: true, chapters }); return }
    for (const chapter of chapters) {
      console.log(`· ${chapter.id}  ${chapter.title}（${chapter.level}，${chapter.sectionCount} 节，${chapter.exerciseCount} 题）`)
      console.log(`  ${chapter.summary}`)
    }
    if (!chapters.length) console.log('没有匹配的章节。')
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdLinearChapter(args) {
  try {
    const chapter = getLinearChapter(String(args.id || ''))
    if (!chapter) return fail(`章节不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, chapter }); return }
    console.log(`${chapter.title}（${chapter.level}）`)
    console.log(chapter.summary)
    if (chapter.outline.length) {
      console.log('\n【本章知识框架】')
      for (const [index, item] of chapter.outline.entries()) console.log(`  ${index + 1}. ${item}`)
    }
    if (chapter.examPoints.length) {
      console.log('\n【常见考点】')
      for (const item of chapter.examPoints) console.log(`  · ${item}`)
    }
    for (const section of chapter.sections) {
      console.log(`\n## ${section.title}`)
      for (const line of section.body) console.log(line)
      if (section.formulas.length) {
        console.log('\n【核心公式】')
        for (const line of section.formulas) console.log(`    ${line}`)
      }
      for (const [index, example] of section.examples.entries()) {
        console.log(`\n【例 ${index + 1}】${example.question}`)
        for (const [stepIndex, step] of example.steps.entries()) console.log(`    第 ${stepIndex + 1} 步：${step}`)
        if (example.answer) console.log(`    答案：${example.answer}`)
      }
      if (section.exercises.length) {
        console.log('\n【配套练习】')
        for (const [index, exercise] of section.exercises.entries()) {
          console.log(`    ${index + 1}. [${exercise.level}] ${exercise.question}`)
          console.log(`       提示：${exercise.hint}`)
          console.log(`       答案：${exercise.answer}`)
        }
      }
      if (section.pitfalls.length) {
        console.log('\n【易错点】')
        for (const item of section.pitfalls) console.log(`    · ${item}`)
      }
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdLinearExercises(args) {
  try {
    const exercises = listLinearExercises({
      chapter: String(args.chapter || ''),
      query: String(args.q || ''),
      level: String(args.level || ''),
      limit: args.limit || 0,
    })
    if (args.json) { printJson({ ok: true, total: exercises.length, exercises }); return }
    if (!exercises.length) { console.log('没有匹配的练习题。'); return }
    for (const item of exercises) {
      console.log(`[${item.level}] ${item.chapterTitle} · ${item.sectionTitle}`)
      console.log(`  ${item.question}`)
      console.log(`  提示：${item.hint}`)
      console.log(`  答案：${item.answer}`)
    }
    console.log(`\n共 ${exercises.length} 题。`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathProblems(args, bank = mathProblemBank, noun = '习题') {
  try {
    const result = bank.listProblems({
      chapter: String(args.chapter || ''),
      level: String(args.level || ''),
      type: String(args.type || ''),
      status: String(args.status || ''),
      query: String(args.q || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 30,
    })
    const stats = bank.stats()
    if (args.json) {
      printJson({ ok: true, stats, facets: bank.facets(), ...result })
      return
    }
    console.log(`共 ${result.total} 题（题库 ${stats.total} 题，已做 ${stats.done}，收藏 ${stats.starred}），第 ${result.page} / ${result.pages} 页`)
    for (const item of result.problems) {
      const mark = item.progress?.status === 'done' ? '[x]' : '[ ]'
      const star = item.progress?.star ? ' ★' : ''
      console.log(`${mark} ${item.id}  [${item.level} · ${item.type}] ${item.question}${star}`)
      console.log(`    ${item.chapterTitle}${item.sectionTitle ? ' · ' + item.sectionTitle : ''}`)
    }
    if (!result.problems.length) console.log(`没有匹配的${noun}。`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathProblem(args, bank = mathProblemBank, noun = '习题') {
  try {
    const problem = bank.getProblem(String(args.id || ''))
    if (!problem) return fail(`${noun}不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, problem }); return }
    console.log(`${problem.id}  [${problem.level} · ${problem.type}]`)
    console.log(`${problem.chapterTitle}${problem.sectionTitle ? ' · ' + problem.sectionTitle : ''}`)
    console.log(`\n${problem.question}`)
    if (problem.hint) console.log(`\n提示：${problem.hint}`)
    console.log(`\n答案：${problem.answer}`)
    console.log(`\n来源：${problem.source}`)
    if (problem.tags.length) console.log(`标签：${problem.tags.join(' / ')}`)
    console.log(`状态：${problem.progress.status}${problem.progress.star ? ' ★' : ''}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdMathProblemProgress(args, bank = mathProblemBank) {
  const id = String(args.id || '')
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star) patch.star = true
  if (args.unstar) patch.star = false
  try {
    const progress = bank.updateProblemProgress(id, patch)
    if (args.json) { printJson({ ok: true, id, progress, stats: bank.stats() }); return }
    console.log(`已更新 ${id}：status=${progress.status} star=${progress.star}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPoliticsStats(args) {
  try {
    const stats = politicsStats()
    if (args.json) { printJson({ ok: true, stats }); return }
    console.log(`习概系统学习：${stats.chapters} 章 / ${stats.sections} 个专题 / ${stats.exercises} 道课后思考（${stats.edition}）`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPoliticsChapters(args) {
  try {
    const chapters = listPoliticsChapters({ query: String(args.q || '') })
    if (args.json) { printJson({ ok: true, chapters }); return }
    for (const chapter of chapters) {
      console.log(`· ${chapter.id}  ${chapter.title}（${chapter.level}，${chapter.sectionCount} 个专题，${chapter.exerciseCount} 题）`)
      console.log(`  ${chapter.summary}`)
    }
    if (!chapters.length) console.log('没有匹配的章节。')
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPoliticsChapter(args) {
  try {
    const chapter = getPoliticsChapter(String(args.id || ''))
    if (!chapter) return fail(`章节不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, chapter }); return }
    console.log(`${chapter.title}（${chapter.level}）`)
    console.log(chapter.summary)
    if (chapter.outline.length) {
      console.log('\n【本章知识框架】')
      for (const [index, item] of chapter.outline.entries()) console.log(`  ${index + 1}. ${item}`)
    }
    if (chapter.examPoints.length) {
      console.log('\n【常见考点】')
      for (const item of chapter.examPoints) console.log(`  · ${item}`)
    }
    for (const section of chapter.sections) {
      console.log(`\n## ${section.title}`)
      for (const line of section.body) console.log(line)
      if (section.keypoints.length) {
        console.log('\n【核心表述】')
        for (const line of section.keypoints) console.log(`    ${line}`)
      }
      for (const [index, example] of section.examples.entries()) {
        console.log(`\n【材料分析 ${index + 1}】${example.question}`)
        for (const [stepIndex, step] of example.steps.entries()) console.log(`    第 ${stepIndex + 1} 步：${step}`)
        if (example.answer) console.log(`    答案：${example.answer}`)
      }
      if (section.exercises.length) {
        console.log('\n【课后思考】')
        for (const [index, exercise] of section.exercises.entries()) {
          console.log(`    ${index + 1}. [${exercise.level}] ${exercise.question}`)
          console.log(`       提示：${exercise.hint}`)
          console.log(`       答案：${exercise.answer}`)
        }
      }
      if (section.pitfalls.length) {
        console.log('\n【易错点】')
        for (const item of section.pitfalls) console.log(`    · ${item}`)
      }
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPoliticsExercises(args) {
  try {
    const exercises = listPoliticsExercises({
      chapter: String(args.chapter || ''),
      query: String(args.q || ''),
      level: String(args.level || ''),
      limit: args.limit || 0,
    })
    if (args.json) { printJson({ ok: true, total: exercises.length, exercises }); return }
    if (!exercises.length) { console.log('没有匹配的课后思考。'); return }
    for (const item of exercises) {
      console.log(`[${item.level}] ${item.chapterTitle} · ${item.sectionTitle}`)
      console.log(`  ${item.question}`)
      console.log(`  提示：${item.hint}`)
      console.log(`  答案：${item.answer}`)
    }
    console.log(`\n共 ${exercises.length} 题。`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCProblems(args, db = cdb) {
  try {
    const result = db.listProblems({
      query: String(args.q || ''),
      difficulty: String(args.difficulty || ''),
      tag: String(args.tag || ''),
      knowledge: String(args.knowledge || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 50,
    })
    if (args.json) { printJson({ ok: true, ...result }); return }
    console.log(`共 ${result.total} 题，第 ${result.page} / ${result.pages} 页`)
    for (const problem of result.problems) {
      const mark = problem.progress?.status === 'done' ? '[x]' : '[ ]'
      const star = problem.progress?.star ? ' ★' : ''
      console.log(`${mark} ${problem.id}  ${problem.title}（${problem.difficulty}）${star}`)
      console.log(`    ${problem.knowledgeName || (problem.tags || []).join(' / ')}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCProblem(args, db = cdb) {
  try {
    const problem = db.getProblem(String(args.id || ''))
    if (!problem) return fail(`题目不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, problem }); return }
    console.log(`${problem.title}（${problem.difficulty}）  ${problem.id}`)
    console.log(problem.knowledgeName
      ? `知识点：${problem.knowledgeName}`
      : `标签：${(problem.tags || []).join(' / ')}`)
    console.log(`\n${problem.statement}`)
    console.log(`\n输入：${problem.input}`)
    console.log(`输出：${problem.output}`)
    if (problem.sample?.length) console.log(`\n样例：\n${problem.sample.join('\n')}`)
    if (problem.hint) console.log(`\n提示：${problem.hint}`)
    console.log('\n参考代码：')
    for (const line of problem.code.split('\n')) console.log(`    ${line}`)
    if (problem.explain?.length) {
      console.log('\n解析：')
      for (const line of problem.explain) console.log(`- ${line}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCFunctions(args, db = cdb) {
  try {
    const result = db.listFunctions({
      query: String(args.q || ''),
      header: String(args.header || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 100,
    })
    if (args.json) {
      printJson({ ok: true, headers: db.listHeaders(), ...result })
      return
    }
    console.log(`共 ${result.total} 个条目，第 ${result.page} / ${result.pages} 页`)
    for (const fn of result.functions) {
      console.log(`· ${fn.name}  [${fn.headerName}]  ${fn.category}`)
      console.log(`  ${fn.prototype}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCFunction(args, db = cdb, noun = '库函数') {
  try {
    const fn = db.getFunction(String(args.name || ''), String(args.header || ''))
    if (!fn) return fail(`${noun}不存在：${args.name || '(空)'}`)
    if (args.json) { printJson({ ok: true, function: fn }); return }
    console.log(`${fn.name}  [${fn.headerName}]  ${fn.category}`)
    console.log(`原型：${fn.prototype}`)
    console.log(`\n${fn.desc}`)
    console.log(`\n参数：${fn.params}`)
    console.log(`返回值：${fn.returns}`)
    if (fn.example) {
      console.log('\n示例：')
      for (const line of fn.example.split('\n')) console.log(`    ${line}`)
    }
    if (fn.notes) console.log(`\n易错点：${fn.notes}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdCProgress(args, db = cdb) {
  const id = String(args.id || '')
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star) patch.star = true
  if (args.unstar) patch.star = false
  try {
    const progress = db.updateProblemProgress(id, patch)
    if (args.json) { printJson({ ok: true, id, progress, stats: db.stats() }); return }
    console.log(`已更新 ${id}：status=${progress.status} star=${progress.star}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdGrammarStats(args) {
  try {
    const catalog = grammarCatalog()
    const stats = grammarStats()
    if (args.json) { printJson({ ok: true, catalog, stats }); return }
    console.log(`${catalog.name}：${catalog.total} 个专题 / ${catalog.categories.length} 个分类`)
    console.log(`未学 ${stats.new} · 学习中 ${stats.learning} · 已掌握 ${stats.mastered} · 收藏 ${stats.starred}`)
    for (const item of catalog.categories) console.log(`· ${item.name}（${item.id}）${item.count} 个专题`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdGrammarTopics(args) {
  try {
    const result = listTopics({
      query: String(args.q || ''),
      category: String(args.category || ''),
      level: String(args.level || ''),
      status: String(args.status || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 50,
    })
    if (args.json) { printJson({ ok: true, ...result }); return }
    console.log(`共 ${result.total} 个专题，第 ${result.page} / ${result.pages} 页`)
    for (const topic of result.topics) {
      const mark = topic.status === 'mastered' ? '[x]' : topic.status === 'learning' ? '[~]' : '[ ]'
      const star = topic.star ? ' ★' : ''
      console.log(`${mark} ${topic.id}  ${topic.title}（${topic.categoryName} · ${topic.level}）${star}`)
      console.log(`    ${topic.summary}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdGrammarTopic(args) {
  try {
    const topic = getTopic(String(args.id || ''))
    if (!topic) return fail(`语法专题不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, topic }); return }
    console.log(`${topic.title}（${topic.categoryName} · ${topic.level}）  ${topic.id}`)
    console.log(topic.summary)
    if (topic.rules.length) {
      console.log('\n规则：')
      topic.rules.forEach((rule, i) => console.log(`${i + 1}. ${rule}`))
    }
    if (topic.examples.length) {
      console.log('\n例句：')
      for (const example of topic.examples) console.log(`- ${example.en}\n  ${example.zh}`)
    }
    if (topic.pitfalls.length) {
      console.log('\n易错点：')
      for (const pitfall of topic.pitfalls) console.log(`! ${pitfall}`)
    }
    if (topic.keywords.length) console.log(`\n关键词：${topic.keywords.join(' / ')}`)
    console.log(`\n状态：${topic.progress.status}${topic.progress.star ? ' ★' : ''}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdGrammarProgress(args) {
  const id = String(args.id || '')
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star) patch.star = true
  if (args.unstar) patch.star = false
  try {
    const progress = updateTopicProgress(id, patch)
    if (args.json) { printJson({ ok: true, id, progress, stats: grammarStats() }); return }
    console.log(`已更新 ${id}：status=${progress.status} star=${progress.star}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.trunc(Number(seconds)) || 0)
  const m = Math.floor(total / 60)
  const s = total % 60
  return m ? `${m}分${String(s).padStart(2, '0')}秒` : `${s}秒`
}

function cmdListeningStats(args) {
  try {
    const catalog = listeningCatalog()
    const stats = listeningStats()
    if (args.json) { printJson({ ok: true, catalog, stats }); return }
    console.log(`${catalog.name}：${catalog.total} 段材料 / ${catalog.categories.length} 个分类`)
    console.log(`未学 ${stats.new} · 学习中 ${stats.learning} · 已掌握 ${stats.mastered} · 收藏 ${stats.starred}`)
    console.log(`答题 ${stats.attempts} 次 · 最近平均分 ${stats.avgScore}`)
    for (const item of catalog.categories) console.log(`· ${item.name}（${item.id}）${item.count} 段`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdListeningMaterials(args) {
  try {
    const result = listListeningMaterials({
      query: String(args.q || ''),
      category: String(args.category || ''),
      level: String(args.level || ''),
      status: String(args.status || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 50,
    })
    if (args.json) { printJson({ ok: true, ...result }); return }
    console.log(`共 ${result.total} 段材料，第 ${result.page} / ${result.pages} 页`)
    for (const item of result.materials) {
      const mark = item.status === 'mastered' ? '[x]' : item.status === 'learning' ? '[~]' : '[ ]'
      const star = item.star ? ' ★' : ''
      const score = item.lastScore !== null ? ` · 最近 ${item.lastScore} 分` : ''
      const audio = item.hasAudio ? ' · 真人原声' : ''
      console.log(`${mark} ${item.id}  ${item.title}（${item.categoryName} · ${item.level} · ${formatDuration(item.duration)}）${star}${score}${audio}`)
      console.log(`    ${item.summary}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdListeningMaterial(args) {
  try {
    const material = getListeningMaterial(String(args.id || ''))
    if (!material) return fail(`听力材料不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, material }); return }
    console.log(`${material.title}（${material.categoryName} · ${material.level}）  ${material.id}`)
    console.log(`${material.scene} · ${formatDuration(material.duration)} · ${material.wordCount} 词 · ${material.accent === 'uk' ? '英音' : '美音'}`)
    if (material.audio) {
      const audio = material.audio
      console.log(`真人录音：${audio.file}（${audio.credit || audio.source || '未知来源'} · ${audio.license || '未知许可'}${audio.available ? '' : ' · 文件缺失'}）`)
      if (audio.note) console.log(`说明：${audio.note}`)
    }
    console.log(material.summary)
    console.log('\n原文：')
    for (const line of material.transcript) {
      console.log(`[${line.speaker || '-'}] ${line.en}`)
      if (line.zh) console.log(`      ${line.zh}`)
    }
    if (material.questions.length) {
      console.log('\n理解题：')
      material.questions.forEach((question, index) => {
        console.log(`${index + 1}. ${question.q}`)
        question.options.forEach((option, i) => {
          console.log(`   ${String.fromCharCode(65 + i)}. ${option}${i === question.answer ? '  ← 答案' : ''}`)
        })
        if (question.explain) console.log(`   解析：${question.explain}`)
      })
    }
    if (material.vocab.length) {
      console.log('\n词汇：')
      for (const entry of material.vocab) console.log(`- ${entry.w}  ${entry.zh}`)
    }
    if (material.tips.length) {
      console.log('\n听力技巧：')
      material.tips.forEach((tip) => console.log(`· ${tip}`))
    }
    const p = material.progress
    const score = p.lastScore !== null ? ` 最近 ${p.lastScore} 分` : ''
    console.log(`\n状态：${p.status}${p.star ? ' ★' : ''} · 答题 ${p.attempts} 次${score}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdListeningProgress(args) {
  const id = String(args.id || '')
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star) patch.star = true
  if (args.unstar) patch.star = false
  // 直接把原始值交给服务层校验：--score 不带值（true）或非数字都必须报错，不能变成 0/1 分。
  if (args.score !== undefined) patch.score = args.score
  try {
    const progress = updateListeningProgress(id, patch)
    if (args.json) { printJson({ ok: true, id, progress, stats: listeningStats() }); return }
    console.log(`已更新 ${id}：status=${progress.status} star=${progress.star} attempts=${progress.attempts} lastScore=${progress.lastScore ?? '-'}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdReadingStats(args) {
  try {
    const catalog = readingCatalog()
    const stats = readingStats()
    if (args.json) { printJson({ ok: true, catalog, stats }); return }
    console.log(`${catalog.name}：${catalog.total} 篇文章 / ${catalog.questionTotal} 道题 / ${catalog.levels.length} 个等级 / ${catalog.types.length} 种题型`)
    console.log(`未学 ${stats.new} · 学习中 ${stats.learning} · 已掌握 ${stats.mastered} · 收藏 ${stats.starred}`)
    console.log(`答题 ${stats.attempts} 次 · 最近平均分 ${stats.avgScore}`)
    console.log(`等级：${catalog.levels.map((item) => `${item.name} ${item.count}`).join(' · ')}`)
    console.log(`题型：${catalog.types.map((item) => `${item.name} ${item.count}`).join(' · ')}`)
    console.log(`难度：${catalog.difficulties.map((item) => `${item.name} ${item.count}`).join(' · ')}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdReadingPassages(args) {
  try {
    const result = listReadingPassages({
      query: String(args.q || ''),
      level: String(args.level || ''),
      type: String(args.type || ''),
      difficulty: String(args.difficulty || ''),
      status: String(args.status || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 50,
    })
    if (args.json) { printJson({ ok: true, ...result }); return }
    console.log(`共 ${result.total} 篇文章，第 ${result.page} / ${result.pages} 页`)
    for (const item of result.passages) {
      const mark = item.status === 'mastered' ? '[x]' : item.status === 'learning' ? '[~]' : '[ ]'
      const star = item.star ? ' ★' : ''
      const score = item.lastScore !== null ? ` · 最近 ${item.lastScore} 分` : ''
      console.log(`${mark} ${item.id}  ${item.title}（${item.levelName} · ${item.difficulty} · ${item.typeName} · ${item.wordCount} 词 / ${item.questionCount} 题）${star}${score}`)
      console.log(`    ${item.topic}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdReadingPassage(args) {
  try {
    const passage = getReadingPassage(String(args.id || ''))
    if (!passage) return fail(`阅读文章不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, passage }); return }
    console.log(`${passage.title}（${passage.levelName} · ${passage.difficulty} · ${passage.typeName}）  ${passage.id}`)
    console.log(`${passage.topic} · ${passage.wordCount} 词 · 建议 ${passage.suggestedMinutes} 分钟 · 来源：${passage.source}`)
    console.log('')
    passage.paragraphs.forEach((text) => { console.log(text); console.log('') })
    console.log('题目：')
    passage.questions.forEach((question, index) => {
      console.log(`${index + 1}. [${question.typeName}] ${question.stem}`)
      question.options.forEach((option, i) => {
        console.log(`   ${String.fromCharCode(65 + i)}. ${option}${i === question.answer ? '  ← 答案' : ''}`)
      })
      if (question.explain) console.log(`   解析：${question.explain}`)
    })
    if (passage.vocab.length) {
      console.log('词汇：')
      for (const entry of passage.vocab) console.log(`- ${entry.w}  ${entry.zh}`)
    }
    if (passage.tips.length) {
      console.log('阅读技巧：')
      passage.tips.forEach((tip) => console.log(`· ${tip}`))
    }
    const p = passage.progress
    const score = p.lastScore !== null ? ` 最近 ${p.lastScore} 分` : ''
    console.log(`\n状态：${p.status}${p.star ? ' ★' : ''} · 答题 ${p.attempts} 次${score}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdReadingProgress(args) {
  const id = String(args.id || '')
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star) patch.star = true
  if (args.unstar) patch.star = false
  // 原始值交给服务层校验：--score 不带值或非数字都不能悄悄记成 0/1 分。
  if (args.score !== undefined) patch.score = args.score
  try {
    const progress = updateReadingProgress(id, patch)
    if (args.json) { printJson({ ok: true, id, progress, stats: readingStats() }); return }
    console.log(`已更新 ${id}：status=${progress.status} star=${progress.star} attempts=${progress.attempts} lastScore=${progress.lastScore ?? '-'}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPaperStats(args) {
  try {
    const catalog = papersCatalog()
    const stats = papersStats()
    if (args.json) { printJson({ ok: true, catalog, stats }); return }
    console.log(`${catalog.name}：${catalog.total} 套题 / ${catalog.questionTotal} 道题 / ${catalog.categories.length} 个分类`)
    console.log(`未学 ${stats.new} · 学习中 ${stats.learning} · 已掌握 ${stats.mastered} · 收藏 ${stats.starred}`)
    console.log(`答题 ${stats.attempts} 次 · 平均分 ${stats.avgScore} · 最好成绩 ${stats.bestScore}`)
    console.log(`分类：${catalog.categories.map((item) => `${item.name} ${item.count}`).join(' · ')}`)
    if (catalog.custom.count) console.log(`自定义套题：${catalog.custom.count} 套（${catalog.custom.path}）`)
    if (catalog.notice) console.log(catalog.notice)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPaperList(args) {
  try {
    const result = listPapers({
      query: String(args.q || ''),
      category: String(args.category || ''),
      status: String(args.status || ''),
      page: args.page || 1,
      pageSize: args.pageSize || 50,
    })
    if (args.json) { printJson({ ok: true, ...result }); return }
    console.log(`共 ${result.total} 套题，第 ${result.page} / ${result.pages} 页`)
    for (const item of result.papers) {
      const mark = item.status === 'mastered' ? '[x]' : item.status === 'learning' ? '[~]' : '[ ]'
      const star = item.star ? ' ★' : ''
      const score = item.bestScore !== null ? ` · 最好 ${item.bestScore} 分` : ''
      console.log(`${mark} ${item.id}  ${item.title}（${item.categoryName} · ${item.passageCount} 篇 / ${item.questionCount} 题 · ${item.duration} 分钟）${star}${score}`)
      if (item.subtitle) console.log(`    ${item.subtitle}`)
    }
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPaperGet(args) {
  try {
    const paper = getPaper(String(args.id || ''))
    if (!paper) return fail(`套题不存在：${args.id || '(空)'}`)
    if (args.json) { printJson({ ok: true, paper }); return }
    console.log(`${paper.title}（${paper.categoryName} · ${paper.passageCount} 篇 / ${paper.questionCount} 题 · ${paper.duration} 分钟）`)
    console.log(`${paper.source}${paper.description ? ` · ${paper.description}` : ''}`)
    if (paper.writing) {
      console.log('\n[写作]')
      console.log(paper.writing.prompt)
      if (paper.writing.sample) console.log(`参考范文：${paper.writing.sample}`)
    }
    paper.reading.passages.forEach((passage, index) => {
      console.log(`\n[阅读 ${index + 1}] ${passage.title}（${passage.wordCount} 词 / ${passage.questionCount} 题）`)
      passage.paragraphs.forEach((text) => console.log(text))
      passage.questions.forEach((question, qIndex) => {
        console.log(`${qIndex + 1}. [${question.typeName}] ${question.stem}`)
        question.options.forEach((option, oIndex) => {
          console.log(`   ${String.fromCharCode(65 + oIndex)}. ${option}${oIndex === question.answer ? '  ← 答案' : ''}`)
        })
        if (question.explain) console.log(`   解析：${question.explain}`)
      })
    })
    if (paper.translation) {
      console.log('\n[翻译]')
      console.log(paper.translation.prompt)
      if (paper.translation.reference) console.log(`参考译文：${paper.translation.reference}`)
    }
    const p = paper.progress
    console.log(`\n状态：${p.status}${p.star ? ' ★' : ''} · 答题 ${p.attempts} 次 · 最近 ${p.lastScore ?? '-'} 分 · 最好 ${p.bestScore ?? '-'} 分`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPaperProgress(args) {
  const id = String(args.id || '')
  const patch = {}
  if (args.status !== undefined) patch.status = String(args.status)
  if (args.star) patch.star = true
  if (args.unstar) patch.star = false
  if (args.score !== undefined) patch.score = args.score
  if (args.duration !== undefined) patch.duration = args.duration
  try {
    const progress = updatePaperProgress(id, patch)
    if (args.json) { printJson({ ok: true, id, progress, stats: papersStats() }); return }
    console.log(`已更新 ${id}：status=${progress.status} star=${progress.star} attempts=${progress.attempts} lastScore=${progress.lastScore ?? '-'} bestScore=${progress.bestScore ?? '-'}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPaperImport(args) {
  try {
    const result = importPapers(String(args.file || args.path || args.dir || ''))
    if (args.json) { printJson(result); return }
    console.log(`已导入套题：新增 ${result.added} 套，覆盖 ${result.replaced} 套，共 ${result.total} 套`)
    console.log(`来源文件：${result.files} 个 · 自定义文件：${result.path}`)
  } catch (e) {
    fail(String(e?.message ?? e))
  }
}

function cmdPaperTemplate(args) {
  const out = path.resolve(String(args.out || args.file || 'cet4-real-papers.json'))
  const template = {
    categories: [{ id: 'cet4-real', name: '四级真题（自备）', description: '用户自行导入的历年四级真题' }],
    papers: [{
      id: 'cet4-2024-06',
      category: 'cet4-real',
      title: '2024 年 6 月四级真题',
      kind: 'real',
      year: 2024,
      month: 6,
      duration: 100,
      minutes: { writing: 30, reading: 40, translation: 30 },
      description: '按考试顺序填写写作、阅读与翻译；听力不纳入套题计时。',
      passages: [{
        id: 'cet4-2024-06-p1',
        title: 'Passage One',
        topic: '填写文章话题',
        paragraphs: ['在这里粘贴第一段原文。', '在这里粘贴第二段原文。'],
        questions: [{
          id: 'q1',
          type: 'detail',
          typeName: '细节理解',
          stem: '在这里填写题干。',
          options: ['选项 A', '选项 B', '选项 C', '选项 D'],
          answer: 0,
          explain: '在这里填写解析，answer 从 0 开始计数。',
        }, {
          id: 'q2',
          type: 'main',
          typeName: '主旨大意',
          stem: '在这里填写题干。',
          options: ['选项 A', '选项 B', '选项 C', '选项 D'],
          answer: 1,
          explain: '在这里填写解析。',
        }],
      }],
      writing: {
        prompt: '在这里填写写作题目。',
        sample: '在这里填写参考范文。',
        tips: ['在这里填写写作提示。'],
      },
      translation: {
        prompt: '在这里填写翻译题目。',
        reference: '在这里填写参考译文。',
        tips: ['在这里填写翻译提示。'],
      },
    }],
  }
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(template, null, 2) + '\n')
  if (args.json) { printJson({ ok: true, path: out }); return }
  console.log(`已生成套题模板：${out}`)
  console.log('把真题内容填进 passages / writing / translation，再运行 paper-import 导入。')
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const command = args._[0] || 'help'
  switch (command) {
    case 'subjects': cmdSubjects(args); break
    case 'overview': cmdOverview(args); break
    case 'list': cmdList(args); break
    case 'show': cmdShow(args); break
    case 'save': cmdSave(args); break
    case 'progress': cmdProgress(args); break
    case 'vocab-books': cmdVocabBooks(args); break
    case 'vocab-list': cmdVocabList(args); break
    case 'vocab-word': cmdVocabWord(args); break
    case 'vocab-mark': cmdVocabMark(args); break
    case 'vocab-random': cmdVocabRandom(args); break
    case 'vocab-audio': await cmdVocabAudio(args); break
    case 'vocab-audio-fetch': await cmdVocabAudioFetch(args); break
    case 'vocab-audio-stats': cmdVocabAudioStats(args); break
    case 'c-stats': cmdCStats(args); break
    case 'c-chapters': cmdCChapters(args); break
    case 'c-chapter': cmdCChapter(args); break
    case 'c-problems': cmdCProblems(args); break
    case 'c-problem': cmdCProblem(args); break
    case 'c-functions': cmdCFunctions(args); break
    case 'c-function': cmdCFunction(args); break
    case 'c-progress': cmdCProgress(args); break
    case 'cpp-stats': cmdCStats(args, cppdb, '标准库'); break
    case 'cpp-chapters': cmdCChapters(args, cppdb); break
    case 'cpp-chapter': cmdCChapter(args, cppdb); break
    case 'cpp-problems': cmdCProblems(args, cppdb); break
    case 'cpp-problem': cmdCProblem(args, cppdb); break
    case 'cpp-functions': cmdCFunctions(args, cppdb); break
    case 'cpp-function': cmdCFunction(args, cppdb, '标准库条目'); break
    case 'cpp-progress': cmdCProgress(args, cppdb); break
    case 'py-stats': cmdCStats(args, pydb, '标准库'); break
    case 'py-chapters': cmdCChapters(args, pydb); break
    case 'py-chapter': cmdCChapter(args, pydb); break
    case 'py-problems': cmdCProblems(args, pydb); break
    case 'py-problem': cmdCProblem(args, pydb); break
    case 'py-functions': cmdCFunctions(args, pydb); break
    case 'py-function': cmdCFunction(args, pydb, '标准库条目'); break
    case 'py-progress': cmdCProgress(args, pydb); break
    case 'java-stats': cmdCStats(args, javadb, '标准库'); break
    case 'java-chapters': cmdCChapters(args, javadb); break
    case 'java-chapter': cmdCChapter(args, javadb); break
    case 'java-problems': cmdCProblems(args, javadb); break
    case 'java-problem': cmdCProblem(args, javadb); break
    case 'java-functions': cmdCFunctions(args, javadb); break
    case 'java-function': cmdCFunction(args, javadb, '标准库条目'); break
    case 'java-progress': cmdCProgress(args, javadb); break
    case 'go-stats': cmdCStats(args, godb, '标准库'); break
    case 'go-chapters': cmdCChapters(args, godb); break
    case 'go-chapter': cmdCChapter(args, godb); break
    case 'go-problems': cmdCProblems(args, godb); break
    case 'go-problem': cmdCProblem(args, godb); break
    case 'go-functions': cmdCFunctions(args, godb); break
    case 'go-function': cmdCFunction(args, godb, '标准库条目'); break
    case 'go-progress': cmdCProgress(args, godb); break
    case 'math-stats': cmdMathStats(args); break
    case 'math-chapters': cmdMathChapters(args); break
    case 'math-chapter': cmdMathChapter(args); break
    case 'math-exercises': cmdMathExercises(args); break
    case 'math-problems': cmdMathProblems(args); break
    case 'math-problem': cmdMathProblem(args); break
    case 'math-progress': cmdMathProblemProgress(args); break
    case 'la-stats': cmdLinearStats(args); break
    case 'la-chapters': cmdLinearChapters(args); break
    case 'la-chapter': cmdLinearChapter(args); break
    case 'la-exercises': cmdLinearExercises(args); break
    case 'la-problems': cmdMathProblems(args, linearProblemBank, '线代习题'); break
    case 'la-problem': cmdMathProblem(args, linearProblemBank, '线代习题'); break
    case 'la-progress': cmdMathProblemProgress(args, linearProblemBank); break
    case 'xg-stats': cmdPoliticsStats(args); break
    case 'xg-chapters': cmdPoliticsChapters(args); break
    case 'xg-chapter': cmdPoliticsChapter(args); break
    case 'xg-exercises': cmdPoliticsExercises(args); break
    case 'grammar-stats': cmdGrammarStats(args); break
    case 'grammar-topics': cmdGrammarTopics(args); break
    case 'grammar-topic': cmdGrammarTopic(args); break
    case 'grammar-progress': cmdGrammarProgress(args); break
    case 'listening-stats': cmdListeningStats(args); break
    case 'listening-materials': cmdListeningMaterials(args); break
    case 'listening-material': cmdListeningMaterial(args); break
    case 'listening-progress': cmdListeningProgress(args); break
    case 'reading-stats': cmdReadingStats(args); break
    case 'reading-passages': cmdReadingPassages(args); break
    case 'reading-passage': cmdReadingPassage(args); break
    case 'reading-progress': cmdReadingProgress(args); break
    case 'paper-stats': cmdPaperStats(args); break
    case 'paper-list': cmdPaperList(args); break
    case 'paper-get': cmdPaperGet(args); break
    case 'paper-progress': cmdPaperProgress(args); break
    case 'paper-import': cmdPaperImport(args); break
    case 'paper-template': cmdPaperTemplate(args); break
    case 'help':
    case '--help':
    case '-h':
      console.log('用法：node tools/study.mjs <subjects|overview|list|show|save|progress|vocab-*> [选项]')
      console.log('所有命令默认使用配置里的默认科目，可用 --subject <id> 指定，--json 输出机器可读结果。')
      console.log('词库命令：vocab-books / vocab-list / vocab-word / vocab-mark / vocab-random')
      console.log('音频命令：vocab-audio / vocab-audio-fetch / vocab-audio-stats')
      console.log('C 语言命令：c-stats / c-chapters / c-chapter / c-problems / c-problem / c-functions / c-function / c-progress')
      console.log('C++ 命令：cpp-stats / cpp-chapters / cpp-chapter / cpp-problems / cpp-problem / cpp-functions / cpp-function / cpp-progress')
      console.log('Python 命令：py-stats / py-chapters / py-chapter / py-problems / py-problem / py-functions / py-function / py-progress')
      console.log('Java 命令：java-stats / java-chapters / java-chapter / java-problems / java-problem / java-functions / java-function / java-progress')
      console.log('Go 命令：go-stats / go-chapters / go-chapter / go-problems / go-problem / go-functions / go-function / go-progress')
      console.log('高等数学命令：math-stats / math-chapters / math-chapter / math-exercises / math-problems / math-problem / math-progress')
      console.log('线性代数命令：la-stats / la-chapters / la-chapter / la-exercises / la-problems / la-problem / la-progress')
      console.log('习概命令：xg-stats / xg-chapters / xg-chapter / xg-exercises')
      console.log('语法命令：grammar-stats / grammar-topics / grammar-topic / grammar-progress')
      console.log('听力命令：listening-stats / listening-materials / listening-material / listening-progress')
      console.log('阅读命令：reading-stats / reading-passages / reading-passage / reading-progress')
      console.log('套题命令：paper-stats / paper-list / paper-get / paper-progress / paper-import / paper-template')
      break
    default:
      fail(`未知命令：${command}`)
  }
}

main().catch((e) => fail(String(e?.message ?? e)))
