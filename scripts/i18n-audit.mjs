import { readFile } from 'node:fs/promises'

const baseUrl = 'http://127.0.0.1:5173'
const languages = ['zh', 'zh-Hant', 'ar']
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
  '/blog/what-vertex-ai-rebrand-to-gemini-enterprise-agent-platform-means',
  '/blog/sieger-at-google-cloud-next-japan-accelerating-ai-growth',
  '/blog/sieger-highlights-gaming-innovation-at-google-shanghai-gaming-day',
  '/blog/exploring-the-latest-features-of-gcp-s-newest-release',
  '/blog/sieger-x-google-cloud-two-major-events-taking-over-singapore-this-may',
  '/blog/the-new-straight-a-student-what-makes-claude-4-7-so-great',
  '/blog/openai-gpt-5-4-mini-nano-launch',
  '/blog/introducing-gemini-3-1-flash-lite-the-new-gold-standard-for-high-volume-workloads',
  '/blog/meet-nano-banana-2-gemini-3-1-flash-image',
  '/blog/gemini-3-flash-cutting-through-noise-to-deliver-precision-at-massive-scale',
  '/blog/event-recap-ai-driven-era-game-globalization-seminar-successfully-held-in-shanghai',
  '/blog/gemini-3-officially-launches-redefining-enterprise-grade-agents',
  '/contact',
  '/privacy',
  '/accessibility',
  '/not-found',
]

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
const i18nSource = await readFile(new URL('../src/i18n.jsx', import.meta.url), 'utf8')
const brandBlock = i18nSource.slice(i18nSource.indexOf('const brandNames = ['), i18nSource.indexOf('const brandDictionary'))

const pages = await fetch('http://127.0.0.1:9223/json').then((response) => response.json())
const page = pages.find(({ type }) => type === 'page')
if (!page) throw new Error('No Chrome page target found on port 9223.')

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
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result.value
}

async function setLanguage(language) {
  await send('Page.navigate', { url: baseUrl })
  await sleep(180)
  await evaluate(`localStorage.setItem('sieger-language', ${JSON.stringify(language)}); location.reload()`)
  await sleep(280)
}

async function visit(route) {
  await send('Page.navigate', { url: `${baseUrl}${route}` })
  await sleep(220)
  return evaluate(`(() => {
    const results = {}
    const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()
    while (node) {
      const value = node.nodeValue.trim().replace(/\\s+/g, ' ')
      const parent = node.parentElement
      if (value && parent && !['SCRIPT', 'STYLE'].includes(parent.tagName)) {
        const parts = []
        let current = node
        while (current && current !== document.getElementById('root')) {
          const siblings = [...current.parentNode.childNodes]
          parts.push(siblings.indexOf(current))
          current = current.parentNode
        }
        results[parts.reverse().join('.')] = {
          value,
          ignored: Boolean(parent.closest('[data-i18n-ignore]')),
          tag: parent.tagName.toLowerCase(),
        }
      }
      node = walker.nextNode()
    }
    let attributeIndex = 0
    for (const element of document.getElementById('root').querySelectorAll('*')) {
      for (const attribute of ['alt', 'placeholder', 'aria-label', 'title']) {
        const value = element.getAttribute(attribute)?.trim()
        if (!value) continue
        results['attribute.' + attributeIndex] = {
          value,
          ignored: Boolean(element.closest('[data-i18n-ignore]')),
          tag: attribute,
        }
        attributeIndex += 1
      }
    }
    return results
  })()`)
}

const preservedNames = new Set([
  ...[...brandBlock.matchAll(/^\s*'((?:\\.|[^'])*)',?$/gm)].map((match) => match[1].replaceAll("\\'", "'")),
  'Akamai', 'Alibaba Cloud', 'Amazon Web Services', 'AMAZON WEB SERVICES', 'Anthropic Claude', 'AWS', 'Gemini',
  'GEMINI ENTERPRISE AGENT PLATFORM', 'Gemini Enterprise Platform', 'Google Cloud',
  'Google Workspace', 'LinkedIn', 'Microsoft', 'MICROSOFT', 'Microsoft Azure', 'miHoYo', 'OpenAI', 'Roglobal',
  'SIEGER', 'Sieger', 'ULU Games', 'WuXi Biologics',
])

const snapshots = {}
for (const language of ['en', ...languages]) {
  await setLanguage(language)
  snapshots[language] = {}
  for (const route of routes) snapshots[language][route] = await visit(route)
}

const findings = []
for (const route of routes) {
  const english = snapshots.en[route]
  for (const language of languages) {
    const localized = snapshots[language][route]
    for (const [path, source] of Object.entries(english)) {
      if (source.ignored) continue
      if (preservedNames.has(source.value)) continue
      if (!/[A-Za-z]{2}/.test(source.value)) continue
      const target = localized[path]
      if (!target || target.ignored || target.value !== source.value) continue
      findings.push({ route, language, ignored: source.ignored, text: source.value })
    }
  }
}

const unique = [...new Map(findings.map((finding) => [`${finding.language}|${finding.ignored}|${finding.text}`, finding])).values()]
for (const finding of unique) {
  const ignored = finding.ignored ? ' [ignored]' : ''
  console.log(`${finding.language.padEnd(7)} ${finding.route.padEnd(72)}${ignored} ${finding.text}`)
}
console.log(`\n${unique.length} potentially untranslated text nodes.`)
socket.close()
