import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import { seoMeta } from '@/lib/seo'
import { IZVOR_PROGRAMA, PRETPOSTAVKE, PROVERENO, VAZECE } from '@/lib/porezi/parametri.ts'
import ProgresivniPorezKalkulator from './ProgresivniPorezKalkulator'

const PUTANJA = '/kalkulatori/progresivno-oporezivanje'
const fmt = (n: number) => n.toLocaleString('sr-RS')

export const metadata = seoMeta({
  title: 'Kalkulator progresivnog oporezivanja: simulacija predloga poreske reforme',
  description:
    'Informativna simulacija predloga Studentske liste: kako bi progresivni porez na zaradu, zbirni porez na nekretnine i porez na nasledstvo mogli da utiču na vaše finansije. Predlog nije usvojen.',
  path: PUTANJA,
})

const NAPOMENA =
  'Ovaj kalkulator prikazuje informativne simulacije na osnovu javno objavljenog studentskog predloga poreske reforme. Predlog ne definiše sve poreske stope, pragove i detalje obračuna. Rezultati hipotetičkih scenarija nisu zvaničan poreski obračun niti predstavljaju usvojene zakonske promene.'

const POZNATO = [
  'Uvodi se više razreda za progresivno oporezivanje dohotka.',
  'Razredi se primenjuju na mesečnu zaradu, prilikom isplate (na izvoru).',
  'Godišnji porez na dohodak građana se ukida.',
  'Neoporezivi deo zarade raste sa 23% na 35% prosečne zarade.',
  'Porez na imovinu postaje progresivan tako što se sve nekretnine jednog vlasnika računaju zbirno, a ne promenom stopa.',
  'Zbirni obračun vodi Poreska uprava, a prihod i dalje pripada opštinama.',
  'Gradovi mogu da uvedu dodatni namet na stanove koji su prazni duže od 12 meseci.',
  'Stope poreza na velika nasledstva rastu, a supružnik, porodični dom i visok neoporezivi iznos po nasledniku ostaju izvan poreza.',
]

const NEPOZNATO = [
  'Broj poreskih razreda za zaradu, njihove granice i stope.',
  'Da li se razredi primenjuju na bruto zaradu ili na osnovicu posle neoporezivog dela.',
  'Kako bi se oporezivali drugi prihodi od rada (ugovori o delu, autorski honorari) posle ukidanja godišnjeg poreza.',
  'Koja prosečna zarada se koristi za neoporezivi deo (mesečna, godišnja, iz koje godine) i kako se usklađuje.',
  'Kako se tačno računa zbirna osnovica za nekretnine u više opština i da li se menjaju umanjenja (primarni dom, amortizacija).',
  'Visina dodatnog nameta na prazne stanove i kako se dokazuje da je stan prazan.',
  'Neoporezivi iznos po nasledniku, granice i stope poreza na nasledstvo.',
  'Da li deca i roditelji, koji su danas oslobođeni poreza na nasleđe, ostaju oslobođeni, i šta se tačno smatra porodičnim domom.',
  'Od kada bi promene važile i da li bi bile postepene.',
]

