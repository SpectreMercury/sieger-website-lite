import {
  ApiError,
  TARGET_LANGUAGES,
  getGeminiSettings,
  openDatabase,
  readJsonBody,
  requireEditor,
  requireGeminiKey,
  sendApiError,
  sendJson,
} from '../../server/cms-server.js'
import { translateSiteItems } from '../../server/gemini-translation.js'

export const config = { maxDuration: 60 }

function getAtPath(value, path) {
  return path.split('.').reduce((current, key) => current?.[key], value)
}

function setAtPath(value, path, nextValue) {
  const clone = structuredClone(value || {})
  const keys = path.split('.')
  let cursor = clone
  keys.slice(0, -1).forEach((key, index) => {
    const nextKey = keys[index + 1]
    if (!cursor[key] || typeof cursor[key] !== 'object') cursor[key] = /^\d+$/.test(nextKey) ? [] : {}
    cursor = cursor[key]
  })
  cursor[keys.at(-1)] = nextValue
  return clone
}

function isTranslatable(path, value) {
  if (typeof value !== 'string') return false
  if (path === 'contact.email') return false
  if (/^https?:\/\//i.test(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return false
  return true
}

function alignBaseStructure(base, source) {
  if (Array.isArray(source)) return source.map((item, index) => alignBaseStructure(base?.[index], item))
  if (source && typeof source === 'object') {
    return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, alignBaseStructure(base?.[key], value)]))
  }
  return base === undefined ? source : base
}

function alignTranslationStructure(translation, source) {
  if (Array.isArray(source)) return source.map((item, index) => alignTranslationStructure(translation?.[index], item))
  if (source && typeof source === 'object') {
    return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, alignTranslationStructure(translation?.[key], value)]))
  }
  return translation
}

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    sql = openDatabase()
    if (request.method !== 'POST') throw new ApiError(405, '不支持该请求方式。', 'METHOD_NOT_ALLOWED')
    await requireEditor(request, sql)
    const { content, baseContent, changedPaths = [] } = readJsonBody(request)
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
      throw new ApiError(400, '官网内容格式无效。', 'INVALID_CONTENT')
    }
    if (!baseContent || typeof baseContent !== 'object' || Array.isArray(baseContent)) {
      throw new ApiError(400, '官网英文基准内容格式无效。', 'INVALID_BASE_CONTENT')
    }
    if (!Array.isArray(changedPaths) || changedPaths.some((path) => typeof path !== 'string')) {
      throw new ApiError(400, '官网改动列表格式无效。', 'INVALID_CHANGED_PATHS')
    }

    const uniquePaths = [...new Set(changedPaths)]
    const translatableChanges = uniquePaths
      .map((path) => ({ path, text: getAtPath(content, path) }))
      .filter(({ path, text }) => isTranslatable(path, text))
    const modelItems = translatableChanges.filter(({ text }) => text.trim())

    const existingRows = await sql`
      select language, translations
      from public.content_translations
      where scope = 'site' and content_id = 'primary'
    `
    const existingByLanguage = Object.fromEntries(existingRows.map((row) => [row.language, row.translations || {}]))
    const persistedLanguages = ['zh', 'zh-Hant', 'ar']
    let translatedRows = persistedLanguages.map((code) => ({
      language: code,
      translations: alignTranslationStructure(existingByLanguage[code] || {}, content),
    }))
    let nextBaseContent = alignBaseStructure(baseContent, content)

    if (modelItems.length) {
      const settings = await getGeminiSettings(sql)
      const apiKey = requireGeminiKey(settings)
      const results = await Promise.all(TARGET_LANGUAGES.map((target) => translateSiteItems(apiKey, target, modelItems)))
      const resultsByLanguage = Object.fromEntries(TARGET_LANGUAGES.map((target, index) => [target.code, results[index]]))
      translatedRows = translatedRows.map((row) => {
        let translations = row.translations
        translatableChanges.forEach(({ path, text }) => {
          const translated = row.language === 'zh'
            ? text
            : text.trim()
              ? resultsByLanguage[row.language].find((item) => item.path === path)?.text
              : ''
          translations = setAtPath(translations, path, translated ?? text)
        })
        return { ...row, translations }
      })
      translatableChanges.forEach(({ path, text }) => {
        const english = text.trim()
          ? resultsByLanguage.en.find((item) => item.path === path)?.text
          : ''
        nextBaseContent = setAtPath(nextBaseContent, path, english ?? text)
      })
    } else {
      translatedRows = translatedRows.map((row) => {
        let translations = row.translations
        translatableChanges.forEach(({ path, text }) => {
          translations = setAtPath(translations, path, text)
        })
        return { ...row, translations }
      })
      translatableChanges.forEach(({ path, text }) => {
        nextBaseContent = setAtPath(nextBaseContent, path, text)
      })
    }

    uniquePaths
      .filter((path) => !isTranslatable(path, getAtPath(content, path)))
      .forEach((path) => {
        nextBaseContent = setAtPath(nextBaseContent, path, getAtPath(content, path))
      })

    await sql.begin(async (transaction) => {
      await transaction`
        insert into public.site_content (id, content, updated_at)
        values ('primary', ${transaction.json(nextBaseContent)}, now())
        on conflict (id) do update set content = excluded.content, updated_at = excluded.updated_at
      `
      for (const row of translatedRows) {
        await transaction`
          insert into public.content_translations (scope, content_id, language, translations, updated_at)
          values ('site', 'primary', ${row.language}, ${transaction.json(row.translations)}, now())
          on conflict (scope, content_id, language)
          do update set translations = excluded.translations, updated_at = excluded.updated_at
        `
      }
    })

    return sendJson(response, 200, {
      content: nextBaseContent,
      translations: translatedRows.map((row) => ({ scope: 'site', contentId: 'primary', ...row })),
      changedCount: uniquePaths.length,
      translatedCount: translatableChanges.length,
      languages: ['zh', ...TARGET_LANGUAGES.map(({ code }) => code)],
    })
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
