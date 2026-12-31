import Link from 'next/link'

import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from '@/components/JsonLd'
import { milijarde, udeo, ukupnoPrihodi, ukupnoRashodi } from '@/lib/budzet/obracun'
import { POSLEDNJI, type Stavka } from '@/lib/budzet/podaci'
import { seoMeta } from '@/lib/seo'
import BudzetGrafikon from './BudzetGrafikon'

const PUTANJA = '/porezi/budzet-srbije'
const B = POSLEDNJI
const RASHODI = ukupnoRashodi(B)
const PRIHODI = ukupnoPrihodi(B)

const OBJAVLJENO = '2026-12-31'

const iznos = (id: string) =>
  [...B.prihodi, ...B.rashodi, ...B.rashodi.flatMap((s) => s.delovi ?? [])].find((s) => s.id === id)!.iznos
const mlrd = (id: string) => milijarde(iznos(id))
/** Koliko od svakih 100 potrošenih dinara, zaokruženo na ceo dinar. */
const odSto = (id: string) => Math.round((iznos(id) / RASHODI) * 100)

const NASLOV = `Budžet Srbije ${B.godina}: odakle dolazi novac i na šta odlazi`
const OPIS = `Država Srbija je ${B.godina}. potrošila ${milijarde(RASHODI)} milijardi dinara. Pogledajte na grafikonu koliko donose porezi i doprinosi, a koliko odlazi na penzije, plate i ulaganja.`

export const metadata = seoMeta({ title: NASLOV, description: OPIS, path: PUTANJA, type: 'article', publishedTime: OBJAVLJENO })

const FAQ = [
  {
    question: 'Na šta država Srbija troši najviše novca?',
    answer: `Na penzije: ${mlrd('penzije')} milijardi dinara u ${B.godina}, odnosno ${udeo(iznos('penzije'), RASHODI)} svih rashoda. Odmah iza su plate u javnom sektoru, ${mlrd('plate')} milijardi.`,
  },
  {
    question: 'Koji porez donosi najviše novca?',
    answer: `Od poreza najviše donosi PDV, ${mlrd('pdv')} milijardi dinara u ${B.godina}. Socijalni doprinosi donose još više, ${mlrd('doprinosi')} milijardi, ali oni formalno nisu porez.`,
  },
  {
    question: `Koliki je bio deficit Srbije ${B.godina}. godine?`,
    answer: `Manjak cele države je bio ${mlrd('manjak')} milijardi dinara. To znači da je od svakih 100 potrošenih dinara oko ${odSto('manjak')} bilo nepokriveno prihodima.`,
  },
  {
    question: 'Koliko država troši na zdravstvo, školstvo i vojsku?',
    answer:
      'To se iz ovih podataka ne vidi. Bilten Ministarstva finansija deli rashode po vrsti troška (plate, nabavke, ulaganja), a ne po nameni, pa su plate lekara i nastavnika u istoj stavci.',
  },
]

function Redovi({ stavke, ukupno }: { stavke: Stavka[]; ukupno: number }) {
  return stavke.flatMap((s) => [
    <tr key={s.id}>
      <th scope="row">{s.naziv}</th>
      <td>{milijarde(s.iznos)}</td>
      <td>{udeo(s.iznos, ukupno)}</td>
    </tr>,
    ...(s.delovi ?? []).map((d) => (
      <tr key={d.id} className="budzet-tabela-deo">
        <th scope="row">od toga: {d.naziv.toLowerCase()}</th>
        <td>{milijarde(d.iznos)}</td>
        <td>{udeo(d.iznos, ukupno)}</td>
      </tr>
    )),
  ])
}