const FAQ = [
  {
    q: 'Da li je ovaj predlog poreske reforme usvojen?',
    a: 'Ne. Reč je o predlogu iz programa Studentske liste („Privreda i finansije“, deo „Porezi“). Predlog za sada nije usvojen niti je postao zakon. Kalkulator samo pokazuje kako bi pojedine ideje iz programa mogle da izgledaju na konkretnim brojevima.',
  },
  {
    q: 'Odakle potiču poreske stope u hipotetičkom scenariju?',
    a: 'Program ne navodi konkretne stope ni granice razreda, pa su sve stope u hipotetičkom scenariju ilustrativne pretpostavke, označene u kalkulatoru. Iz programa su preuzeti samo principi: više razreda, obračun na mesečnu zaradu, ukidanje godišnjeg poreza, neoporezivi deo od 35% prosečne zarade, zbirni obračun nekretnina i zaštita supružnika i porodičnog doma kod nasledstva. Razrede i stope možete menjati po želji.',
  },
  {
    q: 'Kako se danas računa porez na zaradu u Srbiji?',
    a: `Porez na zaradu je 10% i plaća se na deo bruto zarade iznad neoporezivog iznosa. Neoporezivi iznos je ${fmt(VAZECE.neoporeziviIznos2026)} RSD mesečno u 2026, a od 1. januara 2027. iznosi ${fmt(VAZECE.neoporeziviIznos2027)} RSD. Primer: na bruto zaradu od 150.000 RSD porez je 10% od ${fmt(150_000 - VAZECE.neoporeziviIznos2026)} RSD, odnosno oko ${fmt(Math.round((150_000 - VAZECE.neoporeziviIznos2026) / 10))} RSD. Doprinosi za PIO, zdravstvo i nezaposlenost su posebna davanja i nisu deo poreza.`,
  },
  {
    q: 'Šta je godišnji porez na dohodak i koga se tiče?',
    a: 'Godišnji porez na dohodak plaćaju građani čiji je ukupan godišnji neto dohodak veći od trostruke prosečne godišnje zarade (za dohodak iz 2025. prag je bio 5.439.096 RSD). Stopa je 10%, a na deo iznad šestostruke prosečne zarade 15%, uz lične odbitke i umanjenje za mlađe od 40 godina. Program predlaže da se ovaj porez ukine, a da se progresivnost postigne kroz razrede na mesečnu zaradu.',
  },
  {
    q: 'Zašto tržišna vrednost stana nije isto što i poreska osnovica?',
    a: 'Porez na imovinu se ne računa od cene po kojoj biste prodali stan. Opština utvrđuje osnovicu tako što površinu množi prosečnom cenom kvadrata u zoni iz prethodne godine, a može je umanjiti za amortizaciju (do 1% godišnje, najviše 40%). Zato kalkulator koristi osnovicu iz vašeg rešenja kada je imate, a inače pretpostavku da je osnovica 80% tržišne vrednosti. Tu pretpostavku možete promeniti.',
  },
  {
    q: 'Šta znači da se nekretnine računaju zbirno?',
    a: 'Porez na imovinu ima progresivnu skalu: 0,4% do 10 miliona RSD osnovice, 0,6% do 25 miliona, 1% do 50 miliona i 2% iznad toga (zakonski maksimum). Danas svaka opština računa porez samo za nekretnine na svojoj teritoriji, pa vlasnik stanova u više gradova često ostaje u najnižem razredu. Predlog je da se sve nekretnine jednog vlasnika saberu, pa bi veća zbirna vrednost ušla u više razrede, bez promene samih stopa.',
  },
  {
    q: 'Da li bih po predlogu plaćao porez na nasleđenu porodičnu kuću?',
    a: 'Program navodi da porodični dom i supružnik ostaju izvan poreza na nasledstvo i da postoji visok neoporezivi iznos po nasledniku. Ne navodi koliki je taj iznos ni šta se tačno smatra porodičnim domom. Danas su deca, supružnik i roditelji potpuno oslobođeni poreza na nasleđe, drugi nasledni red plaća 1,5%, a ostali 2,5%.',
  },
  {
    q: 'Da li kalkulator čuva moje podatke?',
    a: 'Ne. Svi obračuni se rade u vašem pregledaču, bez slanja podataka na server i bez registracije. Ako kopirate link sa rezultatima, vrednosti su zapisane samo u tom linku.',
  },
]

