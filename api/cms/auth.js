import { randomUUID } from 'node:crypto'
import { ApiError, openDatabase, readJsonBody, requireEditor, requireSameOrigin, sendApiError, sendJson } from '../../server/cms-server.js'
import { SESSION_SECONDS, hashPassword, hashToken, newSessionToken, sessionToken, setSessionCookie, verifyPassword } from '../../server/cms-auth.js'

// A dummy hash keeps unknown-account and incorrect-password checks equally costly.
const dummyHash = hashPassword(randomUUID())

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    if (!['GET', 'POST'].includes(request.method)) throw new ApiError(405, '不支持该请求方式。', 'METHOD_NOT_ALLOWED')
    sql = openDatabase()
    if (request.method === 'GET') {
      const user = await requireEditor(request, sql)
      return sendJson(response, 200, { user: { id: user.id, email: user.email }, expires_at: Math.floor(new Date(user.expires_at).getTime() / 1000) })
    }
    requireSameOrigin(request)
    const body = readJsonBody(request)
    if (body.action === 'logout') {
      const token = sessionToken(request)
      if (token) await sql`delete from public.cms_sessions where token_hash = ${hashToken(token)}`
      setSessionCookie(response, '', request)
      return sendJson(response, 200, { ok: true })
    }
    if (body.action !== 'login') throw new ApiError(400, '登录操作无效。', 'INVALID_ACTION')
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    if (!email || email.length > 254 || !password || password.length > 1024) throw new ApiError(400, '请输入邮箱和密码。', 'INVALID_CREDENTIALS')
    // Persistent limits work across serverless instances. Keys cover both account and client.
    const ip = request.headers['x-vercel-forwarded-for'] || request.socket?.remoteAddress || 'unknown'
    const keys = [hashToken(`email:${email}`), hashToken(`ip:${ip}`)].sort()
    const attempts = await sql.begin(async (tx) => {
      await tx`delete from public.cms_login_attempts where expires_at < now()`
      return tx`
        insert into public.cms_login_attempts (key_hash, attempts, expires_at)
        select key, 1, now() + interval '15 minutes' from unnest(${keys}::text[]) as key
        on conflict (key_hash) do update set attempts = cms_login_attempts.attempts + 1
        returning attempts
      `
    })
    if (attempts.some((row) => row.attempts > 10)) {
      response.setHeader('Retry-After', '900')
      throw new ApiError(429, '登录尝试过多，请在 15 分钟后重试。', 'RATE_LIMITED')
    }
    const [user] = await sql`select id, email, password_hash from public.cms_users where email = ${email}`
    const valid = await verifyPassword(password, user?.password_hash || await dummyHash)
    if (!user || !valid) throw new ApiError(401, '邮箱或密码不正确。', 'INVALID_CREDENTIALS')
    const token = newSessionToken()
    const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000)
    await sql.begin(async (tx) => {
      await tx`delete from public.cms_sessions where expires_at < now()`
      const oldToken = sessionToken(request)
      if (oldToken) await tx`delete from public.cms_sessions where token_hash = ${hashToken(oldToken)}`
      await tx`insert into public.cms_sessions (token_hash, user_id, expires_at) values (${hashToken(token)}, ${user.id}, ${expiresAt})`
    })
    setSessionCookie(response, token, request)
    return sendJson(response, 200, { user: { id: user.id, email: user.email }, expires_at: Math.floor(expiresAt.getTime() / 1000) })
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
