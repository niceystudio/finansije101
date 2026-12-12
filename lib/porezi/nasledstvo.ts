/**
 * Modul 3: porez na nasledstvo.
 *
 * Trenutni scenario prati Zakon o porezima na imovinu (čl. 19 i 21):
 * prvi nasledni red, supružnik i roditelji su oslobođeni, drugi nasledni red
 * plaća 1,5%, ostali 2,5%. Naslednik drugog reda je oslobođen za stan u kome je
 * sa ostaviocem živeo najmanje godinu dana.
 *
 * Hipotetički scenario: program kaže samo da rastu stope na velika
 * nasledstva, a da supružnik, porodični dom i visok neoporezivi iznos po
 * nasledniku ostaju izvan poreza. Neoporezivi iznos, razredi i stope su
 * ilustrativni i podesivi. Postojeća oslobođenja se NE prenose automatski.
 */
import { primeniBp, progresivniPorez, srazmerno, uBp, uPare, type Pare, type Razred, type RazredObracun } from './aritmetika.ts'
import { VAZECE } from './parametri.ts'

export type Srodstvo = 'potomak' | 'roditelj' | 'drugi_red' | 'ostali'
export type VrstaImovine = 'stan_kuca' | 'novac' | 'zemljiste' | 'akcije' | 'vozilo' | 'ostalo'
export type Valuta = 'RSD' | 'EUR'

export interface UlazNasledstvo {
  /** Vrednost glavnog predmeta nasledstva u izabranoj valuti. */
  vrednost: number
  /** Vrednost ostale nasleđene imovine u izabranoj valuti. */
  ostalaImovina: number
  valuta: Valuta
  kursEur: number
  vrstaImovine: VrstaImovine
  brojNaslednika: number
  srodstvo: Srodstvo
  supruznik: boolean
  /** Glavni predmet nasledstva je porodični dom. */
  porodicniDom: boolean
  /** Naslednik je sa ostaviocem živeo najmanje godinu dana (važno za drugi red danas). */
  ziveoSaOstaviocem: boolean
  neoporeziviPoNaslednikuRsd: number
  razredi: Razred[]
  /** Pretpostavka: naslednici koji su danas oslobođeni (potomci, roditelji) ostaju oslobođeni. */
  danasOslobodjeniOstaju: boolean
}

export interface ObracunNasledstvo {
  ukupnoRsd: Pare
  poNaslednikuRsd: Pare
  glavniDeoPoNasledniku: Pare
  danas: { oslobodjen: boolean; razlog: string; osnovica: Pare; stopa: number; porez: Pare }
  predlog: {
    oslobodjen: boolean
    razlog: string
    izuzetPorodicniDom: Pare
    neoporezivi: Pare
    osnovica: Pare
    porez: Pare
    poRazredima: RazredObracun[]
  }
  zadrzavaDanas: Pare
  zadrzavaPredlog: Pare
  razlika: Pare
}

function uRsd(iznos: number, u: UlazNasledstvo): Pare {
  const v = Number.isFinite(iznos) ? Math.max(0, iznos) : 0
  return u.valuta === 'EUR' ? uPare(v * u.kursEur) : uPare(v)
}

