import { notFound } from 'next/navigation'
import { getVest, getVesti, formatDate } from '@/lib/hronika'
import { preprocessObsidian, renderMarkdown } from '@/lib/markdown'
import { EditorialDisclaimer } from '@/components/EditorialDisclaimer'
import { EditorialMetaRow } from '@/components/EditorialMetaRow'
import { seoMeta } from '@/lib/seo'
import { JsonLd, newsArticleSchema, breadcrumbSchema } from '@/components/JsonLd'

// gray-matter datum iz frontmatter-a čita kao Date, pa String() daje dug
// engleski zapis. Za schema.org i Open Graph treba ISO oblik (2026-12-11).
function isoDatum(datum: string): string {
  const d = new Date(datum)
  return Number.isNaN(d.getTime()) ? datum : d.toISOString().slice(0, 10)
}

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
  return seoMeta({
    title: vest.title,
    description: vest.opis,
    path: `/hronika/${slug}`,
    type: 'article',
    publishedTime: isoDatum(vest.date),
  })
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
      <JsonLd
        data={[
          newsArticleSchema({
            title: vest.title,
            description: vest.opis,
            path: `/hronika/${slug}`,
            datePublished: isoDatum(vest.date),
            image: `/hronika/${slug}/opengraph-image`,
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Finansijska hronika', path: '/hronika' },
            { name: vest.title, path: `/hronika/${slug}` },
          ]),
        ]}
      />
      <div style={{ padding: '48px 24px 0' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <EditorialMetaRow tag={vest.tag} meta={formatDate(vest.date)} />
        </div>
      </div>

      <article style={{ padding: '40px 24px 88px' }}>
        <div
          className="prose"
          style={{ maxWidth: '760px', margin: '0 auto' }}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <EditorialDisclaimer />
      </article>
    </main>
  )
}
