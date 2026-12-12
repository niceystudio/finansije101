'use client'

/**
 * „Ko bi mogao da dobije, a ko da plati više?“: profili građana na klik.
 * Kratak zaključak za svaki profil vidljiv je i bez klika (na samom dugmetu).
 */
import { useId, useState } from 'react'
import { Ikona, type IkonaIme } from './ikone'

interface Profil {
  id: string
  ikona: IkonaIme
  naziv: string
  ukratko: string
  prednosti: string[]
  nedostaci: string[]
  faktori: string[]
  pitanja: string[]
}

const PROFILI: Profil[] = [
  {
    id: 'niski',
    ikona: 'novcanik',
    naziv: 'Zaposleni sa nižim prihodima',
    ukratko: 'Verovatno manji porez, zbog višeg neoporezivog dela.',
    prednosti: ['Neoporezivi deo raste sa oko 23% na 35% prosečne zarade (po programu), pa se manji deo plate oporezuje.', 'Kod najnižih zarada porez bi mogao da bude znatno manji.'],
    nedostaci: ['Ako bi stopa prvog razreda bila viša od 10%, deo uštede bi se izgubio.', 'Akcize, koje najviše pogađaju niže prihode, ne menjaju se.'],
    faktori: ['Stopa prvog razreda.', 'Od kog proseka se računa 35%.'],
    pitanja: ['Kolika je stopa najnižeg razreda?'],
  },
  {
    id: 'prosecni',
    ikona: 'osoba',
    naziv: 'Zaposleni sa prosečnim prihodima',
    ukratko: 'Zavisi od granice prvog razreda.',
    prednosti: ['Viši neoporezivi deo smanjuje osnovicu.'],
    nedostaci: ['Ako granica prvog razreda bude niska, deo prosečne plate mogao bi da uđe u viši razred.'],
    faktori: ['Gde je granica prvog razreda u odnosu na prosečnu platu.', 'Stope prva dva razreda.'],
    pitanja: ['Da li je cilj da prosečna plata plaća manje nego danas?'],
  },
  {
    id: 'visoki',
    ikona: 'grafik',
    naziv: 'Zaposleni sa visokim prihodima',
    ukratko: 'Verovatno veći porez, ali iznos zavisi od stopa.',
    prednosti: ['Godišnji porez na dohodak se ukida, pa nema obračuna posle isteka godine.', 'Viši neoporezivi deo važi i za njih.'],
    nedostaci: ['Deo zarade iznad granica razreda oporezivao bi se višim stopama.'],
    faktori: ['Broj razreda, granice i najviša stopa.', 'Tretman bonusa i jednokratnih isplata.'],
    pitanja: ['Kolika je najviša stopa i od kog iznosa važi?'],
  },
  {
    id: 'frilens',
    ikona: 'laptop',
    naziv: 'Freelanceri i IT stručnjaci',
    ukratko: 'Nije poznato: program ne pominje frilens.',
    prednosti: ['Ukidanje godišnjeg poreza može da znači jednostavniji obračun za one koji imaju i platu i honorare.'],
    nedostaci: ['Ako bi se prihodi sabirali, veći deo bi mogao da uđe u više razrede.'],
    faktori: ['Da li se frilens sabira sa zaradom.', 'Da li se menjaju kvartalni modeli oporezivanja.'],
    pitanja: ['Kako bi se oporezovali prihodi od stranih klijenata?', 'Ko obračunava porez ako se prihodi sabiraju?'],
  },
  {
    id: 'preduzetnici',
    ikona: 'aktovka',
    naziv: 'Preduzetnici',
    ukratko: 'Nije poznato: paušal i dobit se ne pominju.',
    prednosti: ['Program predviđa kontrolu na osnovu analize rizika i manje administracije za mikro i mala preduzeća.'],
    nedostaci: ['Ako zarade postanu skuplje, a drugi oblici ne, rastu razlike između oblika poslovanja.'],
    faktori: ['Tretman paušala, poreza na dobit i dividendi.'],
    pitanja: ['Da li paušal ostaje kakav jeste?', 'Da li dividende ulaze u progresivni obračun?'],
  },
  {
    id: 'nekretnine',
    ikona: 'kuce',
    naziv: 'Vlasnici više nekretnina',
    ukratko: 'Verovatno veći porez na imovinu.',
    prednosti: ['Vlasnik jedne nekretnine ne bi trebalo da oseti promenu.', 'Stope ostaju iste kao danas.'],
    nedostaci: ['Sabiranje svih nekretnina pomera vrednost u više razrede.', 'Mogući namet na stanove prazne duže od 12 meseci.'],
    faktori: ['Da li su nekretnine u istoj ili u različitim opštinama.', 'Da li se stanovi izdaju, koriste ili stoje prazni.'],
    pitanja: ['Kolika bi bila visina nameta na prazne stanove?', 'Da li izdati stanovi imaju poseban tretman?'],
  },
  {
    id: 'porodice',
    ikona: 'porodica',
    naziv: 'Porodice sa decom',
    ukratko: 'Verovatno manji porez na zarade, olakšice nisu poznate.',
    prednosti: ['Viši neoporezivi deo važi za svakog zaposlenog roditelja.'],
    nedostaci: ['Ukidanjem godišnjeg poreza nestaju i lični odbici za decu koji postoje u njemu (danas ih koriste samo porodice sa visokim dohotkom).'],
    faktori: ['Zarade oba roditelja.', 'Da li bi postojala olakšica za decu u mesečnom obračunu.'],
    pitanja: ['Da li program predviđa porodične olakšice u novom sistemu?'],
  },
  {
    id: 'naslednici',
    ikona: 'kljuc',
    naziv: 'Naslednici veće imovine',
    ukratko: 'Mogući veći porez, samo za veoma velika nasledstva.',
    prednosti: ['Supružnik, porodični dom i visok neoporezivi iznos ostaju izvan poreza.', 'Prijavljeno nasledstvo postaje dokaz porekla imovine.'],
    nedostaci: ['Deo nasledstva iznad neoporezivog iznosa mogao bi da se oporezuje višim stopama nego danas.'],
    faktori: ['Stepen srodstva.', 'Visina neoporezivog iznosa i nove stope.'],
    pitanja: ['Da li deca ostaju potpuno oslobođena kao danas?', 'Koliki je „visok“ neoporezivi iznos?'],
  },
]

