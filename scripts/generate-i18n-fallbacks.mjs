import { readFile, writeFile } from 'node:fs/promises'
import { caseTranslationEntries } from '../src/case-translations.js'

const baseUrl = 'http://127.0.0.1:5173'
const blogPosts = JSON.parse(await readFile(new URL('../src/blog-posts.json', import.meta.url), 'utf8'))
const i18nSource = await readFile(new URL('../src/i18n.jsx', import.meta.url), 'utf8')
const entryBlock = i18nSource.slice(i18nSource.indexOf('const entries = ['), i18nSource.indexOf('const toTraditional'))
const manualEntryKeys = new Set([
  ...[...entryBlock.matchAll(/^\s*\['((?:\\.|[^'])*)',/gm)].map((match) => match[1].replaceAll("\\'", "'")),
  ...caseTranslationEntries.map(([source]) => source),
])
const manualArabicKeys = new Set([
  ...Object.keys(JSON.parse(await readFile(new URL('../src/locales/ar.json', import.meta.url), 'utf8'))),
  ...caseTranslationEntries.map(([source]) => source),
])
const brandBlock = i18nSource.slice(i18nSource.indexOf('const brandNames = ['), i18nSource.indexOf('const brandDictionary'))
const preservedNames = new Set([
  ...[...brandBlock.matchAll(/^\s*'((?:\\.|[^'])*)',?$/gm)].map((match) => match[1].replaceAll("\\'", "'")),
  'Agora', 'Akamai', 'Alibaba Cloud', 'Amazon Web Services', 'AMAZON WEB SERVICES', 'Anthropic', 'Anthropic Claude',
  'AWS', 'Azure', 'BytePlus ModelArk', 'Claude', 'Cloudflare', 'Gemini',
  'GEMINI ENTERPRISE AGENT PLATFORM', 'Gemini Enterprise Platform', 'Google Cloud',
  'Google Workspace', 'Kimi', 'Kling AI', 'LinkedIn', 'Microsoft', 'MICROSOFT', 'Microsoft Azure',
  'MiniMax', 'miHoYo', 'MongoDB', 'OpenAI', 'Roglobal', 'Sieger', 'SIEGER', 'Tencent Cloud', 'Tencent Cloud AI',
  'ULU Games', 'Vidu', 'WuXi Biologics', 'Google Gemini: Gemini 3.1 Pro / Flash', 'Happy Horse AI',
  'OpenAI: GPT-5.4 / mini / nano', 'Language',
])
const routes = [
  '/',
  '/products',
  '/products/cloud/google-cloud',
  '/products/cloud/azure',
  '/products/cloud/aws',
  '/products/cloud/mongodb',
  '/products/cloud/other-cloud',
  '/products/ai/gemini',
  '/products/ai/claude',
  '/products/ai/openai',
  '/products/ai/other-models',
  '/case-studies',
  '/case-studies/roglobal-ragnarok-americas',
  '/case-studies/wuxi-biologics-global-platform',
  '/case-studies/ulu-games-ai-moderation',
  '/case-studies/mihoyo-agent-framework',
  '/industries',
  '/industries/internet',
  '/industries/game',
  '/industries/social',
  '/industries/finance',
  '/services',
  '/partners',
  '/about',
  '/careers',
  '/blog',
  ...blogPosts.map(({ slug }) => `/blog/${slug}`),
  '/contact',
  '/privacy',
  '/accessibility',
  '/not-found',
]

const languageTargets = {
  zh: 'zh-CN',
  'zh-Hant': 'zh-TW',
  ja: 'ja',
  ar: 'ar',
}
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

const pages = await fetch('http://127.0.0.1:9223/json').then((response) => response.json())
const page = pages.find(({ type }) => type === 'page')
if (!page) throw new Error('Start headless Chrome with remote debugging on port 9223 first.')

const socket = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true })
  socket.addEventListener('error', reject, { once: true })
})

let commandId = 0
const pending = new Map()
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data)
  if (!message.id || !pending.has(message.id)) return
  const { resolve, reject } = pending.get(message.id)
  pending.delete(message.id)
  if (message.error) reject(new Error(message.error.message))
  else resolve(message.result)
})

function send(method, params = {}) {
  commandId += 1
  return new Promise((resolve, reject) => {
    pending.set(commandId, { resolve, reject })
    socket.send(JSON.stringify({ id: commandId, method, params }))
  })
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result.value
}

await send('Page.navigate', { url: baseUrl })
await sleep(200)
await evaluate("localStorage.setItem('sieger-language', 'en'); location.reload()")
await sleep(350)

