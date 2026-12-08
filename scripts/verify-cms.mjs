import assert from 'node:assert/strict'

const base = process.env.CMS_BASE_URL
if (!base || !process.env.CMS_ADMIN_EMAIL || !process.env.CMS_ADMIN_PASSWORD) throw new Error('Set CMS_BASE_URL and administrator credentials in the private environment.')
let cookie = ''
async function request(path, body, authenticated = false) {
  const response = await fetch(new URL(path, base), {
    method: body ? 'POST' : 'GET',
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(authenticated ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const payload = await response.json()
  return { response, payload }
}

const publicContent = await request('/api/cms/content')
assert.equal(publicContent.response.status, 200)
assert.ok(publicContent.payload.posts.every((post) => post.status === 'published' || Object.keys(post.payload).length === 0))
assert.equal((await request('/api/cms/content', { kind: 'site', content: {} })).response.status, 401)
const login = await request('/api/cms/auth', { action: 'login', email: process.env.CMS_ADMIN_EMAIL, password: process.env.CMS_ADMIN_PASSWORD })
assert.equal(login.response.status, 200, 'Administrator login must succeed.')
cookie = login.response.headers.get('set-cookie')?.split(';')[0]
assert.ok(cookie)
assert.match(login.response.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/)
assert.equal((await request('/api/cms/auth', null, true)).response.status, 200)
assert.equal((await request('/api/cms/gemini-settings', null, true)).response.status, 200)
try {
  const media = await request('/api/cms/media', { type: 'image/png', size: 68 }, true)
  assert.equal(media.response.status, 200, `Media signing failed: ${media.payload.code || media.response.status}`)
  assert.match(media.payload.uploadUrl, /^https:\/\/storage\.googleapis\.com\/.+X-Goog-Signature=/)
  assert.ok(media.payload.publicUrl.startsWith('https://storage.googleapis.com/'))
  console.log('Google Cloud Storage upload authorization verified.')
} finally {
  assert.equal((await request('/api/cms/auth', { action: 'logout' }, true)).response.status, 200)
  assert.equal((await request('/api/cms/auth', null, true)).response.status, 401)
}
console.log(`CMS verified: ${new URL(base).host}. Login, permissions, content read, settings access and session revocation passed.`)
