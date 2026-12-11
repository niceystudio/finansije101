'use client'

import Link from 'next/link'
import { Tag, type TagTema } from './Tag'

interface Props {
  tag: TagTema
  naslov: string
  datum: string
  href: string
  hasBorder: boolean
  thumbnail?: string | null
}

export function HronikaListItem({ tag, naslov, datum, href, hasBorder, thumbnail }: Props) {
  return (
    <Link
      href={href}
      className="feed-item"
      style={{
        display: 'block',
        padding: '20px 24px',
        textDecoration: 'none',
        borderBottom: hasBorder ? '1px solid var(--border-subtle)' : 'none',
        transition: 'background var(--transition-base)',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'color-mix(in srgb, var(--brand-gold-soft) 5%, transparent)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
        {thumbnail && (
          // Sličica je ukrasna: naslov pored nje već kaže o čemu je vest.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt=""
            width={64}
            height={64}
            loading="lazy"
            style={{
              width: '64px',
              height: '64px',
              objectFit: 'cover',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              flexShrink: 0,
            }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Datum stoji u redu sa tagom, da naslov dobije celu širinu pored sličice. */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <Tag tema={tag} />
            <span className="micro-label" style={{ whiteSpace: 'nowrap', marginTop: '2px' }}>
              {datum}
            </span>
          </div>
          <p
            style={{
              fontSize: '15px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginTop: '10px',
              lineHeight: 1.45,
              marginBottom: 0,
            }}
          >
            {naslov}
          </p>
        </div>
      </div>
    </Link>
  )
}