const sourceStrings = new Set()
for (const route of routes) {
  await send('Page.navigate', { url: `${baseUrl}${route}` })
  await sleep(240)
  const strings = await evaluate(`(() => {
    const output = new Set()
    const root = document.getElementById('root')
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()
    while (node) {
      const parent = node.parentElement
      const value = node.nodeValue.trim().replace(/\\s+/g, ' ')
      if (value && parent && !parent.closest('[data-i18n-ignore]') && !['SCRIPT', 'STYLE'].includes(parent.tagName)) output.add(value)
      node = walker.nextNode()
    }
    for (const element of root.querySelectorAll('*:not([data-i18n-ignore] *)')) {
      for (const attribute of ['alt', 'placeholder', 'aria-label', 'title']) {
        const value = element.getAttribute(attribute)?.trim()
        if (value) output.add(value)
      }
    }
    return [...output]
  })()`)
  strings.filter((value) => /[A-Za-z]{2}/.test(value)).forEach((value) => sourceStrings.add(value))
}
socket.close()

const sources = [...sourceStrings].sort((a, b) => a.localeCompare(b, 'en'))
console.log(`Collected ${sources.length} English source strings across ${routes.length} routes.`)

function createBatches(values, maxCharacters = 3400) {
  const batches = []
  let current = []
  let length = 0
  for (const value of values) {
    if (current.length && length + value.length > maxCharacters) {
      batches.push(current)
      current = []
      length = 0
    }
    current.push(value)
    length += value.length + 18
  }
  if (current.length) batches.push(current)
  return batches
}

async function requestTranslation(query, target, attempt = 1) {
  const body = new URLSearchParams({ client: 'gtx', sl: 'en', tl: target, dt: 't', q: query })
  const response = await fetch('https://translate.googleapis.com/translate_a/single', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body,
  })
  if (!response.ok) {
    if (attempt < 8) {
      const retryAfter = Number(response.headers.get('retry-after')) * 1000
      const backoff = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : Math.min(40000, 2500 * (2 ** (attempt - 1)))
      console.log(`\n${target}: translation service returned ${response.status}; retrying in ${Math.ceil(backoff / 1000)}s.`)
      await sleep(backoff)
      return requestTranslation(query, target, attempt + 1)
    }
    throw new Error(`Translation request failed with ${response.status}.`)
  }
  const payload = await response.json()
  return payload[0].map((segment) => segment[0]).join('')
}

async function translateBatch(batch, target) {
  const query = batch.map((value, index) => `[[[S${String(index).padStart(4, '0')}]]] ${value}`).join('\n')
  const translated = await requestTranslation(query, target)
  const matches = [...translated.matchAll(/\[\[\[S(\d{4})\]\]\]\s*([\s\S]*?)(?=\n?\[\[\[S\d{4}\]\]\]|$)/g)]
  if (matches.length !== batch.length) {
    if (batch.length === 1) return [translated.replace(/^\[\[\[S0000\]\]\]\s*/, '').trim()]
    const midpoint = Math.ceil(batch.length / 2)
    return [...await translateBatch(batch.slice(0, midpoint), target), ...await translateBatch(batch.slice(midpoint), target)]
  }
  return matches.map((match) => match[2].trim())
}

for (const [language, target] of Object.entries(languageTargets)) {
  const outputUrl = new URL(`../src/locales/${language}.fallback.json`, import.meta.url)
  const dictionary = JSON.parse(await readFile(outputUrl, 'utf8'))
  const manualKeys = language === 'ar' ? manualArabicKeys : manualEntryKeys
  const pendingSources = sources.filter((source) => (
    !manualKeys.has(source)
    && !preservedNames.has(source)
    && (!dictionary[source] || dictionary[source] === source)
  ))
  const batches = createBatches(pendingSources, 2500)
  console.log(`${language}: ${pendingSources.length} new strings (${Object.keys(dictionary).length} existing fallback entries).`)
  if (process.argv.includes('--collect-only')) {
    console.log(JSON.stringify(pendingSources, null, 2))
    continue
  }
  for (let index = 0; index < batches.length; index += 1) {
    const batch = batches[index]
    const translations = await translateBatch(batch, target)
    batch.forEach((source, sourceIndex) => { dictionary[source] = translations[sourceIndex] || source })
    process.stdout.write(`\r${language}: ${index + 1}/${batches.length} batches`)
    await sleep(700)
  }
  if (batches.length) process.stdout.write('\n')
  for (const key of [...manualKeys, ...preservedNames]) delete dictionary[key]
  await writeFile(outputUrl, `${JSON.stringify(dictionary, null, 2)}\n`)
}
