import Link from 'next/link'

interface Props {
  kicker?: string
  title: React.ReactNode
  link?: { href: string; label: string }
  align?: 'baseline' | 'end'
  maxWidth?: string
}

export function EditorialSectionHeader({
  kicker,
  title,
  link,
  align = 'baseline',
  maxWidth,
}: Props) {
  return (
    <div style={{ marginBottom: '40px' }}>
      {kicker ? (
        <p
          className="micro-label"
          style={{
            marginBottom: '12px',
            maxWidth,
          }}
        >
          {kicker}
        </p>
      ) : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: align,
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(28px, 3.2vw, 34px)',
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            marginBottom: 0,
            maxWidth,
          }}
        >
          {title}
        </h2>

        {link ? (
          <Link
            href={link.href}
            className="link-underline"
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--blue-dark)',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
            }}
          >
            {link.label}
          </Link>
        ) : null}
      </div>
    </div>
  )
}
