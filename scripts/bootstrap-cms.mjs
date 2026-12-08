import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { openDatabase } from '../server/cms-server.js'
import { hashPassword } from '../server/cms-auth.js'

if (!process.env.NEON_DATABASE_URL && !process.env.DATABASE_URL) {
  console.log(process.env.VERCEL
    ? 'CMS bootstrap skipped: no DATABASE_URL set, deploying the static site without the CMS database.'
    : 'CMS bootstrap skipped: local preview mode.')
  process.exit(0)
}

const sql = openDatabase()
try {
  await sql.unsafe(await readFile(new URL('../cms-schema.sql', import.meta.url), 'utf8'))
  const bundledPosts = JSON.parse(await readFile(new URL('../src/blog-posts.json', import.meta.url), 'utf8'))
  for (const [index, post] of bundledPosts.entries()) {
    const { slug, ...payload } = { ...post, featured: index === 0, sortOrder: 1000 - index }
    await sql`insert into public.posts (slug, status, payload) values (${slug}, 'published', ${sql.json(payload)}) on conflict (slug) do nothing`
  }
  const email = process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.CMS_ADMIN_PASSWORD
  if (!email || !password || password.length < 16) throw new Error('Set CMS_ADMIN_EMAIL and a CMS_ADMIN_PASSWORD of at least 16 characters.')
  const [existing] = await sql`select id from public.cms_users where email = ${email}`
  if (!existing) {
    await sql`insert into public.cms_users (id, email, password_hash) values (${randomUUID()}, ${email}, ${await hashPassword(password)}) on conflict (email) do nothing`
    console.log(`CMS administrator created: ${email}`)
  } else if (process.argv.includes('--reset-admin')) {
    await sql.begin(async (tx) => {
      await tx`update public.cms_users set password_hash = ${await hashPassword(password)} where id = ${existing.id}`
      await tx`delete from public.cms_sessions where user_id = ${existing.id}`
    })
    console.log(`CMS administrator password reset and sessions revoked: ${email}`)
  } else {
    console.log(`CMS administrator already exists: ${email}. Password preserved.`)
  }
  console.log('CMS PostgreSQL schema is ready.')
} finally {
  await sql.end({ timeout: 3 })
}
