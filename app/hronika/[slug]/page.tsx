import { notFound } from 'next/navigation'
import { getVest, getVesti, formatDate } from '@/lib/hronika'
import { preprocessObsidian, renderMarkdown } from '@/lib/markdown'
import { izdvojiUvod, omotajSekciju } from '@/lib/clanak'
import { ClanakZaglavlje } from '@/components/clanak/ClanakZaglavlje'
import { NapredakCitanja } from '@/components/clanak/ClanakSadrzaj'
import { Podeli } from '@/components/clanak/Podeli'
import { Lightbox } from '@/components/clanak/Lightbox'
import { NaVrh } from '@/components/clanak/NaVrh'
import { ClanakNapomena, ProcitajteIOvo } from '@/components/clanak/ClanakKraj'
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

  const uvod = izdvojiUvod(preprocessObsidian(vest.content))
  let html = await renderMarkdown(uvod.telo)
  html = omotajSekciju(html, /Ukratko/, 'clanak-ukratko')
  html = omotajSekciju(html, /Izvori/, 'clanak-izvori')
  html = omotajSekciju(html, /Povezano/, 'clanak-linkovi')

  const josVesti = getVesti()
    .filter((v) => v.slug !== slug)
    .slice(0, 3)
    .map((v) => ({
      href: `/hronika/${v.slug}`,
      naslov: v.title,
      tag: v.tag,
      slika: v.heroImage ?? v.thumbnail,
      meta: formatDate(v.date),
    }))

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
      <NapredakCitanja />
      <div className="clanak">
        <ClanakZaglavlje
          putanja={[
            { label: 'Početna', href: '/' },
            { label: 'Finansijska hronika', href: '/hronika' },
          ]}
          tag={vest.tag}
          meta={[formatDate(vest.date)]}
          naslov={uvod.naslov ?? vest.title}
        />

        <div className="clanak-grid clanak-grid-jedna">
          <article className="clanak-telo" data-clanak-telo>
            <div className="prose clanak-vest" dangerouslySetInnerHTML={{ __html: html }} />
            <Podeli url={`https://finansije101.rs/hronika/${slug}`} naslov={vest.title} />
            <ClanakNapomena />
          </article>
        </div>

        <ProcitajteIOvo naslov="Još iz Hronike" stavke={josVesti} />
      </div>
      <Lightbox />
      <NaVrh />
    </main>
  )
}
