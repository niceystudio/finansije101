import InvesticioniKalkulator from './InvesticioniKalkulator'

export const metadata = {
  title: 'Investicioni kalkulator: izračunajte rast ulaganja | Finansije101',
  description:
    'Besplatni investicioni kalkulator: unesite početno ulaganje, mesečne uplate i stopu prinosa i vidite kako vaš novac raste uz složeni kamatni račun. Upoređite oročenu štednju, ETF i bitcoin.',
}

export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      {/* Header */}
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 400, color: 'var(--grey-dark)', lineHeight: 1.1 }}>Investicioni kalkulator</h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '560px', lineHeight: 1.6 }}>
            Unesi početno ulaganje, mesečne uplate i stopu prinosa i vidi kako tvoj novac raste uz složeni kamatni račun.
          </p>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <InvesticioniKalkulator />
        </div>
      </div>

      {/* Scroll indicator */}
      <div style={{ textAlign: 'center', marginTop: '48px', marginBottom: '48px' }}>
        <a
          href="#seo"
          style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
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
            Saznajte više o kalkulatoru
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

      {/* SEO sadržaj */}
      <div id="seo" style={{ padding: '64px 24px 80px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2>Kako radi investicioni kalkulator</h2>
          <p>
            Kalkulator koristi formulu složenog kamatnog računa (compound interest) sa godišnjim pripisivanjem prinosa.
            Ovo znači da svake godine zarađuješ prinos ne samo na osnovno ulaganje, već i na sve prethodno zarađene prinose.
            Upravo taj efekat čini razliku između kratkoročnog i dugoročnog ulaganja.
          </p>
          <blockquote>
            <p>
              Ključna razlika između prostog i složenog kamatnog računa: kod prostog, 1.000 EUR uz 9% godišnje daje uvek
              90 EUR zarade. Kod složenog, zarada raste svake godine jer se prinos dodaje na sve veći iznos.
            </p>
          </blockquote>

          <h2>Formula za izračunavanje</h2>
          <p>
            Za jednokratno početno ulaganje bez mesečnih uplata, konačna vrednost je:
          </p>
          <blockquote>
            <p>Konačna vrednost = Početno ulaganje × (1 + stopa/100) ^ broj godina</p>
          </blockquote>
          <p>
            Kada se dodaju mesečne uplate, konvertuju se u godišnje (mesečna × 12) i pripisuju na početku svake godine
            pre nego što se prinos obračuna. Realna vrednost se dobija deljenjem nominalnog bilansa s kumulativnom
            inflacijom za isti period.
          </p>

          <h2>Nominalni vs. realni prinos</h2>
          <p>
            Nominalni prinos pokazuje koliko novca ćeš imati u budućnosti, ali ne govori koliko taj novac vredi
            u današnjoj kupovnoj moći. Realni prinos oduzima uticaj inflacije i pokazuje pravu vrednost ulaganja.
          </p>
          <p>
            Primer: ako uložiš 10.000 EUR na 20 godina uz 9% godišnji prinos, nominalni bilans biće oko 56.000 EUR.
            Uz inflaciju od 5,3% godišnje, realna kupovna moć tog iznosa biće ekvivalentna oko 19.500 EUR u današnjim
            cenama.
          </p>
          <blockquote>
            <p>
              Upravo zato je važno investirati: čak i kada nominalno zarađuješ, bez prinosa koji nadmašuje inflaciju
              tvoj novac realno gubi vrednost svake godine.
            </p>
          </blockquote>

          <h2>Referentne stope prinosa: šta znači svaka</h2>
          <p>
            <strong>Oročena štednja (~3%)</strong>: Najsigurnija opcija. Kamate su zagarantovane od banke i osigurane
            do 50.000 EUR po banci. Mana je što prinos od 3% godišnje ne nadmašuje srpsku inflaciju koja prosečno
            iznosi oko 5,3%.
          </p>
          <p>
            <strong>ETF VWCE (~9%)</strong>: Prosek godišnjeg prinosa za period 2015-2025. VWCE prati oko 3.700 kompanija
            iz celog sveta, što ga čini jednim od najdiversifikovanijih dostupnih instrumenata. Postoje godine sa
            negativnim prinosom (poput 2022. sa -18%), pa je ovaj instrument pogodan za duži vremenski horizont od
            10 ili više godina.
          </p>
          <p>
            <strong>Bitcoin (~27% Power Law)</strong>: Stopa zasnovana na Bitcoin Power Law modelu koji projektuje
            dugoročni prosečni godišnji rast na 10-godišnjem horizontu konzervativnije od istorijskog CAGR-a od ~76%.
            Bitcoin je visokorisični instrument koji u jednoj godini može izgubiti dve trećine vrednosti.
          </p>

          <h2>Česte greške pri planiranju investicija</h2>
          <p>
            <strong>Zanemarivanje inflacije.</strong> Mnogi posmatraju samo nominalni prinos i zaboravljaju da je cilj
            realnog ulaganja čuvanje kupovne moći, a ne samo uvećanje brojeva na računu.
          </p>
          <p>
            <strong>Precenjivanje kratkoročnih prinosa.</strong> Visoke istorijske stope ne garantuju iste rezultate
            u budućnosti, posebno za volatilne instrumente. Jednogodišnji prinos ne govori ništa o dugoročnoj
            perspektivi.
          </p>
          <p>
            <strong>Odlaganje početka.</strong> Zahvaljujući efektu složenog kamatnog računa, svaka godina odlaganja
            ima veliku cenu. Investitor koji počne 5 godina ranije i redovno ulaže može imati duplo veći konačni bilans.
          </p>

          <h2>Česta pitanja</h2>

          <details className="faq-item">
            <summary>Koliko često se pripisuje prinos u ovom kalkulatoru?</summary>
            <div className="faq-answer">
              Prinos se pripisuje jednom godišnje (godišnje složeno kamatanje). Ovo je konzervativniji pristup koji
              daje nešto niže rezultate od mesečnog ili dnevnog kamatanja. Za ETF fondove i dugoročne investicije,
              godišnje pripisivanje je realna aproksimacija.
            </div>
          </details>

          <details className="faq-item">
            <summary>Da li kalkulator uzima u obzir poreze na kapitalnu dobit?</summary>
            <div className="faq-answer">
              Ne. Rezultati su prikazani pre poreza. U Srbiji se na kapitalnu dobit ostvarenu od prodaje hartija od
              vrednosti plaća porez od 15%. Preporučujemo konsultaciju sa poreskim savetnikom za konkretan obračun.
            </div>
          </details>

          <details className="faq-item">
            <summary>Šta znači realni prinos i zašto je bitan?</summary>
            <div className="faq-answer">
              Realni prinos pokazuje koliko tvoj novac vredi u današnjoj kupovnoj moći, nakon oduzimanja uticaja
              inflacije. Nominalni bilans od 100.000 EUR za 25 godina ne znači isto što 100.000 EUR danas jer će
              cene biti drastično više. Realni prinos govori koliko zaista imaš kada sve izračunaš.
            </div>
          </details>

          <details className="faq-item">
            <summary>Koja je razlika između VWCE i S&P 500?</summary>
            <div className="faq-answer">
              S&P 500 prati 500 najvećih kompanija u SAD. VWCE prati oko 3.700 kompanija iz celog sveta, uključujući
              SAD, Evropu, Aziju i tržišta u razvoju. VWCE je šire diversifikovan, ali istorijski ima nešto niži
              prinos od S&P 500 jer uključuje manje dinamična tržišta.
            </div>
          </details>

          <details className="faq-item">
            <summary>Gde mogu da počnem da investiram u ETF fondove iz Srbije?</summary>
            <div className="faq-answer">
              Najpopularnija opcija za stanovnike Srbije je Interactive Brokers (IBKR), koji omogućava kupovinu
              VWCE i sličnih ETF fondova uz niske naknade. Postupak uključuje otvaranje naloga, verifikaciju
              identiteta i prenos sredstava.
            </div>
          </details>
        </div>
      </div>
    </main>
  )
}