function Tabela({ id, naslov, zbirNaziv, stavke, ukupno }: { id: string; naslov: string; zbirNaziv: string; stavke: Stavka[]; ukupno: number }) {
  return (
    <div>
      <h3 id={id}>{naslov}</h3>
      <div className="calc-table-wrap" role="region" aria-labelledby={id} tabIndex={0}>
        <table className="calc-table">
          <thead>
            <tr>
              <th scope="col">Stavka</th>
              <th scope="col">Mlrd din</th>
              <th scope="col">Udeo</th>
            </tr>
          </thead>
          <tbody>
            <Redovi stavke={stavke} ukupno={ukupno} />
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{zbirNaziv}</th>
              <td>{milijarde(ukupno)}</td>
              <td>100%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <main className="budzet-strana">
      <JsonLd
        data={[
          articleSchema({ title: NASLOV, description: OPIS, path: PUTANJA, datePublished: OBJAVLJENO }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Budžet Srbije', path: PUTANJA },
          ]),
          faqSchema(FAQ),
        ]}
      />
      <header>
        <h1>{NASLOV}</h1>
        <p>
          Država je {B.godina}. potrošila {milijarde(RASHODI)} milijardi dinara, a prihodovala {milijarde(PRIHODI)}. Računaju se
          republika, Vojvodina, gradovi i opštine, penzijski i zdravstveni fond zajedno.
        </p>
      </header>

      <BudzetGrafikon bilans={B} />

      <p className="budzet-izvor">
        Izvor:{' '}
        <a href={B.izvor} target="_blank" rel="noopener noreferrer">
          Ministarstvo finansija, Bilten javnih finansija 12/{B.godina}
        </a>
        , tabela 2. Zbog zaokruživanja zbirovi mogu da se razlikuju za milijardu.
      </p>

      <div className="prose budzet-tekst">
        <h2>Od svakih 100 dinara koje država potroši</h2>
        <ul>
          <li>
            <strong>{odSto('penzije')} dinara</strong> ide na penzije, a još {odSto('socijalna') - odSto('penzije')} na druga davanja građanima.
          </li>
          <li>
            <strong>{odSto('plate')} dinara</strong> ide na plate u javnom sektoru.
          </li>
          <li>
            <strong>{odSto('roba')} dinara</strong> ide na robu i usluge.
          </li>
          <li>
            <strong>{odSto('kapitalna')} dinara</strong> ide na izgradnju i opremu.
          </li>
          <li>
            <strong>{odSto('subvencije')} dinara</strong> ide na subvencije, a {odSto('kamate')} na kamate.
          </li>
          <li>Ostatak su manji rashodi, garancije i pozajmice.</li>
        </ul>

        <h2>Ko puni državnu kasu</h2>
        <p>
          Najviše donose dve stavke koje lako promaknu: doprinosi, koji se odbiju pre nego što plata stigne na račun, i PDV, koji
          je već u ceni robe. Zajedno čine {udeo(iznos('doprinosi') + iznos('pdv'), PRIHODI)} svih prihoda. Koliko od vaše plate ode na
          porez i doprinose, pogledajte u tekstu <Link href="/porezi/koliko-ostaje-od-plate">koliko vam ostaje od plate</Link>.
        </p>

        <h2>Doprinosi ne pokrivaju sve penzije</h2>
        <p>
          Doprinosi za penzijsko osiguranje su {B.godina}. doneli {milijarde(B.penzijskiDoprinosi)} milijardi dinara, a za penzije
          je isplaćeno {mlrd('penzije')} milijardi. Dakle, uplate zaposlenih i poslodavaca pokrivaju oko{' '}
          {Math.round((B.penzijskiDoprinosi / iznos('penzije')) * 100)}% penzija, a ostatak stiže iz drugih izvora, pre svega iz
          budžeta. Svoju penziju možete da procenite u <Link href="/kalkulatori/penzija">kalkulatoru penzije</Link>.
        </p>

        <h2>Šta znači manjak</h2>
        <p>
          Kad država potroši više nego što prihoduje, razliku uglavnom pozajmljuje. Na te pozajmice plaća kamatu, i to je{' '}
          {B.godina}. bilo {mlrd('kamate')} milijardi dinara, više nego što donose carine i porez na imovinu zajedno (
          {milijarde(iznos('carine') + iznos('imovina'))} milijardi).
        </p>
      </div>

      <section className="budzet-tabele" aria-labelledby="budzet-tabele">
        <h2 id="budzet-tabele">Sve brojke u tabeli</h2>
        <div>
          <Tabela
            id="budzet-prihodi"
            naslov="Prihodi"
            zbirNaziv="Ukupno prihodi"
            stavke={B.prihodi.filter((s) => !s.manjak)}
            ukupno={PRIHODI}
          />
          <Tabela id="budzet-rashodi" naslov="Rashodi" zbirNaziv="Ukupno rashodi" stavke={B.rashodi} ukupno={RASHODI} />
        </div>
      </section>

      <div className="prose budzet-tekst">
        <h2>Kako čitati ove podatke</h2>
        <ul>
          <li>
            <strong>Ovo nije samo republički budžet.</strong> U vestima se često pominje samo on, pa su tamo iznosi manji.
          </li>
          <li>
            <strong>Prebacivanja unutar države se ne broje dvaput.</strong> Na primer, novac koji republika da penzijskom fondu
            računa se tek kad se isplati penzionerima. Ne računaju se ni doprinosi koje država plaća kao poslodavac.
          </li>
          <li>
            <strong>Prikazana je poslednja završena godina</strong> za koju postoje svi podaci. Brojke za 2026. dodajemo kad
            Ministarstvo finansija objavi bilten za decembar.
          </li>
        </ul>

        <h2>Česta pitanja</h2>
        {FAQ.map((f) => (
          <details key={f.question} className="faq-item">
            <summary>{f.question}</summary>
            <div className="faq-answer">{f.answer}</div>
          </details>
        ))}
      </div>
    </main>
  )
}
