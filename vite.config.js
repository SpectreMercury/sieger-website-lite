import { fileURLToPath, pathToFileURL, URL } from 'node:url'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const cmsMode = process.env.VITE_CMS_MODE || env.VITE_CMS_MODE || (process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || env.NEON_DATABASE_URL || env.DATABASE_URL ? 'remote' : 'local')

  return {
    plugins: [react(), {
      name: 'cms-local-api',
      configureServer(server) {
        Object.entries(env).forEach(([key, value]) => { if (process.env[key] === undefined) process.env[key] = value })
        server.middlewares.use(async (request, response, next) => {
          const path = request.url?.split('?')[0]
          const route = path?.match(/^\/api\/cms\/([a-z-]+)$/)?.[1]
          const routes = ['auth', 'content', 'media', 'gemini-settings', 'publish-site', 'publish-article']
          const handlerFile = path === '/api/contact' ? 'api/contact.js' : routes.includes(route) ? `api/cms/${route}.js` : null
          if (!handlerFile) return next()
          try {
            const chunks = []
            let size = 0
            for await (const chunk of request) {
              size += chunk.length
              if (size > 1024 * 1024) { response.statusCode = 413; response.end('Request too large'); return }
              chunks.push(chunk)
            }
            request.body = Buffer.concat(chunks).toString('utf8')
            response.status = (code) => { response.statusCode = code; return response }
            response.send = (body) => response.end(body)
            const { default: handler } = await import(pathToFileURL(resolve(process.cwd(), handlerFile)).href)
            await handler(request, response)
          } catch (error) { next(error) }
        })
      },
    }],
    define: {
      'import.meta.env.VITE_CMS_MODE': JSON.stringify(cmsMode),
    },
    resolve: {
      alias: {
        '@sieger/i18n-runtime': fileURLToPath(new URL('./src/i18n-runtime', import.meta.url)),
      },
    },
  }
})
