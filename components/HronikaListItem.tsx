'use client'

import Link from 'next/link'
import { Tag, type TagTema } from './Tag'

interface Props {
  tag: TagTema
  naslov: string
  datum: string
  href: string
  hasBorder: boolean
}

export function HronikaListItem({ tag, naslov, datum, href, hasBorder }: Props) {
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
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(184,150,98,0.05)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '18px' }}>
        <div>
          <Tag tema={tag} />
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
        <span
          className="micro-label"
          style={{ whiteSpace: 'nowrap', marginTop: '2px', flexShrink: 0 }}
        >
          {datum}
        </span>
      </div>
    </Link>
  )
}