export function obracunNasledstva(u: UlazNasledstvo): ObracunNasledstvo {
  const n = Math.max(1, Math.round(u.brojNaslednika))
  const glavni = uRsd(u.vrednost, u)
  const ostalo = uRsd(u.ostalaImovina, u)
  const ukupno = glavni + ostalo
  const poNasledniku = srazmerno(ukupno, 1, n)
  const glavniPo = srazmerno(glavni, 1, n)
  const nekretnina = u.vrstaImovine === 'stan_kuca'

  // Trenutni scenario
  let danas: ObracunNasledstvo['danas']
  if (u.supruznik || u.srodstvo === 'potomak' || u.srodstvo === 'roditelj') {
    danas = {
      oslobodjen: true,
      razlog: u.supruznik
        ? 'Supružnik je danas oslobođen poreza na nasleđe.'
        : 'Prvi nasledni red i roditelji su danas oslobođeni poreza na nasleđe.',
      osnovica: 0,
      stopa: 0,
      porez: 0,
    }
  } else if (u.srodstvo === 'drugi_red') {
    const izuzetak = nekretnina && u.ziveoSaOstaviocem ? glavniPo : 0
    const osnovica = Math.max(0, poNasledniku - izuzetak)
    danas = {
      oslobodjen: osnovica === 0,
      razlog: izuzetak > 0
        ? 'Drugi nasledni red: stan u kome je naslednik živeo sa ostaviocem najmanje godinu dana je oslobođen.'
        : 'Drugi nasledni red plaća 1,5%.',
      osnovica,
      stopa: VAZECE.nasledjeDrugiRed,
      porez: primeniBp(osnovica, uBp(VAZECE.nasledjeDrugiRed)),
    }
  } else {
    danas = {
      oslobodjen: false,
      razlog: 'Treći i dalji nasledni red i lica koja nisu u srodstvu plaćaju 2,5%.',
      osnovica: poNasledniku,
      stopa: VAZECE.nasledjeOstali,
      porez: primeniBp(poNasledniku, uBp(VAZECE.nasledjeOstali)),
    }
  }

  // Hipotetički scenario
  let predlog: ObracunNasledstvo['predlog']
  const neoporezivi = uPare(Math.max(0, u.neoporeziviPoNaslednikuRsd))
  if (u.supruznik) {
    predlog = {
      oslobodjen: true,
      razlog: 'Program navodi da supružnik ostaje izvan poreza.',
      izuzetPorodicniDom: 0,
      neoporezivi,
      osnovica: 0,
      porez: 0,
      poRazredima: [],
    }
  } else if (u.danasOslobodjeniOstaju && (u.srodstvo === 'potomak' || u.srodstvo === 'roditelj')) {
    predlog = {
      oslobodjen: true,
      razlog: 'Po izabranoj pretpostavci, potomci i roditelji ostaju oslobođeni kao danas.',
      izuzetPorodicniDom: 0,
      neoporezivi,
      osnovica: 0,
      porez: 0,
      poRazredima: [],
    }
  } else {
    const izuzetDom = u.porodicniDom ? glavniPo : 0
    const osnovica = Math.max(0, poNasledniku - izuzetDom - neoporezivi)
    const prog = progresivniPorez(osnovica, u.razredi)
    predlog = {
      oslobodjen: osnovica === 0,
      razlog: osnovica === 0
        ? 'Vrednost po nasledniku je ispod hipotetičkog neoporezivog iznosa.'
        : 'Porez se plaća samo na deo iznad hipotetičkog neoporezivog iznosa.',
      izuzetPorodicniDom: izuzetDom,
      neoporezivi,
      osnovica,
      porez: prog.ukupno,
      poRazredima: prog.poRazredima,
    }
  }

  return {
    ukupnoRsd: ukupno,
    poNaslednikuRsd: poNasledniku,
    glavniDeoPoNasledniku: glavniPo,
    danas,
    predlog,
    zadrzavaDanas: poNasledniku - danas.porez,
    zadrzavaPredlog: poNasledniku - predlog.porez,
    razlika: predlog.porez - danas.porez,
  }
}

export function proveriNasledstvo(u: UlazNasledstvo): string[] {
  const p: string[] = []
  if (!(u.vrednost > 0) && !(u.ostalaImovina > 0)) p.push('Unesite vrednost nasledstva.')
  if (!(u.brojNaslednika >= 1 && u.brojNaslednika <= 20)) p.push('Broj naslednika mora biti od 1 do 20.')
  if (u.porodicniDom && u.vrstaImovine !== 'stan_kuca') {
    p.push('Porodični dom može biti samo stan ili kuća: promenite vrstu imovine.')
  }
  return p
}
