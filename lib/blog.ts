import fs from 'fs'
import path from 'path'
import type { TagTema } from '@/components/Tag'
import blogDates from '@/data/blog-dates.json'

const BLOG_DIR = path.join(process.cwd(), 'Content', '1 - Blog')

export type BlogTema = 'investiranje' | 'inflacija' | 'nekretnine' | 'porezi'

export interface BlogPost {
  slug: string
  title: string
  tema: BlogTema
  subtema: string | null
  tag: TagTema
  opis: string
  /** Naslov i opis za pretraživače iz "## SEO blok" (Page Title, Meta Description), ako postoje. */
  seoNaslov: string | null
  seoOpis: string | null
  heroImage: string | null
  readTime: number
  /** Datum objave i poslednje izmene (YYYY-MM-DD), iz data/blog-dates.json. */
  published: string | null
  modified: string | null
}

export interface BlogPostWithContent extends BlogPost {
  rawContent: string
}

const TEMA_LABEL: Record<BlogTema, string> = {
  investiranje: 'Investiranje',
  inflacija: 'Inflacija i penzije',
  nekretnine: 'Nekretnine',
  porezi: 'Porezi i troškovi',
}
export { TEMA_LABEL }

function resolveTag(tema: BlogTema, subtema: string | null, slug: string): TagTema {
  if (tema === 'nekretnine') return 'Nekretnine'
  if (tema === 'porezi') return 'Porezi i troškovi'
  if (tema === 'inflacija') {
    if (slug.includes('penzij') || slug === 'treci-stub' || slug.includes('koliko-novca')) return 'Penzija'
    return 'Inflacija'
  }
  if (subtema === 'Bitcoin') return 'Bitcoin'
  return 'Investiranje'
}

function hasEtfTitleKeyword(title: string): boolean {
  const normalizedTitle = title.toLocaleLowerCase('sr')
  return normalizedTitle.includes('etf') || normalizedTitle.includes('fond')
}

function resolveInvestingTag(title: string, subtema: string | null): TagTema {
  if (subtema === 'Bitcoin') return 'Bitcoin'
  if (subtema === 'ETF') return 'ETF'
  if (hasEtfTitleKeyword(title)) return 'ETF'
  return 'Investiranje'
}

function extractTitle(raw: string): string {
  const m = raw.match(/^#\s+(.+)$/m)
  return m ? m[1].trim() : ''
}

function extractOpis(raw: string): string {
  const m = raw.match(/^>\s+(.+)$/m)
  return m ? m[1].trim() : ''
}

function seoPolje(raw: string, polje: string): string | null {
  const blok = raw.match(/^##\s+SEO blok[\s\S]*$/m)
  if (!blok) return null
  const m = blok[0].match(new RegExp(`^\\*\\*${polje}:\\*\\*\\s*(.+)$`, 'm'))
  return m ? m[1].trim() : null
}

function assetExists(assetPath: string | null): assetPath is string {
  if (!assetPath) return false
  // /api/assets/filename → check Content/assets/
  const apiMatch = assetPath.match(/^\/api\/assets\/(.+)$/)
  if (apiMatch) {
    const filename = decodeURIComponent(apiMatch[1])
    return fs.existsSync(path.join(process.cwd(), 'Content', 'assets', filename))
  }
  // Legacy /assets/ paths → check public/
  const relativePath = decodeURIComponent(assetPath.replace(/^\/+/, ''))
  return fs.existsSync(path.join(process.cwd(), 'public', relativePath))
}

export function extractDeclaredHeroImage(raw: string): string | null {
  const m = raw.match(/<!-- DEV:.*?Putanja:\s*([^\s>]+)\s*-->/)
  return m ? m[1] : null
}

function extractFirstInlineImage(raw: string): string | null {
  const candidates: Array<{ index: number; src: string }> = []

  const htmlImg = /<img[^>]+src="([^"]+)"/gi
  for (const match of raw.matchAll(htmlImg)) {
    candidates.push({ index: match.index ?? Number.MAX_SAFE_INTEGER, src: match[1] })
  }

  const linkedObsidian = /\[!\[\[([^\]]+)\]\]\]\([^)]+\)/g
  for (const match of raw.matchAll(linkedObsidian)) {
    const trimmed = match[1].trim()
    const encoded = trimmed.split('/').map(encodeURIComponent).join('/')
    candidates.push({
      index: match.index ?? Number.MAX_SAFE_INTEGER,
      src: `/assets/${encoded}`,
    })
  }

  const obsidianImg = /!\[\[([^\]]+)\]\]/g
  for (const match of raw.matchAll(obsidianImg)) {
    const isLinkedObsidian = raw.slice(Math.max(0, (match.index ?? 0) - 2), match.index) === '[!'
    if (isLinkedObsidian) continue

    const trimmed = match[1].trim()
    const encoded = trimmed.split('/').map(encodeURIComponent).join('/')
    candidates.push({
      index: match.index ?? Number.MAX_SAFE_INTEGER,
      src: `/assets/${encoded}`,
    })
  }

  const markdownImg = /!\[[^\]]*]\(([^)]+)\)/g
  for (const match of raw.matchAll(markdownImg)) {
    candidates.push({ index: match.index ?? Number.MAX_SAFE_INTEGER, src: match[1] })
  }

  candidates.sort((a, b) => a.index - b.index)
  return candidates[0]?.src ?? null
}

