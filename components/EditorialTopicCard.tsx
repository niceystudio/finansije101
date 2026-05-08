import Link from 'next/link'

interface Props {
  href: string
  eyebrow?: string
  title: string
  description: string
  accent: string
  featured?: boolean
}

export function EditorialTopicCard({
  href,
  eyebrow,
  title,
  description,
  accent,
  featured = false,
}: Props) {
  return (
    <Link
      href={href}
      className="card card-interactive"
      style={{
        display: 'block',
        padding: featured ? '36px' : '28px',
        textDecoration: 'none',
        borderLeft: `4px solid ${accent}`,
        background: featured ? 'var(--surface-paper)' : 'var(--surface-card)',
      }}
    >
      {eyebrow ? (
        <p className="micro-label" style={{ color: accent, marginBottom: '10px' }}>
          {eyebrow}
        </p>
      ) : null}
      <div
        style={{
          display: 'flex',
          alignItems: featured ? 'center' : 'flex-start',
          justifyContent: 'space-between',
          gap: '24px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h3
            style={{
              fontSize: featured ? '28px' : '22px',
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              marginBottom: '10px',
            }}
          >
            {title}
          </h3>
          <p
            style={{
              fontSize: featured ? '15px' : '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.65,
              marginBottom: 0,
              maxWidth: featured ? '540px' : undefined,
            }}
          >
            {description}
          </p>
        </div>
        {featured ? (
          <span style={{ fontSize: '22px', color: accent, flexShrink: 0 }}>→</span>
        ) : null}
      </div>
    </Link>
  )
}
