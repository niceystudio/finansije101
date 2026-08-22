import InvesticioniKalkulator from './InvesticioniKalkulator'

export const metadata = {
  alternates: { canonical: '/kalkulatori/investiranje' },
  title: 'Investicioni kalkulator: izracunajte rast ulaganja',
  description:
    'Besplatni investicioni kalkulator: unesite pocetno ulaganje, mesecne uplate i stopu prinosa i vidite kako vas novac raste uz slozeni kamatni racun. Uporedite orocenu stednju, S&P 500 i bitcoin.',
}

export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1
            style={{
              marginBottom: '12px',
              fontFamily: "'DM Serif Display', serif",
              fontSize: 'clamp(36px, 5vw, 52px)',
              fontWeight: 400,
              color: 'var(--grey-dark)',
              lineHeight: 1.1,
            }}
          >
            Investicioni kalkulator
          </h1>
          <p
            style={{
              fontSize: '16px',
              color: 'var(--text-secondary)',
              maxWidth: '560px',
              lineHeight: 1.6,
            }}
          >
            Unesi pocetno ulaganje, mesecne uplate i stopu prinosa i vidi kako tvoj novac
            raste uz slozeni kamatni racun.
          </p>
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <InvesticioniKalkulator />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '48px', marginBottom: '48px' }}>
        <a
          href="#seo"
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            textDecoration: 'none',
          }}
        >
          <span
            style={{
              fontSize: '13px',
              fontWeight: 500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
          >
            Saznajte vise o kalkulatoru
          </span>
          <span
            style={{
              fontSize: '20px',
              color: 'var(--blue-primary)',
              animation: 'bounce 1.5s ease-in-out infinite',
              display: 'block',
            }}
          >
            ↓
          </span>
        </a>
      </div>

      <div id="seo" style={{ padding: '64px 24px 80px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2>Kako radi investicioni kalkulator</h2>
          <p>
            Kalkulator koristi formulu slozenog kamatnog racuna sa godisnjim pripisivanjem
            prinosa. To znaci da svake godine zaradjujes prinos ne samo na osnovno ulaganje,
            vec i na sve prethodno ostvarene prinose.
          </p>
          <blockquote>
            <p>
              Ključna razlika izmedju prostog i slozenog kamatnog racuna: kod prostog, 1.000
              EUR uz 9% godisnje daje uvek 90 EUR zarade. Kod slozenog, zarada raste svake
              godine jer se prinos dodaje na sve veci iznos.
            </p>
          </blockquote>

          <h2>Formula za izracunavanje</h2>
          <p>Za jednokratno pocetno ulaganje bez mesecnih uplata, konacna vrednost je:</p>
          <blockquote>
            <p>Konacna vrednost = Pocetno ulaganje × (1 + stopa/100) ^ broj godina</p>
          </blockquote>
          <p>
            Kada se dodaju mesecne uplate, one se ovde konvertuju u godisnje i pripisuju na
            pocetku svake godine pre obracuna prinosa. Realna vrednost se dobija deljenjem
            nominalnog bilansa sa kumulativnom inflacijom za isti period.
          </p>

          <h2>Nominalni vs. realni prinos</h2>
          <p>
            Nominalni prinos pokazuje koliko novca ces imati u buducnosti, ali ne govori
            koliko taj novac vredi u danasnjoj kupovnoj moci. Realni prinos oduzima uticaj
            inflacije i pokazuje pravu vrednost ulaganja.
          </p>
          <p>
            Kada ukljucis inflaciju u kalkulatoru, narandzasta linija na grafikonu ne prikazuje
            inflaciju kao procenat po godinama. Ona pokazuje koliko bi nominalni portfolio
            vredeo u danasnjem novcu nakon odbitka kumulativne inflacije kroz vreme.
          </p>
          <blockquote>
            <p>
              Upravo zato je vazno investirati: cak i kada nominalno zaradjujes, bez prinosa
              koji nadmasuje inflaciju tvoj novac realno gubi vrednost svake godine.
            </p>
          </blockquote>

          <h2>Referentne stope prinosa: sta znaci svaka</h2>
          <p>
            <strong>Orocena stednja (~3%)</strong>: Najsigurnija opcija. Kamate su
            zagarantovane od banke i osigurane do 50.000 EUR po banci. Mana je sto prinos od
            3% godisnje cesto ne nadmasuje dugorocnu inflaciju.
          </p>
          <p>
            <strong>S&amp;P 500 (~10%)</strong>: Referentna stopa zasnovana na dugorocnom
            proseku americkog trzista akcija. S&amp;P 500 prati 500 najvecih americkih
            kompanija i cesto sluzi kao osnovni benchmark za dugorocno investiranje.
          </p>
          <p>
            <strong>Bitcoin (~30%)</strong>: Agresivna referentna stopa zasnovana na dugorocnim
            modelima i scenarijima za Bitcoin, a ne na garantovanom proseku. Ova stopa sluzi
            za ilustraciju potencijala i rizika, ne kao obecanje prinosa.
          </p>

          <h2>Ceste greske pri planiranju investicija</h2>
          <p>
            <strong>Zanemarivanje inflacije.</strong> Mnogi posmatraju samo nominalni prinos i
            zaboravljaju da je cilj ulaganja ocuvanje kupovne moci, a ne samo uvecanje brojeva
            na racunu.
          </p>
          <p>
            <strong>Precenjivanje kratkorocnih prinosa.</strong> Visoke istorijske stope ne
            garantuju iste rezultate u buducnosti, posebno za volatilne instrumente.
          </p>
          <p>
            <strong>Odlaganje pocetka.</strong> Zahvaljujuci efektu slozenog kamatnog racuna,
            svaka godina odlaganja ima veliku cenu.
          </p>

          <h2>Cesta pitanja</h2>

          <details className="faq-item">
            <summary>Koliko cesto se pripisuje prinos u ovom kalkulatoru?</summary>
            <div className="faq-answer">
              Prinos se pripisuje jednom godisnje. To je konzervativniji pristup koji daje
              nesto nize rezultate od mesecnog ili dnevnog kamatanja.
            </div>
          </details>

          <details className="faq-item">
            <summary>Da li kalkulator uzima u obzir poreze na kapitalnu dobit?</summary>
            <div className="faq-answer">
              Ne. Rezultati su prikazani pre poreza. U Srbiji se na kapitalnu dobit ostvarenu
              od prodaje hartija od vrednosti placa porez od 15%.
            </div>
          </details>

          <details className="faq-item">
            <summary>Sta znaci realni prinos i zasto je bitan?</summary>
            <div className="faq-answer">
              Realni prinos pokazuje koliko tvoj novac vredi u danasnjoj kupovnoj moci, nakon
              oduzimanja uticaja inflacije. Nominalni broj moze izgledati impresivno, ali bez
              tog koraka ne znas koliko zaista mozes da kupis za taj novac.
            </div>
          </details>

          <details className="faq-item">
            <summary>Koja je razlika izmedju S&amp;P 500 i globalnog ETF-a poput VWCE?</summary>
            <div className="faq-answer">
              S&amp;P 500 prati 500 najvecih kompanija u SAD. Globalni ETF poput VWCE prati i
              razvijena i trzista u razvoju sirom sveta. S&amp;P 500 je koncentrisaniji na SAD,
              dok je VWCE siri i diversifikovaniji.
            </div>
          </details>

          <details className="faq-item">
            <summary>Gde mogu da pocnem da investiram u ETF fondove iz Srbije?</summary>
            <div className="faq-answer">
              Jedna od najpopularnijih opcija za stanovnike Srbije je Interactive Brokers
              (IBKR), koji omogucava kupovinu ETF-ova uz niske naknade.
            </div>
          </details>
        </div>
      </div>
    </main>
  )
}
