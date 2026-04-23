import Link from 'next/link'
import { getVesti, formatDate } from '@/lib/hronika'
import { Tag } from '@/components/Tag'

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
}

export default function HronikaPage() {
  const vesti = getVesti()

  return (
    <main>
      {/* Header */}
      <section
        style={{
          background: 'var(--white)',
          borderBottom: '1px solid rgba(37,39,40,0.08)',
          padding: '64px 24px 56px',
        }}
      >
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <p style={{ ...microLabel, marginBottom: '12px' }}>Finansijska hronika</p>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 400,
              color: 'var(--text-primary)',
              lineHeight: 1.2,
              marginBottom: '16px',
            }}
          >
            Najnovije vesti iz sveta finansija
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Kratke i aktuelne vesti iz sveta finansija, berzi i ekonomije.
          </p>
        </div>
      </section>

      {/* Feed */}
      <section style={{ padding: '48px 24px 80px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          {vesti.length === 0 ? (
            <p style={{ fontSize: '15px', color: 'var(--text-muted)' }}>Još nema vesti.</p>
          ) : (
            vesti.map((vest, i) => (
              <Link
                key={vest.slug}
                href={`/hronika/${vest.slug}/`}
                className="feed-item"
                style={{
                  display: 'block',
                  padding: '28px 0',
                  borderBottom: i < vesti.length - 1 ? '1px solid rgba(37,39,40,0.08)' : 'none',
                  textDecoration: 'none',
                }}
              >
                <div style={{ marginBottom: '10px' }}>
                  <Tag tema={vest.tag} />
                </div>
                <h2
                  style={{
                    fontFamily: "'DM Serif Display', serif",
                    fontSize: '22px',
                    fontWeight: 400,
                    color: 'var(--text-primary)',
                    lineHeight: 1.35,
                    marginBottom: '10px',
                    transition: 'color 0.2s',
                  }}
                >
                  {vest.title}
                </h2>
                {vest.opis && (
                  <p
                    style={{
                      fontSize: '15px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.65,
                      marginBottom: '12px',
                    }}
                  >
                    {vest.opis}
                  </p>
                )}
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {formatDate(vest.date)}
                </p>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  )
}
