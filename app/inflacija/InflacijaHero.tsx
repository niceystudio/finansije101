import { TooltipIcon } from '@/components/TooltipIcon'

type Stavka = { label: string; vrednost: string; boja?: string; tooltip?: string }

const KARTICE: {
  naziv: string
  borderColor: string
  stavke: Stavka[]
}[] = [
  {
    naziv: 'Inflacija',
    borderColor: 'rgba(255,255,255,0.1)',
    stavke: [
      { label: 'Stopa (2015-2024)', vrednost: '4,4% godišnje' },
      { label: 'Uticaj', vrednost: 'Smanjuje kupovnu moć' },
      { label: 'Zaštita', vrednost: 'ETF, nekretnine, Bitcoin' },
    ],
  },
  {
    naziv: 'Penzija',
    borderColor: 'rgba(255,255,255,0.1)',
    stavke: [
      {
        label: 'Zamenska stopa',
        vrednost: '~45% plate',
        tooltip:
          'Zamenska stopa je odnos penzije i poslednje zarade. U Srbiji prosečna penzija iznosi oko 45% prosečne plate. Što ranije počnete da štedite za penziju, to bolje.',
      },
      { label: 'Treći stub', vrednost: 'Dobrovoljna penziona štednja' },
      { label: 'Prinos (3. stub)', vrednost: '~4-6% godišnje' },
    ],
  },
  {
    naziv: 'Zaštita od inflacije',
    borderColor: 'rgba(255,255,255,0.1)',
    stavke: [
      { label: 'Oročena štednja', vrednost: '~3% godišnje (ispod inflacije)' },
      { label: 'ETF fondovi', vrednost: '~9% godišnje' },
      {
        label: 'Bitcoin',
        vrednost: '~60% CAGR',
        boja: 'var(--warning-on-dark)',
        tooltip:
          'Visok rizik / visoka volatilnost. CAGR 2015-2024 zavisi od tačnog datuma merenja.',
      },
    ],
  },
]

export default function InflacijaHero() {
  return (
    <section style={{ background: 'var(--grey-dark)', padding: '96px 24px 80px' }}>

      {/* H1 */}
      <h1
        style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: 'clamp(52px, 8vw, 96px)',
          fontWeight: 400,
          lineHeight: 0.95,
          textAlign: 'center',
          marginBottom: '28px',
        }}
      >
        <span style={{ display: 'block', color: '#ffffff' }}>Tvoj novac</span>{' '}
        <span style={{ display: 'block', fontStyle: 'italic', color: 'var(--brand-gold)' }}>
          gubi vrednost.
        </span>
      </h1>

      {/* Opis */}
      <p
        style={{
          fontSize: '18px',
          color: 'rgba(255,255,255,0.65)',
          lineHeight: 1.7,
          maxWidth: '520px',
          margin: '0 auto 56px',
          textAlign: 'center',
        }}
      >
        Naučite šta je inflacija, kako utiče na vašu ušteđevinu i penziju, i kako da zaštitite vrednost svog novca.
      </p>

      {/* Kartice za poređenje */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          maxWidth: '900px',
          margin: '0 auto',
        }}
        className="hero-cards-grid"
      >
        {KARTICE.map((kartica) => (
          <div
            key={kartica.naziv}
            className="hero-card"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: `1px solid ${kartica.borderColor}`,
              borderRadius: 'var(--radius)',
              padding: '24px',
            }}
          >
            {/* Naziv */}
            <p
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '22px',
                fontWeight: 400,
                color: '#ffffff',
                marginBottom: '20px',
              }}
            >
              {kartica.naziv}
            </p>

            {/* Stavke */}
            <div>
              {kartica.stavke.map((s, i) => (
                <div
                  key={s.label}
                  style={{
                    borderTop: i > 0 ? '1px solid rgba(255,255,255,0.08)' : 'none',
                    paddingTop: i > 0 ? '12px' : '0',
                    paddingBottom: '12px',
                  }}
                >
                  <p
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.07em',
                      textTransform: 'uppercase',
                      color: 'rgba(255,255,255,0.62)',
                      marginBottom: '3px',
                    }}
                  >
                    {s.label}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        color: s.boja ?? '#ffffff',
                        lineHeight: 1.4,
                      }}
                    >
                      {s.vrednost}
                    </span>
                    {s.tooltip && <TooltipIcon tekst={s.tooltip} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </section>
  )
}
