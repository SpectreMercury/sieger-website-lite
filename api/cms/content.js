import { ApiError, openDatabase, readJsonBody, requireEditor, sendApiError, sendJson } from '../../server/cms-server.js'
import { findSessionUser } from '../../server/cms-auth.js'

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    if (!['GET', 'POST'].includes(request.method)) throw new ApiError(405, '不支持该请求方式。', 'METHOD_NOT_ALLOWED')
    sql = openDatabase()
    if (request.method === 'GET') {
      const editor = Boolean(await findSessionUser(request, sql))
      const [siteRows, postRows, translations] = await Promise.all([
        sql`select content from public.site_content where id = 'primary'`,
        sql`select slug, status, case when ${editor} or status = 'published' then payload else '{}'::jsonb end as payload, updated_at from public.posts`,
        sql`select t.scope, t.content_id, t.language, t.translations, t.updated_at from public.content_translations t
            where t.scope = 'site' or ${editor} or exists (select 1 from public.posts p where p.slug = t.content_id and p.status = 'published')`,
      ])
      return sendJson(response, 200, { siteContent: siteRows[0]?.content || {}, posts: postRows, translations })
    }
    await requireEditor(request, sql)
    const body = readJsonBody(request)
    if (body.kind === 'site') {
      if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) throw new ApiError(400, '官网内容格式无效。', 'INVALID_CONTENT')
      await sql`insert into public.site_content (id, content, updated_at) values ('primary', ${sql.json(body.content)}, now())
        on conflict (id) do update set content = excluded.content, updated_at = excluded.updated_at`
    } else if (body.kind === 'article') {
      const article = body.article
      if (!article || typeof article.slug !== 'string' || !article.slug.trim() || article.slug.length > 200 || !['draft', 'published', 'archived'].includes(article.status)) throw new ApiError(400, '文章格式无效。', 'INVALID_ARTICLE')
      const { slug, status, ...payload } = article
      await sql`insert into public.posts (slug, status, payload, updated_at) values (${slug}, ${status}, ${sql.json(payload)}, now())
        on conflict (slug) do update set status = excluded.status, payload = excluded.payload, updated_at = excluded.updated_at`
    } else throw new ApiError(400, '内容操作无效。', 'INVALID_ACTION')
    return sendJson(response, 200, { ok: true })
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
