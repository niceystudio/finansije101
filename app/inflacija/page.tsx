import { JsonLd, breadcrumbSchema } from '@/components/JsonLd'
import Link from 'next/link'
import InflacijaHero from './InflacijaHero'
import { getBlogPosts } from '@/lib/blog'
import type { BlogPost } from '@/lib/blog'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Inflacija i penzija',
  description: 'Naučite šta je inflacija, kako utiče na vašu penziju, i kako da zaštitite vrednost svog novca.',
  path: '/inflacija',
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
            href={`/inflacija/${post.slug}`}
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

export default function InflacijaHub() {
  const allPosts = getBlogPosts('inflacija')
  const inflacijaPosts = allPosts.filter((p) => p.tag === 'Inflacija')
  const penzijaPosts = allPosts.filter((p) => p.tag === 'Penzija')

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Početna', path: '/' },
          { name: 'Inflacija i penzije', path: '/inflacija' },
        ])}
      />
      <InflacijaHero />

      <section style={{ padding: '56px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* ── 01 / INFLACIJA ── */}
          <div id="inflacija">
            <KategorijaHeader
              broj="01 / INFLACIJA"
              naziv="Inflacija"
              opis="Šta je inflacija, kako se meri i zašto stalno čujete da novac gubi vrednost."
            />
            <div className="kategorija-2kol">
              <KalkulatorKartica
                href="/kalkulatori/inflacija"
                naziv="Kalkulator inflacije"
                opis="Izračunaj koliko je vrednost novca opala tokom vremena i koliko bi nešto koštalo danas."
              />
              <BlogLista
                posts={inflacijaPosts}
                sviHref="/blog/?tab=inflacija"
                sviLabel="Svi tekstovi o inflaciji →"
              />
            </div>
          </div>

          <Divider />

          {/* ── 02 / PENZIJA ── */}
          <div id="penzija">
            <KategorijaHeader
              broj="02 / PENZIJA"
              naziv="Penzija"
              opis="Kako funkcioniše penzijski sistem u Srbiji, kolika je zamenska stopa i kako se pripremiti za starost."
            />
            <div className="kategorija-2kol">
              <KalkulatorKartica
                href="/kalkulatori/penzija"
                naziv="Kalkulator penzije"
                opis="Proceni kolika će biti tvoja penzija i koliko treba da štediš za dostojnu starost."
              />
              <BlogLista
                posts={penzijaPosts}
                sviHref="/blog/?tab=inflacija"
                sviLabel="Svi tekstovi o penziji →"
              />
            </div>
          </div>

        </div>
      </section>
    </main>
  )
}
