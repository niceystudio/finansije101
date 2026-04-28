import Link from 'next/link'
import HeroTabs from './HeroTabs'
import { BlogCard } from '@/components/BlogCard'
import { getBlogPosts, type BlogPost } from '@/lib/blog'

export const metadata = {
  title: 'Investiranje | Finansije101',
  description:
    'Naučite kako da uložite i sačuvate vrednost svog novca: od oročene štednje do ETF fondova i bitcoina.',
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
    <div style={{ marginBottom: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <p style={microLabel}>{naziv}</p>
        <span style={microLabel}>{broj}</span>
      </div>
      <h2
        style={{
          fontSize: 'clamp(22px, 3vw, 28px)',
          fontWeight: 400,
          color: 'var(--text-primary)',
          marginBottom: '10px',
          lineHeight: 1.25,
        }}
      >
        {naziv}
      </h2>
      <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '560px' }}>
        {opis}
      </p>
    </div>
  )
}

function KalkulatorCard({ href, naziv }: { href: string; naziv: string }) {
  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '20px',
        padding: '18px 20px',
        background: 'var(--beige-light)',
        borderLeft: '3px solid var(--blue-primary)',
        borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
        textDecoration: 'none',
        transition: 'background 0.15s',
      }}
    >
      <div>
        <p style={{ ...microLabel, marginBottom: '4px' }}>Kalkulator</p>
        <p
          style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: '17px',
            fontWeight: 400,
            color: 'var(--text-primary)',
          }}
        >
          {naziv}
        </p>
      </div>
      <span style={{ fontSize: '18px', color: 'var(--blue-primary)', flexShrink: 0 }}>→</span>
    </Link>
  )
}

function Divider() {
  return <hr style={{ border: 'none', borderTop: '1px solid rgba(37,39,40,0.10)', margin: '56px 0' }} />
}

function BlogGrid({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null
  return (
    <div className="hub-blog-grid">
      {posts.map((post) => (
        <BlogCard key={post.slug} post={post} href={`/investiranje/${post.slug}/`} />
      ))}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InvestiranjeHub() {
  const allPosts = getBlogPosts('investiranje')
  const featuredPost = allPosts.find((p) => p.subtema === null)
  const etfPosts = allPosts.filter((p) => p.subtema === 'ETF')
  const bitcoinPosts = allPosts.filter((p) => p.subtema === 'Bitcoin')
  const stednjaPosts = allPosts.filter((p) => p.subtema === 'Štednja u banci')

  return (
    <main>
      {/* ── Hero sa tabovima ── */}
      <HeroTabs featuredPost={featuredPost} />

      {/* ── Kategorije ── */}
      <section style={{ padding: '56px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* 01 / ETF */}
          <div id="etf">
            <KategorijaHeader
              broj="01 / ETF"
              naziv="ETF"
              opis="Ulaganje u globalne fondove kojima trgujete na berzi: jednostavan način da diversifikujete svoj novac."
            />
            <BlogGrid posts={etfPosts} />
            <KalkulatorCard href="/kalkulatori/investiranje/" naziv="Investicioni kalkulator" />
          </div>

          <Divider />

          {/* 02 / BITCOIN */}
          <div id="bitcoin">
            <KategorijaHeader
              broj="02 / BITCOIN"
              naziv="Bitcoin"
              opis="Digitalna valuta koja je za 15 godina postala globalna investiciona klasa."
            />
            <BlogGrid posts={bitcoinPosts} />
          </div>

          <Divider />

          {/* 03 / ŠTEDNJA */}
          <div id="stednja-u-banci">
            <KategorijaHeader
              broj="03 / ŠTEDNJA"
              naziv="Štednja u banci"
              opis="Najsigurnija opcija za čuvanje novca: oročeni depoziti, kamatne stope i šta možete da očekujete."
            />
            <BlogGrid posts={stednjaPosts} />
            <KalkulatorCard href="/kalkulatori/orocena-stednja/" naziv="Kalkulator oročene štednje" />
          </div>

        </div>
      </section>
    </main>
  )
}
