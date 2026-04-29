import fs from 'fs'
import path from 'path'

const CONTENT_ASSETS = path.join(process.cwd(), 'Content', 'assets')

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

export async function GET(_req: Request, ctx: { params: Promise<{ filename: string }> }) {
  const { filename } = await ctx.params
  const filePath = path.join(CONTENT_ASSETS, filename)

  if (!filePath.startsWith(CONTENT_ASSETS)) {
    return new Response('Forbidden', { status: 403 })
  }

  if (!fs.existsSync(filePath)) {
    return new Response('Not found', { status: 404 })
  }

  const file = fs.readFileSync(filePath)
  const ext = path.extname(filename).toLowerCase()
  const contentType = MIME[ext] ?? 'application/octet-stream'

  return new Response(file, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
