import fs from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import { optimizedImage } from '@/lib/slike'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from './JsonLd'
import {
  extractDeclaredHeroImage,
  extractFaq,
  getBlogPost,
  getBlogPosts,
  type BlogPost,
  type BlogTema,
} from '@/lib/blog'
import { formatDate } from '@/lib/hronika'
import { preprocessBlogContent, renderMarkdown } from '@/lib/markdown'
import { dodajIdNaslovima, inlineTekst, izdvojiUvod, pitanjaNaKlik } from '@/lib/clanak'
import InflacijaKategorijeChart from './InflacijaKategorijeChart'
import RazrediGrafikon from './porezi-clanak/RazrediGrafikon'
import Scenariji from './porezi-clanak/Scenariji'
import NekretnineAB from './porezi-clanak/NekretnineAB'
import Profili from './porezi-clanak/Profili'
import Mere from './porezi-clanak/Mere'
import { ClanakZaglavlje } from './clanak/ClanakZaglavlje'
import { NapredakCitanja, SadrzajSaStrane, SadrzajSklopiv } from './clanak/ClanakSadrzaj'
import { Podeli } from './clanak/Podeli'
import { Lightbox } from './clanak/Lightbox'
import { NaVrh } from './clanak/NaVrh'
import { KljucniPodaci } from './clanak/KljucniPodaci'
import { SerijaDalje } from './clanak/Serija'
import { serijaZa } from '@/lib/serije'
import { povezaniPoSadrzaju } from '@/lib/povezani'
import { kljucniPodaciZa } from '@/lib/kljucni-podaci'
import {
  ClanakNapomena,
  KalkulatorCta,
  ProcitajteIOvo,
  type KalkulatorPreporuka,
} from './clanak/ClanakKraj'

const SITE_URL = 'https://finansije101.rs'

type ContentPart = { type: 'html'; content: string } | { type: 'chart'; id: string }

const CHART_COMPONENTS: Record<string, React.ComponentType> = {
  'inflacija-kategorije': InflacijaKategorijeChart,
  'porez-razredi': RazrediGrafikon,
  'porez-scenariji': Scenariji,
  'porez-nekretnine': NekretnineAB,
  'porez-profili': Profili,
  'porez-mere': Mere,
}

function parseContentParts(html: string): ContentPart[] {
  const parts: ContentPart[] = []
  const regex = /<div data-chart="([\w-]+)" class="chart-placeholder"><\/div>/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(html)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'html', content: html.slice(lastIndex, match.index) })
    }
    parts.push({ type: 'chart', id: match[1] })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < html.length) {
    parts.push({ type: 'html', content: html.slice(lastIndex) })
  }

  return parts.length > 0 ? parts : [{ type: 'html', content: html }]
}

function heroExists(heroPath: string | null): boolean {
  if (!heroPath) return false
  const relativePath = decodeURIComponent(heroPath.replace(/^\/+/, ''))
  return fs.existsSync(path.join(process.cwd(), 'public', relativePath))
}

interface Props {
  tema: BlogTema
  slug: string
}

/** Kalkulator koji najviše odgovara temi teksta. */
function kalkulatorZa(post: BlogPost): KalkulatorPreporuka {
  // Tekst o karticama je u temi "Porezi i troškovi", ali poreski kalkulator tu nema smisla.
  if (post.slug === 'dina-kartica-visa-mastercard') {
    return { href: '/kalkulatori/inflacija/', naziv: 'Kalkulator inflacije', pitanje: 'Koliko inflacija pojede od vaše ušteđevine?' }
  }
  if (post.tema === 'porezi') {
    return { href: '/kalkulatori/progresivno-oporezivanje', naziv: 'Kalkulator progresivnog oporezivanja', pitanje: 'Kako bi predlog uticao na vaš porez?' }
  }
  if (post.subtema === 'Štednja u banci') {
    return { href: '/kalkulatori/orocena-stednja/', naziv: 'Kalkulator oročene štednje', pitanje: 'Koliko bi vam donela oročena štednja?' }
  }
  if (post.tag === 'Penzija') {
    return { href: '/kalkulatori/penzija/', naziv: 'Kalkulator penzije', pitanje: 'Kolika bi mogla da bude vaša penzija?' }
  }
  if (post.tag === 'Inflacija') {
    return { href: '/kalkulatori/inflacija/', naziv: 'Kalkulator inflacije', pitanje: 'Koliko inflacija pojede od vaše ušteđevine?' }
  }
  if (post.tema === 'nekretnine') {
    return {
      href: '/kalkulatori/iznajmljivanje-vs-kupovina/',
      naziv: 'Iznajmljivanje vs kupovina',
      pitanje: 'Šta se vama više isplati: stan ili kirija?',
    }
  }
  return { href: '/kalkulatori/investiranje/', naziv: 'Investicioni kalkulator', pitanje: 'Koliko bi vaše ulaganje moglo da naraste?' }
}

