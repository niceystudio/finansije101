import Link from 'next/link'
import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import { seoMeta } from '@/lib/seo'
import OdlazakKalkulator from './OdlazakKalkulator'

const PATH = '/kalkulatori/kada-u-penziju'

export const metadata = seoMeta({
  title: 'Kalkulator za odlazak u penziju: kada mogu u penziju',
  description: 'Unesi pol, datum rođenja i staž i saznaj kada najranije možeš u penziju po PIO pravilima. Uslovi za žene i muškarce, prevremena penzija i umanjenje.',
  path: PATH,
})

// Rasponi su provereni u tests/odlazak.test.ts.
const GRANICE_ZENE = [
  { godina: '2026.', granica: '64 godine', rodjene: 'do 31. 12. 1962.' },
  { godina: '2027.', granica: '64 godine i 2 meseca', rodjene: '1. 1. 1963. do 31. 10. 1963.' },
  { godina: '2028.', granica: '64 godine i 4 meseca', rodjene: '1. 11. 1963. do 31. 8. 1964.' },
  { godina: '2029.', granica: '64 godine i 6 meseci', rodjene: '1. 9. 1964. do 30. 6. 1965.' },
  { godina: '2030.', granica: '64 godine i 8 meseci', rodjene: '1. 7. 1965. do 30. 4. 1966.' },
  { godina: '2031.', granica: '64 godine i 10 meseci', rodjene: '1. 5. 1966. do 28. 2. 1967.' },
  { godina: 'od 2032.', granica: '65 godina', rodjene: 'od 1. 3. 1967.' },
]

// 0,34% po mesecu, najviše 20,4%; iznosi za penziju od 50.000 RSD pre umanjenja.
const UMANJENJA = [
  { ranije: '6 meseci', procenat: '2,04%', iznos: '48.980 RSD' },
  { ranije: '1 godinu', procenat: '4,08%', iznos: '47.960 RSD' },
  { ranije: '2 godine', procenat: '8,16%', iznos: '45.920 RSD' },
  { ranije: '3 godine', procenat: '12,24%', iznos: '43.880 RSD' },
  { ranije: '5 godina', procenat: '20,4%', iznos: '39.800 RSD' },
]

const FAQ = [
  {
    q: 'Sa koliko godina žene idu u penziju?',
    a: 'U 2026. sa 64 godine, a u 2027. sa 64 godine i 2 meseca, uz najmanje 15 godina staža. Granica raste za dva meseca godišnje, dok 2032. ne dostigne 65 godina, koliko važi i za muškarce.',
  },
  {
    q: 'Sa koliko godina muškarci idu u penziju?',
    a: 'Sa 65 godina i najmanje 15 godina staža. Ranije mogu sa 45 godina staža bez umanjenja, ili sa 60 godina i 40 godina staža uz trajno umanjenje.',
  },
  {
    q: 'Mogu li u penziju sa 40 godina staža?',
    a: 'Da, ako imaš najmanje 60 godina. To je prevremena starosna penzija i ona se trajno umanjuje za 0,34% za svaki mesec koji nedostaje do starosne granice, najviše za 20,4%.',
  },
  {
    q: 'Šta znači trajno umanjenje penzije?',
    a: 'To je procenat za koji je penzija manja do kraja života ako odeš u prevremenu penziju. Za svaki mesec ranijeg odlaska gubi se 0,34%. Na primer, ako odeš godinu dana ranije, umesto 50.000 RSD primaš 47.960 RSD, i to umanjenje ostaje stalno.',
  },
  {
    q: 'Da li umanjenje prestaje kad napunim 65 godina?',
    a: 'Ne. Umanjenje ostaje i posle 65. godine. Izbegava se samo ako sačekaš starosnu granicu ili skupiš 45 godina staža pre nego što odeš u penziju.',
  },
  {
    q: 'Mogu li u penziju sa 45 godina staža pre 60. godine?',
    a: 'Da. Sa 45 godina staža osiguranja u penziju se ide bez obzira na godine života i bez umanjenja.',
  },
  {
    q: 'Da li žene sa decom mogu ranije u penziju?',
    a: 'Ne. Poseban staž po osnovu dece povećava iznos penzije, ali se ne računa u uslov za odlazak. Za jedno i dvoje dece zahtev može da se podnese tek od 2032. godine.',
  },
  {
    q: 'Šta ako imam manje od 15 godina staža?',
    a: 'Sa manje od 15 godina staža nema prava na starosnu penziju, bez obzira na godine života. Možeš da nastaviš da radiš i posle starosne granice dok ne skupiš 15 godina.',
  },
  {
    q: 'Kada se podnosi zahtev za penziju?',
    a: 'Zahtev se podnosi PIO fondu, a zaposleni pravo ostvaruju posle prestanka osiguranja, odnosno radnog odnosa. Penzija se isplaćuje od dana ispunjenja uslova ako se zahtev podnese u roku od šest meseci. Žene koje uslov ispune krajem godine treba da predaju zahtev do 31. decembra, jer od 1. januara važi viša granica.',
  },
]

