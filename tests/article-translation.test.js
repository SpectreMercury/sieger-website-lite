import assert from 'node:assert/strict'
import test from 'node:test'
import { renderTiptapHtml, translateArticle } from '../server/gemini-translation.js'

const target = { code: 'zh-Hant', label: 'Traditional Chinese (zh-TW)' }
const article = {
  title: '文章标题', excerpt: '文章摘要', type: '技术文章', readTime: '',
  content: { type: 'doc', content: [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '标题' }] },
    { type: 'paragraph', content: [
      { type: 'text', text: '第一段', marks: [{ type: 'bold' }] },
      { type: 'text', text: '文字', marks: [{ type: 'bold' }] },
      { type: 'hardBreak' },
      { type: 'text', text: '链接', marks: [{ type: 'link', attrs: { href: 'https://example.com', target: '_blank', rel: 'noopener noreferrer' } }] },
      { type: 'text', text: 'const value = 1', marks: [{ type: 'code' }] },
    ] },
    { type: 'orderedList', attrs: { start: 3 }, content: [
      { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '列表项' }] }] },
    ] },
    { type: 'image', attrs: { src: 'https://example.com/picture.png', alt: '图片说明', title: '图片标题', width: 640 } },
    { type: 'paragraph' },
    { type: 'codeBlock', attrs: { language: 'js' }, content: [{ type: 'text', text: 'console.log("代码")' }] },
  ] },
}

function mockTranslation(t, transform) {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const input = JSON.parse(JSON.parse(options.body).contents[0].parts[0].text)
    assert.ok(Array.isArray(input.items), 'Send text slots, not a document tree for Gemini to rewrite')
    const config = JSON.parse(options.body).generationConfig
    assert.ok(config.responseJsonSchema, 'Constrain model output with a JSON schema')
    assert.deepEqual(config.responseJsonSchema.properties.translations.required, input.items.map(({ id }) => id))
    assert.ok(input.items.every(({ id }) => /^t\d+$/.test(id)), 'Do not ask the model to reproduce document paths')
    const output = transform(input)
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(output) }] } }] }))
  })
}

test('article translation preserves the exact source layout, formatting, URLs and code', async (t) => {
  const original = structuredClone(article)
  mockTranslation(t, ({ items }) => {
    assert.equal(items.some(({ text }) => text.includes('console.log') || text.includes('const value')), false)
    // Even if Gemini reorders the result and supplies a rewritten tree, only
    // validated text slots may be applied to the original document.
    return { translations: Object.fromEntries(items.map(({ id, text }) => [id, `译:${text}`]).reverse()), content: { type: 'doc', content: [] } }
  })
  const result = await translateArticle('test-key', target, article)
  const expected = structuredClone(article)
  expected.title = '译:文章标题'
  expected.excerpt = '译:文章摘要'
  expected.type = '译:技术文章'
  expected.content.content[0].content[0].text = '译:标题'
  expected.content.content[1].content[0].text = '译:第一段'
  expected.content.content[1].content[1].text = '译:文字'
  expected.content.content[1].content[3].text = '译:链接'
  expected.content.content[2].content[0].content[0].content[0].text = '译:列表项'
  expected.content.content[3].attrs.alt = '译:图片说明'
  expected.content.content[3].attrs.title = '译:图片标题'
  const { bodyHtml, ...translated } = result
  assert.deepEqual(translated, expected)
  assert.deepEqual(article, original, 'Translation must not mutate the source shared by concurrent languages')
  assert.match(bodyHtml, /<strong>译:第一段译:文字<\/strong>/)
  assert.match(bodyHtml, /https:\/\/example.com\/picture.png/)
})

for (const [name, alter] of [
  ['missing text', (items) => items.slice(1)],
  ['duplicate ID', (items) => [items[0], ...items.slice(0, -1)]],
  ['unknown ID', (items) => [{ ...items[0], id: '__proto__' }, ...items.slice(1)]],
  ['non-string text', (items) => [{ ...items[0], text: null }, ...items.slice(1)]],
  ['empty translation', (items) => [{ ...items[0], text: ' ' }, ...items.slice(1)]],
]) {
  test(`article translation rejects ${name} without changing the source`, async (t) => {
    const original = structuredClone(article)
    mockTranslation(t, ({ items }) => ({ translations: Object.fromEntries(alter(items).map(({ id, text }) => [id, text])) }))
    await assert.rejects(translateArticle('test-key', target, article), { code: 'GEMINI_INVALID_OUTPUT' })
    assert.deepEqual(article, original)
  })
}


test('invalid translation is retried before failing the entire publication', async (t) => {
  let calls = 0
  mockTranslation(t, ({ items }) => {
    calls++
    return { translations: Object.fromEntries(items.map(({ id, text }, index) => [id, calls === 1 && index === 0 ? '' : `译:${text}`])) }
  })
  const result = await translateArticle('test-key', target, article)
  assert.equal(calls, 2)
  assert.equal(result.title, '译:文章标题')
})

test('deeply nested lists use constrained short IDs and preserve source hierarchy', async (t) => {
  const nested = { ...article, content: { type: 'doc', content: [{ type: 'bulletList', content: [
    { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '看：', marks: [{ type: 'bold' }] }] },
      { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '借助 Chrome 企业版观察 AI 使用情况' }] }] }] },
    ] },
  ] }] } }
  mockTranslation(t, ({ items }) => ({ translations: Object.fromEntries(items.map(({ id, text }) => [id, `译:${text}`])) }))
  const result = await translateArticle('test-key', target, nested)
  assert.equal(result.content.content[0].content[0].content[1].content[0].content[0].content[0].text, '译:借助 Chrome 企业版观察 AI 使用情况')
})

