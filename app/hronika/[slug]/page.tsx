import { notFound } from 'next/navigation'
import { getVest, getVesti, formatDate } from '@/lib/hronika'
import { preprocessObsidian, renderMarkdown } from '@/lib/markdown'
import { Tag } from '@/components/Tag'

export async function generateStaticParams() {
  return getVesti().map((v) => ({ slug: v.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const vest = getVest(slug)
  if (!vest) return {}
  return {
    title: vest.title,
    description: vest.opis,
  }
}

export default async function VestPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const vest = getVest(slug)
  if (!vest) notFound()

  const html = await renderMarkdown(preprocessObsidian(vest.content))

  return (
    <main>
      {/* Article meta */}
      <div style={{ padding: '40px 24px 0' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Tag tema={vest.tag} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {formatDate(vest.date)}
            </span>
          </div>
        </div>
      </div>

      {/* Article content */}
      <article style={{ padding: '32px 24px 80px' }}>
        <div
          className="prose"
          style={{ maxWidth: '760px', margin: '0 auto' }}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* Disclaimer */}
        <div
          style={{
            maxWidth: '760px',
            margin: '48px auto 0',
            padding: '14px 18px',
            background: 'var(--bg-light)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            color: 'var(--text-muted)',
            lineHeight: 1.6,
          }}
        >
          Sadržaj je informativnog karaktera i ne predstavlja finansijski savet.
        </div>
      </article>
    </main>
  )
}
