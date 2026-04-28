import Link from 'next/link'
import NekretninaHero from './NekretninaHero'
import { getBlogPosts } from '@/lib/blog'
import type { BlogPost } from '@/lib/blog'

export const metadata = {
  title: 'Nekretnine | Finansije101',
  description:
    'Kupovina, izdavanje ili kirija: izračunajte šta se isplati za vašu situaciju.',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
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
        alignSelf: 'start',
      }}
    >
      <p style={{ ...microLabel, color: 'var(--blue-dark)', marginBottom: '14px' }}>Kalkulator</p>
      <p
        style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: '22px',
          fontWeight: 400,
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
            href={`/nekretnine/${post.slug}/`}
            className="blog-lista-item"
            style={{ borderTop: i > 0 ? '1px solid rgba(37,39,40,0.08)' : 'none' }}
          >
            <span
              className="blog-lista-naslov"
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '17px',
                fontWeight: 400,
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
      <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(37,39,40,0.08)' }}>
        <Link
          href={sviHref}
          className="link-underline"
          style={{ fontSize: '14px', fontWeight: 500, color: 'var(--blue-dark)', textDecoration: 'none' }}
        >
          {sviLabel}
        </Link>
      </div>
    </div>
  )
}

function Divider() {
  return <hr style={{ border: 'none', borderTop: '1px solid rgba(37,39,40,0.10)', margin: '56px 0' }} />
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const KUPOVINA_SLUGS = ['isplativost-nekretnina', 'stan-na-kredit-investicija']
const IZDAVANJE_SLUGS = ['prinos-izdavanje-stana', 'nekretnine-vs-etf']
const KIRIJA_SLUGS = ['stan-ili-kirija']

export default function NekretninaHub() {
  const allPosts = getBlogPosts('nekretnine')
  const kupovina = allPosts.filter((p) => KUPOVINA_SLUGS.includes(p.slug))
  const izdavanje = allPosts.filter((p) => IZDAVANJE_SLUGS.includes(p.slug))
  const kirija = allPosts.filter((p) => KIRIJA_SLUGS.includes(p.slug))

  return (
    <main>
      <NekretninaHero />

      <section style={{ padding: '56px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* ── 01 / KUPOVINA I KREDIT ── */}
          <div id="kupovina-i-kredit">
            <KategorijaHeader
              broj="01 / KUPOVINA I KREDIT"
              naziv="Kupovina i kredit"
              opis="Stambeni kredit, učešće i ukupna cena kupovine nekretnine."
            />
            <div className="kategorija-2kol">
              <KalkulatorKartica
                href="/kalkulatori/stambeni-kredit/"
                naziv="Kalkulator stambenog kredita"
                opis="Izračunaj mesečnu ratu, ukupnu kamatu i pravu cenu stambenog kredita."
              />
              <BlogLista
                posts={kupovina}
                sviHref="/blog/?tab=nekretnine"
                sviLabel="Svi tekstovi o nekretninama →"
              />
            </div>
          </div>

          <Divider />

          {/* ── 02 / KIRIJA ILI KUPOVINA ── */}
          <div id="kirija-ili-kupovina">
            <KategorijaHeader
              broj="02 / KIRIJA ILI KUPOVINA"
              naziv="Kirija ili kupovina"
              opis="Detaljan proračun: kada je kupovina bolja opcija, a kada iznajmljivanje."
            />
            <div className="kategorija-2kol">
              <KalkulatorKartica
                href="/kalkulatori/iznajmljivanje-vs-kupovina/"
                naziv="Kalkulator iznajmljivanje vs kupovina"
                opis="Uporedi ukupne troškove kirije i kupovine za tvoju situaciju i pronađi breakeven tačku."
              />
              <BlogLista
                posts={kirija}
                sviHref="/blog/?tab=nekretnine"
                sviLabel="Svi tekstovi o kiriji vs kupovini →"
              />
            </div>
          </div>

          <Divider />

          {/* ── 03 / IZDAVANJE ── */}
          <div id="izdavanje">
            <KategorijaHeader
              broj="03 / IZDAVANJE"
              naziv="Izdavanje"
              opis="Koliko zaista zarađujete od iznajmljivanja i da li se isplati."
            />
            <BlogLista
              posts={izdavanje}
              sviHref="/blog/?tab=nekretnine"
              sviLabel="Svi tekstovi o izdavanju →"
            />
          </div>

        </div>
      </section>
    </main>
  )
}
