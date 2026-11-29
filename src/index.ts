import service from './service.mjs'

const port = service.port()

const distDir = new URL('./dist/', import.meta.url)

const mimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const pathname = decodeURIComponent(url.pathname)

  const assetPath = pathname === '/' ? '/index.html' : pathname
  const file = Bun.file(new URL(`.${assetPath}`, distDir))

  if (await file.exists()) {
    return new Response(file, {
      headers: {
        'content-type':
          file.type ||
          mimeTypes[assetPath.slice(assetPath.lastIndexOf('.'))] ||
          'application/octet-stream',
      },
    })
  }

  const index = Bun.file(new URL('./index.html', distDir))
  if (await index.exists()) {
    return new Response(index, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    })
  }

  return new Response('Not found', { status: 404 })
}

Bun.serve({
  port,
  hostname: '0.0.0.0',
  fetch: handle,
})
