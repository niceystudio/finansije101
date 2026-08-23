import Link from 'next/link'
import InflacijaMiniDemo from '@/components/InflacijaMiniDemo'
import { HronikaListItem } from '@/components/HronikaListItem'
import { KalkulatorListItem } from '@/components/KalkulatorListItem'
import { BlogCard } from '@/components/BlogCard'
import { EditorialSectionHeader } from '@/components/EditorialSectionHeader'
import { EditorialFeaturedCard } from '@/components/EditorialFeaturedCard'
import { EditorialMetricBlock } from '@/components/EditorialMetricBlock'
import { EditorialTopicCard } from '@/components/EditorialTopicCard'
import { getVesti, formatDateShort, formatDate } from '@/lib/hronika'
import { getBlogPosts } from '@/lib/blog'

export const metadata = {
  title: {
    absolute: 'Finansije101: finansijska pismenost, kalkulatori i vodiči za Srbiju',
  },
  description:
    'Besplatni finansijski kalkulatori, vodiči i analize prilagođene Srbiji: penzija, inflacija, oročena štednja, stambeni krediti i investiranje.',
  alternates: { canonical: '/' },
}


const metrikKartice = [
  {
    value: '63.000',
    unit: 'RSD',
    label: 'vrednost 100.000 RSD iz 2015.',
    // Kumulativni CPI 2015-2025 (RZS): 1,9 / 1,2 / 3,0 / 2,0 / 1,9 / 1,6 / 4,0 / 11,9 / 12,1 / 4,5 / 3,8
    // daje faktor 1,5875, pa 100.000 RSD iz 2015. danas vredi oko 63.000 RSD.
    description: 'Inflacija je pojela 37% kupovne moći dinara za deset godina.',
    accent: 'var(--orange)',
  },
  {
    value: '−2,3%',
    label: 'realni prinos na oročenu štednju',
    description: 'Čak i sa oročenom štednjom, vaš novac realno gubi vrednost svake godine.',
    accent: 'var(--orange)',
  },
  {
    value: '16,2',
    unit: 'mlrd EUR',
    label: 'devizna štednja u bankama',
    description: 'Novac je na sigurnom, ali inflacija ga tiho jede.',
    accent: 'var(--blue-primary)',
  },
]

const ostaliKalkulatori = [
  {
    naslov: 'Investicioni kalkulator',
    opis: 'Izračunajte kako vaše ulaganje raste kroz vreme.',
    href: '/kalkulatori/investiranje/',
  },
  {
    naslov: 'Kalkulator oročene štednje',
    opis: 'Uporedite kamatne stope i izračunajte prinos na štednju.',
    href: '/kalkulatori/orocena-stednja/',
  },
  {
    naslov: 'Kalkulator penzije',
    opis: 'Saznajte koliku penziju možete da očekujete na osnovu vaših primanja.',
    href: '/kalkulatori/penzija/',
  },
  {
    naslov: 'Kalkulator stambenog kredita',
    opis: 'Izračunajte mesečnu ratu i ukupnu cenu stambenog kredita.',
    href: '/kalkulatori/stambeni-kredit/',
  },
  {
    naslov: 'Iznajmljivanje vs kupovina',
    opis: 'Otkrijte šta se više isplati: kupiti stan ili nastaviti sa kirijom.',
    href: '/kalkulatori/iznajmljivanje-vs-kupovina/',
  },
]

const blogPreviewSlugs = [
  'kako-poceti-investirati',
  'stvarna-inflacija-srbija',
  'stan-ili-kirija',
  'kako-se-racuna-penzija-u-srbiji',
]

