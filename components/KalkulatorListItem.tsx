'use client'

import Link from 'next/link'

interface Props {
  naslov: string
  opis: string
  href: string
}

export function KalkulatorListItem({ naslov, opis, href }: Props) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        padding: '16px',
        borderRadius: 'var(--radius-sm)',
        border: '1.5px solid rgba(37,39,40,0.08)',
        textDecoration: 'none',
        transition: 'border-color 0.2s, background 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--blue-primary)'
        e.currentTarget.style.background = 'rgba(108,158,171,0.04)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(37,39,40,0.08)'
        e.currentTarget.style.background = 'transparent'
      }}
    >
      <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '3px' }}>
        {naslov}
      </p>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
        {opis}
      </p>
    </Link>
  )
}
