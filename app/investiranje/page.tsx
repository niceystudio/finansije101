import { JsonLd, breadcrumbSchema } from '@/components/JsonLd'
import Link from 'next/link'
import HeroKartice from './HeroTabs'
import { getBlogPosts } from '@/lib/blog'
import type { BlogPost } from '@/lib/blog'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Investiranje',
  description: 'Naučite kako da uložite i sačuvate vrednost svog novca: od oročene štednje do ETF fondova i bitcoina.',
  path: '/investiranje',
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
}

function KategorijaHeader({ broj, naziv, opis }: { broj: string; naziv: string; opis: string }) {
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
          {broj}
        </span>
      </div>
      <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '560px' }}>
        {opis}
      </p>
    </div>
  )
}

function KalkulatorKartica({
  href,
  naziv,
  opis,
}: {
  href: string
  naziv: string
  opis: string
}) {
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
        alignSelf: 'start',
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
        style={{
          fontSize: '14px',
          fontWeight: 500,
          color: 'var(--blue-dark)',
        }}
      >
        Otvori kalkulator →
      </span>
    </Link>
  )
}

function BlogLista({
  posts,
  sviHref,
  sviLabel,
}: {
  posts: BlogPost[]
  sviHref: string
  sviLabel: string
}) {
  if (posts.length === 0) return null
  const visible = posts.slice(0, 4)
  return (
    <div>
      <div>
        {visible.map((post, i) => (
          <Link
            key={post.slug}
            href={`/investiranje/${post.slug}`}
            className="blog-lista-item"
            style={{
              borderTop: i > 0 ? '1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)' : 'none',
            }}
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
      </div>
      <div style={{ paddingTop: '16px', borderTop: '1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)' }}>
        <Link
          href={sviHref}
          className="link-underline"
          style={{
            fontSize: '14px',
            fontWeight: 500,
            color: 'var(--blue-dark)',
            textDecoration: 'none',
          }}
        >
          {sviLabel}
        </Link>
      </div>
    </div>
  )
}

function Divider() {
  return <hr style={{ border: 'none', borderTop: '1px solid color-mix(in srgb, var(--text-primary) 10%, transparent)', margin: '56px 0' }} />
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InvestiranjeHub() {
  const allPosts = getBlogPosts('investiranje')
  const etfPosts = allPosts.filter((p) => p.subtema === 'ETF')
  const bitcoinPosts = allPosts.filter((p) => p.subtema === 'Bitcoin')
  const stednjaPosts = allPosts.filter((p) => p.subtema === 'Štednja u banci')

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Početna', path: '/' },
          { name: 'Investiranje', path: '/investiranje' },
        ])}
      />
      <HeroKartice />

      <section style={{ padding: '56px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* ── 01 / ETF ── */}
          <div id="etf">
            <KategorijaHeader
              broj="01 / ETF"
              naziv="ETF"
              opis="Ulaganje u globalne fondove kojima trgujete na berzi: jednostavan način da diversifikujete svoj novac."
            />
            <div className="kategorija-2kol">
              <KalkulatorKartica
                href="/kalkulatori/investiranje"
                naziv="Investicioni kalkulator"
                opis="Izračunaj kako raste tvoje ulaganje uz složeni kamatni račun."
              />
              <BlogLista
                posts={etfPosts}
                sviHref="/blog/?tab=investiranje"
                sviLabel="Svi tekstovi o ETF-u →"
              />
            </div>
          </div>

          <Divider />

          {/* ── 02 / BITCOIN ── */}
          <div id="bitcoin">
            <KategorijaHeader
              broj="02 / BITCOIN"
              naziv="Bitcoin"
              opis="Digitalna valuta koja je za 15 godina postala globalna investiciona klasa."
            />
            <BlogLista
              posts={bitcoinPosts}
              sviHref="/blog/?tab=investiranje"
              sviLabel="Svi tekstovi o Bitcoinu →"
            />
          </div>

          <Divider />

          {/* ── 03 / ŠTEDNJA ── */}
          <div id="stednja-u-banci">
            <KategorijaHeader
              broj="03 / ŠTEDNJA"
              naziv="Štednja u banci"
              opis="Najsigurnija opcija za čuvanje novca: oročeni depoziti, kamatne stope i šta možete da očekujete."
            />
            <div className="kategorija-2kol">
              <KalkulatorKartica
                href="/kalkulatori/orocena-stednja"
                naziv="Kalkulator oročene štednje"
                opis="Izračunaj kamate i konačan iznos na oročeni depozit."
              />
              <BlogLista
                posts={stednjaPosts}
                sviHref="/blog/?tab=investiranje"
                sviLabel="Svi tekstovi o štednji →"
              />
            </div>
          </div>

        </div>
      </section>
    </main>
  )
}
