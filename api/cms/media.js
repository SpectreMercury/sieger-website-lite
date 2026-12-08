import { ApiError, openDatabase, readJsonBody, requireEditor, sendApiError, sendJson } from '../../server/cms-server.js'
import { createMediaUpload, MEDIA_MAX_BYTES, MEDIA_TYPES } from '../../server/media-storage.js'

export default async function handler(request, response) {
  let sql
  response.setHeader('Cache-Control', 'no-store')
  try {
    if (request.method !== 'POST') throw new ApiError(405, '不支持该请求方式。', 'METHOD_NOT_ALLOWED')
    sql = openDatabase()
    await requireEditor(request, sql)
    const { type, size } = readJsonBody(request)
    if (!MEDIA_TYPES[type] || !Number.isInteger(size) || size <= 0 || size > MEDIA_MAX_BYTES) throw new ApiError(400, '请上传 6 MB 以内的 JPG、PNG、WebP 或 GIF 图片。', 'INVALID_IMAGE')
    try {
      return sendJson(response, 200, await createMediaUpload({ type, size }))
    } catch (error) {
      console.error('Media upload signing failed:', error?.message || error)
      throw new ApiError(503, '图片上传服务暂时不可用，请稍后重试。', 'MEDIA_UNAVAILABLE')
    }
  } catch (error) {
    return sendApiError(response, error)
  } finally {
    await sql?.end({ timeout: 3 })
  }
}
