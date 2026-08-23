import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'

export function preprocessObsidian(content: string): string {
  return content
    // Linked Obsidian images [![[filename]]](url) — must come before plain ![[...]]
    .replace(/\[!\[\[([^\]]+)\]\]\]\(([^)]+)\)/g, (_m, filename, url) => {
      const trimmed = filename.trim()
      const encoded = trimmed.split('/').map(encodeURIComponent).join('/')
      const href = url.replace(/https?:\/\/localhost:\d+/, '')
      return `<a href="${href}"><img src="/assets/${encoded}" alt="${trimmed}" /></a>`
    })
    // Plain Obsidian images ![[filename]]
    .replace(/!\[\[([^\]]+)\]\]/g, (_m, filename) => {
      const trimmed = filename.trim()
      const encoded = trimmed.split('/').map(encodeURIComponent).join('/')
      return `<img src="/assets/${encoded}" alt="${trimmed}" />`
    })
    // Strip Obsidian callout type lines (> [!Foto], > [!Note], etc.)
    .replace(/^>\s*\[![^\]]*\]\s*$/gm, '')
    // Wiki links [[slug|label]] or [[slug]]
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

  // Convert CHART markers to HTML placeholders before remark processes the content
  content = content.replace(/<!--\s*CHART:([\w-]+)\s*-->/g, '<div data-chart="$1" class="chart-placeholder"></div>')

  // Strip BLOCK marker comments (keep the content after them)
  content = content.replace(/<!--\s*BLOCK:[\s\S]*?-->/g, '')

  return preprocessObsidian(content).trim()
}

export async function renderMarkdown(content: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(content)
  return result
    .toString()
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
}
