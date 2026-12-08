import { createHash, randomUUID } from 'node:crypto'
import { ApiError, openDatabase, readJsonBody, requireSameOrigin, sendApiError, sendJson } from '../server/cms-server.js'
import { mailProvider, sendMail } from '../server/mailer.js'

export const CONTACT_TOPICS = ['Cloud infrastructure', 'AI models', 'Migration', 'Managed services', 'Data & analytics', 'Other']
const RATE_LIMIT = 5
const RATE_WINDOW_MINUTES = 10
const EMAIL_PATTERN = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/

const clean = (value, max) => (typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim().slice(0, max) : '')
const singleLine = (value, max) => clean(value, max).replace(/\s+/g, ' ')
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

export function parseEnquiry(body) {
  const enquiry = {
    firstName: singleLine(body.firstName, 100),
    lastName: singleLine(body.lastName, 100),
    email: singleLine(body.email, 254),
    company: singleLine(body.company, 200),
    topic: CONTACT_TOPICS.includes(body.topic) ? body.topic : 'Other',
    message: clean(body.message, 5000),
  }
  if (!enquiry.firstName || !enquiry.lastName || !enquiry.company || !enquiry.message) throw new ApiError(400, 'Please complete every required field.', 'MISSING_FIELDS')
  if (!EMAIL_PATTERN.test(enquiry.email)) throw new ApiError(400, 'Please enter a valid work email.', 'INVALID_EMAIL')
  if (body.consent !== true) throw new ApiError(400, 'Please accept the privacy policy.', 'CONSENT_REQUIRED')
  return enquiry
}

export function buildEnquiryEmail(enquiry, { submittedAt, page }) {
  const name = `${enquiry.firstName} ${enquiry.lastName}`
  const rows = [['Name', name], ['Email', enquiry.email], ['Company', enquiry.company], ['Interest', enquiry.topic], ['Submitted', submittedAt], ['Page', page]]
  return {
    subject: `[Website enquiry] ${enquiry.company} — ${enquiry.topic}`,
    text: `${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\n${enquiry.message}\n`,
    html: `<table cellpadding="6" style="border-collapse:collapse;font:14px/1.5 sans-serif">${rows.map(([label, value]) => `<tr><td style="color:#6b7b8c">${label}</td><td>${escapeHtml(value)}</td></tr>`).join('')}</table>`
      + `<p style="font:14px/1.6 sans-serif;white-space:pre-wrap;border-top:1px solid #dde4ea;padding-top:12px">${escapeHtml(enquiry.message)}</p>`,
  }
}

function clientIpHash(request) {
  const forwarded = String(request.headers['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = forwarded || request.headers['x-real-ip'] || request.socket?.remoteAddress || 'unknown'
  return createHash('sha256').update(`contact:${ip}`).digest('hex')
}

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    if (request.method !== 'POST') throw new ApiError(405, 'Method not allowed.', 'METHOD_NOT_ALLOWED')
    requireSameOrigin(request)
    const body = readJsonBody(request)
    // Honeypot: real visitors never see this field, so a value means a bot. Pretend it worked.
    if (clean(body.website, 200)) return sendJson(response, 200, { ok: true })
    const enquiry = parseEnquiry(body)
    const id = randomUUID()
    const submittedAt = new Date().toISOString()
    const ipHash = clientIpHash(request)

    try { sql = openDatabase() } catch { sql = null }
    let stored = false
    if (sql) {
      const [{ count }] = await sql`select count(*)::int as count from public.contact_submissions
        where ip_hash = ${ipHash} and created_at > now() - make_interval(mins => ${RATE_WINDOW_MINUTES})`
      if (count >= RATE_LIMIT) throw new ApiError(429, 'Too many enquiries. Please try again later or email us directly.', 'RATE_LIMITED')
      await sql`insert into public.contact_submissions (id, first_name, last_name, email, company, topic, message, ip_hash, email_status)
        values (${id}, ${enquiry.firstName}, ${enquiry.lastName}, ${enquiry.email}, ${enquiry.company}, ${enquiry.topic}, ${enquiry.message}, ${ipHash}, 'pending')`
      stored = true
    }

    let delivered = false
    if (mailProvider()) {
      try {
        await sendMail({
          to: process.env.CONTACT_TO_EMAIL || 'sales@sieger-global.com',
          from: process.env.CONTACT_FROM_EMAIL || 'Sieger Website <noreply@sieger-global.com>',
          replyTo: enquiry.email,
          ...buildEnquiryEmail(enquiry, { submittedAt, page: request.headers.referer || 'https://www.sieger-global.com/contact' }),
        })
        delivered = true
      } catch (error) {
        console.error('Contact mail delivery failed:', error?.message || error)
      }
    }
    if (stored) await sql`update public.contact_submissions set email_status = ${delivered ? 'sent' : 'failed'} where id = ${id}`
    // The enquiry is safe as long as it reached either the inbox or the database.
    if (!delivered && !stored) throw new ApiError(503, 'We could not send your enquiry. Please email sales@sieger-global.com directly.', 'CONTACT_UNAVAILABLE')
    return sendJson(response, 200, { ok: true })
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
