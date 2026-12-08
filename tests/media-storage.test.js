import assert from 'node:assert/strict'
import test from 'node:test'
import { buildV4Upload, mediaObjectName, publicMediaUrl } from '../server/media-storage.js'

test('media object names are unguessable and typed', () => {
  const name = mediaObjectName('image/webp', new Date('2026-10-23T00:00:00Z'))
  assert.match(name, /^blog\/2026\/10\/[0-9a-f-]{36}\.webp$/)
  assert.equal(publicMediaUrl('blog/a b.png'), 'https://storage.googleapis.com/sieger-website-media/blog/a%20b.png')
})

test('V4 upload binds method, content type, size range and expiry into the signature', () => {
  const upload = buildV4Upload({
    objectName: 'blog/2026/10/x.png', contentType: 'image/png', maxBytes: 1024,
    serviceAccount: 'sa@p.iam.gserviceaccount.com', bucket: 'bucket', now: new Date('2026-10-23T01:02:03.456Z'),
  })
  const url = new URL(upload.url)
  assert.equal(url.origin + url.pathname, 'https://storage.googleapis.com/bucket/blog/2026/10/x.png')
  assert.equal(url.searchParams.get('X-Goog-Date'), '20261023T010203Z')
  assert.equal(url.searchParams.get('X-Goog-Expires'), '600')
  assert.equal(url.searchParams.get('X-Goog-Credential'), 'sa@p.iam.gserviceaccount.com/20261023/auto/storage/goog4_request')
  assert.equal(url.searchParams.get('X-Goog-SignedHeaders'), 'cache-control;content-type;host;x-goog-content-length-range')
  assert.deepEqual(upload.headers, { 'cache-control': 'public, max-age=31536000, immutable', 'content-type': 'image/png', 'x-goog-content-length-range': '1,1024' })
  const [algorithm, timestamp, scope] = upload.stringToSign.split('\n')
  assert.deepEqual([algorithm, timestamp, scope], ['GOOG4-RSA-SHA256', '20261023T010203Z', '20261023/auto/storage/goog4_request'])
})
