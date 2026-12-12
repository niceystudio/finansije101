'use client'

/**
 * Osam životnih scenarija kao kartice. Klik na karticu otvara panel sa
 * situacijom, današnjim tretmanom, predlogom, mogućim efektom i listom
 * poznatog i nepoznatog. Iznosi se računaju istim kodom kao kalkulator
 * (lib/porezi), samo gde program daje dovoljno podataka.
 */
import Link from 'next/link'
import { useId, useRef, useState, type ReactNode } from 'react'
import { MODELI_ZARADA, PRETPOSTAVKE, VAZECE } from '@/lib/porezi/parametri.ts'
import { obracunZarade } from '@/lib/porezi/zarada.ts'
import { obracunImovine } from '@/lib/porezi/imovina.ts'
import { novaNekretnina, podrazumevanoStanje } from '@/lib/porezi/stanje.ts'
import { fmtBroj, fmtRazlika, fmtRsd, KALKULATOR_URL } from './zajednicko'
import { Ikona, type IkonaIme } from './ikone'

type Racunljivost = 'okvirno' | 'delimicno' | 'nije'

const RACUNLJIVOST: Record<Racunljivost, string> = {
  okvirno: 'Ima okvirni iznos',
  delimicno: 'Delimično poznato',
  nije: 'Nije definisano',
}

interface Scenario {
  id: string
  ikona: IkonaIme
  naziv: string
  kratko: string
  racunljivost: Racunljivost
  situacija: string
  danas: string[]
  predlog: string[]
  efekat: ReactNode
  poznato: string[]
  nepoznato: string[]
}

// ── Obračuni (isti kod kao kalkulator) ────────────────────────────────────

const osnovaZarade = podrazumevanoStanje().zarada