/** Do tri teksta za kraj, najsličnija po sadržaju (lib/povezani.ts). */
function povezaniTekstovi(post: BlogPost) {
  return povezaniPoSadrzaju(post).map(({ post: p }) => ({
    href: `/${p.tema}/${p.slug}`,
    naslov: p.title,
    tag: p.tag,
    slika: p.heroImage,
    meta: `${p.readTime} min čitanja`,
  }))
}

/** Serija u kojoj je tekst, sa naslovima svih delova. */
function serijaSaNaslovima(post: BlogPost) {
  const nadjena = serijaZa(post.tema, post.slug)
  if (!nadjena) return null
  const svi = getBlogPosts()
  const delovi = nadjena.serija.delovi.map((d) => ({
    href: `/${d.tema}/${d.slug}`,
    kratko: d.kratko,
    naslov: svi.find((p) => p.tema === d.tema && p.slug === d.slug)?.title ?? d.kratko,
  }))
  return { naziv: nadjena.serija.naziv, delovi, indeks: nadjena.indeks }
}

export async function BlogPostPage({ tema, slug }: Props) {
  const post = getBlogPost(tema, slug)
  if (!post) notFound()

  const uvod = izdvojiUvod(preprocessBlogContent(post.rawContent))
  const rendered = await renderMarkdown(uvod.telo)
  const { html: saIdjevima, toc } = dodajIdNaslovima(rendered)
  const html = pitanjaNaKlik(saIdjevima)
  const [podnaslov, ...ukratko] = uvod.istaknuto.map(inlineTekst)
  const imaCta = html.includes('article-cta')
  const datumi = [
    post.published ? `Objavljeno ${formatDate(post.published)}` : null,
    post.modified && post.modified !== post.published ? `Ažurirano ${formatDate(post.modified)}` : null,
    `${post.readTime} min čitanja`,
  ].filter((d): d is string => d !== null)
  const declaredHeroImage = extractDeclaredHeroImage(post.rawContent)
  const showHero = heroExists(declaredHeroImage)
  const hero = showHero ? optimizedImage(declaredHeroImage!) : null

  const faq = extractFaq(post.rawContent)
  const serija = serijaSaNaslovima(post)
  const podaci = kljucniPodaciZa(tema, slug)

  return (
    <main>
      <JsonLd
        data={[
          articleSchema({
            title: post.title,
            description: post.opis,
            path: `/${tema}/${slug}`,
            image: post.heroImage ?? `/${tema}/${slug}/opengraph-image`,
            readTime: post.readTime,
            datePublished: post.published,
            dateModified: post.modified,
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/${tema}/${slug}` },
          ]),
          ...(faq.length > 0 ? [faqSchema(faq)] : []),
        ]}
      />

      <NapredakCitanja />
      <div className="clanak">
        <ClanakZaglavlje
          putanja={[
            { label: 'Početna', href: '/' },
            { label: 'Blog', href: '/blog' },
          ]}
          tag={post.tag}
          meta={datumi}
          naslov={uvod.naslov ?? post.title}
          podnaslov={podnaslov}
        />

        {showHero && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="clanak-naslovna"
            src={hero!.src}
            alt={post.title}
            width={hero!.width}
            height={hero!.height}
            fetchPriority="high"
          />
        )}

        <div className="clanak-grid">
          <article className="clanak-telo" data-clanak-telo>
            {ukratko.length > 0 && (
              <section className="clanak-ukratko" aria-labelledby="ukratko">
                <h2 id="ukratko">Ukratko</h2>
                <ul>
                  {ukratko.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
              </section>
            )}

            {podaci && <KljucniPodaci podaci={podaci} />}

            <SadrzajSklopiv toc={toc} />

            <div className="prose">
              {parseContentParts(html).map((part, i) => {
                if (part.type === 'html') {
                  return <div key={i} dangerouslySetInnerHTML={{ __html: part.content }} />
                }
                const ChartComp = CHART_COMPONENTS[part.id]
                return ChartComp ? <ChartComp key={i} /> : null
              })}
            </div>

            {serija && <SerijaDalje {...serija} />}
            {!imaCta && <KalkulatorCta k={kalkulatorZa(post)} />}
            <Podeli url={`${SITE_URL}/${tema}/${slug}`} naslov={post.title} />
            <ClanakNapomena />
          </article>

          <SadrzajSaStrane toc={toc} minuta={post.readTime} />
        </div>

        <ProcitajteIOvo stavke={povezaniTekstovi(post)} />
      </div>
      <Lightbox />
      <NaVrh />
    </main>
  )
}
