import { defaultPosts, defaultSiteContent } from './default-content'

const siteStorageKey = 'sieger-cms-site-content'
const postStorageKey = 'sieger-cms-posts'
const sessionStorageKey = 'sieger-cms-session-v2'

export const cmsMode = import.meta.env.VITE_CMS_MODE === 'remote' ? 'remote' : 'local'

function deepMerge(base, override) {
  if (!override || typeof override !== 'object') return base
  return Object.fromEntries(Object.entries(base).map(([key, value]) => {
    const next = override[key]
    if (value && typeof value === 'object' && !Array.isArray(value)) return [key, deepMerge(value, next)]
    return [key, next ?? value]
  }))
}

function readLocal(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function writeLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function mergePosts(overrides = []) {
  const posts = new Map(defaultPosts.map((post) => [post.slug, post]))
  overrides.forEach((post) => posts.set(post.slug, { ...posts.get(post.slug), ...post }))
  return [...posts.values()].sort((a, b) => Number(b.sortOrder || 0) - Number(a.sortOrder || 0))
}

async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && payload.code === 'UNAUTHORIZED') localStorage.removeItem(sessionStorageKey)
    throw new Error(payload.error || `内容服务请求失败 (${response.status})`)
  }
  return payload
}

export async function loadCmsData() {
  if (cmsMode === 'local') {
    return {
      siteContent: deepMerge(defaultSiteContent, readLocal(siteStorageKey, {})),
      posts: mergePosts(readLocal(postStorageKey, [])),
      translations: [],
    }
  }

  const data = await apiRequest('/api/cms/content')
  const { posts: postRows, translations: translationRows } = data

  const overrides = (postRows || []).map((row) => ({
    ...(row.payload || {}),
    slug: row.slug,
    status: row.status,
    updatedAt: row.updated_at,
  }))

  return {
    siteContent: deepMerge(defaultSiteContent, data.siteContent || {}),
    posts: mergePosts(overrides),
    translations: (translationRows || []).map((row) => ({
      scope: row.scope,
      contentId: row.content_id,
      language: row.language,
      translations: row.translations || {},
      updatedAt: row.updated_at,
    })),
  }
}

export function getStoredSession() {
  try {
    return JSON.parse(localStorage.getItem(sessionStorageKey))
  } catch {
    return null
  }
}

export async function validateSession() {
  if (cmsMode === 'local') return { user: { email: '本地预览' } }
  try {
    const session = await apiRequest('/api/cms/auth')
    localStorage.setItem(sessionStorageKey, JSON.stringify(session))
    return session
  } catch (error) {
    localStorage.removeItem(sessionStorageKey)
    throw error
  }
}

export async function signIn(email, password) {
  if (cmsMode === 'local') return { user: { email: 'local-preview@sieger.test' }, access_token: 'local' }
  const session = await apiRequest('/api/cms/auth', { method: 'POST', body: { action: 'login', email, password } })
  localStorage.setItem(sessionStorageKey, JSON.stringify(session))
  return session
}

export async function signOut() {
  if (cmsMode === 'remote') await apiRequest('/api/cms/auth', { method: 'POST', body: { action: 'logout' } })
  localStorage.removeItem(sessionStorageKey)
}

export async function saveSiteContent(content) {
  if (cmsMode === 'local') {
    writeLocal(siteStorageKey, content)
    return content
  }
  await cmsApiRequest('/api/cms/content', { method: 'POST', body: { kind: 'site', content } })
  return content
}

async function cmsApiRequest(path, options = {}) {
  if (cmsMode === 'local') throw new Error('请先连接线上内容服务。')
  return apiRequest(path, options)
}

export async function publishSiteContent(content, baseContent, changedPaths) {
  if (cmsMode === 'local') {
    writeLocal(siteStorageKey, content)
    return { content, translations: [], changedCount: changedPaths.length, translatedCount: 0, languages: [] }
  }
  return cmsApiRequest('/api/cms/publish-site', {
    method: 'POST',
    body: { content, baseContent, changedPaths },
  })
}

export async function publishArticleWithTranslations(article) {
  if (cmsMode === 'local') {
    await saveArticle(article)
    return { article, translations: [], languages: [] }
  }
  return cmsApiRequest('/api/cms/publish-article', {
    method: 'POST',
    body: { article },
  })
}

export async function loadGeminiSettings() {
  if (cmsMode === 'local') return { configured: false, keyHint: '', model: 'gemini-3.5-flash-lite', updatedAt: null }
  return cmsApiRequest('/api/cms/gemini-settings')
}

export async function configureGeminiKey(apiKey) {
  return cmsApiRequest('/api/cms/gemini-settings', {
    method: 'POST',
    body: { apiKey },
  })
}

export async function saveArticle(article) {
  if (cmsMode === 'local') {
    const current = readLocal(postStorageKey, [])
    const next = [...current.filter((post) => post.slug !== article.slug), article]
    writeLocal(postStorageKey, next)
    return article
  }
  await cmsApiRequest('/api/cms/content', { method: 'POST', body: { kind: 'article', article } })
  return article
}

function fileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('图片读取失败，请重新选择。'))
    reader.readAsDataURL(file)
  })
}

export async function uploadArticleImage(file) {
  if (cmsMode === 'local') return fileAsDataUrl(file)

  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size <= 0 || file.size > 6 * 1024 * 1024) throw new Error('请上传 6 MB 以内的 JPG、PNG、WebP 或 GIF 图片。')
  const upload = await cmsApiRequest('/api/cms/media', { method: 'POST', body: { type: file.type, size: file.size } })
  let response
  try {
    response = await fetch(upload.uploadUrl, { method: upload.method, headers: upload.headers, body: file })
  } catch {
    // The storage bucket only accepts browser uploads from origins in its CORS list (see CMS_SETUP.md).
    throw new Error(`图片上传被浏览器拦截。请在 https://www.sieger-global.com/admin 中上传；当前地址 ${window.location.origin} 未被存储桶允许。`)
  }
  if (!response.ok) throw new Error(`图片上传失败 (${response.status})，请重试。`)
  return upload.publicUrl
}
