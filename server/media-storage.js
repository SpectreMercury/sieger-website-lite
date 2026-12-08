import { createHash, randomUUID } from 'node:crypto'
import { ExternalAccountClient } from 'google-auth-library'
import { getVercelOidcToken } from '@vercel/oidc'

// Uploads go straight from the editor's browser to Google Cloud Storage using a short-lived
// V4 signed URL. The function never holds a key: Vercel's OIDC token is exchanged through
// Workload Identity Federation for the uploader service account, which signs via IAM signBlob.
const config = () => ({
  bucket: process.env.GCS_MEDIA_BUCKET || 'sieger-website-media',
  serviceAccount: process.env.GCP_SERVICE_ACCOUNT_EMAIL || 'sieger-media-uploader@project-260819-4.iam.gserviceaccount.com',
  projectNumber: process.env.GCP_PROJECT_NUMBER || '262833897718',
  poolId: process.env.GCP_WORKLOAD_IDENTITY_POOL_ID || 'vercel',
  providerId: process.env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID || 'sieger-global-website',
})

export const MEDIA_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }
export const MEDIA_MAX_BYTES = 6 * 1024 * 1024
const UPLOAD_TTL_SECONDS = 600
const CACHE_CONTROL = 'public, max-age=31536000, immutable'

let authClient
function gcpAuth() {
  if (authClient) return authClient
  const { serviceAccount, projectNumber, poolId, providerId } = config()
  authClient = ExternalAccountClient.fromJSON({
    type: 'external_account',
    audience: `//iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${poolId}/providers/${providerId}`,
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:generateAccessToken`,
    // Called without arguments on purpose: the supplier context carries the GCP audience,
    // which @vercel/oidc would otherwise treat as a request for a differently scoped token.
    subject_token_supplier: { getSubjectToken: () => getVercelOidcToken() },
  })
  return authClient
}

async function signBlob(payload) {
  const { serviceAccount } = config()
  const { token } = await gcpAuth().getAccessToken()
  const response = await fetch(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:signBlob`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload: Buffer.from(payload).toString('base64') }),
  })
  if (!response.ok) throw new Error(`signBlob failed (${response.status}): ${(await response.text()).slice(0, 300)}`)
  return Buffer.from((await response.json()).signedBlob, 'base64').toString('hex')
}

const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/')

export function mediaObjectName(type, now = new Date()) {
  const month = String(now.getUTCMonth() + 1).padStart(2, '0')
  return `blog/${now.getUTCFullYear()}/${month}/${randomUUID()}.${MEDIA_TYPES[type]}`
}

export function publicMediaUrl(objectName) {
  return `https://storage.googleapis.com/${config().bucket}/${encodePath(objectName)}`
}

// Builds the canonical V4 request; exported separately so tests can check it without GCP.
export function buildV4Upload({ objectName, contentType, maxBytes, serviceAccount, bucket, now = new Date() }) {
  const timestamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const datestamp = timestamp.slice(0, 8)
  const scope = `${datestamp}/auto/storage/goog4_request`
  const host = 'storage.googleapis.com'
  const path = `/${bucket}/${encodePath(objectName)}`
  const headers = { 'cache-control': CACHE_CONTROL, 'content-type': contentType, host, 'x-goog-content-length-range': `1,${maxBytes}` }
  const signedHeaders = Object.keys(headers).sort().join(';')
  const query = new URLSearchParams({
    'X-Goog-Algorithm': 'GOOG4-RSA-SHA256',
    'X-Goog-Credential': `${serviceAccount}/${scope}`,
    'X-Goog-Date': timestamp,
    'X-Goog-Expires': String(UPLOAD_TTL_SECONDS),
    'X-Goog-SignedHeaders': signedHeaders,
  })
  query.sort()
  const canonicalQuery = query.toString().replace(/\+/g, '%20')
  const canonicalHeaders = Object.keys(headers).sort().map((key) => `${key}:${headers[key]}\n`).join('')
  const canonicalRequest = ['PUT', path, canonicalQuery, canonicalHeaders, signedHeaders, 'UNSIGNED-PAYLOAD'].join('\n')
  const stringToSign = ['GOOG4-RSA-SHA256', timestamp, scope, createHash('sha256').update(canonicalRequest).digest('hex')].join('\n')
  const { host: _host, ...uploadHeaders } = headers
  return { url: `https://${host}${path}?${canonicalQuery}`, stringToSign, headers: uploadHeaders }
}

export async function createMediaUpload({ type, size }) {
  const { bucket, serviceAccount } = config()
  const objectName = mediaObjectName(type)
  const upload = buildV4Upload({ objectName, contentType: type, maxBytes: Math.min(size, MEDIA_MAX_BYTES), serviceAccount, bucket })
  const signature = await signBlob(upload.stringToSign)
  return {
    uploadUrl: `${upload.url}&X-Goog-Signature=${signature}`,
    method: 'PUT',
    headers: upload.headers,
    publicUrl: publicMediaUrl(objectName),
  }
}
