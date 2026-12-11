import { JsonLd, breadcrumbSchema } from '@/components/JsonLd'
import Link from 'next/link'
import NekretninaHero from './NekretninaHero'
import { getBlogPosts } from '@/lib/blog'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Nekretnine',
  description: 'Kupovina, izdavanje ili kirija: izračunajte šta se isplati za vašu situaciju.',
  path: '/nekretnine',
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
}

function SekcijaHeader({ label, naziv, opis }: { label: string; naziv: string; opis: string }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
        <h2
          style={{
            fontSize: 'clamp(22px, 3vw, 28px)',
            fontWeight: 400,
            color: 'var(--text-primary)',
            lineHeight: 1.25,
          }}
        >
          {naziv}
        </h2>
        <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', flexShrink: 0 }}>
          {label}
        </span>
      </div>
      {opis && (
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '560px' }}>
          {opis}
        </p>
      )}
    </div>
  )
}

function KalkulatorKartica({ href, naziv, opis }: { href: string; naziv: string; opis: string }) {
  return (
    <Link
      href={href}
      className="kalk-kartica"
      style={{
        background: 'var(--beige-light)',
        borderLeft: '3px solid var(--beige)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-sm)',
        padding: '24px',
        height: '100%',
      }}
    >
      <p style={{ ...microLabel, color: 'var(--blue-dark)', marginBottom: '14px' }}>Kalkulator</p>
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          lineHeight: 1.25,
          marginBottom: '10px',
        }}
      >
        {naziv}
      </p>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
        {opis}
      </p>
      <span
        className="kalk-link-text"
        style={{ fontSize: '14px', fontWeight: 500, color: 'var(--blue-dark)' }}
      >
        Otvori kalkulator →
      </span>
    </Link>
  )
}

function Divider() {
  return <hr style={{ border: 'none', borderTop: '1px solid color-mix(in srgb, var(--text-primary) 10%, transparent)', margin: '56px 0' }} />
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NekretninaHub() {
  const posts = getBlogPosts('nekretnine')

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Početna', path: '/' },
          { name: 'Nekretnine', path: '/nekretnine' },
        ])}
      />
      <NekretninaHero />

      <section style={{ padding: '56px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* ── KALKULATORI ── */}
          <div id="kalkulatori">
            <SekcijaHeader
              label="ALATI"
              naziv="Kalkulatori"
              opis="Izračunajte mesečnu ratu, ukupnu kamatu i kada se kupovina isplati više od kirije."
            />
            <div className="kategorija-2kol" style={{ alignItems: 'stretch' }}>
              <KalkulatorKartica
                href="/kalkulatori/stambeni-kredit"
                naziv="Kalkulator stambenog kredita"
                opis="Izračunaj mesečnu ratu, ukupnu kamatu i kompletan plan otplate."
              />
              <KalkulatorKartica
                href="/kalkulatori/iznajmljivanje-vs-kupovina"
                naziv="Iznajmljivanje vs kupovina"
                opis="Uporedi finansijsku poziciju rentara i kupca kroz vreme i nađi breakeven tačku."
              />
            </div>
          </div>

          <Divider />

          {/* ── BLOG LISTA ── */}
          <div id="blog">
            <SekcijaHeader
              label="BLOG"
              naziv="Tekstovi o nekretninama"
              opis=""
            />
            {posts.length > 0 && (
              <div>
                {posts.map((post, i) => (
                  <Link
                    key={post.slug}
                    href={`/nekretnine/${post.slug}`}
                    className="blog-lista-item"
                    style={{ borderTop: i > 0 ? '1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)' : 'none' }}
                  >
                    <span
                      className="blog-lista-naslov"
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '17px',
                        fontWeight: 600,
                        lineHeight: 1.35,
                        flex: 1,
                      }}
                    >
                      {post.title}
                    </span>
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        flexShrink: 0,
                        whiteSpace: 'nowrap',
                        paddingTop: '3px',
                      }}
                    >
                      {post.readTime} min
                    </span>
                  </Link>
                ))}
                <div style={{ paddingTop: '16px', borderTop: '1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)' }}>
                  <Link
                    href="/blog/?tab=nekretnine"
                    className="link-underline"
                    style={{ fontSize: '14px', fontWeight: 500, color: 'var(--blue-dark)', textDecoration: 'none' }}
                  >
                    Svi tekstovi o nekretninama →
                  </Link>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

    </main>
  )
}