export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }} className="pp-stranica">
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Kalkulator progresivnog oporezivanja',
            description: 'Informativna simulacija predloga poreske reforme: porez na zaradu, nekretnine i nasledstvo.',
            path: PUTANJA,
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Kalkulator progresivnog oporezivanja', path: PUTANJA },
          ]),
          faqSchema(FAQ.map((item) => ({ question: item.q, answer: item.a }))),
        ]}
      />

      {/* Naslov */}
      <div style={{ padding: '48px 24px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Kalkulator progresivnog oporezivanja
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '640px', lineHeight: 1.6 }}>
            Simulacija predloga poreske reforme iz programa Studentske liste: kako bi predložene promene mogle da utiču na vašu zaradu,
            nekretnine i nasledstvo. Predlog je za sada samo predlog i nije usvojen.
          </p>
        </div>
      </div>

      {/* Edukativna napomena */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            role="note"
            style={{
              background: 'var(--warning-soft)',
              border: '1px solid color-mix(in srgb, var(--warning) 25%, transparent)',
              borderLeft: '4px solid var(--warning)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 20px',
              fontSize: '14px',
              lineHeight: 1.65,
              color: 'var(--text-primary)',
            }}
          >
            <p style={{ fontWeight: 700, marginBottom: '6px' }}>Važno: ovo je simulacija predloga, ne važeći zakon</p>
            <p>{NAPOMENA}</p>
          </div>

          <details className="pp-poznato pp-ne-stampaj calc-panel" style={{ padding: '16px 20px' }}>
            <summary style={{ cursor: 'pointer', fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Šta je poznato, a šta još nije definisano?
            </summary>
            <div className="pp-poznato-grid" style={{ marginTop: '16px' }}>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--info-text)', marginBottom: '8px' }}>
                  Poznato iz programa
                </p>
                <ul style={{ paddingLeft: '18px', listStyle: 'disc', fontSize: '14px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                  {POZNATO.map((x) => (
                    <li key={x} style={{ marginBottom: '4px' }}>{x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--warning-text)', marginBottom: '8px' }}>
                  Nije definisano (zato koristimo pretpostavke)
                </p>
                <ul style={{ paddingLeft: '18px', listStyle: 'disc', fontSize: '14px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                  {NEPOZNATO.map((x) => (
                    <li key={x} style={{ marginBottom: '4px' }}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>
              Izvor:{' '}
              <a href={IZVOR_PROGRAMA} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-navy)', textDecoration: 'underline' }}>
                program „Privreda i finansije“, deo „Porezi“
              </a>
              . Važeće vrednosti provereno {PROVERENO}
            </p>
          </details>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '32px 24px 0' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <ProgresivniPorezKalkulator />
        </div>
      </div>

      {/* Scroll indikator */}
      <div className="pp-ne-stampaj" style={{ textAlign: 'center', marginTop: '48px', marginBottom: '48px' }}>
        <a href="#seo" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textDecoration: 'none' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Saznajte više o kalkulatoru
          </span>
          <span style={{ fontSize: '20px', color: 'var(--blue-primary)', animation: 'bounce 1.5s ease-in-out infinite', display: 'block' }}>↓</span>
        </a>
      </div>

      {/* Objašnjenje i FAQ */}
      <div id="seo" className="pp-ne-stampaj" style={{ padding: '64px 24px 80px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2>Kako kalkulator funkcioniše</h2>
          <p>
            Kalkulator za svaki porez računa dva scenarija. <strong>Trenutni scenario</strong> prati važeće propise u Srbiji. <strong>Hipotetički
            scenario</strong> primenjuje principe iz programa Studentske liste. Program je za sada samo predlog, a ne zakon, i ne navodi sve
            stope i pragove, pa ih kalkulator popunjava pretpostavkama koje su u kalkulatoru jasno označene i koje možete menjati. Svi
            rezultati se ažuriraju odmah pri promeni bilo kog podatka.
          </p>
          <p>
            Obračuni se rade celobrojnom aritmetikom u parama, da bi se izbegle greške zaokruživanja. Glavni rezultati su zaokruženi na 100
            RSD jer i važeći podaci (prosečna zarada, kurs, procena vrednosti nekretnine) nose nepreciznost, pa veća tačnost ne bi imala smisla.
          </p>

          <h3>Modul 1: porez na zaradu</h3>
          <p>
            Danas se porez na zaradu plaća po stopi od {VAZECE.porezNaZaradeStopa}% na deo bruto 1 zarade iznad neoporezivog iznosa od{' '}
            {fmt(VAZECE.neoporeziviIznos2026)} RSD (od 2027: {fmt(VAZECE.neoporeziviIznos2027)} RSD). Kalkulator uz to računa i godišnji porez
            na dohodak građana, koji plaćaju oni sa godišnjim neto dohotkom većim od trostruke prosečne godišnje zarade, uz lične odbitke od 40%
            prosečne godišnje zarade za obveznika i 15% po izdržavanom članu, i umanjenje za mlađe od 40 godina.
          </p>
          <p>
            U hipotetičkom scenariju neoporezivi deo je {PRETPOSTAVKE.neoporeziviPredlogPct}% prosečne zarade, kako navodi program. Na ostatak
            (poresku osnovicu) primenjuju se progresivni razredi: svaki deo osnovice oporezuje se stopom svog razreda, a ne cela zarada najvišom
            stopom. Podrazumevani razredi su ilustrativni: do 100.000 RSD 10%, od 100.001 do 200.000 RSD 15% i preko 200.000 RSD 20%. Izbor
            „Samo viši neoporezivi deo“ zadržava jednu stopu od 10% i pokazuje efekat samo te promene. Godišnji porez u hipotetičkom scenariju ne
            postoji, jer program predlaže da se ukine.
          </p>
          <p>
            Doprinosi za penzijsko i zdravstveno osiguranje i za nezaposlenost (ukupno 19,9% na teret zaposlenog) nisu porez i ne menjaju se
            predlogom. Prikazani su samo informativno, da bi se video neto iznos.
          </p>

          <h3>Modul 2: porez na nekretnine</h3>
          <p>
            Za svaku nekretninu unosite tržišnu vrednost, udeo vlasništva i opštinu. Kalkulator iz tržišne vrednosti procenjuje poresku osnovicu
            (podrazumevano {PRETPOSTAVKE.odnosOsnovicePct}%), osim ako upišete osnovicu iz rešenja. Danas se progresivna skala (do 0,4%, 0,6%,
            1% i 2%) primenjuje odvojeno u svakoj opštini. U hipotetičkom scenariju sve nekretnine se sabiraju i skala se primenjuje na zbir, sa
            istim stopama, jer program kaže da se progresivnost postiže „ne promenom stopa, već računanjem svih nekretnina zbirno“. Ako želite,
            možete zadati i sopstvene hipotetičke stope.
          </p>
          <p>
            Za stanove prazne duže od 12 meseci kalkulator posebno prikazuje mogući dodatni namet. Program kaže samo da gradovi mogu da ga uvedu,
            pa je stopa od {String(PRETPOSTAVKE.dodatniPorezPrazniPct).replace('.', ',')}% godišnje čisto ilustrativna. Umanjenje za stan u kome
            vlasnik živi (50%, najviše 20.000 RSD) primenjeno je u oba scenarija.
          </p>

          <h3>Modul 3: porez na nasledstvo</h3>
          <p>
            Danas su naslednici prvog naslednog reda (deca, unuci), supružnik i roditelji oslobođeni poreza na nasleđe. Drugi nasledni red plaća
            1,5%, a ostali 2,5%. U hipotetičkom scenariju supružnik i porodični dom su izuzeti, kako navodi program, a porez se plaća samo na deo
            vrednosti po nasledniku iznad neoporezivog iznosa. Neoporezivi iznos (podrazumevano {fmt(PRETPOSTAVKE.nasledstvoNeoporeziviRsd)} RSD)
            i stope (5% i 10%) su ilustrativni, jer ih program ne definiše. Kalkulator ne pretpostavlja automatski da današnja oslobođenja važe i
            u predlogu, ali to možete uključiti.
          </p>

          <h3>Modul 4: ukupna slika</h3>
          <p>
            Poslednji modul sabira godišnju razliku u porezu na zaradu i imovinu i prikazuje je u dinarima i procentima. Porez na nasledstvo je
            jednokratan, pa se prikazuje odvojeno i ne ulazi u godišnji zbir. Rezultate možete odštampati ili sačuvati kao PDF, a link sa
            rezultatima pamti sve unete vrednosti.
          </p>

          <h2>Šta je poznato, a šta još nije definisano</h2>
          <p>Iz programa su poznati sledeći principi:</p>
          <ul>
            {POZNATO.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>Za precizan obračun nedostaju sledeće informacije:</p>
          <ul>
            {NEPOZNATO.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>

          <h2>Izvori</h2>
          <ul>
            <li>
              <a href={IZVOR_PROGRAMA} target="_blank" rel="noopener noreferrer">Studentska lista: program „Privreda i finansije“</a>, deo „Porezi“.
            </li>
            <li>Zakon o porezu na dohodak građana: stopa 10%, neoporezivi iznos, godišnji porez (čl. 87 i 88).</li>
            <li>Zakon o porezima na imovinu: stope (čl. 11), umanjenje za stan u kome obveznik stanuje (čl. 13), porez na nasleđe (čl. 19 i 21).</li>
            <li>Republički zavod za statistiku: prosečna bruto zarada za septembar 2026 ({fmt(VAZECE.prosecnaBrutoZarada)} RSD).</li>
          </ul>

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
