'use client'

import Link from 'next/link'

interface Props {
  href: string
  title: string
  description: string
  eyebrow?: string
}

export function EditorialPanelLink({ href, title, description, eyebrow }: Props) {
  return (
    <Link
      href={href}
      className="card card-interactive"
      style={{
        display: 'block',
        padding: '18px 18px 16px',
        textDecoration: 'none',
      }}
    >
      {eyebrow ? (
        <p className="micro-label" style={{ marginBottom: '10px' }}>
          {eyebrow}
        </p>
      ) : null}
      <p
        style={{
          fontSize: '15px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '4px',
          lineHeight: 1.35,
        }}
      >
        {title}
      </p>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 0 }}>
        {description}
      </p>
    </Link>
  )
}
