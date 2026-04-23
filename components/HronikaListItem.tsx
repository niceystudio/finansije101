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
      style={{
        display: 'block',
        padding: '18px 24px',
        textDecoration: 'none',
        borderBottom: hasBorder ? '1px solid rgba(37,39,40,0.07)' : 'none',
        transition: 'background 0.2s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(37,39,40,0.02)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
        <div>
          <Tag tema={tag} />
          <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginTop: '8px', lineHeight: 1.4 }}>
            {naslov}
          </p>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', marginTop: '2px' }}>
          {datum}
        </span>
      </div>
    </Link>
  )
}
