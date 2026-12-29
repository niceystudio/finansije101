import Link from 'next/link'

import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import { EditorialDisclaimer } from '@/components/EditorialDisclaimer'
import { seoMeta } from '@/lib/seo'
import { IZVOR_CENE, IZVOR_ZARADA } from '@/lib/cene/podaci'
import CeneNekadSad from './CeneNekadSad'

const PUTANJA = '/inflacija/cene-nekad-i-sad'
const OPIS =
  'Pogodi koliko su mleko, hleb i meso koštali pre 5, 10 i 15 godina, i vidi koliko se za njih radilo za minimalac u Srbiji.'

export const metadata = seoMeta({
  title: 'Cene nekad i sad: koliko se radi za litar mleka',
  description: OPIS,
  path: PUTANJA,
})

const FAQ = [
  {
    question: 'Koliko je mleko koštalo 2011. godine?',
    answer:
      'Litar svežeg mleka je u novembru 2011. u proseku koštao 63,50 dinara. U novembru 2026. košta 147,81 dinara, odnosno 133% više.',
  },
  {
    question: 'Koliki je bio minimalac 2011, a koliki je danas?',
    answer:
      'Minimalna cena rada je u novembru 2011. bila 102 dinara neto po satu, a u 2026. je 371 dinar. Od januara 2027. iznosi 405 dinara po satu.',
  },
  {
    question: 'Da li minimalac danas kupuje više hrane nego pre 15 godina?',
    answer:
      'Da, kod svih 10 namirnica na ovoj stranici. Minimalna satnica je od 2011. porasla 3,6 puta, a cene ovih namirnica najviše 2,6 puta. To ne govori ništa o kiriji, računima i drugim troškovima, niti o platama iznad minimalca.',
  },
]

export default function Page() {
  return (
    <main className="cene-strana">
      <JsonLd
        data={[
          webApplicationSchema({ name: 'Cene nekad i sad', description: OPIS, path: PUTANJA }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Cene nekad i sad', path: PUTANJA },
          ]),
          faqSchema(FAQ),
        ]}
      />
      <header>
        <h1>Koliko se radi za litar mleka?</h1>
        <p>Pogodi cene osnovnih namirnica pre 5, 10 i 15 godina, pa vidi koliko sati minimalca su koštale tada, a koliko danas.</p>
      </header>

      <CeneNekadSad />

      <EditorialDisclaimer text="Rezultati su okvirna procena i ne predstavljaju finansijski savet. Cene su republički proseci, pa se u tvojoj prodavnici mogu razlikovati." />

      <div className="prose cene-tekst">
        <h2>Šta ove brojke govore, a šta ne</h2>
        <p>
          Od novembra 2011. do novembra 2026. minimalna satnica je porasla 3,6 puta, a cene ovih 10 namirnica najviše
          2,6 puta. Zato se za svaku od njih danas radi kraće. Najviše su poskupeli junetina (158%) i sveže
          mleko (133%). Šećer je danas čak jeftiniji nego 2011.
        </p>
        <p>To ipak nije cela slika:</p>
        <ul>
          <li>Računica važi za minimalac. Ko prima platu ili penziju koja je rasla sporije, ne oseća isto.</li>
          <li>Ovde su samo namirnice. Kirija, računi, gorivo i usluge nisu uključeni.</li>
          <li>Ušteđevina koja stoji u gotovini ne prati ni plate ni cene, pa svake godine kupuje manje.</li>
        </ul>
        <p>
          Kako je inflacija u Srbiji izgledala u odnosu na ostatak Evrope, pogledaj u tekstu{' '}
          <Link href="/inflacija/inflacija-evropa-srbija">o inflaciji u Evropi i Srbiji</Link>.
        </p>

        <h2>Odakle su podaci</h2>
        <p>
          Cene su prosečne maloprodajne cene Republičkog zavoda za statistiku, iz{' '}
          <a href={IZVOR_CENE} target="_blank" rel="noopener noreferrer">
            mesečnog izveštaja ministarstva trgovine
          </a>
          . Uvek poredimo novembar sa novembrom, da sezona ne kvari poređenje. Satnice su neto iznosi{' '}
          <a href={IZVOR_ZARADA} target="_blank" rel="noopener noreferrer">
            Socijalno-ekonomskog saveta
          </a>{' '}
          koji su važili u novembru te godine. Minute računamo ovako: cena podeljena satnicom, puta 60. Cene na
          stranici su zaokružene na ceo dinar.
        </p>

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
