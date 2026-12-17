import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// 必须在动态 import 之前设置，paths.js 在模块加载时读取 DSH_HOME。
const tempHome = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-study-test-'))
process.env.DSH_HOME = tempHome
const dataDir = fileURLToPath(new URL('../lib/data', import.meta.url))

const subjects = await import('../lib/core/subjects.js')
const store = await import('../lib/core/store.js')
const config = await import('../lib/core/config.js')
const vocab = await import('../lib/english/vocab.js')
const audio = await import('../lib/english/audio.js')

const cfg = {
  ...config.DEFAULTS,
  notebookDir: path.join(tempHome, 'notebooks'),
}

test('科目注册表包含大学英语的八个模块', () => {
  const english = subjects.getSubject('english')
  assert.ok(english)
  assert.equal(english.name, '大学英语')
  assert.deepEqual(
    english.modules.map((module) => module.id),
    ['vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'papers', 'writing', 'translation'],
  )
  for (const module of english.modules) {
    assert.ok(module.tasks.length > 0, `${module.id} 应该有任务`)
    const ids = new Set(module.tasks.map((task) => task.id))
    assert.equal(ids.size, module.tasks.length, `${module.id} 的任务 id 必须唯一`)
  }
})

test('计算机科目排在首位，编程语言模块排在竞赛之前', () => {
  const list = subjects.listSubjects()
  assert.equal(list[0].id, 'computer')
  assert.equal(list[0].name, '计算机')
  assert.deepEqual(
    list[0].modules.map((module) => module.id),
    ['programming', 'exam408', 'competition'],
  )
  assert.deepEqual(
    list[0].modules.map((module) => module.name),
    ['编程语言', '考研 408', '竞赛'],
  )
  // 首位只影响 UI 顺序，默认科目仍保持大学英语。
  assert.equal(subjects.defaultSubjectId(), 'english')
})

test('大学数学排在计算机之后、大学英语之前，包含高等数学与线性代数模块', () => {
  const list = subjects.listSubjects()
  assert.deepEqual(list.map((subject) => subject.id), ['computer', 'math', 'english', 'politics'])

  const math = subjects.getSubject('math')
  assert.ok(math)
  assert.equal(math.name, '大学数学')
  assert.deepEqual(math.modules.map((module) => module.id), ['higher-math', 'linear-algebra'])
  assert.deepEqual(math.modules.map((module) => module.name), ['高等数学', '线性代数'])

  for (const module of math.modules) {
    assert.ok(module.tasks.length > 0, `${module.name}模块应该有任务`)
    assert.equal(new Set(module.tasks.map((task) => task.id)).size, module.tasks.length, `${module.name}任务 id 必须唯一`)
  }
})

test('保存、列出、读取笔记', () => {
  const saved = store.saveNote(cfg, 'english', 'vocabulary', {
    title: '四级高频词 1',
    content: 'abandon 放弃\nabsorb 吸收',
  })
  assert.match(saved.name, /^\d{4}-\d{2}-\d{2}-四级高频词 1\.md$/)
  assert.equal(saved.title, '四级高频词 1')
  assert.match(saved.content, /^# 四级高频词 1/)

  const listed = store.listNotes(cfg, 'english', 'vocabulary')
  assert.equal(listed.notes.length, 1)
  assert.equal(listed.notes[0].name, saved.name)

  const read = store.readNote(cfg, 'english', 'vocabulary', saved.name)
  assert.match(read.content, /abandon 放弃/)
})

test('同名笔记自动加序号，不覆盖旧文件', () => {
  const first = store.saveNote(cfg, 'english', 'grammar', { title: '时态', content: '一般现在时' })
  const second = store.saveNote(cfg, 'english', 'grammar', { title: '时态', content: '一般过去时' })
  assert.notEqual(first.name, second.name)
  const listed = store.listNotes(cfg, 'english', 'grammar')
  assert.equal(listed.notes.length, 2)
})

test('拒绝路径穿越和非法扩展名', () => {
  assert.throws(() => store.readNote(cfg, 'english', 'vocabulary', '../config.json'), /不合法/)
  assert.throws(() => store.readNote(cfg, 'english', 'vocabulary', '..\\config.json'), /不合法/)
  assert.throws(() => store.saveNote(cfg, 'english', 'vocabulary', { title: 'x', content: 'y', name: 'evil.exe' }), /只支持/)
  assert.throws(() => store.saveNote(cfg, 'unknown', 'vocabulary', { title: 'x', content: 'y' }), /未知科目/)
})

test('任务进度可勾选、取消并汇总', () => {
  let summary = store.progressSummary('english', 'vocabulary')
  assert.equal(summary.done, 0)
  assert.equal(summary.total, 4)

  store.setProgress('english', 'vocabulary', 'vocab-daily', true)
  store.setProgress('english', 'vocabulary', 'vocab-root', true)
  summary = store.progressSummary('english', 'vocabulary')
  assert.equal(summary.done, 2)
  assert.equal(summary.checked['vocab-daily'], true)

  store.setProgress('english', 'vocabulary', 'vocab-daily', false)
  summary = store.progressSummary('english', 'vocabulary')
  assert.equal(summary.done, 1)

  assert.throws(() => store.setProgress('english', 'vocabulary', 'not-a-task', true), /未知任务/)
})

test('笔记文件名拒绝非法字符、保留名与超长名称', () => {
  const base = { title: '文件名校验', content: '正文' }
  assert.throws(() => store.saveNote(cfg, 'english', 'vocabulary', { ...base, name: 'bad?.md' }), /非法字符/)
  assert.throws(() => store.saveNote(cfg, 'english', 'vocabulary', { ...base, name: 'CON.md' }), /保留名/)
  assert.throws(() => store.saveNote(cfg, 'english', 'vocabulary', { ...base, name: 'name.md.' }), /结尾/)

  const note = store.saveNote(cfg, 'english', 'vocabulary', {
    ...base,
    title: '长'.repeat(200),
  })
  assert.ok(Buffer.byteLength(note.name, 'utf8') <= 255, '文件名应按 UTF-8 字节截断')
})

test('覆盖笔记时检测版本冲突并保留 .bak', () => {
  const first = store.saveNote(cfg, 'english', 'grammar', {
    title: '覆盖测试',
    content: '第一版',
    name: 'conflict.md',
  })
  const file = path.join(cfg.notebookDir, 'english', 'grammar', 'conflict.md')

  fs.writeFileSync(file, '# 覆盖测试\n\n被外部修改\n', 'utf8')
  const later = new Date(Date.now() + 2000)
  fs.utimesSync(file, later, later)

  assert.throws(
    () => store.saveNote(cfg, 'english', 'grammar', {
      title: '覆盖测试',
      content: '第二版',
      name: 'conflict.md',
      expectedUpdatedAt: first.updatedAt,
    }),
    /已被修改/,
  )

  const updated = store.saveNote(cfg, 'english', 'grammar', {
    title: '覆盖测试',
    content: '第二版',
    name: 'conflict.md',
  })
  assert.ok(updated.content.includes('第二版'))
  assert.ok(fs.existsSync(file + '.bak'), '覆盖前应保留 .bak')
  assert.match(fs.readFileSync(file + '.bak', 'utf8'), /被外部修改/)
})

test('countNotes 与 listNotes 数量一致，进度快照可复用', () => {
  const listed = store.listNotes(cfg, 'english', 'grammar')
  assert.equal(store.countNotes(cfg, 'english', 'grammar'), listed.notes.length)

  const snapshot = store.readProgressAll()
  assert.deepEqual(
    store.progressSummary('english', 'vocabulary', snapshot),
    store.progressSummary('english', 'vocabulary'),
  )
})

test('配置读写与默认科目校验', () => {
  const written = config.writeConfig({ ...config.DEFAULTS, dailyGoalMin: 999 })
  assert.ok(fs.existsSync(written))
  const read = config.readConfig()
  assert.equal(read.dailyGoalMin, 480)
  assert.equal(read.defaultSubject, 'english')
})

test('四六级词库可用且词数正确', () => {
  const books = vocab.listBooks()
  assert.deepEqual(books.map((book) => book.id), ['cet4', 'cet6'])
  // 词数以词库文件为准推导，词库扩充时无需改测试。
  const cet4 = JSON.parse(fs.readFileSync(path.join(dataDir, 'cet4.json'), 'utf8'))
  const cet6 = JSON.parse(fs.readFileSync(path.join(dataDir, 'cet6.json'), 'utf8'))
  assert.equal(books[0].count, cet4.words.length)
  assert.equal(books[1].count, cet6.words.length)
  assert.ok(books[1].count > books[0].count)
  for (const book of books) {
    assert.match(book.source, /kajweb\/dict/)
  }
  assert.match(books[0].source, /ECDICT/)
  assert.match(books[1].source, /ECDICT/)
})

test('词库支持搜索、首字母筛选与分页', () => {
  const searched = vocab.listWords({ book: 'cet4', query: 'abandon' })
  assert.equal(searched.total, 1)
  assert.equal(searched.words[0].w, 'abandon')

  const chinese = vocab.listWords({ book: 'cet4', query: '放弃' })
  assert.ok(chinese.total > 0)
  assert.ok(chinese.words.some((word) => (word.t || []).some((line) => line.includes('放弃'))))

  const letter = vocab.listWords({ book: 'cet6', letter: 'z', pageSize: 10 })
  assert.ok(letter.total > 0)
  assert.ok(letter.words.every((word) => word.w[0].toUpperCase() === 'Z'))

  const first = vocab.listWords({ book: 'cet4', page: 1, pageSize: 10 })
  const second = vocab.listWords({ book: 'cet4', page: 2, pageSize: 10 })
  assert.equal(first.pageSize, 10)
  assert.equal(first.words.length, 10)
  assert.notEqual(first.words[0].w, second.words[0].w)
  assert.equal(second.page, 2)
})

test('词库支持正序与稳定乱序', () => {
  const asc = vocab.listWords({ book: 'cet4', order: 'asc', pageSize: 50 })
  assert.equal(asc.order, 'asc')
  assert.equal(asc.words.length, 50)
  for (let i = 1; i < asc.words.length; i += 1) {
    assert.ok(
      asc.words[i - 1].w.toLowerCase() <= asc.words[i].w.toLowerCase(),
      `正序被破坏：${asc.words[i - 1].w} > ${asc.words[i].w}`,
    )
  }

  const first = vocab.listWords({ book: 'cet4', order: 'random', seed: 'seed-a', page: 1, pageSize: 50 })
  const firstAgain = vocab.listWords({ book: 'cet4', order: 'random', seed: 'seed-a', page: 1, pageSize: 50 })
  assert.equal(first.order, 'random')
  assert.equal(first.seed, 'seed-a')
  assert.deepEqual(first.words.map((word) => word.w), firstAgain.words.map((word) => word.w))

  const second = vocab.listWords({ book: 'cet4', order: 'random', seed: 'seed-a', page: 2, pageSize: 50 })
  const firstSet = new Set(first.words.map((word) => word.w))
  assert.ok(second.words.every((word) => !firstSet.has(word.w)), '乱序翻页出现了重复词')

  const other = vocab.listWords({ book: 'cet4', order: 'random', seed: 'seed-b', page: 1, pageSize: 50 })
  assert.notDeepEqual(first.words.map((word) => word.w), other.words.map((word) => word.w))

  const filtered = vocab.listWords({ book: 'cet6', order: 'random', seed: 'x', letter: 'z', pageSize: 50 })
  assert.ok(filtered.words.length > 0)
  assert.ok(filtered.words.every((word) => word.w[0].toUpperCase() === 'Z'))

  const autoSeed = vocab.listWords({ book: 'cet4', order: 'random', pageSize: 10 })
  assert.ok(autoSeed.seed)
  assert.throws(() => vocab.listWords({ book: 'cet4', order: 'desc' }), /排序方式/)
})

test('词条详情包含音标、释义与例句', () => {
  const word = vocab.getWord('cet4', 'abandon')
  assert.ok(word)
  assert.equal(word.w, 'abandon')
  assert.ok(word.p)
  assert.ok(word.t.length > 0)
  assert.ok(word.e?.en)
  assert.equal(word.progress.status, 'new')
  assert.equal(vocab.getWord('cet4', 'not-a-real-word'), null)
})

test('单词学习状态与收藏可更新并统计', () => {
  const result = vocab.updateWordProgress('cet4', 'abandon', { status: 'learning', star: true })
  assert.equal(result.status, 'learning')
  assert.equal(result.star, true)

  let stats = vocab.bookStats('cet4')
  assert.equal(stats.learning, 1)
  assert.equal(stats.starred, 1)
  assert.equal(stats.mastered, 0)
  assert.equal(vocab.wordProgress('cet4', 'abandon').star, true)

  vocab.updateWordProgress('cet4', 'abandon', { status: 'mastered' })
  stats = vocab.bookStats('cet4')
  assert.equal(stats.learning, 0)
  assert.equal(stats.mastered, 1)
  assert.equal(stats.starred, 1)

  // 回到未学且取消收藏后不保留记录，避免文件膨胀。
  vocab.updateWordProgress('cet4', 'abandon', { status: 'new', star: false })
  assert.equal(vocab.wordProgress('cet4', 'abandon').status, 'new')
  stats = vocab.bookStats('cet4')
  assert.equal(stats.studied, 0)
  assert.equal(stats.starred, 0)

  assert.throws(() => vocab.updateWordProgress('cet4', 'not-a-real-word', { status: 'learning' }), /没有这个词/)
  assert.throws(() => vocab.updateWordProgress('cet4', 'abandon', { status: 'bad' }), /状态不合法/)
  assert.throws(() => vocab.listWords({ book: 'cet8' }), /未知词库/)
})

test('随机抽词可按状态过滤', () => {
  const all = vocab.randomWords('cet4', 5)
  assert.equal(all.length, 5)
  const unique = new Set(all.map((word) => word.w))
  assert.equal(unique.size, 5)

  const target = vocab.listWords({ book: 'cet6', pageSize: 10 }).words[0].w
  vocab.updateWordProgress('cet6', target, { status: 'mastered' })
  const mastered = vocab.randomWords('cet6', 10, { status: 'mastered' })
  assert.deepEqual(mastered.map((word) => word.w), [target])
  assert.ok(mastered.every((word) => word.progress.status === 'mastered'))
  vocab.updateWordProgress('cet6', target, { status: 'new' })
})

test('四六级音频索引覆盖全部词条', () => {
  const books = audio.listAudioBooks()
  assert.deepEqual(books.map((book) => book.id), ['cet4', 'cet6'])
  for (const book of books) {
    const expectedCount = JSON.parse(fs.readFileSync(path.join(dataDir, `${book.id}.json`), 'utf8')).words.length
    assert.equal(book.count, expectedCount)
    assert.match(book.source, /youdao/)
    assert.equal(book.accents.us.type, 2)
    assert.equal(book.accents.uk.type, 1)
    const expected = JSON.parse(fs.readFileSync(path.join(dataDir, `${book.id}.json`), 'utf8'))
      .words.map((word) => word.w)
    assert.deepEqual(audio.audioWords(book.id), expected)
  }
})

test('单词音频 URL、口音与缓存路径正确', () => {
  const info = audio.audioFor('cet4', 'abandon')
  assert.ok(info)
  assert.equal(info.word, 'abandon')
  assert.equal(info.accents.us.label, '美音')
  assert.equal(info.accents.uk.label, '英音')
  assert.equal(info.accents.us.url, 'https://dict.youdao.com/dictvoice?audio=abandon&type=2')
  assert.equal(info.accents.uk.url, 'https://dict.youdao.com/dictvoice?audio=abandon&type=1')

  assert.equal(audio.audioFor('cet4', 'ABANDON').word, 'abandon')
  assert.equal(audio.audioFor('cet4', 'christ').word, 'Christ')
  assert.equal(audio.audioFor('cet4', 'not-a-real-word'), null)
  assert.throws(() => audio.audioFor('cet8', 'abandon'), /未知音频库/)

  const file = audio.audioCachePath('cet4', 'abandon', 'us')
  assert.match(file.replace(/\\/g, '/'), /\/audio\/cet4\/us\/abandon\.mp3$/)
  assert.throws(() => audio.audioCachePath('cet4', 'abandon', 'au'), /us/)
  return assert.rejects(audio.ensureAudioFile('cet4', 'not-a-real-word', 'us'), /没有这个词/)
})

test('音频缓存统计能识别已下载文件', () => {
  const file = audio.audioCachePath('cet4', 'abandon', 'uk')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, Buffer.alloc(1024))

  try {
    assert.equal(audio.audioFor('cet4', 'abandon').accents.uk.cached, true)
    const stats = audio.audioStats('cet4')
    const expectedTotal = JSON.parse(fs.readFileSync(path.join(dataDir, 'cet4.json'), 'utf8')).words.length
    assert.equal(stats.total, expectedTotal)
    assert.equal(stats.accents.uk.cached, 1)
    assert.equal(stats.accents.us.cached, 0)
  } finally {
    fs.rmSync(file, { force: true })
  }
})
