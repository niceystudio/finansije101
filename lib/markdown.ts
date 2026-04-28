import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'

export function preprocessObsidian(content: string): string {
  return content
    .replace(/!\[\[([^\]]+)\]\]/g, (_m, filename) => {
      const trimmed = filename.trim()
      const encoded = trimmed.split('/').map(encodeURIComponent).join('/')
      return `<img src="/assets/${encoded}" alt="${trimmed}" />`
    })
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, _slug, label) => label ?? _slug)
}

export function preprocessBlogContent(raw: string): string {
  let content = raw

  // Strip SEO block and everything after
  content = content.replace(/\n## SEO blok[\s\S]*$/, '')

  // Strip HeroImage DEV comments (rendered separately as hero via heroImage field)
  content = content.replace(/<!--\s*DEV:\s*Ovde ubaciti <HeroImage[^>]*>[\s\S]*?-->/g, '')

  // Strip all remaining DEV comments
  content = content.replace(/<!--\s*DEV:[\s\S]*?-->/g, '')

  // Strip BLOCK marker comments (keep the content after them)
  content = content.replace(/<!--\s*BLOCK:[\s\S]*?-->/g, '')

  return preprocessObsidian(content).trim()
}

export async function renderMarkdown(content: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(content)
  return result.toString()
}
