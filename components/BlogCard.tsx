import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import { optimizedSrc } from '@/lib/slike'
import { Tag } from './Tag'
import type { BlogPost } from '@/lib/blog'

export function heroExists(heroPath: string | null): boolean {
  if (!heroPath) return false
  const relativePath = decodeURIComponent(heroPath.replace(/^\/+/, ''))
  return fs.existsSync(path.join(process.cwd(), 'public', relativePath))
}

interface Props {
  post: BlogPost
  href: string
}

export function BlogCard({ post, href }: Props) {
  const showHero = heroExists(post.heroImage)

  return (
    <Link
      href={href}
      className="card card-interactive blog-card"
      style={{
        display: 'block',
        overflow: 'hidden',
        textDecoration: 'none',
      }}
    >
      {/* Image or placeholder */}
      {showHero ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={optimizedSrc(post.heroImage!)}
          alt={post.title}
          loading="lazy"
          decoding="async"
          style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            paddingBottom: '56.25%',
            background: 'var(--surface-inset)',
          }}
        />
      )}

      <div style={{ padding: '22px' }}>
        <div style={{ marginBottom: '10px' }}>
          <Tag tema={post.tag} />
        </div>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '20px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            lineHeight: 1.3,
            marginBottom: '10px',
          }}
        >
          {post.title}
        </h3>
        {post.opis && (
          <p
            style={{
              fontSize: '15px',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              marginBottom: '18px',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {post.opis}
          </p>
        )}
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {post.readTime} min čitanja
        </p>
      </div>
    </Link>
  )
}
