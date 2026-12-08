import { readFile, writeFile } from 'node:fs/promises'
import postgres from 'postgres'
import { openDatabase } from '../server/cms-server.js'

const [mode, path] = process.argv.slice(2)
if (!['--export', '--import'].includes(mode) || !path) throw new Error('Usage: npm run cms:transfer -- --export backup.json OR --import backup.json')
const sourceUrl = process.env.SOURCE_DATABASE_URL
const sql = mode === '--export' && sourceUrl
  ? postgres(sourceUrl, { max: 1, ssl: /^(localhost|127\.0\.0\.1)$/.test(new URL(sourceUrl).hostname) ? false : 'require' })
  : openDatabase()
const tables = ['site_content', 'posts', 'content_translations', 'cms_settings']
try {
  if (mode === '--export') {
    const data = await sql.begin(async (tx) => {
      await tx`set transaction isolation level repeatable read read only`
      return Object.fromEntries(await Promise.all(tables.map(async (table) => [table, await tx`select * from public.${tx(table)}`])))
    })
    // Refuse to overwrite an existing backup; exports may contain a Gemini secret.
    await writeFile(path, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...data }, null, 2), { mode: 0o600, flag: 'wx' })
    console.log('CMS content backup saved. Administrator credentials and sessions are excluded.')
  } else {
    const data = JSON.parse(await readFile(path, 'utf8'))
    if (data.version !== 1 || tables.some((table) => !Array.isArray(data[table]))) throw new Error('Invalid CMS backup format.')
    await sql.begin(async (tx) => {
      for (const row of data.site_content) {
        if (row.id !== 'primary' || !row.content || typeof row.content !== 'object' || Array.isArray(row.content)) throw new Error('Invalid site_content row.')
        await tx`insert into public.site_content (id, content, updated_at) values (${row.id}, ${tx.json(row.content)}, ${row.updated_at || new Date()})
          on conflict (id) do update set content = excluded.content, updated_at = excluded.updated_at`
      }
      for (const row of data.posts) {
        if (typeof row.slug !== 'string' || !row.slug || !['draft', 'published', 'archived'].includes(row.status)) throw new Error('Invalid post row.')
        await tx`insert into public.posts (slug, status, payload, updated_at) values (${row.slug}, ${row.status}, ${tx.json(row.payload)}, ${row.updated_at || new Date()})
          on conflict (slug) do update set status = excluded.status, payload = excluded.payload, updated_at = excluded.updated_at`
      }
      for (const row of data.content_translations) {
        await tx`insert into public.content_translations (scope, content_id, language, translations, updated_at)
          values (${row.scope}, ${row.content_id}, ${row.language}, ${tx.json(row.translations)}, ${row.updated_at || new Date()})
          on conflict (scope, content_id, language) do update set translations = excluded.translations, updated_at = excluded.updated_at`
      }
      for (const row of data.cms_settings) {
        await tx`insert into public.cms_settings (id, value, updated_at) values (${row.id}, ${tx.json(row.value)}, ${row.updated_at || new Date()})
          on conflict (id) do update set value = excluded.value, updated_at = excluded.updated_at`
      }
    })
    console.log('CMS content imported atomically. Existing rows with matching IDs were updated.')
  }
} finally {
  await sql.end({ timeout: 3 })
}
