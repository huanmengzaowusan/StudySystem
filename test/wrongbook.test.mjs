import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// paths.js 在模块加载时读取 DSH_HOME，必须先设置再动态 import。
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-wrongbook-test-'))
process.env.DSH_HOME = TMP

const {
  recordWrong,
  resolveWrongOnAccepted,
  markWrong,
  listWrong,
  wrongStats,
} = await import('../lib/competition/wrongbook.js')
const { saveProblem } = await import('../lib/competition/bank.js')

test('recordWrong 收录错题并累计答错次数', () => {
  saveProblem('lanqiao', { pid: '504', title: '单词分析', difficulty: 'LV1', tags: ['模拟', '字符串'], samples: [{ input: 'a', output: '1' }] })
  const first = recordWrong({ site: 'lanqiao', pid: '504', title: '单词分析', difficulty: 'LV1', tags: ['模拟'], verdict: 'WA', score: 50, passed: 3, total: 6 })
  assert.equal(first.failCount, 1)
  assert.equal(first.status, 'open')
  const second = recordWrong({ site: 'lanqiao', pid: '504', verdict: 'WA', score: 66 })
  assert.equal(second.failCount, 2)
  assert.equal(second.title, '单词分析')
  assert.equal(second.lastScore, 66)
})

test('resolveWrongOnAccepted 通过后自动标记已解决；再答错重新打开', () => {
  assert.equal(resolveWrongOnAccepted({ site: 'lanqiao', pid: '504' }), true)
  const resolved = listWrong({ site: 'lanqiao', status: 'resolved' })
  assert.ok(resolved.some((r) => r.pid === '504'))
  // 未收录的题返回 false，不报错
  assert.equal(resolveWrongOnAccepted({ site: 'lanqiao', pid: '999999' }), false)
  // 再次答错 → 回到待复习，计数继续累加
  recordWrong({ site: 'lanqiao', pid: '504', verdict: 'WA', score: 20 })
  const row = listWrong({ site: 'lanqiao', status: 'open' }).find((r) => r.pid === '504')
  assert.equal(row.status, 'open')
  assert.equal(row.failCount, 3)
})

test('markWrong 支持标记解决 / 重新打开 / 移除', () => {
  recordWrong({ site: 'luogu', pid: 'P1001', title: 'A+B Problem', verdict: 'RE', score: 0 })
  const marked = markWrong({ site: 'luogu', pid: 'P1001', action: 'resolved' })
  assert.equal(marked.status, 'resolved')
  const reopened = markWrong({ site: 'luogu', pid: 'P1001', action: 'open' })
  assert.equal(reopened.status, 'open')
  const deleted = markWrong({ site: 'luogu', pid: 'P1001', action: 'delete' })
  assert.equal(deleted.deleted, true)
  assert.ok(!listWrong({ site: 'luogu' }).some((r) => r.pid === 'P1001'))
  assert.equal(markWrong({ site: 'luogu', pid: 'P1001', action: 'resolved' }), null)
})

test('listWrong 支持站点 / 状态 / 关键词组合筛选', () => {
  recordWrong({ site: 'lanqiao', pid: '505', title: '成绩统计', verdict: 'TLE', score: 0 })
  assert.equal(listWrong({}).length >= 2, true)
  assert.ok(listWrong({ keyword: '单词' }).every((r) => r.title.includes('单词')))
  assert.ok(listWrong({ status: 'open' }).every((r) => r.status === 'open'))
  assert.ok(listWrong({ site: 'luogu', status: 'resolved' }).length === 0)
})

test('wrongStats 汇总与条目一致', () => {
  const open = listWrong({ status: 'open' }).length
  const resolved = listWrong({ status: 'resolved' }).length
  const stats = wrongStats()
  assert.equal(stats.open, open)
  assert.equal(stats.resolved, resolved)
  assert.ok(stats.sites.lanqiao)
})

// 客户端源码断言：错题本页签 + 自动收录链路
test('client.js 错题本页面与宿主路由接线', async () => {
  const src = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  for (const marker of [
    'function WrongBookPage', // 错题本页面组件
    'tab === "wrong"', // 第五个页签
    '"错题本"', // 页签文案
    'bank/wrongbook/mark', // 标记路由调用
    'BANK_PID_KEY, row.pid', // 重做：写入 pid 打开工作台
  ]) {
    assert.ok(src.includes(marker), `client.js 应包含错题本接线：${marker}`)
  }
  const hostSrc = fs.readFileSync(new URL('../lib/competition/host.js', import.meta.url), 'utf8')
  for (const marker of [
    'resolveWrongOnAccepted({ site, pid })', // AC 自动解决
    'recordWrong({', // 答错自动收录
    "'/dsh-question/api/bank/wrongbook'", // 查询路由
  ]) {
    assert.ok(hostSrc.includes(marker), `host.js 应包含错题本联动：${marker}`)
  }
})
