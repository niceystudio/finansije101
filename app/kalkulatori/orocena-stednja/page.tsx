import { JsonLd, breadcrumbSchema, faqSchema, webApplicationSchema } from '@/components/JsonLd'
import OrocenaStedjnjaKalkulator from './OrocenaStedjnjaKalkulator'
import { seoMeta } from '@/lib/seo'
import ponudeData from '@/data/banke-ponude.json'
import { danasBeograd, najvisiPotvrdjenEks, type Ponuda, type Valuta } from '@/lib/orocena/obracun'

// Stope u opisu za Google se čitaju iz podataka. Uzimaju se samo potvrđene ponude koje
// važe još bar 14 dana, da opis ne reklamira akciju koja ističe pre nego što ga Google osveži.
const zaDveNedelje = danasBeograd(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000))
function eksDo(valuta: Valuta): string {
  const eks = najvisiPotvrdjenEks(ponudeData.ponude as Ponuda[], valuta, zaDveNedelje)
  return eks === null ? '' : ` do ${eks.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2 })}%`
}

export const metadata = seoMeta({
  title: 'Kalkulator oročene štednje u evrima i dinarima',
  description: `Uporedi aktuelne kamate banaka na oročenu štednju: EKS u evrima${eksDo('EUR')}, u dinarima${eksDo('RSD')}. Unesi iznos i rok i odmah vidi zaradu posle poreza.`,
  path: '/kalkulatori/orocena-stednja',
})

const FAQ = [
  {
    q: 'Šta je EKS i zašto je važniji od nominalne kamate?',
    a: 'EKS (efektivna kamatna stopa) uzima u obzir sve troškove i učestalost obračuna kamate, pa daje realnu sliku godišnjeg prinosa. Dve banke mogu reklamirati istu nominalnu stopu, a EKS im se razlikuje. Uvek poredite po EKS-u.',
  },
  {
    q: 'Da li je bolja štednja u RSD ili EUR?',
    a: 'Dinarska štednja obično nosi višu kamatnu stopu, ali je izložena valutnom riziku: ako dinar oslabi, realni prinos pada. Devizna štednja ima niži nominalni prinos, ali čuva vrednost u evrima. Izbor zavisi od valute u kojoj planirate buduće troškove.',
  },
  {
    q: 'Mogu li da podignem novac pre isteka roka?',
    a: 'Prevremeni raskid oročenja u Srbiji najčešće znači nula kamate: izgubićete sav ostvareni prinos i dobiti natrag samo glavnicu. Neke banke imaju blage uslove za raskid, ali pravilo je: oročavajte samo novac koji sigurno nećete trebati u tom periodu.',
  },
  {
    q: 'Šta je razlika između profita i ukupne isplate?',
    a: 'Profit je iznos kamate koju ćete zaraditi na oročeni depozit. Ukupna isplata je zbir vaše uplaćene glavnice i zarađene kamate, dakle novac koji ćete dobiti na kraju perioda oročenja.',
  },
  {
    q: 'Da li oročena štednja prati inflaciju?',
    a: 'Obično ne. Srpska prosečna inflacija u periodu 2015-2024 iznosi oko 4,4% godišnje, a kamate na deviznu štednju su oko 2-3,5%, a na dinarsku oko 4-6%. To znači da realna kupovna moć vaše štednje u većini perioda opada. Oročena štednja je sigurna i likvidna, ali nije zaštita od inflacije na dugi rok.',
  },
]


export default function Page() {
  return (
    <main style={{ paddingTop: '32px' }}>
      <JsonLd
        data={[
          webApplicationSchema({
            name: 'Kalkulator oročene štednje',
            description: 'Uporedi ponude banaka za oročenu štednju i izračunaj profit.',
            path: '/kalkulatori/orocena-stednja',
          }),
          breadcrumbSchema([
            { name: 'Početna', path: '/' },
            { name: 'Kalkulatori', path: '/kalkulatori' },
            { name: 'Kalkulator oročene štednje', path: '/kalkulatori/orocena-stednja' },
          ]),
          faqSchema(FAQ.map((item) => ({ question: item.q, answer: item.a }))),
        ]}
      />
      {/* Header */}
      <div style={{ padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '12px', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, color: 'var(--text-primary)' }}>Kalkulator oročene štednje u evrima i dinarima</h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '580px', lineHeight: 1.6 }}>
            Unesi iznos i period i uporedi aktuelne kamate banaka na štednju u evrima i dinarima.
          </p>
        </div>
      </div>

      {/* Kalkulator */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <OrocenaStedjnjaKalkulator />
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

          <h2>Kako koristiti kalkulator</h2>
          <p>
            Izaberite valutu (EUR ili RSD), unesite iznos koji planirate da oročite i odaberite period. Kalkulator automatski filtrira ponude banaka za tu kombinaciju, sortira ih po EKS-u i prikazuje top 3 kao istaknute kartice, a sve ostale u preglednoj tabeli. Ponude koje banka daje tek od određenog iznosa (ili samo do određenog iznosa) ne ulaze u poređenje ako vaš iznos nije u tim granicama, a akcijske ponude kojima je istekao rok se ne prikazuju.
          </p>
          <p>
            Tabela prikazuje profit, mesečni profit i ukupnu isplatu za svaku banku pri iznosu koji ste uneli. Najveća kamatna stopa je automatski označena zelenom bojom.
          </p>

          <h2>Šta je EKS i zašto je važan</h2>
          <p>
            EKS je efektivna kamatna stopa. Za razliku od nominalne stope koju banke ističu u reklamama, EKS uzima u obzir sve troškove i način obračuna kamate. Dve banke mogu imati isti nominalni procenat, a različit EKS, što znači različitu zaradu na isti iznos.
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
            Uvek poredite banke po EKS-u, a ne po nominalnoj stopi. To je jedini pošten poredak.
          </div>

          <h2>Dinarska ili devizna štednja</h2>
          <p>
            Dinarska oročena štednja nosi višu kamatnu stopu (tipično 4-6% EKS), ali je izložena valutnom riziku. Ako dinar oslabi prema evru, realni prinos pada, a ukoliko imate planove vezane za evro, štednja u dinarima može doneti manje nego što broj pokazuje.
          </p>
          <p>
            Devizna štednja u evrima ima niži prinos (tipično 2-3,5% EKS), ali nudi stabilnost za one koji buduće troškove planiraju u evrima: nekretnine, školovanje, putovanja. Izbor valute trebalo bi da prati valutu u kojoj planirate trošiti.
          </p>

          <h2>Šta znače profit, mesečni profit i ukupna isplata</h2>
          <p>
            <strong>Profit</strong> je čista zarada od kamate na kraju oročenja. <strong>Mesečni profit</strong> nije stvarna isplata, već orijentaciona podela ukupne zarade po mesecima, korisna za intuitivno poređenje ponuda. <strong>Ukupna isplata</strong> je iznos koji ćete primiti na kraju perioda: vaša uplaćena glavnica plus zarađena kamata.
          </p>

          <h2>Ograničenja oročene štednje</h2>
          <p>
            Novac oročen u banci nije dostupan do isteka roka. Prevremeni raskid u Srbiji tipično znači gubitak sve kamate. Realni prinos posle inflacije često je nizak ili negativan. Oročena štednja ima smisla za kratak horizont, hitni fond koji ne sme biti izložen riziku, ili konzervativni deo finansijskog plana. Za dugoročni cilj od 10 ili više godina, ETF fondovi istorijski nude znatno veći prinos.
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
