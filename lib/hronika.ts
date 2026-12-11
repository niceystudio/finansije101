import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { TagTema } from '@/components/Tag'

const CONTENT_DIR = path.join(process.cwd(), 'Content', '4 - Daily News')

export interface Vest {
  slug: string
  title: string
  date: string    // ISO: '2026-04-22'
  tags: string[]
  tag: TagTema    // primary display tag
  opis: string    // meta_description used as short description
  heroImage: string | null
  thumbnail: string | null // prva slika iz teksta vesti, za sličicu na početnoj
}

export interface VestWithContent extends Vest {
  content: string // raw markdown body (frontmatter stripped)
}

const TAG_MAP: Partial<Record<string, TagTema>> = {
  nekretnine: 'Nekretnine',
  penzija: 'Penzija',
  inflacija: 'Inflacija',
  bitcoin: 'Bitcoin',
  berza: 'Berza',
  investiranje: 'Investiranje',
  ekonomija: 'Ekonomija',
}

function resolveTag(tags: string[]): TagTema {
  for (const t of tags) {
    const mapped = TAG_MAP[t.toLowerCase()]
    if (mapped) return mapped
  }
  return 'Ekonomija'
}

function collectMdFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const result: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) result.push(...collectMdFiles(full))
    else if (entry.name.endsWith('.md')) result.push(full)
  }
  return result
}

function extractHeroImage(content: string): string | null {
  const match = content.match(/!\[\[([^\]]+)\]\]/)
  if (!match) return null
  const filename = match[1].trim()
  const publicPath = path.join(process.cwd(), 'public', 'images', filename)
  if (!fs.existsSync(publicPath)) return null
  const encoded = filename.split('/').map(encodeURIComponent).join('/')
  return `/images/${encoded}`
}

// Prva slika u tekstu: markdown ![alt](/assets/...) ili Obsidian ![[fajl]].
// Vraća javnu putanju samo ako fajl postoji u Content/assets ili public/assets.
function assetUrl(rel: string): string | null {
  const exists = ['Content', 'public'].some((root) =>
    fs.existsSync(path.join(process.cwd(), root, 'assets', rel))
  )
  if (!exists) return null
  return `/assets/${rel.split('/').map(encodeURIComponent).join('/')}`
}

// Sličica za početnu: polje `thumbnail` u frontmatter-u (mala isečena slika,
// npr. hronika/thumbs/x-thumb.jpg), a ako ga nema, prva slika iz teksta.
function resolveThumbnail(data: Record<string, unknown>, content: string): string | null {
  if (typeof data.thumbnail === 'string' && data.thumbnail.trim()) {
    const fromFrontmatter = assetUrl(data.thumbnail.trim().replace(/^\/?assets\//, ''))
    if (fromFrontmatter) return fromFrontmatter
  }
  return extractThumbnail(content)
}

function extractThumbnail(content: string): string | null {
  const match = content.match(/!\[[^\]]*\]\((\/assets\/[^)\s]+)\)|!\[\[([^\]]+)\]\]/)
  if (!match) return null
  const rel = match[1]
    ? decodeURIComponent(match[1].slice('/assets/'.length))
    : match[2].trim()
  return assetUrl(rel)
}

function parseVest(filePath: string): Vest | null {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(raw)
  if (!data.slug || !data.title || !data.date) return null
  const tags: string[] = Array.isArray(data.tags)
    ? data.tags.map(String)
    : data.tags ? [String(data.tags)] : []
  return {
    slug: String(data.slug),
    title: String(data.title),
    date: String(data.date),
    tags,
    tag: resolveTag(tags),
    opis: String(data.meta_description ?? ''),
    heroImage: extractHeroImage(content),
    thumbnail: resolveThumbnail(data, content),
  }
}

export function getVesti(): Vest[] {
  return collectMdFiles(CONTENT_DIR)
    .map(parseVest)
    .filter((v): v is Vest => v !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getVest(slug: string): VestWithContent | null {
  for (const filePath of collectMdFiles(CONTENT_DIR)) {
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    if (data.slug !== slug) continue
    const tags: string[] = Array.isArray(data.tags)
      ? data.tags.map(String)
      : data.tags ? [String(data.tags)] : []
    return {
      slug: String(data.slug),
      title: String(data.title),
      date: String(data.date),
      tags,
      tag: resolveTag(tags),
      opis: String(data.meta_description ?? ''),
      heroImage: extractHeroImage(content),
      thumbnail: resolveThumbnail(data, content),
      content,
    }
  }
  return null
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('sr-Latn-RS', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('sr-Latn-RS', {
    day: 'numeric',
    month: 'short',
  })
}
