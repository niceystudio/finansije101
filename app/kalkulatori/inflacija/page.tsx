import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import InflacijaKalkulator from './InflacijaKalkulator'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Kalkulator inflacije: koliko će tvoj novac vredeti za 10 godina',
  description: 'Izračunaj koliko će tvoj novac realno vredeti za nekoliko godina i koliko kupovne moći gubiš zbog inflacije. Jednostavan kalkulator sa primerima i objašnjenjem.',
  path: '/kalkulatori/inflacija',
})


const FAQ = [
    { question: 'Šta je kupovna moć?', answer: 'Kupovna moć je vrednost novca izražena kroz ono što se njime može kupiti. Kada cene rastu, ista suma novca kupuje manje. Kalkulator prikazuje preostalu kupovnu moć kao procenat početnog iznosa.' },
    { question: 'Kako se računa realna vrednost novca?', answer: 'Realna vrednost = Iznos ÷ (1 + godišnja stopa inflacije)^broj godina. Na primer, 100.000 RSD za 10 godina pri inflaciji od 4% godišnje ima realnu vrednost od oko 67.600 RSD u današnjim cenama.' },
    { question: 'Zašto je kumulativna inflacija veća od prostog sabiranja godišnjih stopa?', answer: 'Jer se inflacija svake godine primenjuje na uvećanu osnovu, a ne na original. Efekt je složeni (eksponencijalni), ne linearni. Deset godina po 4% daje kumulativni rast od oko 48%, ne 40%.' },
    { question: 'Da li štednja u banci štiti od inflacije?', answer: 'Delimično, zavisi od kamatne stope. Ako kamatna stopa na oročenu štednju iznosi 3%, a inflacija 6%, realna vrednost i dalje pada za oko 3% godišnje. Štednja štiti bolje od keša, ali ne uvek u potpunosti.' },
    { question: 'Koliko novca mi treba da zadržim isti standard života?', answer: 'Kalkulator to prikazuje kao „Potrebno za isti standard“. Formula: Iznos × (1 + inflacija)^period. Ako danas trošiš 50.000 RSD mesečno, za 15 godina pri 5% godišnje trebaće ti oko 104.000 RSD mesečno za isti standard.' },
]

