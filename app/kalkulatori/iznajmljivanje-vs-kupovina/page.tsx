import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import IznajmljivanjeVsKupovinaKalkulator from './IznajmljivanjeVsKupovinaKalkulator'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Iznajmljivanje ili kupovina stana: šta se više isplati u Srbiji',
  description: 'Uporedi iznajmljivanje i kupovinu nekretnine kroz realne troškove, tačku preokreta (break-even) i dugoročnu finansijsku poziciju. Kalkulator i objašnjenje za Srbiju.',
  path: '/kalkulatori/iznajmljivanje-vs-kupovina',
})

const FAQ = [
  {
    q: 'Da li je uvek bolje kupiti stan nego iznajmljivati?',
    a: 'Ne. Kupovina je finansijski povoljnija za duži horizont, ali iznajmljivanje može biti pametnija odluka ako planiraš seliti u nekoliko godina, ako nemaš dovoljno učešća, ili ako alternativna ulaganja donose bolji prinos. Odluka zavisi od horizonta, kapitala, mobilnosti i discipline ulaganja, a ne od opšteprihvaćenih klišea.',
  },
  {
    q: 'Koliko učešća mi je potrebno za stambeni kredit?',
    a: 'Banke u Srbiji tipično zahtevaju između 10% i 30% učešća od vrednosti nekretnine, a najčešće je minimum 20%. Veće učešće znači manji kredit, nižu mesečnu ratu i manje ukupno plaćene kamate. Uz učešće treba planirati i troškove kupovine: porez na prenos, naknade, procenu i upis hipoteke, što zajedno može dostići 3-5% vrednosti nekretnine.',
  },
  {
    q: 'Šta je tačka preokreta (break-even) i šta mi govori?',
    a: 'Tačka preokreta (break-even) je godina kada neto finansijska pozicija kupca prestigne poziciju rentara. Pre te tačke, renter može imati bolji finansijski rezultat jer je izbegao inicijalne troškove i kamatu iz prvih godina kredita. Posle te tačke, kupac gradi kapital kroz otplatu duga i rast vrednosti nekretnine, dok renter nastavlja da plaća zakup. Kalkulator pokazuje tu godinu direktno na grafikonu.',
  },
  {
    q: 'Šta ako ne mogu da investiram razliku u mesečnim troškovima?',
    a: 'Ako renter ne ulaže razliku između kirije i mesečnih troškova kupovine, prinos na slobodni kapital je nula. U tom slučaju se rezultat pomera više u korist kupovine, jer kupac gradi kapital u nekretnini dok renter troši višak prihoda bez akumulacije. Kalkulator omogućava da postaviš prinos alternativne investicije na 0% i vidiš taj scenario.',
  },
  {
    q: 'Kako da znam koji prinos da upišem za alternativnu investiciju?',
    a: 'Zavisi od toga gde bi uložio kapital koji ne ide na učešće. Oročena štednja u Srbiji nosi oko 3-4% godišnje. Indeksni ETF fondovi su istorijski donosili oko 7-9% godišnje u evrima, ali uz veće kratkoročne oscilacije. Za konzervativnu procenu koristi 3-4%, za optimistični scenario 6-7%. Ne unosite prinos koji nisi spreman da stvarno ostvariš.',
  },
  {
    q: 'Da li finansijska analiza treba da bude jedini kriterijum?',
    a: 'Ne. Stabilnost zakupa, sloboda uređenja prostora, mobilnost i sigurnost su realni faktori koji imaju vrednost, ali ne ulaze u finansijsku računicu. Kupovina donosi sigurnost da te niko ne može iseliti i slobodu ulaganja u prostor. Iznajmljivanje donosi fleksibilnost i manje odgovornosti oko održavanja. Kalkulator pokriva finansijsku stranu, a ostale faktore procenjuješ sam.',
  },
]