export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Kalkulator za odlazak u penziju',
            description: 'Najraniji datum odlaska u penziju po pravilima PIO sistema u Srbiji.',
            path: PATH,
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Kada mogu u penziju', path: PATH },
          ]),
          faqSchema(FAQ.map((item) => ({ question: item.q, answer: item.a }))),
        ]}
      />
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Kada mogu u penziju?
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '560px', lineHeight: 1.6 }}>
            Unesi datum rođenja i staž i saznaj najraniji datum odlaska u penziju u Srbiji, bez prijave.
          </p>
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <OdlazakKalkulator />
        </div>
      </div>

      <div id="seo" style={{ padding: '64px 24px 80px' }}>
        <div className="prose" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2>Uslovi za odlazak u penziju</h2>
          <p>Dovoljno je da ispuniš jedan od tri uslova iz Zakona o penzijskom i invalidskom osiguranju:</p>
          <ul>
            <li><strong>Starosna penzija:</strong> 65 godina života (za žene do 2032. nešto manje) i najmanje 15 godina staža.</li>
            <li><strong>45 godina staža:</strong> bez obzira na godine života i bez umanjenja.</li>
            <li><strong>Prevremena penzija:</strong> najmanje 60 godina života i 40 godina staža, uz trajno umanjenje.</li>
          </ul>

          <h2 id="zene">Kada žene idu u penziju</h2>
          <p>
            Granica za žene raste za dva meseca svake godine, dok se 2032. ne izjednači sa muškarcima. Važi granica
            iz godine u kojoj ideš u penziju, a ne ona koja važi danas. Uz to je potrebno najmanje 15 godina staža.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Godina odlaska</th><th>Granica za žene</th><th>Rođene</th></tr>
              </thead>
              <tbody>
                {GRANICE_ZENE.map((red) => (
                  <tr key={red.godina}><td>{red.godina}</td><td>{red.granica}</td><td>{red.rodjene}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <strong>Granica se pomera i dok čekaš.</strong> Žena rođena 10. maja 1966. puni 64 godine i 8 meseci u
            januaru 2031, ali tada već važi granica od 64 godine i 10 meseci. Zato u penziju može tek 10. marta 2031.
          </p>
          <p>
            <strong>Deca ne pomeraju datum.</strong> Poseban staž za majke povećava iznos penzije, ali se ne računa u
            15, 40 ili 45 godina staža potrebnih za odlazak.
          </p>

          <h2 id="umanjenje">Šta je trajno umanjenje penzije</h2>
          <p>
            Trajno umanjenje je procenat za koji ti je penzija manja do kraja života ako odeš ranije, u prevremenu
            penziju. Ne prestaje ni kad napuniš godine za punu penziju. Za svaki mesec ranijeg odlaska gubi se 0,34%,
            a najviše 20,4%.
          </p>
          <p>
            <strong>Primer:</strong> po obračunu bi ti penzija bila 50.000 RSD, a odlaziš godinu dana ranije. Umanjenje
            je 12 × 0,34% = 4,08%, odnosno 2.040 RSD mesečno, pa primaš 47.960 RSD. Redovna povećanja penzija i dalje
            dobijaš, ali se računaju na taj manji iznos.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Koliko ranije odlaziš</th><th>Penzija manja za</th><th>Umesto 50.000 RSD primaš</th></tr>
              </thead>
              <tbody>
                {UMANJENJA.map((red) => (
                  <tr key={red.ranije}><td>{red.ranije}</td><td>{red.procenat}</td><td>{red.iznos}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Muškarcima se meseci broje do 65. godine, a ženama do granice koja važi u godini odlaska. Zato žena koja
            2027. ode sa tačno 60 godina gubi 17%, a muškarac istih godina 20,4%. Umanjenja nema ako sačekaš starosnu
            granicu ili skupiš 45 godina staža.
          </p>
          <p>
            Koliko bi iznosila tvoja penzija možeš da proveriš u{' '}
            <Link href="/kalkulatori/penzija/">kalkulatoru penzije</Link>, a kako nastaje sam iznos objašnjava tekst{' '}
            <Link href="/inflacija/kako-se-racuna-penzija-u-srbiji/">Kako se računa penzija u Srbiji</Link>.
          </p>

          <h2>Gde da proveriš svoj staž</h2>
          <p>
            Zvanične podatke o stažu ima PIO fond. Njegov{' '}
            <a href="https://ekalkulator.pio.rs/" target="_blank" rel="noopener noreferrer">e-Kalkulator</a> uz prijavu
            elektronskim identitetom prikazuje evidentiran staž i procenjuje uslove za tekuću godinu. Vredi proveriti
            nekoliko godina ranije, jer ispravka staža koji nedostaje ume da potraje.
          </p>

          <h2>Često postavljana pitanja</h2>
          <div>
            {FAQ.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <div className="faq-answer">{item.a}</div>
              </details>
            ))}
          </div>

          <p style={{ fontSize: '13px', marginTop: '32px' }}>
            Izvor:{' '}
            <a href="https://www.zso.gov.rs/doc/dom-p/pio/ZAKON-lat-290621.pdf" target="_blank" rel="noopener noreferrer">
              Zakon o penzijskom i invalidskom osiguranju
            </a>
            , članovi 19, 19a, 19b, 60, 70a, 70b, 70v i 111.
          </p>
        </div>
      </div>
    </main>
  )
}
