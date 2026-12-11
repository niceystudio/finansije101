import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import InvesticioniKalkulator from './InvesticioniKalkulator'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Investicioni kalkulator: izračunajte rast ulaganja',
  description: 'Besplatni investicioni kalkulator: unesi početno ulaganje, mesečne uplate i stopu prinosa i vidi kako tvoj novac raste uz složeni kamatni račun. Uporedi oročenu štednju, S&P 500, globalni ETF i bitcoin.',
  path: '/kalkulatori/investiranje',
})


const FAQ = [
    { question: 'Koliko često se pripisuje prinos u ovom kalkulatoru?', answer: 'Prinos se obračunava mesečno, po stopi koja za celu godinu daje tačno unetu godišnju stopu. Mesečne uplate ulaze na kraju svakog meseca, pa prinos na njih nije precenjen.' },
    { question: 'Da li kalkulator uzima u obzir poreze na kapitalnu dobit?', answer: 'Ne. Rezultati su prikazani pre poreza. U Srbiji se na kapitalnu dobit ostvarenu od prodaje hartija od vrednosti plaća porez od 15%.' },
    { question: 'Šta znači realni prinos i zašto je bitan?', answer: 'Realni prinos pokazuje koliko tvoj novac vredi u današnjoj kupovnoj moći, nakon oduzimanja uticaja inflacije. Nominalni broj može izgledati impresivno, ali bez tog koraka ne znaš koliko zaista možeš da kupiš za taj novac.' },
    { question: 'Koja je razlika između S&P 500 i globalnog ETF-a poput VWCE?', answer: 'S&P 500 prati 500 najvećih kompanija u SAD. Globalni ETF poput VWCE prati i razvijena i tržišta u razvoju širom sveta. S&P 500 je koncentrisaniji na SAD, dok je VWCE širi i diversifikovaniji.' },
    { question: 'Gde mogu da počnem da investiram u ETF fondove iz Srbije?', answer: 'Jedna od najpopularnijih opcija za stanovnike Srbije je Interactive Brokers (IBKR), koji omogućava kupovinu ETF-ova uz niske naknade.' },
]

