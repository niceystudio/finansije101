import { JsonLd, breadcrumbSchema } from '@/components/JsonLd'
import Link from 'next/link'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Kalkulatori',
  description: 'Besplatni finansijski kalkulatori za investiranje, penziju, inflaciju i nekretnine. Donosite bolje odluke o novcu.',
  path: '/kalkulatori',
})

const GRUPE: {
  label: string
  hoverBg: string
  kalkulatori: { naziv: string; opis: string; href: string }[]
}[] = [
  {
    label: 'Investiranje',
    hoverBg: 'color-mix(in srgb, var(--brand-navy) 5%, transparent)',
    kalkulatori: [
      {
        naziv: 'Investicioni kalkulator',
        opis: 'Izračunajte kako vaše ulaganje raste uz složeni kamatni račun.',
        href: '/kalkulatori/investiranje/',
      },
      {
        naziv: 'Kalkulator oročene štednje',
        opis: 'Uporedite kamatne stope i izračunajte prinos na štednju.',
        href: '/kalkulatori/orocena-stednja/',
      },
    ],
  },
  {
    label: 'Inflacija i penzije',
    hoverBg: 'color-mix(in srgb, var(--warning) 4%, transparent)',
    kalkulatori: [
      {
        naziv: 'Kalkulator inflacije',
        opis: 'Izračunajte koliko vrednosti vaš novac gubi svake godine.',
        href: '/kalkulatori/inflacija/',
      },
      {
        naziv: 'Kalkulator penzije',
        opis: 'Saznajte koliku penziju možete da očekujete na osnovu vaših primanja.',
        href: '/kalkulatori/penzija/',
      },
      {
        naziv: 'Kada mogu u penziju',
        opis: 'Saznajte najraniji datum odlaska u penziju prema datumu rođenja i stažu.',
        href: '/kalkulatori/kada-u-penziju/',
      },
      {
        naziv: 'Cene nekad i sad',
        opis: 'Pogodite cene namirnica pre 5, 10 i 15 godina i vidite koliko su do danas poskupele.',
        href: '/inflacija/cene-nekad-i-sad/',
      },
    ],
  },
  {
    label: 'Nekretnine',
    hoverBg: 'var(--wash-gold)',
    kalkulatori: [
      {
        naziv: 'Kalkulator stambenog kredita',
        opis: 'Izračunajte mesečnu ratu i ukupnu cenu stambenog kredita.',
        href: '/kalkulatori/stambeni-kredit/',
      },
      {
        naziv: 'Iznajmljivanje vs kupovina',
        opis: 'Otkrijte šta se više isplati: kupiti stan ili nastaviti sa kirijom.',
        href: '/kalkulatori/iznajmljivanje-vs-kupovina/',
      },
    ],
  },
  {
    label: 'Porezi i troškovi',
    hoverBg: 'color-mix(in srgb, var(--info) 5%, transparent)',
    kalkulatori: [
      {
        naziv: 'Kalkulator progresivnog oporezivanja',
        opis: 'Simulacija predloga poreske reforme: zarada, nekretnine i nasledstvo. Predlog nije usvojen.',
        href: '/kalkulatori/progresivno-oporezivanje/',
      },
      {
        naziv: 'Budžet Srbije',
        opis: 'Pogledajte odakle državi dolazi novac i na šta ga troši, na jednom grafikonu.',
        href: '/porezi/budzet-srbije/',
      },
    ],
  },
]

export default function KalkulatoriPage() {
  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Početna', path: '/' },
          { name: 'Kalkulatori', path: '/kalkulatori' },
        ])}
      />
      {/* ── Hero ── */}
      <div style={{ background: 'var(--bg-light)', padding: '72px 24px 64px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(36px, 5vw, 56px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.1,
              marginBottom: '16px',
            }}
          >
            Kalkulatori
          </h1>
          <p
            style={{
              fontSize: '18px',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              maxWidth: '600px',
            }}
          >
            Besplatni finansijski alati koji vam pomažu da donosite bolje odluke o novcu.
          </p>
        </div>
      </div>

      {/* ── Grupe ── */}
      <div style={{ padding: '32px 24px 96px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}>
          {GRUPE.map((grupa) => (
            <div key={grupa.label}>
              {/* Grupa header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  marginBottom: '24px',
                }}
              >
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {grupa.label}
                </span>
                <div style={{ flex: 1, height: '1px', background: 'color-mix(in srgb, var(--text-primary) 10%, transparent)' }} />
              </div>

              {/* Kartice */}
              <div className="kalkulatori-grid">
                {grupa.kalkulatori.map((k) => (
                  <Link
                    key={k.href}
                    href={k.href}
                    className="kalk-index-kartica"
                    style={{ '--card-hover-bg': grupa.hoverBg } as React.CSSProperties}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '22px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        lineHeight: 1.25,
                        marginBottom: '10px',
                        display: 'block',
                      }}
                    >
                      {k.naziv}
                    </span>
                    <span
                      style={{
                        fontSize: '14px',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.6,
                        display: 'block',
                        flex: 1,
                      }}
                    >
                      {k.opis}
                    </span>
                    <span
                      className="kalk-cta-text"
                      style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        display: 'block',
                        marginTop: '20px',
                      }}
                    >
                      Otvori kalkulator →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
