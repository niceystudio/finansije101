import { JsonLd, breadcrumbSchema } from '@/components/JsonLd'
import Link from 'next/link'
import { getVesti, formatDate } from '@/lib/hronika'
import { Tag } from '@/components/Tag'
import { EditorialSectionHeader } from '@/components/EditorialSectionHeader'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Finansijska hronika: vesti o kamatama, inflaciji i tržištu',
  description: 'Kratki dnevni pregled finansijskih vesti iz Srbije i sveta: kamatne stope, inflacija, kursevi i tržišna kretanja.',
  path: '/hronika',
})


export default function HronikaPage() {
  const vesti = getVesti()

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Početna', path: '/' },
          { name: 'Finansijska hronika', path: '/hronika' },
        ])}
      />
      <section
        style={{
          background: 'var(--surface-card)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '72px 24px 60px',
        }}
      >
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <EditorialSectionHeader
            as="h1"
            kicker="Finansijska hronika"
            title="Najnovije vesti iz sveta finansija"
            maxWidth="640px"
          />
          <p
            style={{
              fontSize: '16px',
              color: 'var(--text-secondary)',
              lineHeight: 1.75,
              maxWidth: '640px',
              marginBottom: 0,
            }}
          >
            Kratke i aktuelne vesti iz sveta finansija, berzi i ekonomije.
          </p>
        </div>
      </section>

      <section style={{ padding: '56px 24px 88px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          {vesti.length === 0 ? (
            <p style={{ fontSize: '15px', color: 'var(--text-muted)' }}>Još nema vesti.</p>
          ) : (
            <div
              style={{
                background: 'var(--surface-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              {vesti.map((vest, i) => (
                <Link
                  key={vest.slug}
                  href={`/hronika/${vest.slug}`}
                  className="feed-item"
                  style={{
                    display: 'block',
                    padding: '28px 28px 26px',
                    borderBottom: i < vesti.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    textDecoration: 'none',
                    transition: 'background var(--transition-base)',
                  }}
                >
                  <div style={{ marginBottom: '12px' }}>
                    <Tag tema={vest.tag} />
                  </div>
                  <h2
                    style={{
                      fontSize: 'clamp(24px, 3vw, 28px)',
                      lineHeight: 1.16,
                      letterSpacing: '-0.02em',
                      marginBottom: '12px',
                      transition: 'color var(--transition-base)',
                    }}
                  >
                    {vest.title}
                  </h2>
                  {vest.opis ? (
                    <p
                      style={{
                        fontSize: '15px',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.72,
                        marginBottom: '14px',
                      }}
                    >
                      {vest.opis}
                    </p>
                  ) : null}
                  <p className="micro-label" style={{ marginBottom: 0 }}>
                    {formatDate(vest.date)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
