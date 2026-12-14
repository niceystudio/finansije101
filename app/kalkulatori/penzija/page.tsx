import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import PenzijaKalkulator from './PenzijaKalkulator'
import { seoMeta } from '@/lib/seo'

export const metadata = seoMeta({
  title: 'Kalkulator penzije: proceni kolika će biti tvoja penzija',
  description: 'Proceni kolika bi mogla biti tvoja penzija po pravilima PIO sistema u Srbiji. Izračunaj lični bod, zamensku stopu i realnu vrednost buduće penzije.',
  path: '/kalkulatori/penzija',
})

const FAQ = [
  {
    q: 'Kako se računa penzija u Srbiji?',
    a: 'Penzija u Srbiji se računa po formuli: lični bod puta broj godina staža puta vrednost opšteg boda. Lični bod pokazuje koliko si zarađivao u odnosu na prosek. Vrednost opšteg boda određuje PIO fond i redovno se usklađuje. Što je viša zarada i duži staž, viša je i penzija.',
  },
  {
    q: 'Šta je lični bod i kako utiče na penziju?',
    a: 'Lični bod je odnos tvoje bruto plate i prosečne bruto plate u Srbiji u toj godini. Ako zarađuješ tačno prosek, lični bod je 1,0. Ako zarađuješ duplo više, bod je 2,0. Gornji limit je 3,8. Za svaku godinu staža, lični bod se sabira u ukupan zbir koji se množi sa vrednošću opšteg boda.',
  },
  {
    q: 'Koliko se umanjuje penzija ako odem ranije?',
    a: 'Prevremena starosna penzija moguća je sa najmanje 60 godina i 40 godina staža. Za svaki mesec odlaska pre propisane starosne granice penzija se trajno umanjuje za 0,34%, a najviše za 20,4%, što je odlazak pet godina ranije. Sa 45 godina staža penzija se dobija bez umanjenja, bez obzira na godine.',
  },
  {
    q: 'Šta je zamenska stopa?',
    a: 'Zamenska stopa pokazuje koliki procenat tvoje sadašnje neto zarade će penzija da zameni. Ako zarađuješ 100.000 RSD neto, a penzija bi bila 40.000 RSD, zamenska stopa je 40%. OECD prosek je oko 58%, dok je u Srbiji tipično niži, između 30% i 50% za prosečnog zaposlenog.',
  },
  {
    q: 'Zašto je realna penzija manja od nominalne?',
    a: 'Nominalna penzija je iznos u budućim dinarima koji nominalno može biti veći. Realna penzija pokazuje koliko taj iznos vredi u današnjem novcu, nakon odbitka inflacije. Ako inflacija raste brže od penzija, realna kupovna moć buduće penzije može biti niža nego što nominalni broj sugeriše.',
  },
  {
    q: 'Da li će državna penzija biti dovoljna?',
    a: 'Za većinu zaposlenih, samo državna penzija neće biti dovoljna za isti životni standard. Zamenske stope u Srbiji su tipično ispod 50%, što znači da penzija pokriva manje od polovine dosadašnje zarade. Što ranije počneš da razmišljaš o privatnoj štednji ili investiranju uz treći stub, to su veće šanse da razliku nadoknadiš.',
  },
  {
    q: 'Da li treba dodatno štedeti za penziju?',
    a: 'Skoro uvek da. Čak i uz solidnu državnu penziju, vredi graditi sopstveni kapital kroz redovno ulaganje u ETF fondove ili treći stub penzijskog osiguranja. Što ranije počneš, manji mesečni iznosi su potrebni zbog složene kamate. Kalkulator investiranja ti može pokazati koliko vremenom može da poraste relativno mala mesečna suma.',
  },
]


