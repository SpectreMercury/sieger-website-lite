import postgres from 'postgres'
import { findSessionUser } from './cms-auth.js'

export const GEMINI_MODEL = 'gemini-3.5-flash-lite'

export const TARGET_LANGUAGES = [
  { code: 'en', label: 'English (en)' },
  { code: 'zh-Hant', label: 'Traditional Chinese (zh-TW)' },
  { code: 'ar', label: 'Arabic (Modern Standard Arabic)' },
]

export class ApiError extends Error {
  constructor(status, message, code = 'CMS_API_ERROR') {
    super(message)
    this.status = status
    this.code = code
  }
}

export function openDatabase() {
  const databaseUrl = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL
  if (!databaseUrl) throw new ApiError(503, '内容数据库尚未配置。', 'DATABASE_NOT_CONFIGURED')
  return postgres(databaseUrl, {
    max: 1,
    ssl: /^(localhost|127\.0\.0\.1)$/.test(new URL(databaseUrl).hostname) ? false : 'require',
    idle_timeout: 5,
    connect_timeout: 10,
    onnotice: () => {},
  })
}

export async function requireEditor(request, sql) {
  requireSameOrigin(request)
  const user = await findSessionUser(request, sql)
  if (!user) throw new ApiError(401, '登录已失效，请重新登录。', 'UNAUTHORIZED')
  return user
}

export function requireSameOrigin(request) {
  if (['GET', 'HEAD'].includes(request.method)) return
  const origin = request.headers.origin
  const host = request.headers.host
  if (request.headers['sec-fetch-site'] === 'cross-site') throw new ApiError(403, '请从本站后台提交请求。', 'INVALID_ORIGIN')
  if (origin) {
    let originHost
    try { originHost = new URL(origin).host } catch { /* Reject invalid origins below. */ }
    if (!host || originHost !== host) throw new ApiError(403, '请从本站后台提交请求。', 'INVALID_ORIGIN')
  }
  const contentType = String(request.headers['content-type'] || '')
  if (!contentType.toLowerCase().startsWith('application/json')) throw new ApiError(415, '请使用 JSON 提交请求。', 'INVALID_CONTENT_TYPE')
}

export function readJsonBody(request) {
  if (!request.body) return {}
  if (typeof request.body === 'object' && !Buffer.isBuffer(request.body)) return request.body
  try {
    return JSON.parse(Buffer.isBuffer(request.body) ? request.body.toString('utf8') : request.body)
  } catch {
    throw new ApiError(400, '请求内容不是有效的 JSON。', 'INVALID_JSON')
  }
}

export function sendJson(response, status, payload) {
  response.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').send(JSON.stringify(payload))
}

export function sendApiError(response, error) {
  const status = error instanceof ApiError ? error.status : 500
  const code = error instanceof ApiError ? error.code : 'INTERNAL_ERROR'
  const message = error instanceof ApiError ? error.message : '服务暂时不可用，请稍后重试。'
  if (!(error instanceof ApiError)) console.error('CMS API error:', error?.message || error)
  sendJson(response, status, { error: message, code })
}

export async function getGeminiSettings(sql) {
  const [row] = await sql`select value, updated_at from public.cms_settings where id = 'gemini' limit 1`
  return row ? { ...row.value, updatedAt: row.updated_at } : null
}

export function requireGeminiKey(settings) {
  const apiKey = settings?.apiKey?.trim()
  if (!apiKey) throw new ApiError(412, '请先在“AI 多语言”中配置 Gemini API Key。', 'GEMINI_NOT_CONFIGURED')
  return apiKey
}
