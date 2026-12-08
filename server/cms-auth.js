import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
export const SESSION_COOKIE = 'sieger_cms_session'
export const SESSION_SECONDS = 7 * 24 * 60 * 60
export const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 64)
  return `scrypt:${salt}:${hash.toString('hex')}`
}

export async function verifyPassword(password, encoded) {
  const [algorithm, salt, hex] = String(encoded || '').split(':')
  if (algorithm !== 'scrypt' || !/^[a-f0-9]{32}$/.test(salt || '') || !/^[a-f0-9]{128}$/.test(hex || '')) return false
  const actual = await scrypt(password, salt, 64)
  return timingSafeEqual(actual, Buffer.from(hex, 'hex'))
}

export function sessionToken(request) {
  const match = String(request.headers.cookie || '').split(';').map((item) => item.trim())
    .find((item) => item.startsWith(`${SESSION_COOKIE}=`))
  const token = match?.slice(SESSION_COOKIE.length + 1) || ''
  return /^[a-f0-9]{64}$/.test(token) ? token : ''
}

export function setSessionCookie(response, token, request) {
  const secure = process.env.VERCEL || request.headers['x-forwarded-proto'] === 'https'
  response.setHeader('Set-Cookie', `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${token ? SESSION_SECONDS : 0}${secure ? '; Secure' : ''}`)
}

export async function findSessionUser(request, sql) {
  const token = sessionToken(request)
  if (!token) return null
  const [user] = await sql`
    select u.id, u.email, s.expires_at from public.cms_sessions s
    join public.cms_users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()
  `
  return user || null
}

export function newSessionToken() {
  return randomBytes(32).toString('hex')
}