test('long articles are batched and every fragment is translated exactly once', async (t) => {
  const long = { ...article, content: { type: 'doc', content: Array.from({ length: 200 }, (_, i) => ({ type: 'paragraph', content: [{ type: 'text', text: `段落 ${i} ` + '内容'.repeat(40) }] })) } }
  const visited = new Set()
  let calls = 0
  mockTranslation(t, ({ items }) => {
    calls++
    assert.ok(items.length <= 80)
    assert.ok(items.reduce((n, item) => n + item.text.length, 0) <= 6000)
    for (const { id } of items) { assert.equal(visited.has(id), false); visited.add(id) }
    return { translations: Object.fromEntries(items.map(({ id, text }) => [id, `译:${text}`])) }
  })
  const result = await translateArticle('test-key', target, long)
  assert.ok(calls > 1)
  assert.equal(visited.size, 203)
  assert.ok(result.content.content.every((node, i) => node.content[0].text.startsWith(`译:段落 ${i} `)))
})

test('translation preserves whitespace-only nodes and inline boundary whitespace', async (t) => {
  const inline = { ...article, content: { type: 'doc', content: [{ type: 'paragraph', content: [
    { type: 'text', text: ' 前文 ' }, { type: 'text', text: '\u00a0', marks: [{ type: 'bold' }] }, { type: 'text', text: ' 后文 ' },
  ] }] } }
  mockTranslation(t, ({ items }) => ({ translations: Object.fromEntries(items.map(({ id, text }) => [id, `译:${text.trim()}`])) }))
  const result = await translateArticle('test-key', target, inline)
  assert.deepEqual(result.content.content[0].content.map(({ text }) => text), [' 译:前文 ', '\u00a0', ' 译:后文 '])
})

test('truncated JSON and upstream throttling recover within bounded retries', async (t) => {
  for (const failure of ['truncated', 'throttled']) {
    let calls = 0
    t.mock.method(globalThis, 'fetch', async (_url, options) => {
      calls++
      if (calls === 1) return failure === 'throttled'
        ? new Response(JSON.stringify({ error: { message: 'rate limited' } }), { status: 429 })
        : new Response(JSON.stringify({ candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: '{' }] } }] }))
      const { items } = JSON.parse(JSON.parse(options.body).contents[0].parts[0].text)
      const output = { translations: Object.fromEntries(items.map(({ id, text }) => [id, `译:${text}`])) }
      return new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ thought: true, text: 'internal reasoning' }, { text: JSON.stringify(output) }] } }] }))
    })
    assert.equal((await translateArticle('test-key', target, article)).title, '译:文章标题')
    assert.equal(calls, 2)
  }
})

test('publication deadline aborts a hung translation without mutating the source', async (t) => {
  const original = structuredClone(article)
  t.mock.method(globalThis, 'fetch', async (_url, { signal }) => new Promise((resolve, reject) => {
    const keepAlive = setTimeout(resolve, 500)
    signal.addEventListener('abort', () => { clearTimeout(keepAlive); reject(signal.reason) }, { once: true })
  }))
  await assert.rejects(translateArticle('test-key', target, article, { signal: AbortSignal.timeout(15) }), { code: 'GEMINI_TIMEOUT' })
  assert.deepEqual(article, original)
})

test('Japanese word reordering repairs only the omitted conjunction, retaining punctuation', async (t) => {
  const original = { ...article, content: { type: 'doc', content: [{ type: 'paragraph', content: [
    { type: 'text', text: '结合' }, { type: 'text', text: '攻击防护', marks: [{ type: 'bold' }] }, { type: 'text', text: '、' }, { type: 'text', text: '系统性能' },
  ] }] } }
  let calls = 0
  mockTranslation(t, ({ items }) => {
    calls++
    if (calls === 2) assert.deepEqual(items.map(({ text }) => text), ['结合'])
    assert.equal(items.some(({ text }) => text === '、'), false)
    return { translations: Object.fromEntries(items.map(({ id, text }) => [id, text === '结合' ? (calls === 1 ? '' : '組み合わせて') : `译:${text}`])) }
  })
  const result = await translateArticle('test-key', { code: 'ja', label: 'Japanese (ja-JP)' }, original)
  assert.equal(calls, 2)
  assert.deepEqual(result.content.content[0].content.map(({ text }) => text), ['組み合わせて', '译:攻击防护', '、', '译:系统性能'])
})

test('published article HTML keeps rich editor formatting', () => {
  const html = renderTiptapHtml({ type: 'doc', content: [
    { type: 'paragraph', attrs: { textAlign: 'center' }, content: [
      { type: 'text', text: '强调', marks: [{ type: 'bold' }, { type: 'textStyle', attrs: { color: '#c0392b', fontSize: '24px' } }, { type: 'highlight', attrs: { color: '#fff3a3' } }] },
    ] },
    { type: 'image', attrs: { src: 'https://example.com/a.png', alt: '图', width: 50, align: 'right' } },
    { type: 'taskList', content: [{ type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '完成' }] }] }] },
    { type: 'table', content: [{ type: 'tableRow', content: [{ type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: '列' }] }] }] }] },
  ] })
  assert.match(html, /<p style="text-align: center;">/)
  assert.match(html, /color: #c0392b; font-size: 24px;/)
  assert.match(html, /<mark data-color="#fff3a3"/)
  assert.match(html, /<img loading="lazy" src="https:\/\/example.com\/a.png"[^>]*style="width: 50%; margin-left: auto; margin-right: 0px;"/)
  assert.match(html, /<ul data-type="taskList"><li data-checked="true"/)
  assert.match(html, /<table[^>]*>.*<th[^>]*><p>列<\/p><\/th>/)
})
