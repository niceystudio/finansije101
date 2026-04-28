import fs from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Tag } from './Tag'
import { getBlogPost, type BlogTema } from '@/lib/blog'
import { preprocessBlogContent, renderMarkdown } from '@/lib/markdown'

function heroExists(heroPath: string | null): boolean {
  if (!heroPath) return false
  const relativePath = heroPath.replace(/^\/+/, '')
  return fs.existsSync(path.join(process.cwd(), 'public', relativePath))
}

interface Props {
  tema: BlogTema
  hubLabel: string
  hubHref: string
  slug: string
}

export async function BlogPostPage({ tema, hubLabel, hubHref, slug }: Props) {
  const post = getBlogPost(tema, slug)
  if (!post) notFound()

  const preprocessed = preprocessBlogContent(post.rawContent)
  const html = await renderMarkdown(preprocessed)
  const showHero = heroExists(post.heroImage)

  return (
    <main>
      {/* Article meta */}
      <div style={{ padding: '40px 24px 0' }}>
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
        <div style={{ padding: '24px 24px 0' }}>
          <div style={{ maxWidth: '760px', margin: '0 auto' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.heroImage!}
              alt={post.title}
              style={{ width: '100%', borderRadius: 'var(--radius)', display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* Article content */}
      <article style={{ padding: '32px 24px 80px' }}>
        <div
          className="prose"
          style={{ maxWidth: '760px', margin: '0 auto' }}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* Disclaimer */}
        <div
          style={{
            maxWidth: '760px',
            margin: '48px auto 0',
            padding: '14px 18px',
            background: 'var(--bg-light)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            color: 'var(--text-muted)',
            lineHeight: 1.6,
          }}
        >
          Sadržaj je informativnog karaktera i ne predstavlja finansijski savet.
        </div>
      </article>
    </main>
  )
}