export default function Homepage() {
  const vesti = getVesti()
  const featuredVest = vesti[0]
  const sideVesti = vesti.slice(1, 5)

  const allPosts = getBlogPosts()
  const blogPreviews = blogPreviewSlugs
    .map((slug) => allPosts.find((post) => post.slug === slug))
    .filter((post): post is NonNullable<typeof post> => Boolean(post))

  return (
    <main>
      <section
        style={{
          background:
            'radial-gradient(circle at top right, rgba(184,150,98,0.14), transparent 34%), var(--surface-card)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '88px 24px 96px',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p className="micro-label" style={{ marginBottom: '14px' }}>
            Finansije101
          </p>
          <h1
            style={{
              fontSize: 'clamp(46px, 6vw, 78px)',
              lineHeight: 0.97,
              letterSpacing: '-0.04em',
              maxWidth: '760px',
              marginBottom: '24px',
            }}
          >
            Finansijska <em style={{ fontStyle: 'italic', color: 'var(--brand-gold-dark)' }}>pismenost</em>{' '}
            za svakoga
          </h1>
          <p
            style={{
              fontSize: '18px',
              color: 'var(--text-secondary)',
              lineHeight: 1.75,
              maxWidth: '560px',
              marginBottom: '36px',
            }}
          >
            Kalkulatori, vodiči i praktični saveti koji vam pomažu da donosite bolje finansijske odluke.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link href="/kalkulatori" className="btn-primary">
              Isprobajte kalkulatore
            </Link>
            <Link href="/investiranje/kako-poceti-investirati" className="btn-secondary">
              Kako početi investirati
            </Link>
          </div>
        </div>
      </section>

      {featuredVest ? (
        <section style={{ padding: '72px 24px' }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <EditorialSectionHeader
              title="Finansijska hronika"
              link={{ href: '/hronika/', label: 'Sve vesti →' }}
            />

            <div className="hronika-grid">
              <EditorialFeaturedCard
                href={`/hronika/${featuredVest.slug}`}
                title={featuredVest.title}
                description={featuredVest.opis}
                meta={formatDate(featuredVest.date)}
                tag={featuredVest.tag}
                imageSrc={featuredVest.heroImage}
                imageAlt={featuredVest.title}
              />

              <div
                className="card"
                style={{
                  overflow: 'hidden',
                  background: 'var(--surface-card)',
                }}
              >
                {sideVesti.map((vest, i) => (
                  <HronikaListItem
                    key={vest.slug}
                    tag={vest.tag}
                    naslov={vest.title}
                    datum={formatDateShort(vest.date)}
                    href={`/hronika/${vest.slug}`}
                    hasBorder={i < sideVesti.length - 1}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section
        style={{
          padding: '72px 24px',
          background: 'var(--surface-card)',
          borderTop: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <EditorialSectionHeader kicker="01 / Kalkulatori" title="Koliko zaista vredi vaš novac?" />
          <div className="kalkulator-demo-grid">
            <InflacijaMiniDemo />

            <div>
              <p className="micro-label" style={{ marginBottom: '16px' }}>
                Ostali kalkulatori
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {ostaliKalkulatori.map((kalkulator) => (
                  <KalkulatorListItem
                    key={kalkulator.href}
                    href={kalkulator.href}
                    naslov={kalkulator.naslov}
                    opis={kalkulator.opis}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '72px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <EditorialSectionHeader kicker="02 / Stanje stvari" title="Zašto je ovo važno" />

          <div className="metrik-grid">
            {metrikKartice.map((kartica) => (
              <EditorialMetricBlock
                key={kartica.label}
                label={kartica.label}
                value={kartica.value}
                unit={kartica.unit}
                accent={kartica.accent}
                description={kartica.description}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          padding: '72px 24px',
          background: 'var(--surface-card)',
          borderTop: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <EditorialSectionHeader kicker="03 / Teme" title="Istraži teme" />

          <div style={{ marginBottom: '16px' }}>
            <EditorialTopicCard
              href="/investiranje"
              eyebrow="Istaknuta tema"
              title="Investiranje"
              description="Kako da uložite novac pametno: od oročene štednje do ETF fondova i bitcoina."
              accent="var(--blue-primary)"
              featured
            />
          </div>

          <div className="tema-2-grid">
            <EditorialTopicCard
              href="/inflacija"
              title="Inflacija i penzije"
              description="Šta je inflacija, koliko zaista iznosi u Srbiji i kako da zaštitite svoju kupovnu moć."
              accent="var(--orange)"
            />
            <EditorialTopicCard
              href="/nekretnine"
              title="Nekretnine"
              description="Kupovina, izdavanje, kredit: izračunajte šta se više isplati za vašu situaciju."
              accent="var(--beige)"
            />
          </div>
        </div>
      </section>

      <section style={{ padding: '72px 24px 88px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <EditorialSectionHeader
            kicker="04 / Blog"
            title="Najnoviji blog tekstovi"
            link={{ href: '/blog/', label: 'Svi tekstovi →' }}
          />

          <div className="blog-listing-grid">
            {blogPreviews.map((post) => (
              <BlogCard key={post.slug} post={post} href={`/${post.tema}/${post.slug}`} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