export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Kalkulator inflacije',
            description: 'Izračunaj koliko će tvoj novac realno vredeti i koliko kupovne moći gubiš zbog inflacije.',
            path: '/kalkulatori/inflacija',
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Kalkulator inflacije', path: '/kalkulatori/inflacija' },
          ]),
          faqSchema(FAQ),
        ]}
      />
      {/* Header */}
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.1 }}>Kalkulator inflacije</h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '560px', lineHeight: 1.6 }}>
            Unesi iznos, period i stopu inflacije da vidiš koliko će tvoj novac realno vredeti u budućnosti.
          </p>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <InflacijaKalkulator />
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
          <h2>Šta je inflacija i zašto je važna</h2>
          <p>
            Inflacija je opšti rast cena roba i usluga kroz vreme. Kada cene rastu, isti novčani iznos kupuje manje nego pre.
            Novac može brojčano ostati isti, a kupovno vredeti sve manje.
          </p>
          <p>
            Za nekoga ko štedi ili planira dugoročne troškove, inflacija je ključan faktor koji se lako zanemaruje.
            Plan koji ne uzima u obzir inflaciju daje pogrešnu sliku o tome koliko novca zapravo treba u budućnosti.
          </p>

          <h2>Formula realne vrednosti</h2>
          <p>
            Realna vrednost novca računa se po ovoj formuli:
          </p>
          <blockquote>
            <p>Realna vrednost = Iznos ÷ (1 + r)ⁿ</p>
          </blockquote>
          <p>
            Gde je <strong>r</strong> godišnja stopa inflacije izražena kao decimala (npr. 4% = 0,04), a <strong>n</strong> broj
            godina. Ova formula pokazuje koliko bi novac u budućnosti vredeo u današnjim cenama.
          </p>
          <p>
            Obrnuto, ako želiš da znaš koliko novca trebaš u budućnosti da bi zadržao isti kupovni standard:
          </p>
          <blockquote>
            <p>Potreban iznos = Iznos × (1 + r)ⁿ</p>
          </blockquote>

          <h2>Šta znače ključni pojmovi</h2>

          <h3>Kupovna moć</h3>
          <p>
            Kupovna moć je količina roba i usluga koje možeš kupiti za određeni novčani iznos. Kada kupovna moć pada, isto
            toliko novca kupuje manje nego pre. Kalkulator prikazuje koliki procenat kupovne moći ostaje nakon odabranog perioda.
          </p>

          <h3>Kumulativna inflacija</h3>
          <p>
            Kumulativna inflacija nije prosto sabiranje godišnjih stopa. Svake godine inflacija se primenjuje na već uvećan
            iznos, pa kumulativni efekat raste eksponencijalno. Deset godina pri 4% godišnje ne znači 40% ukupno, već oko 48%.
          </p>

          <h3>Potreban iznos za isti životni standard</h3>
          <p>
            Ovo je iznos koji bi trebalo da imaš u budućnosti da bi kupio isto što i danas. Ako planiraš da potrošiš određeni
            iznos za nekoliko godina, ovaj broj govori koliko treba da uštediš ili zaradiš uzimajući u obzir inflaciju.
          </p>

          <h2>Zašto je keš skup na dugi rok</h2>
          <p>
            Gotovina deluje kao sigurna opcija jer je dostupna i vidljiva. Ali novac koji stoji bez prinosa realno gubi vrednost
            svake godine za stopu inflacije.
          </p>
          <p>
            Cilj dugoročne štednje nije samo „ne izgubiti novac“, već sačuvati kupovnu moć. Novac koji ne donosi prinos
            jednak inflaciji ili veći, u suštini se smanjuje u realnoj vrednosti.
          </p>
          <p>
            Na primer, 100.000 RSD držano u kešu 10 godina pri inflaciji od 7% godišnje ima realnu vrednost od oko 50.800 RSD.
            Gotovo polovina kupovne moći nestaje bez ikakvog fizičkog gubitka.
          </p>

          <h2>Primeri iz svakodnevnog života</h2>
          <p>
            Inflacija nije apstraktna kategorija: osećaš je pri svakoj kupovini. Korpa namirnica koja je pre pet godina koštala
            8.000 RSD danas može koštati 11.000 RSD ili više. Kirija stana, cena goriva, računi i školarine rastu zajedno s
            opštim nivoom cena.
          </p>
          <p>
            Planiraš kupovinu automobila za tri godine? Učešće za stan za pet godina? Ti iznosi će biti veći nego što su danas.
            Kalkulator pomaže da se napravi realan plan koji uzima u obzir taj rast.
          </p>

          {/* FAQ */}
          <h2>Česta pitanja</h2>

          <details className="faq-item">
            <summary>Šta je kupovna moć?</summary>
            <div className="faq-answer">
              Kupovna moć je vrednost novca izražena kroz ono što se njime može kupiti. Kada cene rastu, ista suma
              novca kupuje manje. Kalkulator prikazuje preostalu kupovnu moć kao procenat početnog iznosa.
            </div>
          </details>

          <details className="faq-item">
            <summary>Kako se računa realna vrednost novca?</summary>
            <div className="faq-answer">
              Realna vrednost = Iznos ÷ (1 + godišnja stopa inflacije)^broj godina. Na primer, 100.000 RSD za 10 godina
              pri inflaciji od 4% godišnje ima realnu vrednost od oko 67.600 RSD u današnjim cenama.
            </div>
          </details>

          <details className="faq-item">
            <summary>Zašto je kumulativna inflacija veća od prostog sabiranja godišnjih stopa?</summary>
            <div className="faq-answer">
              Jer se inflacija svake godine primenjuje na uvećanu osnovu, a ne na original. Efekt je složeni (eksponencijalni),
              ne linearni. Deset godina po 4% daje kumulativni rast od oko 48%, ne 40%.
            </div>
          </details>

          <details className="faq-item">
            <summary>Da li štednja u banci štiti od inflacije?</summary>
            <div className="faq-answer">
              Delimično, zavisi od kamatne stope. Ako kamatna stopa na oročenu štednju iznosi 3%, a inflacija 6%, realna
              vrednost i dalje pada za oko 3% godišnje. Štednja štiti bolje od keša, ali ne uvek u potpunosti.
            </div>
          </details>

          <details className="faq-item">
            <summary>Koliko novca mi treba da zadržim isti standard života?</summary>
            <div className="faq-answer">
              Kalkulator to prikazuje kao „Potrebno za isti standard“. Formula: Iznos × (1 + inflacija)^period. Ako danas
              trošiš 50.000 RSD mesečno, za 15 godina pri 5% godišnje trebaće ti oko 104.000 RSD mesečno za isti standard.
            </div>
          </details>
        </div>
      </div>
    </main>
  )
}
