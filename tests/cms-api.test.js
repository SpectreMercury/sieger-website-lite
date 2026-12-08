import assert from 'node:assert/strict'
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import postgres from 'postgres'
import authHandler from '../api/cms/auth.js'
import contentHandler from '../api/cms/content.js'
import mediaHandler from '../api/cms/media.js'
import geminiHandler from '../api/cms/gemini-settings.js'
import publishHandler from '../api/cms/publish-article.js'
import { hashPassword } from '../server/cms-auth.js'
const run = promisify(execFile)

function call(handler, { method = 'GET', body, cookie, origin, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const response = {
      headers: {}, code: 200,
      setHeader(key, value) { this.headers[key.toLowerCase()] = value; return this },
      status(code) { this.code = code; return this },
      send(value) { resolve({ status: this.code, headers: this.headers, body: JSON.parse(value) }) },
    }
    handler({ method, body, socket: { remoteAddress: '127.0.0.1' }, headers: { host: 'localhost:5173', ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...(origin ? { origin } : {}), ...headers } }, response).catch(reject)
  })
}

test('CMS migration APIs against PostgreSQL', { skip: !process.env.TEST_DATABASE_URL }, async (t) => {
  const url = new URL(process.env.TEST_DATABASE_URL)
  assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname) && url.pathname.endsWith('_test'), 'Integration tests require a separate local *_test database.')
  delete process.env.NEON_DATABASE_URL
  process.env.DATABASE_URL = url.href
  const sql = postgres(url.href, { ssl: false, max: 1, onnotice: () => {} })
  try {
    await sql.unsafe(await readFile(new URL('../cms-schema.sql', import.meta.url), 'utf8'))
    await sql`truncate public.cms_sessions, public.cms_login_attempts, public.cms_users, public.site_content, public.posts, public.content_translations, public.cms_settings cascade`
    await sql`insert into public.cms_users (id, email, password_hash) values (${randomUUID()}, 'editor@example.test', ${await hashPassword('test-password-only-2026')})`
    let cookie
    await t.test('wrong password rejected; successful login creates a protected cookie', async () => {
      assert.equal((await call(authHandler, { method: 'POST', body: { action: 'login', email: 'editor@example.test', password: 'wrong' } })).status, 401)
      const login = await call(authHandler, { method: 'POST', body: { action: 'login', email: 'EDITOR@example.test', password: 'test-password-only-2026' } })
      assert.equal(login.status, 200)
      assert.equal(login.body.user.email, 'editor@example.test')
      assert.equal(login.body.access_token, undefined)
      assert.match(login.headers['set-cookie'], /HttpOnly; SameSite=Strict/)
      cookie = login.headers['set-cookie'].split(';')[0]
      assert.equal((await call(authHandler, { cookie })).status, 200)
    })
    await t.test('anonymous writes and cross-origin writes are blocked', async () => {
      const body = { kind: 'site', content: { title: 'private change' } }
      assert.equal((await call(contentHandler, { method: 'POST', body })).status, 401)
      assert.equal((await call(contentHandler, { method: 'POST', body, cookie, origin: 'https://attacker.test' })).status, 403)
      assert.equal((await call(contentHandler, { method: 'POST', body, cookie, headers: { 'content-type': 'text/plain' } })).status, 415)
    })
    await t.test('drafts and draft translations are hidden; publication and archive persist', async () => {
      const article = { slug: 'secret-draft', title: 'SECRET DRAFT BODY', status: 'draft' }
      assert.equal((await call(contentHandler, { method: 'POST', cookie, body: { kind: 'article', article } })).status, 200)
      await sql`insert into public.content_translations (scope, content_id, language, translations) values ('post', 'secret-draft', 'ja', '{"title":"SECRET TRANSLATION"}'::jsonb)`
      const publicData = await call(contentHandler)
      assert.equal(JSON.stringify(publicData.body).includes('SECRET'), false)
      assert.equal(publicData.body.posts[0].status, 'draft')
      const editorData = await call(contentHandler, { cookie })
      assert.equal(editorData.body.posts[0].payload.title, article.title)
      assert.equal(editorData.body.translations.length, 1)
      for (const status of ['published', 'archived']) {
        assert.equal((await call(contentHandler, { method: 'POST', cookie, body: { kind: 'article', article: { ...article, status } } })).status, 200)
        const data = await call(contentHandler)
        assert.equal(JSON.stringify(data.body).includes('SECRET'), status === 'published')
      }
      assert.equal((await call(contentHandler, { method: 'POST', cookie, body: { kind: 'site', content: { hero: { title: 'Saved site' } } } })).status, 200)
      assert.equal((await call(contentHandler)).body.siteContent.hero.title, 'Saved site')
    })
    await t.test('image upload requires login and rejects unsupported or oversize files', async () => {
      const body = { type: 'image/png', size: 1024 }
      assert.equal((await call(mediaHandler, { method: 'POST', body })).status, 401)
      assert.equal((await call(mediaHandler, { method: 'POST', cookie, body: { ...body, size: 7 * 1024 * 1024 } })).status, 400)
      assert.equal((await call(mediaHandler, { method: 'POST', cookie, body: { ...body, type: 'image/svg+xml' } })).status, 400)
    })
    await t.test('article publication translates all languages, persists atomically and serves the public versions', async (t) => {
      const article = { slug: 'publish-regression', title: '发布标题', excerpt: '发布摘要', type: '文章', readTime: '3 分钟', status: 'draft', content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '第一段', marks: [{ type: 'bold' }] }, { type: 'text', text: '正文' }] }] } }
      assert.equal((await call(publishHandler, { method: 'POST', body: { article } })).status, 401)
      assert.equal((await call(publishHandler, { method: 'POST', cookie, origin: 'https://attacker.test', body: { article } })).status, 403)
      assert.equal((await call(publishHandler, { method: 'POST', cookie, body: { article: {} } })).status, 400)
      await call(contentHandler, { method: 'POST', cookie, body: { kind: 'article', article } })
      assert.equal((await call(publishHandler, { method: 'POST', cookie, body: { article } })).body.code, 'GEMINI_NOT_CONFIGURED')
      await sql`insert into public.cms_settings (id, value) values ('gemini', '{"apiKey":"private-gemini-key-1234"}'::jsonb)`
      let failArabic = true
      t.mock.method(globalThis, 'fetch', async (_url, options) => {
        const request = JSON.parse(options.body)
        const instruction = request.systemInstruction.parts[0].text
        const code = instruction.includes('English (en)') ? 'en' : instruction.includes('Traditional Chinese') ? 'zh-Hant' : 'ar'
        const { items } = JSON.parse(request.contents[0].parts[0].text)
        const output = { translations: failArabic && code === 'ar' ? {} : Object.fromEntries(items.map(({ id, text }) => [id, `${code}:${text}`])) }
        return new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(output) }] } }] }))
      })
      const before = await sql`select * from public.posts where slug = ${article.slug}`
      const failure = await call(publishHandler, { method: 'POST', cookie, body: { article } })
      assert.equal(failure.body.code, 'GEMINI_INVALID_OUTPUT')
      assert.deepEqual(await sql`select * from public.posts where slug = ${article.slug}`, before)
      assert.equal((await sql`select * from public.content_translations where content_id = ${article.slug}`).length, 0)
      failArabic = false
      for (const title of ['发布标题', '更新标题']) {
        const result = await call(publishHandler, { method: 'POST', cookie, body: { article: { ...article, title } } })
        assert.equal(result.status, 200)
        assert.deepEqual(result.body.languages, ['zh', 'en', 'zh-Hant', 'ar'])
        const publicData = (await call(contentHandler)).body
        const post = publicData.posts.find(({ slug }) => slug === article.slug)
        assert.equal(post.status, 'published')
        assert.equal(post.payload.title, `en:${title}`)
        assert.match(post.payload.bodyHtml, /<strong>en:第一段<\/strong>/)
        for (const language of ['zh', 'zh-Hant', 'ar']) {
          const row = publicData.translations.find((row) => row.content_id === article.slug && row.language === language)
          assert.equal(row.translations.title, language === 'zh' ? title : `${language}:${title}`)
          assert.equal(row.translations.content.content[0].content.length, 2)
        }
      }
    })
    await t.test('Gemini secrets stay private; logout revokes the session', async () => {
      assert.equal((await call(geminiHandler)).status, 401)
      const settings = await call(geminiHandler, { cookie })
      assert.equal(settings.status, 200)
      assert.equal(settings.body.configured, true)
      assert.equal(JSON.stringify(settings.body).includes('private-gemini'), false)
      assert.equal((await call(authHandler, { method: 'POST', cookie, body: { action: 'logout' } })).status, 200)
      assert.equal((await call(authHandler, { cookie })).status, 401)
      assert.equal((await call(contentHandler, { method: 'POST', cookie, body: { kind: 'site', content: {} } })).status, 401)
    })
    await t.test('expired sessions fail and login attempts are rate limited across requests', async () => {
      const login = await call(authHandler, { method: 'POST', body: { action: 'login', email: 'editor@example.test', password: 'test-password-only-2026' } })
      await sql`update public.cms_sessions set expires_at = now() - interval '1 second'`
      assert.equal((await call(authHandler, { cookie: login.headers['set-cookie'].split(';')[0] })).status, 401)
      await sql`truncate public.cms_login_attempts`
      for (let index = 0; index < 10; index++) {
        assert.equal((await call(authHandler, { method: 'POST', body: { action: 'login', email: 'unknown@example.test', password: 'wrong' } })).status, 401)
      }
      assert.equal((await call(authHandler, { method: 'POST', body: { action: 'login', email: 'unknown@example.test', password: 'wrong' } })).status, 429)
    })
    await t.test('content export/import excludes credentials and rolls back invalid imports', async () => {
      const directory = await mkdtemp(join(tmpdir(), 'sieger-backup-test-'))
      const path = join(directory, 'backup.json')
      try {
        await run(process.execPath, ['scripts/transfer-cms.mjs', '--export', path], { env: { ...process.env, SOURCE_DATABASE_URL: '' } })
        const backup = JSON.parse(await readFile(path, 'utf8'))
        assert.equal(backup.cms_users, undefined)
        assert.equal(backup.cms_sessions, undefined)
        await sql`update public.site_content set content = '{}'::jsonb`
        await run(process.execPath, ['scripts/transfer-cms.mjs', '--import', path])
        assert.equal((await sql`select content from public.site_content where id = 'primary'`)[0].content.hero.title, 'Saved site')
        backup.site_content[0].content = { hero: { title: 'must roll back' } }
        backup.posts.push({ slug: '', status: 'draft', payload: {} })
        await writeFile(path, JSON.stringify(backup))
        await assert.rejects(run(process.execPath, ['scripts/transfer-cms.mjs', '--import', path]))
        assert.equal((await sql`select content from public.site_content where id = 'primary'`)[0].content.hero.title, 'Saved site')
      } finally { await rm(directory, { recursive: true }) }
    })
  } finally {
    await sql.end({ timeout: 3 })
  }
})