export function extractHeroImage(raw: string): string | null {
  const inlineHero = extractFirstInlineImage(raw)
  if (assetExists(inlineHero)) return inlineHero

  // Najavljena slika koja ne postoji se preskače, da kartica ne prikaže
  // polomljenu sliku nego zamenski prikaz.
  const declaredHero = extractDeclaredHeroImage(raw)
  return assetExists(declaredHero) ? declaredHero : null
}

const DATES = blogDates as Record<string, { published: string; modified: string }>

function postDates(tema: BlogTema, slug: string) {
  const d = DATES[`${tema}/${slug}`]
  return { published: d?.published ?? null, modified: d?.modified ?? null }
}

function estimateReadTime(raw: string): number {
  const words = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^##\s+SEO blok[\s\S]*$/m, '')
    .replace(/[#*`[\]>|]/g, '')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

interface FileEntry {
  slug: string
  filePath: string
  subtema: string | null
}

function collectFiles(dir: string, subtema: string | null): FileEntry[] {
  if (!fs.existsSync(dir)) return []
  const result: FileEntry[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      result.push(...collectFiles(full, entry.name))
    } else if (entry.name.endsWith('.md')) {
      result.push({ slug: path.basename(entry.name, '.md'), filePath: full, subtema })
    }
  }
  return result
}

export function getBlogPosts(tema?: BlogTema): BlogPost[] {
  const temas: BlogTema[] = tema ? [tema] : ['investiranje', 'inflacija', 'nekretnine', 'porezi']
  const all: BlogPost[] = []
  for (const t of temas) {
    for (const { slug, filePath, subtema } of collectFiles(path.join(BLOG_DIR, t), null)) {
      const raw = fs.readFileSync(filePath, 'utf-8')
      const title = extractTitle(raw)
      all.push({
        slug,
        title,
        tema: t,
        subtema,
        tag: t === 'investiranje' ? resolveInvestingTag(title, subtema) : resolveTag(t, subtema, slug),
        opis: extractOpis(raw),
        seoNaslov: seoPolje(raw, 'Page Title'),
        seoOpis: seoPolje(raw, 'Meta Description'),
        heroImage: extractHeroImage(raw),
        readTime: estimateReadTime(raw),
        ...postDates(t, slug),
      })
    }
  }
  return all
}

/**
 * Tekstovi iz svih tema, od najnovijeg po datumu objave (svi, ili prvih `broj`). Tekst koji još nema datum
 * u data/blog-dates.json tek je dodat, pa ide na početak.
 */
export function getNajnovijiBlogPosts(broj?: number): BlogPost[] {
  const datum = (post: BlogPost) => post.published ?? '9999-12-31'
  return getBlogPosts()
    .sort((a, b) => datum(b).localeCompare(datum(a)))
    .slice(0, broj)
}

export function getBlogPost(tema: BlogTema, slug: string): BlogPostWithContent | null {
  const files = collectFiles(path.join(BLOG_DIR, tema), null)
  const found = files.find((f) => f.slug === slug)
  if (!found) return null
  const raw = fs.readFileSync(found.filePath, 'utf-8')
  const title = extractTitle(raw)
  return {
    slug,
    title,
    tema,
    subtema: found.subtema,
    tag: tema === 'investiranje' ? resolveInvestingTag(title, found.subtema) : resolveTag(tema, found.subtema, slug),
    opis: extractOpis(raw),
    seoNaslov: seoPolje(raw, 'Page Title'),
    seoOpis: seoPolje(raw, 'Meta Description'),
    heroImage: extractHeroImage(raw),
    readTime: estimateReadTime(raw),
    ...postDates(tema, slug),
    rawContent: raw,
  }
}

/**
 * Pitanja i odgovori iz odeljka "## Česta pitanja..." za FAQPage schema.
 * Pitanje je ili podnaslov (### Pitanje?) ili podebljan red (**Pitanje?**),
 * a odgovor je tekst do sledećeg pitanja.
 */
export function extractFaq(raw: string): { question: string; answer: string }[] {
  const section = raw.match(/^##\s+Česta pitanja[^\n]*\n([\s\S]*?)(?=^##\s|^---\s*$|$(?![\s\S]))/m)
  if (!section) return []
  const items: { question: string; answer: string }[] = []
  let current: { question: string; lines: string[] } | null = null
  const flush = () => {
    if (!current) return
    const answer = current.lines
      .join(' ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (answer) items.push({ question: current.question, answer })
  }
  for (const line of section[1].split('\n')) {
    const q = line.match(/^###\s+(.+?)\s*$/) ?? line.match(/^\*\*(.+\?)\*\*\s*$/)
    if (q) {
      flush()
      current = { question: q[1].replace(/[*_`]/g, '').trim(), lines: [] }
    } else if (current && line.trim()) {
      current.lines.push(line.trim())
    }
  }
  flush()
  return items
}
