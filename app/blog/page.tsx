import Link from 'next/link'
import { getBlogPosts, type BlogTema } from '@/lib/blog'
import { BlogCard } from '@/components/BlogCard'

const TEME: { slug: BlogTema; label: string }[] = [
  { slug: 'investiranje', label: 'Investiranje' },
  { slug: 'inflacija', label: 'Inflacija i penzije' },
  { slug: 'nekretnine', label: 'Nekretnine' },
]

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab } = await searchParams
  const aktivnaTab: BlogTema =
    tab === 'inflacija' || tab === 'nekretnine' ? tab : 'investiranje'

  const posts = getBlogPosts(aktivnaTab)

  return (
    <main>
      {/* Header */}
      <section
        style={{
          background: 'var(--white)',
          borderBottom: '1px solid rgba(37,39,40,0.08)',
          padding: '64px 24px 40px',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p style={{ ...microLabel, marginBottom: '12px' }}>Blog</p>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 400,
              color: 'var(--text-primary)',
              lineHeight: 1.2,
              marginBottom: '16px',
            }}
          >
            Praktični vodiči i analize
          </h1>
          <p
            style={{
              fontSize: '16px',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              marginBottom: '32px',
            }}
          >
            Praktični vodiči i analize koji vam pomažu da donosite bolje finansijske odluke.
          </p>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {TEME.map((t) => (
              <Link
                key={t.slug}
                href={`/blog/?tab=${t.slug}`}
                className={`blog-tab${aktivnaTab === t.slug ? ' blog-tab-active' : ''}`}
              >
                {t.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Grid */}
      <section style={{ padding: '48px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          {posts.length === 0 ? (
            <p style={{ fontSize: '15px', color: 'var(--text-muted)' }}>Još nema tekstova.</p>
          ) : (
            <div className="blog-listing-grid">
              {posts.map((post) => (
                <BlogCard
                  key={post.slug}
                  post={post}
                  href={`/${post.tema}/${post.slug}/`}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