export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Iznajmljivanje ili kupovina nekretnine',
            description: 'Uporedi iznajmljivanje i kupovinu kroz neto imovinu kroz vreme.',
            path: '/kalkulatori/iznajmljivanje-vs-kupovina',
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Iznajmljivanje ili kupovina nekretnine', path: '/kalkulatori/iznajmljivanje-vs-kupovina' },
          ]),
          faqSchema(FAQ.map((item) => ({ question: item.q, answer: item.a }))),
        ]}
      />
      {/* Header */}
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Iznajmljivanje ili kupovina nekretnine
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '560px', lineHeight: 1.6 }}>
            Uporedi dva scenarija i vidi koja opcija ti donosi bolju finansijsku poziciju kroz vreme.
          </p>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <IznajmljivanjeVsKupovinaKalkulator />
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

          <h2>Najveća finansijska odluka</h2>
          <p>
            Kupovina ili iznajmljivanje stana nije moralna ni ideološka odluka. To je finansijski scenario koji zavisi od vremena, lokacije, dostupnog kapitala i toga šta bi radio sa novcem koji ne ide na učešće.
          </p>
          <p>
            Kupovina može biti odlična odluka za duži horizont i stabilan životni plan. Iznajmljivanje može biti pametnija odluka ako planiraš selidbu, ako ne raspolažeš učešćem, ili ako alternativna ulaganja daju bolji prinos. Najgore je odlučivati pod pritiskom okoline, bez sopstvenih brojeva.
          </p>

          <h2>Šta kalkulator zapravo računa</h2>
          <p>
            Kalkulator ne poredi samo mesečnu kiriju i mesečnu ratu. Poredi neto finansijsku poziciju oba scenarija kroz vreme: koliko svaki ima na raspolaganju ako danas proda nekretninu ili likviduje investicioni portfelj.
          </p>
          <p>
            Kupac gradi kapital kroz otplatu duga i rast vrednosti nekretnine. Renter zadržava likvidnost, ne plaća inicijalne troškove i može investirati razliku između mesečnih rashoda. Tek kada se uzmu oba toka, rezultat postaje smislen.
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
            Najvažnije pitanje nije „da li je kirija bačen novac“, nego „kada kupovina počinje da daje bolji finansijski rezultat od iznajmljivanja“.
          </div>

          <h2>Kako da popuniš kalkulator</h2>
          <p>
            Za iznajmljivanje upiši mesečnu kiriju za stan koji bi iznajmio i depozit koji bi dao pri useljenju. Za kupovinu upiši cenu nekretnine, procenat učešća, kamatnu stopu i rok kredita.
          </p>
          <p>
            U sekciji pretpostavki možeš podesiti godišnji rast kirije, troškove kupovine kao procenat cene nekretnine, mesečno održavanje, godišnji rast vrednosti nekretnine i prinos alternativne investicije. Ako nisi siguran, ostavi podrazumevane vrednosti, a zatim ih menjaj i prati kako se rezultat pomera.
          </p>

          <h2>Šta znači tačka preokreta</h2>
          <p>
            Tačka preokreta (break-even) je godina kada neto finansijska pozicija kupca prestigne poziciju rentara. Na grafikonu je označena isprekidanom linijom.
          </p>
          <p>
            Pre te tačke, renter može imati bolji finansijski rezultat jer je izbegao inicijalne troškove kupovine i veliku kamatu iz prvih godina kredita. Posle te tačke, kupac akumulira kapital brže, jer otplaćuje dug i nekretnina raste u vrednosti, dok renter nastavlja da plaća zakup.
          </p>
          <p>
            Ako planiraš da ostaneš u mestu kraće od godine preokreta, iznajmljivanje verovatno daje bolji finansijski rezultat. Ako planiraš duže, kupovina može biti povoljnija.
          </p>

          <h2>Brojevi i život</h2>
          <p>
            Finansijska analiza je jedan deo odluke. Postoje faktori koje kalkulator ne meri: sigurnost da niko neće raskinuti ugovor i zatražiti prostor, sloboda uređenja i adaptacije, osećaj stabilnosti za porodicu, ali i fleksibilnost za selidbu zbog posla ili ličnih promena.
          </p>
          <p>
            Kupovina nosi i odgovornosti koje iznajmljivanje ne nosi: skupi kvarovi, renoviranje, upravljanje zgradom, vreme i energija oko svega toga. Ti faktori imaju vrednost, ali svako ih procenjuje drugačije. Kalkulator daje finansijsku sliku, a ostatak procene je tvoj.
          </p>

          <h2>Srpski kontekst</h2>
          <p>
            Cene nekretnina u Srbiji su u poslednjih nekoliko godina rasle brže od kirija i bruto zarada, što je pogoršalo dostupnost kupovine za mlađe kupce. Odnos cene stana i godišnje kirije u Beogradu je znatno iznad evropskog proseka, što znači da su prinosi od iznajmljivanja relativno niski u poređenju sa cenom.
          </p>
          <p>
            Stambeni krediti u Srbiji su uglavnom u evrima ili uz valutnu klauzulu vezanu za EUR. To znači da kurs dinara direktno utiče na visinu rate, što je valutni rizik koji treba uzeti u obzir ako su prihodi isključivo u dinarima. Uz to, pri kupovini se plaća porez na prenos apsolutnih prava od 2,5% za rabljene nekretnine, što je trošak koji ulazi u računicu inicijalnih troškova.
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