export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Kalkulator penzije',
            description: 'Proceni kolika bi mogla biti tvoja penzija po pravilima PIO sistema.',
            path: '/kalkulatori/penzija',
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Kalkulator penzije', path: '/kalkulatori/penzija' },
          ]),
          faqSchema(FAQ.map((item) => ({ question: item.q, answer: item.a }))),
        ]}
      />
      {/* Header */}
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Kolika će biti tvoja penzija?
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '520px', lineHeight: 1.6 }}>
            Tri kratka koraka do procene po srpskom PIO sistemu, u današnjem novcu.
          </p>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <PenzijaKalkulator />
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

          <h2>Kako se računa penzija u Srbiji</h2>
          <p>
            Srpski PIO sistem koristi bodovnu formulu. Svake godine rada akumuliraš lične bodove koji zavise od tvoje bruto plate u poređenju sa prosekom za tu godinu. Na kraju, ukupan broj bodova množiš sa vrednosti opšteg boda i dobijaš mesečni iznos penzije.
          </p>
          <p>
            Formula je jednostavna: <strong>Penzija = lični bod × staž × vrednost opšteg boda</strong>. To znači da na penziju podjednako utiče i visina zarade i dužina staža. Kratka karijera sa visokom platom može dati isti ili manji rezultat od duge karijere sa prosečnom platom.
          </p>

          <h2>Šta je lični bod</h2>
          <p>
            Lični bod je tvoja zarada normalizovana na prosek. Ako u nekoj godini zarađuješ tačno prosečnu bruto platu Srbije, lični bod za tu godinu je 1,0. Ako zarađuješ duplo više, bod je 2,0. Gornja granica je 3,8, što znači da zarade iznad 3,8 puta proseka ne povećavaju dalje penziju.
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
            Primer: zarađuješ 200.000 RSD bruto, prosek je 164.714 RSD. Lični bod = 200.000 / 164.714 ≈ 1,21. Za 40 godina staža, ukupno je 48,6 bodova, što daje penziju od oko 87.400 RSD.
          </div>

          <h2>Vrednost opšteg boda</h2>
          <p>
            Vrednost opšteg boda je iznos koji PIO fond određuje i redovno usklađuje. Od 1. decembra 2026. vrednost je 1.800,27 RSD po bodu. Usklađuje se jednom godišnje, u decembru, prateći rast plata i inflaciju. U kalkulatoru je korišćena poslednja zvanična vrednost.
          </p>

          <h2>Kada možeš u penziju</h2>
          <p>
            Za starosnu penziju potrebno je 65 godina života i najmanje 15 godina staža. Za žene je granica u 2026. 64 godine i svake godine raste za dva meseca, dok se 2032. ne izjednači sa muškarcima. Ko ima 45 godina staža, u penziju može bez obzira na godine.
          </p>
          <p>
            Ranije se može u prevremenu starosnu penziju: sa najmanje 60 godina i 40 godina staža. Tada se penzija trajno umanjuje za 0,34% za svaki mesec ranijeg odlaska, najviše za 20,4%. Umanjenje ostaje i posle 65. godine. Ako penzija po formuli ispadne niža od najnižeg iznosa penzije (33.424 RSD od decembra 2026), isplaćuje se najniži iznos.
          </p>

          <h2>Nominalna i realna penzija</h2>
          <p>
            Nominalna projekcija pokazuje koliko će penzija nominalno iznositi za određeni broj godina, ako penzije nastave da rastu određenom stopom. To je broj koji se čini lepo velik, ali sam po sebi govori malo.
          </p>
          <p>
            Realna projekcija koriguje taj iznos za inflaciju i vraća ga na vrednost u današnjem novcu. Ako penzija raste po 3% godišnje, a inflacija je 5%, realna kupovna moć penzije se godišnje smanjuje. Kalkulator prikazuje obe linije na grafikonu upravo da bi razlika bila vidljiva.
          </p>

          <h2>Zamenska stopa</h2>
          <p>
            Zamenska stopa je odnos penzije prema sadašnjoj neto plati. Pokazuje koliki deo životnog standarda možeš da zadržiš kada prestaneš da radiš. OECD prosek je oko 58%. U Srbiji je tipično između 30% i 50% za zaposlenog sa prosečnim primanjima.
          </p>
          <p>
            Zamenska stopa ispod 40% je signal da oslanjanje isključivo na državnu penziju nosi rizik pada životnog standarda u penziji. To ne znači da će biti loše, ali znači da je vredno planirati.
          </p>

          <h2>Da li je državna penzija dovoljna</h2>
          <p>
            Teško. Za većinu zaposlenih, penzija iz PIO sistema pokriće manje od polovine sadašnje zarade. Uz to, realna vrednost te penzije može biti niža od nominalne ako inflacija ostane visoka.
          </p>
          <p>
            Alternativa je izgradnja sopstvenog kapitala paralelno sa radnim vekom: treći stub penzijskog osiguranja, redovno investiranje u ETF fondove, ili kombinacija. Što ranije počneš, manji mesečni iznosi su potrebni zbog efekta složene kamate.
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
