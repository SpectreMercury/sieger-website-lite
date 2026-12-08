import {
  ApiError,
  GEMINI_MODEL,
  getGeminiSettings,
  openDatabase,
  readJsonBody,
  requireEditor,
  sendApiError,
  sendJson,
} from '../../server/cms-server.js'
import { testGeminiKey } from '../../server/gemini-translation.js'

export const config = { maxDuration: 60 }

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    sql = openDatabase()
    await requireEditor(request, sql)
    if (request.method === 'GET') {
      const settings = await getGeminiSettings(sql)
      const key = settings?.apiKey || ''
      return sendJson(response, 200, {
        configured: Boolean(key),
        keyHint: key ? `••••${key.slice(-4)}` : '',
        model: settings?.model || GEMINI_MODEL,
        updatedAt: settings?.updatedAt || null,
      })
    }

    if (request.method !== 'POST') throw new ApiError(405, '不支持该请求方式。', 'METHOD_NOT_ALLOWED')
    const { apiKey = '' } = readJsonBody(request)
    const normalizedKey = String(apiKey).trim()
    if (normalizedKey.length < 20) throw new ApiError(400, '请输入有效的 Gemini API Key。', 'GEMINI_KEY_INVALID')

    await testGeminiKey(normalizedKey)
    await sql`
      insert into public.cms_settings (id, value, updated_at)
      values ('gemini', ${sql.json({ apiKey: normalizedKey, model: GEMINI_MODEL })}, now())
      on conflict (id) do update set value = excluded.value, updated_at = excluded.updated_at
    `
    return sendJson(response, 200, {
      configured: true,
      keyHint: `••••${normalizedKey.slice(-4)}`,
      model: GEMINI_MODEL,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
