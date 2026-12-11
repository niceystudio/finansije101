import fs from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import { optimizedImage } from '@/lib/slike'
import { Tag } from './Tag'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from './JsonLd'
import { extractDeclaredHeroImage, extractFaq, getBlogPost, TEMA_LABEL, type BlogTema } from '@/lib/blog'
import { preprocessBlogContent, renderMarkdown } from '@/lib/markdown'
import InflacijaKategorijeChart from './InflacijaKategorijeChart'

type ContentPart = { type: 'html'; content: string } | { type: 'chart'; id: string }

const CHART_COMPONENTS: Record<string, React.ComponentType> = {
  'inflacija-kategorije': InflacijaKategorijeChart,
}

function parseContentParts(html: string): ContentPart[] {
  const parts: ContentPart[] = []
  const regex = /<div data-chart="([\w-]+)" class="chart-placeholder"><\/div>/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(html)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'html', content: html.slice(lastIndex, match.index) })
    }
    parts.push({ type: 'chart', id: match[1] })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < html.length) {
    parts.push({ type: 'html', content: html.slice(lastIndex) })
  }

  return parts.length > 0 ? parts : [{ type: 'html', content: html }]
}

function heroExists(heroPath: string | null): boolean {
  if (!heroPath) return false
  const relativePath = decodeURIComponent(heroPath.replace(/^\/+/, ''))
  return fs.existsSync(path.join(process.cwd(), 'public', relativePath))
}

interface Props {
  tema: BlogTema
  slug: string
}

export async function BlogPostPage({ tema, slug }: Props) {
  const post = getBlogPost(tema, slug)
  if (!post) notFound()

  const preprocessed = preprocessBlogContent(post.rawContent)
  const html = await renderMarkdown(preprocessed)
  const declaredHeroImage = extractDeclaredHeroImage(post.rawContent)
  const showHero = heroExists(declaredHeroImage)
  const hero = showHero ? optimizedImage(declaredHeroImage!) : null

  const hubName = TEMA_LABEL[tema]
  const faq = extractFaq(post.rawContent)

  return (
    <main>
      <JsonLd
        data={[
          articleSchema({
            title: post.title,
            description: post.opis,
            path: `/${tema}/${slug}`,
            image: post.heroImage ?? `/${tema}/${slug}/opengraph-image`,
            readTime: post.readTime,
            datePublished: post.published,
            dateModified: post.modified,
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: hubName, path: `/${tema}` },
            { name: post.title, path: `/${tema}/${slug}` },
          ]),
          ...(faq.length > 0 ? [faqSchema(faq)] : []),
        ]}
      />

      {/* Article meta */}
      <div style={{ padding: '48px 24px 0' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Tag tema={post.tag} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {post.readTime} min čitanja
            </span>
          </div>
        </div>
      </div>

      {/* Hero image */}
      {showHero && (
        <div style={{ padding: '28px 24px 0' }}>
          <div style={{ maxWidth: '760px', margin: '0 auto' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hero!.src}
              alt={post.title}
              width={hero!.width}
              height={hero!.height}
              fetchPriority="high"
              style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius)', display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* Article content */}
      <article style={{ padding: '40px 24px 88px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>
          {parseContentParts(html).map((part, i) => {
            if (part.type === 'html') {
              return <div key={i} dangerouslySetInnerHTML={{ __html: part.content }} />
            }
            const ChartComp = CHART_COMPONENTS[part.id]
            return ChartComp ? <ChartComp key={i} /> : null
          })}
        </div>

        {/* Disclaimer */}
        <div
          style={{
            maxWidth: '760px',
            margin: '48px auto 0',
            padding: '16px 20px',
            background: 'var(--surface-inset)',
            borderLeft: '3px solid var(--brand-gold)',
            borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
            fontSize: '13px',
            color: 'var(--text-muted)',
            lineHeight: 1.7,
          }}
        >
          Sadržaj je informativnog karaktera i ne predstavlja finansijski savet.
        </div>
      </article>
    </main>
  )
}
