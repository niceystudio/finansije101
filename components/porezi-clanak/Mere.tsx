/**
 * „Šta zapravo predlaže Studentska lista?“: svaka mera kao kartica sa četiri
 * obojena polja (danas, predlog, koga obuhvata, nije precizirano), da se
 * važeći zakon i predlog ne mešaju. Stavke su padajuće (<details>): naslov i
 * jedna rečenica rezimea su uvek vidljivi, a tabela ispod daje pregled.
 */
import { Ikona, type IkonaIme } from './ikone'

interface Mera {
  ikona: IkonaIme
  naslov: string
  /** Jedna rečenica koja se vidi i kad je stavka zatvorena. */
  ukratko: string
  danas: string
  predlog: string
  obuhvata?: string
  nepoznato: string
}

const MERE: Mera[] = [
  {
    ikona: 'novcanik',
    naslov: 'Oporezivanje zarada i drugih prihoda',
    ukratko: 'Godišnji porez se ukida, porez se računa po razredima na mesečnu zaradu.',
    danas:
      'Porez na zaradu je jedinstven, 10%, na bruto zaradu umanjenu za neoporezivi iznos. Ko ima visok godišnji dohodak, posle isteka godine plaća i godišnji porez na dohodak.',
    predlog:
      '„Godišnji porez se ukida“, a porez se obračunava po razredima na mesečnu zaradu, na izvoru (poslodavac ga obračunava pri isplati, kao i danas).',
    obuhvata: 'Sve zaposlene. Godišnji porez danas plaća mali broj ljudi sa najvišim prihodima.',
    nepoznato:
      'Šta se dešava sa prihodima koji danas ulaze u godišnji porez, a nisu zarada (honorari, frilens, autorski prihodi, prihodi preduzetnika). Program pominje samo zaradu.',
  },
  {
    ikona: 'grafik',
    naslov: 'Progresivne stope i poreski razredi',
    ukratko: 'Umesto jedne stope od 10%, više razreda. Stope nisu objavljene.',
    danas: 'Jedna stopa od 10% za sve zarade.',
    predlog: '„Uvodi se više razreda za progresivno oporezivanje dohotka.“',
    obuhvata: 'Sve zaposlene, ali različito: zavisi od toga u koji razred ulazi plata.',
    nepoznato: 'Koliko razreda, gde su granice i kolike su stope. Bez tih brojeva nije moguće reći ko bi plaćao više, a ko manje.',
  },
  {
    ikona: 'osoba',
    naslov: 'Neoporezivi deo zarade',
    ukratko: 'Raste sa oko 23% na 35% prosečne zarade, oko 57.661 RSD.',
    danas:
      'Neoporezivi iznos je 34.221 RSD mesečno u 2026, a od 1. januara 2027. biće 37.369 RSD. Program navodi da je to oko 23% prosečne zarade.',
    predlog:
      'Neoporezivi deo raste na 35% prosečne zarade, oko 57.661 RSD uz prosek iz septembra 2026 (164.746 RSD, RZS). Ovo je jedina mera za zarade sa konkretnim brojem.',
    obuhvata: 'Sve koji primaju zaradu: manji deo plate se oporezuje, pa sama ova mera smanjuje porez.',
    nepoznato: 'Od kog proseka se računa (bruto ili neto, kog meseca ili godine) i kako se usklađuje.',
  },
  {
    ikona: 'kuce',
    naslov: 'Porez na imovinu i nekretnine',
    ukratko: 'Iste stope, ali se sabiraju sve nekretnine vlasnika; mogući namet na prazne stanove.',
    danas:
      'Plaća se opštini. Skala je progresivna (do 0,4%, 0,6%, 1% i 2%), ali se nekretnine sabiraju samo u okviru iste opštine.',
    predlog:
      '„Ne promenom stopa, već računanjem svih nekretnina zbirno.“ Zbirni obračun vodi Poreska uprava, prihod ostaje opštinama. Gradovi mogu da uvedu namet za stanove prazne duže od 12 meseci.',
    obuhvata: 'Vlasnike više nekretnina, naročito u različitim opštinama.',
    nepoznato: 'Visina nameta za prazne stanove, kako se dokazuje da je stan prazan i da li se izdati stanovi tretiraju drugačije.',
  },
  {
    ikona: 'kljuc',
    naslov: 'Porez na nasleđe',
    ukratko: 'Više stope za velika nasledstva; supružnik i porodični dom ostaju izvan poreza.',
    danas: 'Deca i unuci, supružnik i roditelji su oslobođeni. Drugi nasledni red plaća 1,5%, ostali 2,5%.',
    predlog:
      '„Uvećaće se stope poreza na velika nasledstva.“ Supružnik, porodični dom i visok neoporezivi iznos po nasledniku ostaju izvan poreza. Cilj je dokaz porekla imovine, ne prihod budžeta.',
    obuhvata: 'Naslednike velike imovine.',
    nepoznato: 'Nove stope, visina neoporezivog iznosa i da li deca i roditelji ostaju oslobođeni kao danas.',
  },
]