export default function Profili() {
  const id = useId()
  const [aktivan, setAktivan] = useState(PROFILI[0].id)
  const p = PROFILI.find((x) => x.id === aktivan) ?? PROFILI[0]

  return (
    <div className="pc-blok pc-profili">
      <div className="pc-profili-lista" role="group" aria-label="Profili građana">
        {PROFILI.map((x) => (
          <button
            key={x.id}
            type="button"
            className="pc-profil"
            aria-expanded={x.id === aktivan}
            aria-controls={`${id}-panel`}
            onClick={() => setAktivan(x.id)}
          >
            <Ikona ime={x.ikona} velicina={22} />
            <span className="pc-profil-tekst">
              <span className="pc-profil-naziv">{x.naziv}</span>
              <span className="pc-profil-ukratko">{x.ukratko}</span>
            </span>
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} className="pc-panel pc-profil-panel" role="region" aria-live="polite" aria-label={p.naziv}>
        <p className="pc-panel-naslov">{p.naziv}</p>
        <div className="pc-profil-mreza">
          <section className="pc-poznato">
            <h4>Potencijalne prednosti</h4>
            <ul>{p.prednosti.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
          <section className="pc-nedostaci">
            <h4>Potencijalni nedostaci</h4>
            <ul>{p.nedostaci.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
          <section>
            <h4>Šta utiče na rezultat</h4>
            <ul>{p.faktori.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
          <section className="pc-nepoznato">
            <h4>Otvorena pitanja</h4>
            <ul>{p.pitanja.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </div>
        <p className="pc-napomena">Ocene su okvirne i zavise od detalja koji u programu još nisu definisani.</p>
      </div>
    </div>
  )
}
