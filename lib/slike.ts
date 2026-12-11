import fs from 'fs'
import path from 'path'

// Lakše WebP kopije slika koje pravi scripts/optimize-images.mjs pri buildu.
// Ako manifest ne postoji (npr. skripta nije pokrenuta), sve radi kao ranije
// sa originalnim slikama.

interface SlikaInfo {
  src: string
  width?: number
  height?: number
}

let manifest: Record<string, SlikaInfo> | null = null

function loadManifest(): Record<string, SlikaInfo> {
  if (manifest) return manifest
  try {
    const file = path.join(process.cwd(), 'public', 'opt', 'manifest.json')
    manifest = JSON.parse(fs.readFileSync(file, 'utf-8'))
  } catch {
    manifest = {}
  }
  return manifest!
}

/** Za /assets/... ili /images/... vraća WebP kopiju i dimenzije, ako postoje. */
export function optimizedImage(src: string): SlikaInfo {
  const m = src.match(/^\/((?:assets|images)\/[^?#]+)/)
  if (!m) return { src }
  let key: string
  try {
    key = decodeURIComponent(m[1])
  } catch {
    return { src }
  }
  return loadManifest()[key] ?? { src }
}

export function optimizedSrc(src: string): string
export function optimizedSrc(src: string | null | undefined): string | null
export function optimizedSrc(src: string | null | undefined): string | null {
  return src ? optimizedImage(src).src : null
}

/**
 * Prepravlja <img> tagove u HTML-u iz markdown-a: WebP kopija, width/height
 * (bez pomeranja stranice) i lazy loading (slike u tekstu nisu na vrhu).
 */
export function optimizeImgTags(html: string): string {
  return html.replace(/<img\b([^>]*?)\s*\/?>/g, (tag, attrs: string) => {
    const srcMatch = attrs.match(/\ssrc="([^"]+)"/)
    if (!srcMatch) return tag
    const info = optimizedImage(srcMatch[1])
    let next = attrs.replace(srcMatch[0], ` src="${info.src}"`)
    if (info.width && info.height && !/\swidth=/.test(next)) {
      next += ` width="${info.width}" height="${info.height}"`
    }
    if (!/\sloading=/.test(next)) next += ' loading="lazy"'
    if (!/\sdecoding=/.test(next)) next += ' decoding="async"'
    return `<img${next} />`
  })
}
