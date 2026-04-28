type Stavka = { label: string; vrednost: string; nota?: string; boja?: string }

const KARTICE: {
  naziv: string
  stavke: Stavka[]
}[] = [
  {
    naziv: 'Kupovina',
    stavke: [
      { label: 'Cena po m²',      vrednost: '~2.500 EUR',     nota: 'Beograd prosek' },
      { label: 'Rast cena',        vrednost: '~8% godišnje',   nota: 'Poslednjih 5 godina' },
      { label: 'Početni kapital',  vrednost: '20-30% učešća',  nota: 'Za stambeni kredit' },
    ],
  },
  {
    naziv: 'Izdavanje',
    stavke: [
      { label: 'Prinos od kirije', vrednost: '4-6% godišnje',        nota: 'Bruto prinos' },
      { label: 'Popunjenost',      vrednost: '~90%',                  nota: 'Prosek Beograd' },
      { label: 'Troškovi',         vrednost: 'Održavanje + porez',    nota: 'Umanjuju neto prinos' },
    ],
  },
  {
    naziv: 'Kirija vs kupovina',
    stavke: [
      { label: 'Breakeven',        vrednost: '15-20 godina',          nota: 'Kada se kupovina isplati' },
      { label: 'Fleksibilnost',    vrednost: 'Kirija je fleksibilnija', nota: 'Bez vezivanja kapitala' },
      { label: 'Odluka zavisi od', vrednost: 'Horizonta i kapitala',  nota: 'Nema univerzalnog odgovora' },
    ],
  },
]

export default function NekretninaHero() {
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
        <span style={{ display: 'block', color: '#ffffff' }}>Nekretnine</span>
        <span style={{ display: 'block', fontStyle: 'italic', color: 'var(--blue-primary)' }}>
          Da li se isplati?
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
        Kupovina, izdavanje ili kirija: izračunajte šta se isplati za vašu situaciju.
      </p>

      {/* Kartice za poređenje */}
      <div
        className="hero-cards-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          maxWidth: '900px',
          margin: '0 auto',
        }}
      >
        {KARTICE.map((kartica) => (
          <div
            key={kartica.naziv}
            className="hero-card"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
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
                      color: 'rgba(255,255,255,0.45)',
                      marginBottom: '3px',
                    }}
                  >
                    {s.label}
                  </p>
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
                  {s.nota && (
                    <p
                      style={{
                        fontSize: '11px',
                        color: 'rgba(255,255,255,0.35)',
                        marginTop: '2px',
                        lineHeight: 1.4,
                      }}
                    >
                      {s.nota}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </section>
  )
}