export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Investicioni kalkulator',
            description: 'Izračunaj rast ulaganja uz složeni kamatni račun.',
            path: '/kalkulatori/investiranje',
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Investicioni kalkulator', path: '/kalkulatori/investiranje' },
          ]),
          faqSchema(FAQ),
        ]}
      />
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1
            style={{
              marginBottom: '12px',
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(36px, 5vw, 52px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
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
            Unesi početno ulaganje, mesečne uplate i stopu prinosa i vidi kako tvoj novac
            raste uz složeni kamatni račun.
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

      <div id="seo" style={{ padding: '64px 24px 80px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2>Kako radi investicioni kalkulator</h2>
          <p>
            Kalkulator koristi formulu složenog kamatnog računa sa mesečnim obračunom.
            Godišnja stopa se preračunava u mesečnu tako da je prinos za celu godinu tačno
            jednak unetoj stopi. To znači da zarađuješ prinos ne samo na osnovno ulaganje,
            već i na sve prethodno ostvarene prinose.
          </p>
          <blockquote>
            <p>
              Ključna razlika između prostog i složenog kamatnog računa: kod prostog, 1.000
              EUR uz 9% godišnje daje uvek 90 EUR zarade. Kod složenog, zarada raste svake
              godine jer se prinos dodaje na sve veći iznos.
            </p>
          </blockquote>

          <h2>Formula za izračunavanje</h2>
          <p>Za jednokratno početno ulaganje bez mesečnih uplata, konačna vrednost je:</p>
          <blockquote>
            <p>Konačna vrednost = Početno ulaganje × (1 + stopa/100) ^ broj godina</p>
          </blockquote>
          <p>
            Kada se dodaju mesečne uplate, svaka uplata se ulaže na kraju meseca i od tada
            zarađuje prinos. Realna vrednost se dobija deljenjem
            nominalnog bilansa sa kumulativnom inflacijom za isti period.
          </p>

          <h2>Nominalni vs. realni prinos</h2>
          <p>
            Nominalni prinos pokazuje koliko novca ćeš imati u budućnosti, ali ne govori
            koliko taj novac vredi u današnjoj kupovnoj moći. Realni prinos oduzima uticaj
            inflacije i pokazuje pravu vrednost ulaganja.
          </p>
          <p>
            Kada uključiš inflaciju u kalkulatoru, narandžasta linija na grafikonu ne prikazuje
            inflaciju kao procenat po godinama. Ona pokazuje koliko bi nominalni portfolio
            vredeo u današnjem novcu nakon odbitka kumulativne inflacije kroz vreme.
          </p>
          <blockquote>
            <p>
              Upravo zato je važno investirati: čak i kada nominalno zarađuješ, bez prinosa
              koji nadmašuje inflaciju tvoj novac realno gubi vrednost svake godine.
            </p>
          </blockquote>

          <h2>Referentne stope prinosa: šta znači svaka</h2>
          <p>
            <strong>Oročena štednja (~3%)</strong>: Najsigurnija opcija. Kamate su
            zagarantovane od banke i osigurane do 50.000 EUR po banci. Mana je što prinos od
            3% godišnje često ne nadmašuje dugoročnu inflaciju.
          </p>
          <p>
            <strong>S&amp;P 500 (~14%)</strong>: Prosečan godišnji prinos (CAGR) indeksa za
            poslednjih 15 godina, u dolarima i sa reinvestiranim dividendama. S&amp;P 500 prati
            500 najvećih američkih kompanija i često služi kao osnovni benchmark za dugoročno
            investiranje. Dugoročni istorijski prosek je bliži 10%, pa ovu stopu treba čitati
            kao rezultat jednog natprosečno dobrog perioda.
          </p>
          <p>
            <strong>All-World ETF, VWCE (~11%)</strong>: Prosečan godišnji prinos (CAGR)
            globalnog indeksa FTSE All-World za poslednjih 15 godina, u dolarima i sa
            reinvestiranim dividendama. Pokriva i razvijena tržišta i tržišta u razvoju, pa je
            diversifikovaniji od S&amp;P 500, ali je prinos u ovom periodu bio niži. Sam VWCE
            fond nema 15 godina istorije, pa se računa prinos indeksa koji prati.
          </p>
          <p>
            <strong>Bitcoin (~30%)</strong>: Agresivna referentna stopa zasnovana na dugoročnim
            modelima i scenarijima za Bitcoin, a ne na garantovanom proseku. Istorijski CAGR za
            poslednjih 15 godina je znatno viši, ali je posledica vrlo niske početne cene i ne
            može se projektovati unapred. Ova stopa služi za ilustraciju potencijala i rizika,
            ne kao obećanje prinosa.
          </p>

          <h2>Česte greške pri planiranju investicija</h2>
          <p>
            <strong>Zanemarivanje inflacije.</strong> Mnogi posmatraju samo nominalni prinos i
            zaboravljaju da je cilj ulaganja očuvanje kupovne moći, a ne samo uvećanje brojeva
            na računu.
          </p>
          <p>
            <strong>Precenjivanje kratkoročnih prinosa.</strong> Visoke istorijske stope ne
            garantuju iste rezultate u budućnosti, posebno za volatilne instrumente.
          </p>
          <p>
            <strong>Odlaganje početka.</strong> Zahvaljujući efektu složenog kamatnog računa,
            svaka godina odlaganja ima veliku cenu.
          </p>

          <h2>Česta pitanja</h2>

          <details className="faq-item">
            <summary>Koliko često se pripisuje prinos u ovom kalkulatoru?</summary>
            <div className="faq-answer">
              Prinos se obračunava mesečno, po stopi koja za celu godinu daje tačno unetu
              godišnju stopu. Mesečne uplate ulaze na kraju svakog meseca, pa prinos na njih
              nije precenjen.
            </div>
          </details>

          <details className="faq-item">
            <summary>Da li kalkulator uzima u obzir poreze na kapitalnu dobit?</summary>
            <div className="faq-answer">
              Ne. Rezultati su prikazani pre poreza. U Srbiji se na kapitalnu dobit ostvarenu
              od prodaje hartija od vrednosti plaća porez od 15%.
            </div>
          </details>

          <details className="faq-item">
            <summary>Šta znači realni prinos i zašto je bitan?</summary>
            <div className="faq-answer">
              Realni prinos pokazuje koliko tvoj novac vredi u današnjoj kupovnoj moći, nakon
              oduzimanja uticaja inflacije. Nominalni broj može izgledati impresivno, ali bez
              tog koraka ne znaš koliko zaista možeš da kupiš za taj novac.
            </div>
          </details>

          <details className="faq-item">
            <summary>Koja je razlika između S&amp;P 500 i globalnog ETF-a poput VWCE?</summary>
            <div className="faq-answer">
              S&amp;P 500 prati 500 najvećih kompanija u SAD. Globalni ETF poput VWCE prati i
              razvijena i tržišta u razvoju širom sveta. S&amp;P 500 je koncentrisaniji na SAD,
              dok je VWCE širi i diversifikovaniji.
            </div>
          </details>

          <details className="faq-item">
            <summary>Gde mogu da počnem da investiram u ETF fondove iz Srbije?</summary>
            <div className="faq-answer">
              Jedna od najpopularnijih opcija za stanovnike Srbije je Interactive Brokers
              (IBKR), koji omogućava kupovinu ETF-ova uz niske naknade.
            </div>
          </details>
        </div>
      </div>
    </main>
  )
}
