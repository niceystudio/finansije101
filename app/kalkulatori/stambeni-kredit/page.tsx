import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import StambeniKreditKalkulator from './StambeniKreditKalkulator'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Kalkulator stambenog kredita: mesečna rata, kamata i plan otplate',
  description: 'Izračunaj mesečnu ratu stambenog kredita, ukupnu kamatu i plan otplate. Jednostavan kalkulator za Srbiju uz objašnjenje učešća, roka i kamatne stope.',
  path: '/kalkulatori/stambeni-kredit',
})

const FAQ = [
  {
    q: 'Koliko učešća je potrebno za stambeni kredit u Srbiji?',
    a: 'Banke u Srbiji tipično zahtevaju između 10% i 30% učešća od vrednosti nekretnine. Najčešće je minimum 20%. Veće učešće smanjuje iznos kredita i ukupno plaćenu kamatu, a banci daje manji rizik, pa može uticati i na povoljniju kamatnu stopu.',
  },
  {
    q: 'Šta je plan amortizacije?',
    a: 'Plan amortizacije je raspored svih rata od prve do poslednje. Za svaku ratu pokazuje koliki deo ide na kamatu, a koliki na otplatu glavnice. Na početku kredita dominantno platiš kamatu, a prema kraju sve više otplaćuješ samu pozajmicu. To je normalno za anuitetski model i važi za sve standardne stambene kredite.',
  },
  {
    q: 'Da li je bolji rok od 20 ili 30 godina?',
    a: 'Kraći rok znači viša mesečna rata, ali znatno manje ukupno plaćene kamate i raniji kraj obaveze. Duži rok znači niža rata i više prostora u mesečnom budžetu, ali znatno više ukupno plaćeno banci. Preporučuje se da mesečna rata ne prelazi 30-35% mesečnih prihoda, pa taj limit često određuje koji rok je realan.',
  },
  {
    q: 'Da li refinansiranje kredita ima smisla?',
    a: 'Refinansiranje može imati smisla ako tržišne kamate padnu za više od 1 procentni poen ispod tvoje sadašnje stope, posebno u prvoj polovini roka kada je ostatak duga velik. Treba uzeti u obzir troškove refinansiranja: naknadu za prevremenu otplatu, novu procenu nekretnine i administrativne troškove. Kalkulator ti može pokazati razliku između stare i nove rate.',
  },
  {
    q: 'Koliki deo prihoda sme da ode na ratu?',
    a: 'Opšte pravilo je da rata ne bi trebalo da prelazi 30-35% neto mesečnih prihoda domaćinstva. Banke u Srbiji uglavnom odobravaju kredit ako rata zajedno sa ostalim kreditnim obavezama ne prelazi 40-45% primanja. Ispod tog limita je dobro, ali i lično ograničenje prihoda može biti niže od bankarskog.',
  },
  {
    q: 'Šta se dešava ako ne mogu da platim ratu?',
    a: 'Propuštena rata ulazi u kašnjenje i generiše zateznu kamatu koja je viša od ugovorne. Posle dužeg kašnjenja banka može proglasiti kredit dospelim i pokrenuti izvršenje na nekretnini. Pre nego što se nađeš u teškoći, vredi kontaktirati banku i tražiti restrukturiranje ili odlaganje rata, jer to je u interesu obe strane.',
  },
]


