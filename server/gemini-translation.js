import { generateHTML } from '@tiptap/html'
import { ApiError, GEMINI_MODEL } from './cms-server.js'
import { createArticleExtensions } from '../src/cms/editor-extensions.js'

const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

function extractGeminiText(payload) {
  return payload.candidates?.[0]?.content?.parts?.filter((part) => !part.thought).map((part) => part.text || '').join('').trim() || ''
}

async function generateJson(apiKey, systemInstruction, input, attempts = 2, options = {}) {
  let lastError
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const timeout = AbortSignal.timeout(30000)
      const response = await fetch(geminiEndpoint, {
        method: 'POST',
        signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: JSON.stringify(input) }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
            ...(options.schema ? { responseJsonSchema: options.schema } : {}),
          },
        }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        const message = payload.error?.message || `Gemini 请求失败 (${response.status})`
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          throw new ApiError(400, `Gemini API Key 验证失败：${message}`, 'GEMINI_KEY_INVALID')
        }
        throw new Error(message)
      }
      const finishReason = payload.candidates?.[0]?.finishReason
      if (finishReason && finishReason !== 'STOP') throw new Error(`Gemini 未完成翻译 (${finishReason})`)
      const text = extractGeminiText(payload)
      if (!text) throw new Error('Gemini 未返回翻译内容')
      const result = JSON.parse(text)
      options.validate?.(result)
      return result
    } catch (error) {
      if (options.signal?.aborted) throw new ApiError(504, '文章翻译超时，请稍后重试；原文章未改动。', 'GEMINI_TIMEOUT')
      if (error instanceof ApiError && error.code !== 'GEMINI_INVALID_OUTPUT') throw error
      lastError = error
      if (attempt < attempts - 1) await sleep(500 * (attempt + 1))
    }
  }
  if (lastError instanceof ApiError) throw lastError
  throw new ApiError(502, `Gemini 翻译失败：${lastError?.message || '未知错误'}`, 'GEMINI_TRANSLATION_FAILED')
}

export async function testGeminiKey(apiKey) {
  const result = await generateJson(
    apiKey,
    'Return valid JSON only. This is a connection test.',
    { instruction: 'Return an object with ok set to true.' },
    1,
  )
  if (result?.ok !== true) throw new ApiError(400, 'Gemini 返回异常，请检查 API Key。', 'GEMINI_KEY_INVALID')
}

export async function translateSiteItems(apiKey, targetLanguage, items) {
  const result = await generateJson(
    apiKey,
    `You are the senior localization editor for Sieger, an enterprise cloud and AI company. The source copy is Simplified Chinese. Translate every item into ${targetLanguage.label}. Preserve meaning, brand names, product names, email addresses, numbers, punctuation intent, and line breaks. Keep the exact path for every item. Return JSON only in this shape: {"items":[{"path":"...","text":"..."}]}. Do not omit, merge, add, or reorder items. Use polished, concise B2B website language.`,
    { items },
  )
  if (!Array.isArray(result?.items) || result.items.length !== items.length) {
    throw new ApiError(502, `${targetLanguage.label} 翻译结果不完整。`, 'GEMINI_INVALID_OUTPUT')
  }
  const expectedPaths = items.map((item) => item.path)
  result.items.forEach((item, index) => {
    if (item?.path !== expectedPaths[index] || typeof item.text !== 'string') {
      throw new ApiError(502, `${targetLanguage.label} 翻译结构异常。`, 'GEMINI_INVALID_OUTPUT')
    }
  })
  return result.items
}

function renderNode(document) {
  if (document?.type !== 'doc') return ''
  return generateHTML(document, createArticleExtensions())
}

export async function translateArticle(apiKey, targetLanguage, articleContent, options = {}) {
  // Keep the document locally. A model must never recreate nodes, marks or URLs.
  // Each concurrent language works on its own copy of the original article.
  const translated = structuredClone(articleContent)
  const slots = new Map()
  function addText(object, key) {
    if (typeof object[key] !== 'string' || !object[key].trim()) return
    // Standalone punctuation and symbols need no translation. Models may merge
    // them into an adjacent phrase and return an empty string for their slot.
    if (!/[\p{L}\p{N}]/u.test(object[key])) return
    slots.set(`t${slots.size}`, { object, key })
  }
  for (const key of ['title', 'excerpt', 'type', 'readTime']) addText(translated, key)
  function visit(node) {
    if (node.type === 'codeBlock') return
    if (node.type === 'text' && !node.marks?.some((mark) => mark.type === 'code')) {
      addText(node, 'text')
    }
    if (node.type === 'image' && node.attrs) {
      for (const key of ['alt', 'title']) addText(node.attrs, key)
    }
    node.content?.forEach(visit)
  }
  visit(translated.content)
  const items = [...slots].map(([id, { object, key }]) => ({ id, text: object[key] }))
  // Bound schema size and output length for long articles. IDs are opaque;
  // their association with document nodes never leaves this function.
  const batches = []
  let batch = [], characters = 0
  for (const item of items) {
    if (batch.length && (batch.length >= 80 || characters + item.text.length > 6000)) {
      batches.push(batch)
      batch = []
      characters = 0
    }
    batch.push(item)
    characters += item.text.length
  }
  if (batch.length) batches.push(batch)
  async function requestBatch(batchItems, repair = false) {
    const ids = batchItems.map(({ id }) => id)
    const schema = {
      type: 'object',
      properties: { translations: {
        type: 'object',
        properties: Object.fromEntries(ids.map((id) => [id, { type: 'string' }])),
        required: ids,
        additionalProperties: false,
      } },
      required: ['translations'],
      additionalProperties: false,
    }
    const result = await generateJson(
      apiKey,
      `You are the senior localization editor for Sieger, an enterprise cloud and AI company. Translate these Simplified Chinese article text fragments into ${targetLanguage.label}. Items are in reading order. Adjacent fragments may belong to one sentence with different formatting. Preserve meaning, brand names, product names, code, URLs, numbers and line breaks. Use fluent editorial language. Return a translations object mapping every supplied ID to its translated text, according to the schema. Never merge or split fragments. Do not return empty translations, document nodes or formatting.${repair ? ' These are isolated fragments whose translations were previously omitted. Translate EACH fragment independently, including conjunctions and short labels. Each value must be nonempty; do not move its meaning into another fragment.' : ''}`,
      { title: articleContent.title, items: batchItems },
      2,
      { signal: options.signal, schema, validate(result) {
        const values = result?.translations
        if (!values || Array.isArray(values) || typeof values !== 'object' || Object.keys(values).length !== ids.length
          || ids.some((id) => !Object.hasOwn(values, id) || typeof values[id] !== 'string' || (repair && !values[id].trim()))) {
          throw new ApiError(502, `${targetLanguage.label} 文章翻译不完整，自动重试后仍未通过校验；原文章未改动。`, 'GEMINI_INVALID_OUTPUT')
        }
      } },
    )
    return result.translations
  }
  for (const batchItems of batches) {
    const values = await requestBatch(batchItems)
    const omitted = batchItems.filter(({ id }) => !values[id].trim())
    if (omitted.length) Object.assign(values, await requestBatch(omitted, true))
    for (const { id } of batchItems) {
      const { object, key } = slots.get(id)
      // Preserve whitespace between separately formatted inline fragments.
      const leading = object[key].match(/^\s*/)[0]
      const trailing = object[key].match(/\s*$/)[0]
      object[key] = leading + values[id].trim() + trailing
    }
  }
  return {
    ...translated,
    bodyHtml: renderNode(translated.content),
  }
}

export function renderTiptapHtml(document) {
  return renderNode(document)
}
