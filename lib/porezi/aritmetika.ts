/**
 * Celobrojna aritmetika za poreske obračune.
 *
 * Svi iznosi se interno čuvaju u parama (1 RSD = 100 para), a stope u baznim
 * poenima (1% = 100 bp). Množenje iznosa stopom ide preko BigInt-a, pa nema
 * grešaka zaokruživanja tipičnih za decimalne brojeve u JavaScript-u
 * (0,1 + 0,2 != 0,3) ni prekoračenja i kod vrlo velikih iznosa.
 */

export type Pare = number

const STO = 100
const BP_U_CELINI = BigInt(10_000)
const POLA_BP = BigInt(5_000)

/** Dinari u pare, zaokruženo na celu paru. */
export function uPare(rsd: number): Pare {
  if (!Number.isFinite(rsd)) return 0
  return Math.round(rsd * STO)
}

/** Pare u dinare (za prikaz). */
export function uDinare(pare: Pare): number {
  return pare / STO
}

/** Procenat (npr. 10 ili 0,4) u bazne poene (1000 ili 40). */
export function uBp(procenat: number): number {
  if (!Number.isFinite(procenat)) return 0
  return Math.round(procenat * 100)
}

/** Iznos puta stopa u baznim poenima, zaokruženo na celu paru (pola na gore). */
export function primeniBp(iznos: Pare, bp: number): Pare {
  if (iznos === 0 || bp === 0) return 0
  const znak = iznos < 0 !== bp < 0 ? -1 : 1
  const proizvod = BigInt(Math.abs(Math.round(iznos))) * BigInt(Math.abs(Math.round(bp)))
  return znak * Number((proizvod + POLA_BP) / BP_U_CELINI)
}

/** Iznos puta razlomak a/b, zaokruženo na celu paru. Koristi se za raspodelu. */
export function srazmerno(iznos: Pare, a: number, b: number): Pare {
  if (b === 0 || iznos === 0 || a === 0) return 0
  const A = BigInt(Math.round(a))
  const B = BigInt(Math.round(b))
  const I = BigInt(Math.round(iznos))
  const proizvod = I * A
  // Zaokruživanje pola na gore za pozitivne vrednosti.
  return Number((proizvod * BigInt(2) + B) / (B * BigInt(2)))
}

/** Poreski razred: gornja granica u dinarima (null = bez granice) i stopa u procentima. */
export interface Razred {
  do: number | null
  stopa: number
}

export interface RazredObracun {
  od: Pare
  do: Pare | null
  stopa: number
  osnovica: Pare
  porez: Pare
}

export interface ProgresivniObracun {
  ukupno: Pare
  poRazredima: RazredObracun[]
}

/**
 * Progresivni porez: svaki deo osnovice oporezuje se stopom razreda u koji
 * pada (kao kod poreza na imovinu u Srbiji), a ne cela osnovica najvišom stopom.
 */
export function progresivniPorez(osnovica: Pare, razredi: Razred[]): ProgresivniObracun {
  const poRazredima: RazredObracun[] = []
  let donja: Pare = 0
  let ukupno: Pare = 0
  for (const r of razredi) {
    const gornja = r.do === null ? null : uPare(r.do)
    const gornjaEfektivna = gornja === null ? osnovica : Math.min(gornja, osnovica)
    const deo = Math.max(0, gornjaEfektivna - donja)
    const porez = primeniBp(deo, uBp(r.stopa))
    poRazredima.push({ od: donja, do: gornja, stopa: r.stopa, osnovica: deo, porez })
    ukupno += porez
    if (gornja === null) break
    donja = gornja
  }
  return { ukupno, poRazredima }
}

/** Provera razreda; vraća listu poruka o greškama (prazna lista = ispravno). */
export function proveriRazrede(razredi: Razred[]): string[] {
  const greske: string[] = []
  if (razredi.length === 0) {
    greske.push('Potreban je bar jedan poreski razred.')
    return greske
  }
  let prethodna = 0
  razredi.forEach((r, i) => {
    const poslednji = i === razredi.length - 1
    if (!Number.isFinite(r.stopa) || r.stopa < 0 || r.stopa > 100) {
      greske.push(`Stopa u razredu ${i + 1} mora biti između 0% i 100%.`)
    }
    if (poslednji) {
      if (r.do !== null) greske.push('Poslednji razred ne sme imati gornju granicu.')
    } else {
      if (r.do === null || !Number.isFinite(r.do)) {
        greske.push(`Razred ${i + 1} mora imati gornju granicu.`)
      } else if (r.do <= prethodna) {
        greske.push(`Gornja granica razreda ${i + 1} mora biti veća od ${prethodna.toLocaleString('sr-RS')} RSD.`)
      } else {
        prethodna = r.do
      }
    }
  })
  return greske
}