export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Kalkulator stambenog kredita',
            description: 'Izračunaj mesečnu ratu, ukupnu kamatu i plan otplate stambenog kredita.',
            path: '/kalkulatori/stambeni-kredit',
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Kalkulator stambenog kredita', path: '/kalkulatori/stambeni-kredit' },
          ]),
          faqSchema(FAQ.map((item) => ({ question: item.q, answer: item.a }))),
        ]}
      />
      {/* Header */}
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Kalkulator stambenog kredita
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '560px', lineHeight: 1.6 }}>
            Izračunajte mesečnu ratu, ukupnu kamatu i kompletan plan otplate.
          </p>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <StambeniKreditKalkulator />
        </div>
      </div>

      {/* Scroll indicator */}
      <div style={{ textAlign: 'center', marginTop: '48px', marginBottom: '48px' }}>
        <a
          href="#seo"
          style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
        >
          <span style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Saznajte više o kalkulatoru
          </span>
          <span style={{ fontSize: '20px', color: 'var(--blue-primary)', animation: 'bounce 1.5s ease-in-out infinite', display: 'block' }}>
            ↓
          </span>
        </a>
      </div>

      {/* SEO sadržaj */}
      <div id="seo" style={{ padding: '64px 24px 80px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>

          <h2>Šta ovaj kalkulator računa</h2>
          <p>
            Kalkulator računa mesečnu anuitetsku ratu po standardnoj formuli za fiksnu kamatnu stopu. Uz ratu, daje i ukupno plaćenu kamatu, ukupan iznos isplate, datum poslednje rate i kompletan plan amortizacije po mesecima i godinama.
          </p>
          <p>
            Plan amortizacije prikazuje tačno koliko od svake rate odlazi na kamatu, a koliko smanjuje samu pozajmicu. To pomaže da vidiš kada je tačka preloma između kamate i glavnice.
          </p>

          <h2>Kako tumačiti rezultate</h2>
          <p>
            Mesečna rata nije isto što i ukupni trošak kredita. Na početku otplate, veći deo svake rate čini kamata, a manji deo smanjuje dug. To se postepeno menja, ali u prvim godinama kredita plaćaš uglavnom kamatu.
          </p>
          <p>
            Zbog toga ukupno plaćena kamata za duži rok može biti jednaka ili čak veća od iznosa samog kredita. Za kredit od 80.000 EUR na 30 godina po stopi od 5%, ukupna kamata je oko 74.600 EUR, skoro koliko i sam kredit.
          </p>
          <div
            style={{
              background: 'var(--beige-light)',
              borderLeft: '3px solid var(--beige)',
              padding: '16px 20px',
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              margin: '20px 0',
            }}
          >
            Veće učešće i kraći rok otplate smanjuju ukupnu kamatu više nego što izgleda na prvi pogled. Pre nego što biraš rok, pogledaj „Ukupno plaćeno“ za svaki scenario.
          </div>

          <h2>Kako funkcioniše stambeni kredit u Srbiji</h2>
          <p>
            Banka finansira razliku između cene nekretnine i učešća koje kupac unosi sopstvenim sredstvima. Kupljena nekretnina služi kao hipoteka, tj. kao zalog kojim banka obezbeđuje povraćaj novca. Dok traje kredit, nekretnina je tehnički pod teretom, ali kupac u njoj živi i njome raspolaže.
          </p>
          <p>
            Krediti u Srbiji su najčešće u evrima ili uz valutnu klauzulu vezanu za EUR, što znači da kurs direktno utiče na visinu rate u dinarima. To je valutni rizik koji treba uzeti u obzir ako su prihodi isključivo u dinarima.
          </p>

          <h2>Fiksna ili varijabilna kamatna stopa</h2>
          <p>
            Ovaj kalkulator koristi model fiksne stope, što znači da rata ostaje ista tokom celog perioda otplate. U praksi, mnogi stambeni krediti u Srbiji imaju stopu vezanu za EURIBOR ili drugu referentnu vrednost, što znači da rata može rasti ili padati.
          </p>
          <p>
            Kada biraš između fiksne i varijabilne stope, razmotri: fiksna stopa pruža sigurnost i predvidivost budžeta, varijabilna je obično niža na početku, ali nosi rizik rasta. Za dugoročne kredite sa niskim sopstvenim rezervama, fiksna stopa je generalno sigurnija opcija.
          </p>

          <h2>Troškovi koji nisu vidljivi u mesečnoj rati</h2>
          <p>
            Mesečna rata pokriva samo anuitet. Uz uzimanje kredita dolaze i jednokratni troškovi:
          </p>
          <ul>
            <li><strong>Naknada za obradu kredita</strong> (tipično 0,5–1% iznosa kredita)</li>
            <li><strong>Procena vrednosti nekretnine</strong> od strane bankarskog procenitelja</li>
            <li><strong>Osiguranje nekretnine i života</strong>, koje neke banke uslovljavaju</li>
            <li><strong>Upis hipoteke</strong> i ostali pravni troškovi</li>
            <li><strong>Porez na prenos apsolutnih prava</strong> (2,5% tržišne vrednosti za rabljene nekretnine)</li>
          </ul>
          <p>
            Svi ovi troškovi mogu zbrojeno dostići 3–5% vrednosti nekretnine i trebalo bi ih planirati uz učešće.
          </p>

          <h2>Praktični saveti pre uzimanja kredita</h2>
          <p>
            Komparacija banaka po nominalnoj kamati nije dovoljna. Svaka banka ima različite naknade, uslove za osiguranje i odredbe za prevremenu otplatu. Jedino merilo koje uzima sve u obzir je EKS (efektivna kamatna stopa), koji banke moraju da navedu u ponudi.
          </p>
          <p>
            Pre potpisivanja, proveri i koliko košta prevremena otplata dela ili celog kredita. Neke banke to naplaćuju procentualno, što može biti relevantan trošak ako planiraš da kredit zatvoriš ranije.
          </p>

          {/* FAQ */}
          <h2>Često postavljana pitanja</h2>
          <div>
            {FAQ.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <div className="faq-answer">{item.a}</div>
              </details>
            ))}
          </div>

        </div>
      </div>
    </main>
  )
}
