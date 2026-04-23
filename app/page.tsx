import Link from 'next/link'
import InflacijaMiniDemo from '@/components/InflacijaMiniDemo'
import { Tag, type TagTema } from '@/components/Tag'
import { HronikaListItem } from '@/components/HronikaListItem'
import { KalkulatorListItem } from '@/components/KalkulatorListItem'
import { getVesti, formatDateShort, formatDate } from '@/lib/hronika'

// ─── Komponente ──────────────────────────────────────────────────────────────

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
}

function SectionHeader({
  kicker,
  children,
  link,
}: {
  kicker?: string
  children: React.ReactNode
  link?: { href: string; label: string }
}) {
  return (
    <div style={{ marginBottom: '40px' }}>
      {kicker && <p style={{ ...microLabel, marginBottom: '10px' }}>{kicker}</p>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2 style={{ fontSize: '26px', fontWeight: 400, color: 'var(--text-primary)' }}>
          {children}
        </h2>
        {link && (
          <Link
            href={link.href}
            className="link-underline"
            style={{ fontSize: '14px', fontWeight: 500, color: 'var(--blue-dark)', whiteSpace: 'nowrap' }}
          >
            {link.label}
          </Link>
        )}
      </div>
    </div>
  )
}

// ─── Podaci ──────────────────────────────────────────────────────────────────

const metrikKartice = [
  {
    broj: '67.000',
    valuta: 'RSD',
    label: 'vrednost 100.000 RSD iz 2015.',
    opis: 'Inflacija u Srbiji je pojela trećinu kupovne moći za manje od 10 godina.',
    akcenat: 'var(--orange)',
  },
  {
    broj: '–2,3%',
    valuta: '',
    label: 'realni prinos na oročenu štednju',
    opis: 'Čak i sa oročenom štednjom, vaš novac realno gubi vrednost svake godine.',
    akcenat: 'var(--orange)',
  },
  {
    broj: '16,2',
    valuta: 'mlrd EUR',
    label: 'devizna štednja u bankama',
    opis: 'Novac je "na sigurnom", ali inflacija ga tiho jede.',
    akcenat: 'var(--blue-primary)',
  },
]

const blogPostovi = [
  {
    tag: 'Investiranje' as TagTema,
    naslov: 'Kako početi investirati iz Srbije',
    opis: 'Praktičan vodič za prve korake: od otvaranja brokerskog računa do prvog ulaganja.',
    href: '/investiranje/kako-poceti-investirati/',
    vreme: '8 min',
    imageBg: 'rgba(108,158,171,0.12)',
  },
  {
    tag: 'Inflacija' as TagTema,
    naslov: 'Šta je inflacija i zašto vas se tiče',
    opis: 'Sve što treba da znate o inflaciji: kako nastaje, koliko iznosi u Srbiji i kako utiče na vaš novac.',
    href: '/inflacija/sta-je-inflacija/',
    vreme: '6 min',
    imageBg: 'var(--orange-light)',
  },
  {
    tag: 'Nekretnine' as TagTema,
    naslov: 'Stan ili kirija: šta se više isplati',
    opis: 'Detaljan proračun za srpsko tržište: kada je kupovina bolja opcija, a kada iznajmljivanje.',
    href: '/nekretnine/stan-ili-kirija/',
    vreme: '10 min',
    imageBg: 'var(--beige-light)',
  },
  {
    tag: 'Penzija' as TagTema,
    naslov: 'Kako se računa penzija u Srbiji',
    opis: 'Razumite formulu, saznajte koliko možete da očekujete i šta možete da uradite danas.',
    href: '/inflacija/kako-se-racuna-penzija-u-srbiji/',
    vreme: '7 min',
    imageBg: 'var(--green-light)',
  },
]

const ostaliKalkulatori = [
  { naslov: 'Kalkulator oročene štednje', opis: 'Uporedite kamatne stope i izračunajte prinos na štednju.', href: '/kalkulatori/orocena-stednja/' },
  { naslov: 'Kalkulator penzije', opis: 'Saznajte koliku penziju možete da očekujete na osnovu vaših primanja.', href: '/kalkulatori/penzija/' },
  { naslov: 'Kalkulator stambenog kredita', opis: 'Izračunajte mesečnu ratu i ukupnu cenu stambenog kredita.', href: '/kalkulatori/stambeni-kredit/' },
  { naslov: 'Iznajmljivanje vs kupovina', opis: 'Otkrijte šta se više isplati: kupiti stan ili nastaviti sa kirijom.', href: '/kalkulatori/iznajmljivanje-vs-kupovina/' },
]

// ─── Stranica ─────────────────────────────────────────────────────────────────

export default function Homepage() {
  return (
    <main>

      {/* ── 1. Hero ── */}
      <section
        style={{
          background: 'var(--white)',
          borderBottom: '1px solid rgba(37,39,40,0.08)',
          padding: '80px 24px 88px',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1
            style={{
              fontSize: 'clamp(40px, 5vw, 68px)',
              fontWeight: 400,
              color: 'var(--text-primary)',
              lineHeight: 1.1,
              marginBottom: '24px',
              letterSpacing: '-0.02em',
            }}
          >
            Finansijska{' '}
            <em style={{ fontStyle: 'italic' }}>pismenost</em>
            {' '}za svakoga
          </h1>
          <p
            style={{
              fontSize: '17px',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              maxWidth: '480px',
              marginBottom: '36px',
            }}
          >
            Kalkulatori, vodiči i praktični saveti koji vam pomažu da donosite bolje finansijske odluke.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link href="/kalkulatori/" className="btn-primary">
              Isprobajte kalkulatore
            </Link>
            <Link href="/investiranje/kako-poceti-investirati/" className="btn-secondary">
              Kako početi investirati
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2. Finansijska hronika preview ── */}
      {(() => {
        const vesti = getVesti()
        if (vesti.length === 0) return null
        const featured = vesti[0]
        const lista = vesti.slice(1, 5)
        return (
          <section style={{ padding: '64px 24px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
              <SectionHeader link={{ href: '/hronika/', label: 'Sve vesti →' }}>
                Finansijska hronika
              </SectionHeader>

              <div className="hronika-grid">
                {/* Featured vest */}
                <Link
                  href={`/hronika/${featured.slug}/`}
                  className="card-hover"
                  style={{
                    display: 'block',
                    background: 'var(--white)',
                    borderRadius: 'var(--radius)',
                    boxShadow: 'var(--shadow-sm)',
                    textDecoration: 'none',
                    overflow: 'hidden',
                  }}
                >
                  {/* Placeholder slika 16:9 */}
                  <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', background: 'var(--beige-light)' }}>
                    <span
                      style={{
                        position: 'absolute',
                        top: 0, left: 0, right: 0, bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        letterSpacing: '0.04em',
                      }}
                    >
                      Slika vesti
                    </span>
                  </div>

                  <div style={{ padding: '24px 28px 28px' }}>
                    <Tag tema={featured.tag} />
                    <h3
                      style={{
                        fontSize: '20px',
                        fontWeight: 400,
                        color: 'var(--text-primary)',
                        margin: '14px 0 12px',
                        lineHeight: 1.35,
                      }}
                    >
                      {featured.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '20px' }}>
                      {featured.opis}
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(featured.date)}</p>
                  </div>
                </Link>

                {/* Lista vesti */}
                {lista.length > 0 && (
                  <div
                    style={{
                      background: 'var(--white)',
                      borderRadius: 'var(--radius)',
                      boxShadow: 'var(--shadow-sm)',
                      overflow: 'hidden',
                    }}
                  >
                    {lista.map((vest, i) => (
                      <HronikaListItem
                        key={vest.slug}
                        tag={vest.tag}
                        naslov={vest.title}
                        datum={formatDateShort(vest.date)}
                        href={`/hronika/${vest.slug}/`}
                        hasBorder={i < lista.length - 1}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )
      })()}

      {/* ── 3. Kalkulatori mini-demo ── */}
      <section
        style={{
          padding: '64px 24px',
          background: 'var(--white)',
          borderTop: '1px solid rgba(37,39,40,0.06)',
          borderBottom: '1px solid rgba(37,39,40,0.06)',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <SectionHeader kicker="01 / Kalkulatori">
            Koliko zaista vredi vaš novac?
          </SectionHeader>
          <div className="kalkulator-demo-grid">
            <InflacijaMiniDemo />

            <div>
              <p style={{ ...microLabel, marginBottom: '16px' }}>Ostali kalkulatori</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {ostaliKalkulatori.map((k) => (
                  <KalkulatorListItem
                    key={k.href}
                    href={k.href}
                    naslov={k.naslov}
                    opis={k.opis}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Zašto je ovo važno ── */}
      <section style={{ padding: '64px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <SectionHeader kicker="02 / Stanje stvari">
            Zašto je ovo važno
          </SectionHeader>

          <div className="metrik-grid">
            {metrikKartice.map((m, i) => (
              <div key={i} className="metrik-item">
                <p style={{ ...microLabel, marginBottom: '20px' }}>{m.label}</p>
                <p
                  style={{
                    fontFamily: "'DM Serif Display', serif",
                    fontSize: 'clamp(40px, 4vw, 64px)',
                    fontWeight: 400,
                    lineHeight: 1,
                    color: m.akcenat,
                    marginBottom: m.valuta ? '6px' : '20px',
                  }}
                >
                  {m.broj}
                </p>
                {m.valuta && (
                  <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '20px' }}>
                    {m.valuta}
                  </p>
                )}
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {m.opis}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Teme hub preview ── */}
      <section
        style={{
          padding: '64px 24px',
          background: 'var(--white)',
          borderTop: '1px solid rgba(37,39,40,0.06)',
          borderBottom: '1px solid rgba(37,39,40,0.06)',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <SectionHeader kicker="03 / Teme">Istraži teme</SectionHeader>

          {/* Featured: Investiranje */}
          <Link
            href="/investiranje/"
            className="card-hover"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '32px',
              background: 'var(--bg-light)',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow-sm)',
              padding: '36px',
              marginBottom: '16px',
              textDecoration: 'none',
              borderLeft: '4px solid var(--blue-primary)',
            }}
          >
            <div>
              <p style={{ ...microLabel, color: 'var(--blue-primary)', marginBottom: '10px' }}>
                Istaknuta tema
              </p>
              <h3
                style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: '26px',
                  fontWeight: 400,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                Investiranje
              </h3>
              <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '540px' }}>
                Kako da uložite novac pametno: od oročene štednje do ETF fondova i bitcoina.
              </p>
            </div>
            <span style={{ fontSize: '22px', color: 'var(--blue-primary)', flexShrink: 0 }}>→</span>
          </Link>

          <div className="tema-2-grid">
            {[
              {
                naslov: 'Inflacija i penzije',
                opis: 'Šta je inflacija, koliko zaista iznosi u Srbiji i kako da zaštitite svoju kupovnu moć.',
                href: '/inflacija/',
                akcenat: 'var(--orange)',
              },
              {
                naslov: 'Nekretnine',
                opis: 'Kupovina, izdavanje, kredit: izračunajte šta se više isplati za vašu situaciju.',
                href: '/nekretnine/',
                akcenat: 'var(--beige)',
              },
            ].map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="card-hover"
                style={{
                  display: 'block',
                  background: 'var(--bg-light)',
                  borderRadius: 'var(--radius)',
                  boxShadow: 'var(--shadow-sm)',
                  padding: '28px',
                  textDecoration: 'none',
                  borderLeft: `4px solid ${t.akcenat}`,
                }}
              >
                <h3
                  style={{
                    fontFamily: "'DM Serif Display', serif",
                    fontSize: '20px',
                    fontWeight: 400,
                    color: 'var(--text-primary)',
                    marginBottom: '10px',
                  }}
                >
                  {t.naslov}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {t.opis}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. Blog tekstovi ── */}
      <section style={{ padding: '64px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <SectionHeader kicker="04 / Blog" link={{ href: '/blog/', label: 'Svi tekstovi →' }}>
            Najnoviji blog tekstovi
          </SectionHeader>

          <div className="blog-grid-editorial">
            {blogPostovi.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="blog-card"
                style={{
                  display: 'block',
                  background: 'var(--white)',
                  textDecoration: 'none',
                }}
              >
                {/* Placeholder slika 16:9 */}
                <div style={{ width: '100%', paddingBottom: '56.25%', background: p.imageBg }} />

                <div style={{ padding: '20px' }}>
                  <div style={{ marginBottom: '10px' }}>
                    <Tag tema={p.tag} />
                  </div>
                  <h3
                    style={{
                      fontFamily: "'DM Serif Display', serif",
                      fontSize: '18px',
                      fontWeight: 400,
                      color: 'var(--text-primary)',
                      lineHeight: 1.35,
                      marginBottom: '8px',
                    }}
                  >
                    {p.naslov}
                  </h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
                    {p.opis}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {p.vreme} čitanja
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

    </main>
  )
}
