import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import { Tag, type TagTema } from './Tag'
import type { BlogPost } from '@/lib/blog'

const TAG_BG: Record<TagTema, string> = {
  Investiranje: 'rgba(108,158,171,0.12)',
  Bitcoin: 'var(--orange-light)',
  Inflacija: 'var(--orange-light)',
  Penzija: 'var(--green-light)',
  Nekretnine: 'var(--beige-light)',
  Berza: 'rgba(108,158,171,0.12)',
  Ekonomija: 'rgba(37,39,40,0.06)',
}

function heroExists(heroPath: string | null): boolean {
  if (!heroPath) return false
  const relativePath = heroPath.replace(/^\/+/, '')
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
      className="card-hover blog-card"
      style={{
        display: 'block',
        background: 'var(--white)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
        textDecoration: 'none',
      }}
    >
      {/* Image or placeholder */}
      {showHero ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={post.heroImage!}
          alt={post.title}
          style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            paddingBottom: '56.25%',
            background: TAG_BG[post.tag],
          }}
        />
      )}

      <div style={{ padding: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <Tag tema={post.tag} />
        </div>
        <h3
          style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: '18px',
            fontWeight: 400,
            color: 'var(--text-primary)',
            lineHeight: 1.35,
            marginBottom: '8px',
          }}
        >
          {post.title}
        </h3>
        {post.opis && (
          <p
            style={{
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              marginBottom: '16px',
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
