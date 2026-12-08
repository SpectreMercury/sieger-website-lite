import assert from 'node:assert/strict'
import test from 'node:test'
import contactHandler, { buildEnquiryEmail, parseEnquiry } from '../api/contact.js'

function call(body, headers = {}) {
  return new Promise((resolve, reject) => {
    const response = {
      code: 200,
      setHeader() { return this },
      status(code) { this.code = code; return this },
      send(value) { resolve({ status: this.code, body: JSON.parse(value) }) },
    }
    contactHandler({ method: 'POST', body, socket: { remoteAddress: '127.0.0.1' }, headers: { host: 'localhost:5173', 'content-type': 'application/json', ...headers } }, response).catch(reject)
  })
}

const valid = { firstName: 'Taro', lastName: 'Yamada', email: 'taro@example.com', company: 'Example KK', topic: 'Migration', message: 'We need help moving to GKE.', consent: true }

function withEnv(env, fn) {
  return async () => {
    const saved = { ...process.env }
    for (const key of ['NEON_DATABASE_URL', 'DATABASE_URL', 'RESEND_API_KEY', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'CONTACT_TO_EMAIL']) delete process.env[key]
    Object.assign(process.env, env)
    const realFetch = globalThis.fetch
    try { await fn() } finally { process.env = saved; globalThis.fetch = realFetch }
  }
}

test('parseEnquiry validates and normalises input', () => {
  assert.equal(parseEnquiry({ ...valid, firstName: '  Taro\n ' }).firstName, 'Taro')
  assert.equal(parseEnquiry({ ...valid, topic: 'Not a topic' }).topic, 'Other')
  assert.throws(() => parseEnquiry({ ...valid, email: 'nope' }), /valid work email/)
  assert.throws(() => parseEnquiry({ ...valid, email: 'a@b.com\nBcc: x@y.com' }), /valid work email/)
  assert.throws(() => parseEnquiry({ ...valid, message: '   ' }), /required field/)
  assert.throws(() => parseEnquiry({ ...valid, consent: false }), /privacy policy/)
})

test('buildEnquiryEmail escapes HTML', () => {
  const mail = buildEnquiryEmail({ ...valid, message: '<script>alert(1)</script>' }, { submittedAt: 'now', page: '/contact' })
  assert.match(mail.subject, /Example KK — Migration/)
  assert.ok(!mail.html.includes('<script>'))
  assert.ok(mail.text.includes('<script>alert(1)</script>'))
})

test('honeypot submissions are accepted silently without sending', withEnv({ RESEND_API_KEY: 'test-key' }, async () => {
  globalThis.fetch = () => assert.fail('bots must not trigger mail')
  const result = await call({ ...valid, website: 'http://spam.example' })
  assert.equal(result.status, 200)
}))

test('valid enquiry is mailed to sales with reply-to set to the visitor', withEnv({ RESEND_API_KEY: 'test-key' }, async () => {
  let sent
  globalThis.fetch = async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return new Response('{}', { status: 200 }) }
  const result = await call(valid)
  assert.equal(result.status, 200)
  assert.equal(sent.url, 'https://api.resend.com/emails')
  assert.deepEqual(sent.body.to, ['sales@sieger-global.com'])
  assert.equal(sent.body.reply_to, 'taro@example.com')
}))

test('reports failure when neither mail nor database is available', withEnv({ RESEND_API_KEY: 'test-key' }, async () => {
  globalThis.fetch = async () => new Response('down', { status: 500 })
  const result = await call(valid)
  assert.equal(result.status, 503)
  assert.equal(result.body.code, 'CONTACT_UNAVAILABLE')
}))

test('rejects cross-site and invalid submissions', withEnv({}, async () => {
  assert.equal((await call(valid, { 'sec-fetch-site': 'cross-site' })).status, 403)
  assert.equal((await call({ ...valid, email: 'bad' })).status, 400)
}))