const OSTALO = [
  ['Akcize', 'Ne planira se njihovo snižavanje; poreska politika se menja na drugim mestima.'],
  ['Poreska kontrola', 'Inspekcija na osnovu elektronske analize rizika; kontrola mimo sistema mora da ima pisano obrazloženje.'],
  ['Podsticaji', 'Subvencija po radnom mestu se ukida (postojeće se poštuju); podsticaj dobijaju projekti koji podižu prosek zarada.'],
]

function Polje({ vrsta, naslov, tekst }: { vrsta: string; naslov: string; tekst: string }) {
  return (
    <div className={`pc-mera-polje pc-mera-polje--${vrsta}`}>
      <p className="pc-mera-oznaka">{naslov}</p>
      <p className="pc-mera-tekst">{tekst}</p>
    </div>
  )
}

export default function Mere() {
  return (
    <div className="pc-blok pc-mere">
      <ul className="pc-mere-legenda" aria-label="Značenje boja">
        <li className="pc-mera-polje--danas">Danas (važeći zakon)</li>
        <li className="pc-mera-polje--predlog">Predlog (program)</li>
        <li className="pc-mera-polje--obuhvata">Koga obuhvata</li>
        <li className="pc-mera-polje--nepoznato">Nije precizirano</li>
      </ul>

      {MERE.map((m, i) => (
        <details key={m.naslov} className="pc-mera" open={i === 0}>
          <summary className="pc-mera-zaglavlje">
            <span className="pc-mera-broj" aria-hidden="true">
              {i + 1}
            </span>
            <Ikona ime={m.ikona} velicina={24} />
            <span className="pc-mera-sazetak">
              <span className="pc-mera-naslov">{m.naslov}</span>
              <span className="pc-mera-ukratko">{m.ukratko}</span>
            </span>
          </summary>
          <div className="pc-mera-mreza">
            <Polje vrsta="danas" naslov="Danas" tekst={m.danas} />
            <Polje vrsta="predlog" naslov="Predlog" tekst={m.predlog} />
            {m.obuhvata && <Polje vrsta="obuhvata" naslov="Koga obuhvata" tekst={m.obuhvata} />}
            <Polje vrsta="nepoznato" naslov="Nije precizirano" tekst={m.nepoznato} />
          </div>
        </details>
      ))}

      <details className="pc-mera">
        <summary className="pc-mera-zaglavlje">
          <span className="pc-mera-broj" aria-hidden="true">
            {MERE.length + 1}
          </span>
          <Ikona ime="zgrada" velicina={24} />
          <span className="pc-mera-sazetak">
            <span className="pc-mera-naslov">Ostale relevantne promene</span>
            <span className="pc-mera-ukratko">Akcize, poreska kontrola i podsticaji.</span>
          </span>
        </summary>
        <dl className="pc-mera-ostalo">
          {OSTALO.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  )
}
