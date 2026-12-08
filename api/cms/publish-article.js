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
import { renderTiptapHtml, translateArticle } from '../../server/gemini-translation.js'

export const config = { maxDuration: 150 }

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    sql = openDatabase()
    if (request.method !== 'POST') throw new ApiError(405, '不支持该请求方式。', 'METHOD_NOT_ALLOWED')
    await requireEditor(request, sql)
    const { article } = readJsonBody(request)
    if (!article?.slug || !article?.title || !article?.excerpt || article?.content?.type !== 'doc') {
      throw new ApiError(400, '文章内容不完整，无法翻译发布。', 'INVALID_ARTICLE')
    }

    const settings = await getGeminiSettings(sql)
    const apiKey = requireGeminiKey(settings)
    const sourceForTranslation = {
      title: article.title,
      excerpt: article.excerpt,
      type: article.type || 'Insight',
      readTime: article.readTime || '',
      content: article.content,
    }
    const controller = new AbortController()
    const signal = AbortSignal.any([AbortSignal.timeout(120000), controller.signal])
    let translatedArticles
    try {
      translatedArticles = await Promise.all(
        TARGET_LANGUAGES.map((target) => translateArticle(apiKey, target, sourceForTranslation, { signal })),
      )
    } finally {
      controller.abort()
    }
    const translatedByLanguage = Object.fromEntries(TARGET_LANGUAGES.map((target, index) => [target.code, translatedArticles[index]]))
    const sourceTranslation = {
      ...sourceForTranslation,
      bodyHtml: renderTiptapHtml(article.content),
    }
    const translationRows = [
      { scope: 'post', contentId: article.slug, language: 'zh', translations: sourceTranslation },
      ...TARGET_LANGUAGES.filter((target) => target.code !== 'en').map((target) => ({
        scope: 'post',
        contentId: article.slug,
        language: target.code,
        translations: translatedByLanguage[target.code],
      })),
    ]
    const english = translatedByLanguage.en
    const baseArticle = {
      ...article,
      title: english.title,
      excerpt: english.excerpt,
      type: english.type,
      readTime: english.readTime,
      content: english.content,
      bodyHtml: english.bodyHtml,
      status: 'published',
    }
    const { slug, status: _status, ...payload } = baseArticle

    await sql.begin(async (transaction) => {
      await transaction`
        insert into public.posts (slug, status, payload, updated_at)
        values (${slug}, 'published', ${transaction.json(payload)}, now())
        on conflict (slug) do update
        set status = excluded.status, payload = excluded.payload, updated_at = excluded.updated_at
      `
      for (const row of translationRows) {
        await transaction`
          insert into public.content_translations (scope, content_id, language, translations, updated_at)
          values ('post', ${slug}, ${row.language}, ${transaction.json(row.translations)}, now())
          on conflict (scope, content_id, language)
          do update set translations = excluded.translations, updated_at = excluded.updated_at
        `
      }
    })

    return sendJson(response, 200, {
      article: baseArticle,
      translations: translationRows,
      languages: ['zh', ...TARGET_LANGUAGES.map(({ code }) => code)],
    })
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
