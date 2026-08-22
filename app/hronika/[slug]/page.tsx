import { notFound } from 'next/navigation'
import { getVest, getVesti, formatDate } from '@/lib/hronika'
import { preprocessObsidian, renderMarkdown } from '@/lib/markdown'
import { EditorialDisclaimer } from '@/components/EditorialDisclaimer'
import { EditorialMetaRow } from '@/components/EditorialMetaRow'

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
    alternates: { canonical: `/hronika/${slug}` },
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
