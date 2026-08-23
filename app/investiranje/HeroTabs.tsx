import { TooltipIcon } from '@/components/TooltipIcon'

type Stavka = { label: string; vrednost: string; boja?: string; tooltip?: string }

const KARTICE: {
  naziv: string
  borderColor: string
  stavke: Stavka[]
}[] = [
  {
    naziv: 'ETF',
    borderColor: 'rgba(255,255,255,0.1)',
    stavke: [
      { label: 'Prinos',     vrednost: '~9% godišnje' },
      { label: 'Rizik',      vrednost: 'Srednji' },
      { label: 'Likvidnost', vrednost: 'Visoka (prodaješ kada hoćeš)' },
      { label: 'Osiguranje', vrednost: 'Nije osigurano' },
      { label: 'Za koga',    vrednost: 'Dugoročni investitori, 10+ godina' },
    ],
  },
  {
    naziv: 'Oročena štednja',
    borderColor: 'rgba(255,255,255,0.1)',
    stavke: [
      { label: 'Prinos',     vrednost: '~3% godišnje' },
      { label: 'Rizik',      vrednost: 'Nikakav' },
      { label: 'Likvidnost', vrednost: 'Niska (vezano na period)' },
      { label: 'Osiguranje', vrednost: 'Do 50.000 EUR po banci' },
      { label: 'Za koga',    vrednost: 'Konzervativni štediše, kratak rok' },
    ],
  },
  {
    naziv: 'Bitcoin',
    borderColor: 'rgba(192,98,42,0.4)',
    stavke: [
      {
        label: 'Prinos',
        vrednost: '~30% CAGR (dugoročna projekcija)',
        tooltip:
          'CAGR (Compound Annual Growth Rate) je prosečni godišnji rast kroz period. Bitcoin: ~30% CAGR kao dugoročna projekcija zasnovana na Power Law modelu. Istorijski CAGR varira od 10% do 65% zavisno od perioda merenja. S&P 500 za poređenje: ~10–14% godišnje.',
      },
      { label: 'Rizik',      vrednost: 'Visok', boja: 'var(--warning-on-dark)' },
      { label: 'Likvidnost', vrednost: 'Visoka' },
      { label: 'Osiguranje', vrednost: 'Nije osigurano' },
      { label: 'Za koga',    vrednost: 'Tolerantni na rizik, mali deo portfolia' },
    ],
  },
]

export default function HeroKartice() {
  return (
    <section style={{ background: 'var(--grey-dark)', padding: '68px 24px 28px' }}>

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
        <span style={{ display: 'block', color: '#ffffff' }}>Investiranje</span>{' '}
        <span style={{ display: 'block', fontStyle: 'italic', color: 'var(--brand-gold)' }}>
          pametno.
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
        Naučite kako da uložite i sačuvate vrednost svog novca: od oročene štednje do ETF fondova i bitcoina.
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
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 500,
                      color: s.boja ?? '#ffffff',
                      lineHeight: 1.4,
                    }}
                  >
                    <span>
                      {s.vrednost}
                      {s.tooltip && (
                        <span style={{ whiteSpace: 'nowrap' }}>
                          {'\u00A0'}
                          <span style={{ display: 'inline-flex', verticalAlign: 'text-top' }}>
                            <TooltipIcon tekst={s.tooltip} />
                          </span>
                        </span>
                      )}
                    </span>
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
