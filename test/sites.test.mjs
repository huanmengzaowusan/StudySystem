import test from 'node:test'
import assert from 'node:assert/strict'
import { detectSite } from '../lib/competition/sites.js'

const PUBLIC_IP = [{ address: '93.184.216.34', family: 4 }]

function publicLookup() {
  return Promise.resolve(PUBLIC_IP)
}

function html(body, { status = 200, type = 'text/html' } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name) { return name.toLowerCase() === 'content-type' ? type : null },
    },
    text: async () => body,
  }
}

function redirect(location, status = 302) {
  return {
    ok: false,
    status,
    headers: {
      get(name) { return name.toLowerCase() === 'location' ? location : null },
    },
    text: async () => '',
  }
}

function failFetch() {
  throw new Error('不应该发起请求')
}

test('拒绝本机、内网和云元数据地址', async () => {
  const targets = [
    'http://127.0.0.1/',
    'http://[::1]/',
    'http://10.0.0.1/',
    'http://172.16.0.1/',
    'http://192.168.1.1/',
    'http://169.254.169.254/latest/meta-data/',
    'http://localhost/',
    'http://2130706433/',
  ]
  for (const url of targets) {
    const result = await detectSite(url, { fetchImpl: failFetch, lookupImpl: publicLookup })
    assert.equal(result.ok, false, url)
    assert.match(result.error, /内网|本机/, url)
  }
})

test('域名解析到内网时拒绝，混合结果也拒绝', async () => {
  const privateOnly = async () => [{ address: '10.0.0.5', family: 4 }]
  const mixed = async () => [
    { address: '93.184.216.34', family: 4 },
    { address: '127.0.0.1', family: 4 },
  ]

  for (const lookupImpl of [privateOnly, mixed]) {
    const result = await detectSite('https://internal.example/', { fetchImpl: failFetch, lookupImpl })
    assert.equal(result.ok, false)
    assert.match(result.error, /内网|本机/)
  }
})

test('公网地址正常抓取并识别难度', async () => {
  let seen = null
  const fetchImpl = async (url, options) => {
    seen = { url, options }
    return html('<html><title>Demo</title><p>Easy Medium Hard</p></html>')
  }
  const result = await detectSite('https://example.com/problems', { fetchImpl, lookupImpl: publicLookup })
  assert.equal(result.ok, true)
  assert.equal(result.site.source, 'page')
  assert.deepEqual(result.site.tiers.map((tier) => tier.label), ['Easy', 'Medium', 'Hard'])
  assert.equal(seen.options.redirect, 'manual')
})

test('重定向到内网地址会被拦截', async () => {
  const calls = []
  const fetchImpl = async (url) => {
    calls.push(url)
    return redirect('http://127.0.0.1/secret')
  }
  const result = await detectSite('https://example.com/', { fetchImpl, lookupImpl: publicLookup })
  assert.equal(result.ok, false)
  assert.match(result.error, /内网|本机/)
  assert.equal(calls.length, 1)
})

test('公网之间的重定向会继续跟随', async () => {
  const calls = []
  const fetchImpl = async (url) => {
    calls.push(url)
    if (calls.length === 1) return redirect('https://example.org/next')
    return html('<p>入门 普及 提高</p>')
  }
  const result = await detectSite('https://example.com/', { fetchImpl, lookupImpl: publicLookup })
  assert.equal(result.ok, true)
  assert.equal(result.site.source, 'page')
  assert.deepEqual(result.site.tiers.map((tier) => tier.label), ['入门', '普及', '提高'])
  assert.deepEqual(calls, ['https://example.com/', 'https://example.org/next'])
})

test('重定向次数过多时回退到通用难度', async () => {
  const fetchImpl = async (url) => redirect(url.replace(/\/(\d*)$/, (_, n) => '/' + (Number(n || 0) + 1)))
  const result = await detectSite('https://example.com/0', { fetchImpl, lookupImpl: publicLookup })
  assert.equal(result.ok, true)
  assert.equal(result.site.source, 'fallback')
  assert.match(result.warning, /重定向次数过多/)
})

test('已知站点与自定义难度不发起网络请求', async () => {
  const adapter = await detectSite('https://leetcode.cn/problemset/', {
    fetchImpl: failFetch,
    lookupImpl: publicLookup,
  })
  assert.equal(adapter.ok, true)
  assert.equal(adapter.site.source, 'adapter')

  const custom = await detectSite('http://127.0.0.1/', {
    customTiers: ['A', 'B'],
    fetchImpl: failFetch,
    lookupImpl: publicLookup,
  })
  assert.equal(custom.ok, true)
  assert.equal(custom.site.source, 'custom')
  assert.deepEqual(custom.site.tiers.map((tier) => tier.label), ['A', 'B'])
})

test('蓝桥云课使用内置的难度等级划分', async () => {
  const result = await detectSite('https://www.lanqiao.cn/problems/', {
    fetchImpl: failFetch,
    lookupImpl: publicLookup,
  })
  assert.equal(result.ok, true)
  assert.equal(result.site.source, 'adapter')
  assert.equal(result.site.name, '蓝桥云课')
  assert.equal(result.site.adapter, 'lanqiao')
  assert.deepEqual(result.site.tiers.map((tier) => tier.label),
    ['LV1', 'LV2', 'LV3', 'LV4', 'LV5', 'LV6', 'LV7', 'LV8'])
})

test('网址里的用户名密码会被剥离', async () => {
  let fetched = ''
  const result = await detectSite('https://user:pass@example.com/', {
    fetchImpl: async (url) => {
      fetched = String(url)
      return html('<title>Example</title>')
    },
    lookupImpl: publicLookup,
  })
  assert.equal(result.ok, true)
  assert.equal(result.site.url, 'https://example.com/')
  assert.equal(fetched.includes('user'), false)
  assert.equal(fetched.includes('pass'), false)
})
