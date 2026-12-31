import { JsonLd, breadcrumbSchema } from '@/components/JsonLd'
import Link from 'next/link'
import { getBlogPosts, getNajnovijiBlogPosts, type BlogPost, type BlogTema } from '@/lib/blog'
import { BlogCard } from '@/components/BlogCard'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Blog: vodiči o novcu, investiranju i nekretninama',
  description: 'Svi tekstovi sa Finansije101 na jednom mestu: investiranje, inflacija i penzije, nekretnine. Praktični vodiči zasnovani na podacima iz Srbije.',
  path: '/blog',
})


type BlogTab = BlogTema | 'svi'

const TABOVI: { slug: BlogTab; label: string }[] = [
  { slug: 'svi', label: 'Svi' },
  { slug: 'investiranje', label: 'Investiranje' },
  { slug: 'inflacija', label: 'Inflacija i penzije' },
  { slug: 'nekretnine', label: 'Nekretnine' },
  { slug: 'porezi', label: 'Porezi i troškovi' },
]

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
}

function getActiveTema(tab?: string): BlogTab {
  return TABOVI.find((t) => t.slug === tab)?.slug ?? 'svi'
}

function orderPostsForBlogTab(posts: BlogPost[], tema: BlogTema): BlogPost[] {
  if (tema !== 'investiranje') return posts

  const etfPosts = posts.filter((post) => post.subtema === 'ETF')
  const bitcoinPosts = posts.filter((post) => post.subtema === 'Bitcoin')
  const ostaliPosts = posts.filter(
    (post) => post.subtema !== 'ETF' && post.subtema !== 'Bitcoin',
  )

  return [...etfPosts, ...bitcoinPosts, ...ostaliPosts]
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab } = await searchParams
  const aktivnaTab = getActiveTema(tab)
  const posts =
    aktivnaTab === 'svi'
      ? getNajnovijiBlogPosts()
      : orderPostsForBlogTab(getBlogPosts(aktivnaTab), aktivnaTab)

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Početna', path: '/' },
          { name: 'Blog', path: '/blog' },
        ])}
      />
      <section
        style={{
          background:
            'radial-gradient(circle at top, color-mix(in srgb, var(--brand-gold-soft) 15%, transparent), transparent 48%), var(--white)',
          borderBottom: '1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)',
          padding: '72px 24px 48px',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div
            style={{
              maxWidth: '800px',
              margin: '0 auto',
              textAlign: 'center',
            }}
          >
            <p style={{ ...microLabel, marginBottom: '14px' }}>Blog</p>
            <h1
              style={{
                fontSize: 'clamp(30px, 4.5vw, 46px)',
                fontWeight: 400,
                color: 'var(--text-primary)',
                lineHeight: 1.15,
                marginBottom: '16px',
              }}
            >
              Praktični vodiči i analize
            </h1>
            <p
              style={{
                maxWidth: '680px',
                margin: '0 auto 34px',
                fontSize: '17px',
                color: 'var(--text-secondary)',
                lineHeight: 1.75,
              }}
            >
              Tekstovi koji pomažu da jasnije razumete investiranje, inflaciju, penzije i
              nekretnine, bez nepotrebnog komplikovanja.
            </p>

            <div className="blog-filter-row" style={{ marginBottom: '14px' }}>
              {TABOVI.map((t) => (
                <Link
                  key={t.slug}
                  href={t.slug === 'svi' ? '/blog' : `/blog?tab=${t.slug}`}
                  aria-current={aktivnaTab === t.slug ? 'page' : undefined}
                  className={`blog-tab${aktivnaTab === t.slug ? ' blog-tab-active' : ''}`}
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '48px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          {posts.length === 0 ? (
            <div
              style={{
                maxWidth: '540px',
                margin: '0 auto',
                textAlign: 'center',
                padding: '36px 24px',
                background: 'rgba(255,255,255,0.58)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <p
                style={{
                  margin: '0 0 8px',
                  fontSize: '18px',
                  color: 'var(--text-primary)',
                }}
              >
                Još nema tekstova.
              </p>
              <p style={{ margin: 0, fontSize: '15px', color: 'var(--text-muted)' }}>
                Novi tekstovi će se pojaviti ovde čim budu objavljeni.
              </p>
            </div>
          ) : (
            <div className="blog-listing-grid">
              {posts.map((post) => (
                <BlogCard
                  key={post.slug}
                  post={post}
                  href={`/${post.tema}/${post.slug}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