function tabelaZarade(ulaz: Partial<typeof osnovaZarade>, opisDomacinstva?: string) {
  const redovi = MODELI_ZARADA.map((m) => {
    const r = obracunZarade({ ...osnovaZarade, ...ulaz, razredi: m.razredi })
    return { naziv: m.naziv, opis: m.opis, godisnje: r.porezGodisnjePredlog, razlika: r.razlikaGodisnje }
  })
  const danas = obracunZarade({ ...osnovaZarade, ...ulaz })
  return (
    <>
      <div className="table-scroll" role="region" aria-label="Porez na zaradu po modelima" tabIndex={0}>
        <table className="pc-tabela">
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Porez godišnje{opisDomacinstva ? ` (${opisDomacinstva})` : ''}</th>
              <th scope="col">Razlika</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                Danas <span className="pc-oznaka pc-oznaka--zakon">Zakon</span>
              </th>
              <td>{fmtRsd(danas.porezGodisnjeDanas)}</td>
              <td className="pc-tabela-osnova">osnova</td>
            </tr>
            {redovi.map((r) => (
              <tr key={r.naziv}>
                <th scope="row">
                  {r.naziv} <span className="pc-oznaka pc-oznaka--hipo">Hipotetički</span>
                  <span className="pc-tabela-opis">{r.opis}</span>
                </th>
                <td>{fmtRsd(r.godisnje)}</td>
                <td style={{ color: r.razlika < 0 ? 'var(--success-text)' : r.razlika > 0 ? 'var(--danger-text)' : undefined }}>
                  {fmtRazlika(r.razlika)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pc-napomena">
        Svi modeli koriste neoporezivi deo od {PRETPOSTAVKE.neoporeziviPredlogPct}% proseka (iz programa) i nemaju godišnji
        porez (iz programa). Razredi i stope su hipotetički. Doprinosi nisu uračunati jer program ne menja doprinose.
      </p>
    </>
  )
}

function tabelaImovine() {
  const s = podrazumevanoStanje()
  const nekretnine = [
    novaNekretnina({ naziv: 'Stan u kome živi', opstina: 'Beograd', povrsina: 75, vrednostEur: 190_000, primarniDom: true }),
    novaNekretnina({ naziv: 'Stan koji izdaje', opstina: 'Beograd', povrsina: 45, vrednostEur: 120_000, izdaje: true }),
    novaNekretnina({ naziv: 'Stan prazan 18 meseci', opstina: 'Novi Sad', povrsina: 50, vrednostEur: 110_000, prazna: true, mesecaPrazna: 18 }),
  ]
  const r = obracunImovine(nekretnine, {
    kursEur: s.kursEur,
    odnosOsnovicePct: s.imovina.odnosOsnovicePct,
    razrediDanas: s.imovina.razrediDanas,
    razrediPredlog: s.imovina.razrediDanas,
    dodatniPorezPrazniPct: s.imovina.dodatniPorezPrazniPct,
    nacinDanas: 'opstina',
  })
  return (
    <>
      <div className="table-scroll" role="region" aria-label="Porez na imovinu" tabIndex={0}>
        <table className="pc-tabela">
          <thead>
            <tr>
              <th scope="col">Način obračuna</th>
              <th scope="col">Porez godišnje</th>
              <th scope="col">Razlika</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                Danas, odvojeno po opštini <span className="pc-oznaka pc-oznaka--zakon">Zakon</span>
              </th>
              <td>{fmtRsd(r.porezDanas)}</td>
              <td className="pc-tabela-osnova">osnova</td>
            </tr>
            <tr>
              <th scope="row">
                Zbirno, iste stope <span className="pc-oznaka pc-oznaka--program">Program</span>
              </th>
              <td>{fmtRsd(r.porezPredlogOsnovni)}</td>
              <td style={{ color: 'var(--danger-text)' }}>{fmtRazlika(r.porezPredlogOsnovni - r.porezDanas)}</td>
            </tr>
            <tr>
              <th scope="row">
                Zbirno + namet na prazan stan <span className="pc-oznaka pc-oznaka--hipo">Hipotetički</span>
                <span className="pc-tabela-opis">Namet od {fmtBroj(PRETPOSTAVKE.dodatniPorezPrazniPct, 1)}% je izmišljen za ilustraciju.</span>
              </th>
              <td>{fmtRsd(r.porezPredlog)}</td>
              <td style={{ color: 'var(--danger-text)' }}>{fmtRazlika(r.porezPredlog - r.porezDanas)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="pc-napomena">
        Pretpostavke: poreska osnovica je {PRETPOSTAVKE.odnosOsnovicePct}% tržišne vrednosti, kurs {fmtBroj(VAZECE.kursEur, 2)} RSD
        za evro, opštine primenjuju najviše zakonske stope. Stvarna osnovica piše u rešenju vaše opštine.
      </p>
    </>
  )
}

// ── Scenariji ─────────────────────────────────────────────────────────────

const P = VAZECE.prosecnaBrutoZarada

const SCENARIJI: Scenario[] = [
  {
    id: 'prosecna',
    ikona: 'osoba',
    naziv: 'Zaposleni sa prosečnom platom',
    kratko: `Bruto ${fmtBroj(P)} RSD mesečno.`,
    racunljivost: 'okvirno',
    situacija: `Zaposlen je na neodređeno, bruto zarada je ${fmtBroj(P)} dinara mesečno (prosek za septembar 2026, RZS). Nema drugih prihoda.`,
    danas: [
      `Porez 10% na bruto zaradu umanjenu za ${fmtBroj(VAZECE.neoporeziviIznos2026)} RSD.`,
      'Godišnji porez ne plaća, jer je ispod praga.',
    ],
    predlog: [
      `Neoporezivi deo raste na 35% prosečne zarade, oko ${fmtBroj(Math.round(P * 0.35))} RSD.`,
      'Porez po razredima na mesečnu zaradu.',
    ],
    efekat: tabelaZarade({ bruto: P }),
    poznato: ['Viši neoporezivi deo samostalno smanjuje porez.', 'Godišnji porez ga se ne tiče ni danas.'],
    nepoznato: ['Stopa prvog razreda: ako bude viša od 10%, deo uštede se gubi.', 'Od kog proseka se računa 35%.'],
  },
  {
    id: 'visoka',
    ikona: 'grafik',
    naziv: 'Zaposleni sa visokom platom',
    kratko: 'Bruto 600.000 RSD mesečno.',
    racunljivost: 'delimicno',
    situacija: 'Rukovodilac sa bruto zaradom od 600.000 dinara mesečno, bez drugih prihoda.',
    danas: [
      'Porez 10% na zaradu iznad neoporezivog iznosa, bez obzira na visinu plate.',
      'Godišnji porez plaća samo ako godišnji dohodak pređe trostruku prosečnu godišnju zaradu.',
    ],
    predlog: [
      'Više razreda: viša stopa na deo zarade iznad granica razreda.',
      'Godišnji porez se ukida.',
    ],
    efekat: tabelaZarade({ bruto: 600_000 }),
    poznato: [
      'Viša stopa važi samo za deo iznad granice, ne za celu platu.',
      'Veći deo prihoda ulazio bi u više razrede.',
    ],
    nepoznato: ['Granice razreda i stope: od njih zavisi da li je razlika mala ili velika.', 'Da li bi se razredi primenjivali i na bonuse isplaćene u jednom mesecu.'],
  },
  {
    id: 'it',
    ikona: 'laptop',
    naziv: 'IT stručnjak sa platom i frilensom',
    kratko: 'Plata u firmi i honorari od stranih klijenata.',
    racunljivost: 'nije',
    situacija: 'Zaposlen u domaćoj firmi sa bruto zaradom od 250.000 dinara i dodatno radi kao frilenser za strane klijente.',
    danas: [
      'Zarada: 10% na iznos iznad neoporezivog dela, obračunava poslodavac.',
      'Frilens: porez se plaća kvartalno, po jednom od dva modela, uz doprinose za PIO.',
      'Oba prihoda ulaze u godišnji porez na dohodak.',
    ],
    predlog: ['Razredi na mesečnu zaradu i ukidanje godišnjeg poreza.', 'Frilens prihodi se u programu ne pominju.'],
    efekat: (
      <p>
        Za deo koji je zarada važi isto što i za scenarije sa platom. Za frilens deo efekat nije moguće izračunati, jer
        program ne kaže da li bi se ti prihodi sabirali sa zaradom niti po kojoj stopi bi se oporezivali.
      </p>
    ),
    poznato: ['Godišnji porez, koji danas sabira zaradu i frilens, ukida se.'],
    nepoznato: [
      'Da li se prihodi posmatraju odvojeno ili zbirno.',
      'Ako se sabiraju, ko obračunava porez: poslodavac ne zna za frilens.',
      'Da li se menjaju modeli kvartalnog oporezivanja.',
    ],
  },
  {
    id: 'pausal',
    ikona: 'aktovka',
    naziv: 'Paušalni preduzetnik',
    kratko: 'Fiksni mesečni porez i doprinosi.',
    racunljivost: 'nije',
    situacija: 'Preduzetnik paušalac, na primer grafički dizajner ili programer, sa godišnjim prometom ispod 6 miliona dinara.',
    danas: [
      'Porez i doprinosi plaćaju se mesečno u fiksnom iznosu, koji rešenjem utvrđuje Poreska uprava.',
      'Iznos ne zavisi od stvarnog prihoda, dok god je promet ispod limita od 6 miliona dinara godišnje.',
    ],
    predlog: ['Program ne pominje paušalno oporezivanje.'],
    efekat: (
      <p>
        Nije moguće izračunati. Ako paušal ostane isti, a zarade dobiju više razrede, razlika između zaposlenih i
        paušalaca bi se promenila, ali smer i veličina zavise od stopa koje nisu objavljene.
      </p>
    ),
    poznato: ['Paušal se u programu ne pominje.'],
    nepoznato: ['Da li paušal ostaje kakav jeste.', 'Da li bi se limit ili način utvrđivanja osnovice menjali.'],
  },
  {
    id: 'doo',
    ikona: 'zgrada',
    naziv: 'Vlasnik DOO sa platom i dividendom',
    kratko: 'Zarada iz firme i isplata dobiti.',
    racunljivost: 'nije',
    situacija: 'Osnivač društva sa ograničenom odgovornošću. U firmi prima zaradu, a deo dobiti isplaćuje sebi kao dividendu.',
    danas: [
      'Zarada: kao kod svakog zaposlenog, 10% poreza i doprinosi.',
      'Dobit firme: porez na dobit 15%.',
      'Dividenda: dodatnih 15% poreza pri isplati vlasniku. Zajedno sa porezom na dobit to je oko 27,75% na isplaćenu dobit.',
    ],
    predlog: ['Za zaradu važe novi razredi.', 'Program ne pominje porez na dobit ni dividende.'],
    efekat: (
      <p>
        Za zaradu važi isto što i za scenarije sa platom. Za dividendu i dobit efekat nije moguće izračunati, jer
        program o njima ne govori.
      </p>
    ),
    poznato: ['Zarada vlasnika bila bi oporezovana po razredima.'],
    nepoznato: [
      'Da li dividende ulaze u progresivni obračun.',
      'Ako zarada postane skuplja, a dividenda ne, da li bi ljudi prebacivali prihod iz plate u dividendu.',
    ],
  },
  {
    id: 'porodica',
    ikona: 'porodica',
    naziv: 'Porodica, dva zaposlena i dvoje dece',
    kratko: 'Bruto 140.000 i 110.000 RSD mesečno.',
    racunljivost: 'okvirno',
    situacija: 'Dva zaposlena roditelja sa bruto zaradama od 140.000 i 110.000 dinara i dvoje dece.',
    danas: [
      'Svaki roditelj plaća porez na svoju zaradu posebno.',
      'Olakšice za decu postoje samo u godišnjem porezu, koji ova porodica ne plaća.',
    ],
    predlog: ['Viši neoporezivi deo za svakog zaposlenog.', 'Program ne pominje porodične olakšice.'],
    efekat: tabelaZarade({ bruto: 140_000, drugiClanBruto: 110_000, izdrzavani: 2, mladjiOd40: true }, 'domaćinstvo'),
    poznato: ['Oporezivanje zarade je i danas individualno, ne po domaćinstvu.', 'Viši neoporezivi deo važi za svaku zaradu posebno.'],
    nepoznato: ['Da li bi postojala olakšica za decu u mesečnom obračunu.', 'Ukidanjem godišnjeg poreza nestaju i lični odbici za izdržavane članove koji postoje u njemu.'],
  },
  {
    id: 'nekretnine',
    ikona: 'kuce',
    naziv: 'Vlasnik više nekretnina',
    kratko: 'Tri stana u dve opštine.',
    racunljivost: 'delimicno',
    situacija: 'Vlasnik tri stana: u jednom živi (Beograd, 190.000 EUR), jedan izdaje (Beograd, 120.000 EUR), a jedan je prazan 18 meseci (Novi Sad, 110.000 EUR).',
    danas: [
      'Stanovi u Beogradu se sabiraju, a stan u Novom Sadu se oporezuje posebno.',
      'Za stan u kome živi porez je umanjen za 50%, najviše 20.000 RSD.',
    ],
    predlog: [
      'Sve nekretnine se sabiraju, iste stope kao danas.',
      'Grad može da uvede namet za stan prazan duže od 12 meseci.',
    ],
    efekat: tabelaImovine(),
    poznato: ['Zbirni obračun po istim stopama: veći deo vrednosti ulazi u više razrede.', 'Prihod ostaje opštinama.'],
    nepoznato: ['Visina nameta na prazne stanove.', 'Kako se dokazuje da je stan prazan.', 'Da li umanjenje za stan u kome se živi ostaje isto.'],
  },
  {
    id: 'nasledstvo',
    ikona: 'kljuc',
    naziv: 'Osoba koja nasleđuje imovinu',
    kratko: 'Nasleđe od roditelja, supružnika ili rođaka.',
    racunljivost: 'delimicno',
    situacija: 'Osoba nasleđuje stan i ušteđevinu. Ishod zavisi od toga od koga nasleđuje i koliko je nasledstvo veliko.',
    danas: [
      'Deca, supružnik i roditelji ne plaćaju porez.',
      'Drugi nasledni red (braća, sestre i njihovi potomci) plaća 1,5%, ostali 2,5%.',
    ],
    predlog: [
      'Više stope na velika nasledstva.',
      'Supružnik, porodični dom i visok neoporezivi iznos po nasledniku ostaju izvan poreza.',
    ],
    efekat: (
      <p>
        Za tipično nasleđe stana od roditelja ili supružnika predlog najverovatnije ne menja ništa, jer su porodični dom i
        supružnik izričito izvan poreza. Za velika nasledstva iznos nije moguće izračunati bez stopa i neoporezivog
        iznosa. Kalkulator koristi ilustrativni iznos od {fmtBroj(PRETPOSTAVKE.nasledstvoNeoporeziviRsd / 1_000_000)} miliona
        RSD po nasledniku, koji možete da promenite.
      </p>
    ),
    poznato: ['Supružnik i porodični dom su izvan poreza.', 'Cilj je dokaz porekla imovine, ne prihod budžeta.'],
    nepoznato: ['Visina neoporezivog iznosa i nove stope.', 'Da li deca ostaju potpuno oslobođena kao danas.', 'Šta tačno znači „porodični dom“.'],
  },
]

export default function Scenariji() {
  const id = useId()
  const [aktivan, setAktivan] = useState(SCENARIJI[0].id)
  const panelRef = useRef<HTMLDivElement>(null)
  const s = SCENARIJI.find((x) => x.id === aktivan) ?? SCENARIJI[0]

  function izaberi(novi: string) {
    setAktivan(novi)
    // Na telefonu je panel ispod kartica: pomeri ga u vidno polje.
    if (window.matchMedia('(max-width: 700px)').matches) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  return (
    <div className="pc-blok pc-scenariji">
      <div className="pc-kartice" role="group" aria-label="Životni scenariji">
        {SCENARIJI.map((x) => (
          <button
            key={x.id}
            type="button"
            className="pc-kartica"
            aria-expanded={x.id === aktivan}
            aria-controls={`${id}-panel`}
            onClick={() => izaberi(x.id)}
          >
            <Ikona ime={x.ikona} />
            <span className="pc-kartica-naziv">{x.naziv}</span>
            <span className="pc-kartica-kratko">{x.kratko}</span>
            <span className={`pc-kartica-status pc-kartica-status--${x.racunljivost}`}>{RACUNLJIVOST[x.racunljivost]}</span>
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} ref={panelRef} className="pc-panel" role="region" aria-live="polite" aria-label={s.naziv}>
        <div className="pc-panel-zaglavlje">
          <Ikona ime={s.ikona} />
          <div>
            <p className="pc-panel-naslov">{s.naziv}</p>
            <p className="pc-panel-situacija">{s.situacija}</p>
          </div>
        </div>

        <div className="pc-panel-poredjenje">
          <section>
            <h4>Danas (važeći zakon)</h4>
            <ul>{s.danas.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
          <section>
            <h4>Šta predlog menja</h4>
            <ul>{s.predlog.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </div>

        <section className="pc-panel-efekat">
          <h4>Mogući finansijski efekat</h4>
          {s.efekat}
        </section>

        <div className="pc-panel-poredjenje">
          <section className="pc-poznato">
            <h4>Poznato</h4>
            <ul>{s.poznato.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
          <section className="pc-nepoznato">
            <h4>Nije definisano</h4>
            <ul>{s.nepoznato.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </div>

        <p className="pc-panel-link">
          <Link href={KALKULATOR_URL}>Isprobajte ovaj scenario sa svojim brojevima u kalkulatoru</Link>
        </p>
      </div>
    </div>
  )
}
