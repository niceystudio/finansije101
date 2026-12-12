/**
 * Modul 2: porez na imovinu (nekretnine fizičkih lica).
 *
 * Trenutni scenario: progresivna skala iz čl. 11 Zakona o porezima na imovinu
 * primenjuje se odvojeno u svakoj opštini, na zbir osnovica nekretnina
 * vlasnika u toj opštini (ili, po izboru, na svaku nekretninu posebno).
 * Hipotetički scenario: po programu se skala primenjuje na zbir SVIH
 * nekretnina vlasnika u Srbiji ("ne promenom stopa, već računanjem svih
 * nekretnina zbirno"). Stope su podrazumevano iste kao danas, a korisnik može
 * da zada sopstvene. Dodatni namet na stanove prazne duže od 12 meseci je
 * ilustrativan: program samo kaže da ga gradovi mogu uvesti.
 */
import { primeniBp, progresivniPorez, srazmerno, uBp, uPare, type Pare, type Razred } from './aritmetika.ts'
import { VAZECE } from './parametri.ts'

export interface Nekretnina {
  id: string
  naziv: string
  opstina: string
  povrsina: number
  vrednostEur: number
  primarniDom: boolean
  izdaje: boolean
  prazna: boolean
  mesecaPrazna: number
  udeo: number
  /** Poreska osnovica iz rešenja (RSD, za ceo objekat). 0 = nepoznato. */
  osnovicaIzResenja: number
}

export type NacinDanas = 'opstina' | 'pojedinacno'

export interface ParametriImovina {
  kursEur: number
  /** Odnos poreske osnovice i tržišne vrednosti kada nema rešenja, %. */
  odnosOsnovicePct: number
  razrediDanas: Razred[]
  razrediPredlog: Razred[]
  dodatniPorezPrazniPct: number
  nacinDanas: NacinDanas
}

export interface StavkaObracun {
  id: string
  naziv: string
  opstina: string
  trzisnaRsd: Pare
  /** Tržišna vrednost vlasnikovog udela. */
  trzisnaUdeoRsd: Pare
  osnovica: Pare
  osnovicaIzResenja: boolean
  porezDanas: Pare
  porezPredlog: Pare
  dodatniPrazna: Pare
}

export interface ObracunImovina {
  stavke: StavkaObracun[]
  ukupnoTrzisnaRsd: Pare
  ukupnoTrzisnaUdeoRsd: Pare
  ukupnoTrzisnaEur: number
  ukupnoOsnovica: Pare
  brojNekretnina: number
  ukupnaPovrsina: number
  brojOpstina: number
  poOpstinama: { opstina: string; trzisnaUdeoRsd: Pare; osnovica: Pare; porezDanas: Pare }[]
  porezDanas: Pare
  porezPredlogOsnovni: Pare
  dodatniPrazni: Pare
  porezPredlog: Pare
  razlika: Pare
}

export function kljucOpstine(opstina: string): string {
  return opstina.trim().toLocaleLowerCase('sr-RS') || '(bez opštine)'
}

function osnovicaZa(n: Nekretnina, p: ParametriImovina): { osnovica: Pare; izResenja: boolean } {
  const udeoBp = uBp(Math.min(100, Math.max(0, n.udeo)))
  if (n.osnovicaIzResenja > 0) {
    return { osnovica: primeniBp(uPare(n.osnovicaIzResenja), udeoBp), izResenja: true }
  }
  const trzisna = uPare(n.vrednostEur * p.kursEur)
  const udeo = primeniBp(trzisna, udeoBp)
  return { osnovica: primeniBp(udeo, uBp(p.odnosOsnovicePct)), izResenja: false }
}

/**
 * Porez za grupu nekretnina obračunat na zbir osnovica, raspoređen na
 * nekretnine srazmerno osnovici. Umanjenje za stan u kome vlasnik živi
 * (50%, najviše 20.000 RSD) primenjuje se na deo poreza koji otpada na taj stan.
 */
function porezGrupe(osnovice: Pare[], primarni: boolean[], razredi: Razred[]): Pare[] {
  const zbir = osnovice.reduce((s, x) => s + x, 0)
  const ukupno = progresivniPorez(zbir, razredi).ukupno
  return osnovice.map((o, i) => {
    const deo = srazmerno(ukupno, o, zbir)
    if (!primarni[i]) return deo
    const umanjenje = Math.min(
      primeniBp(deo, uBp(VAZECE.umanjenjeZaStanovanjePct)),
      uPare(VAZECE.umanjenjeZaStanovanjeNajvise),
    )
    return deo - umanjenje
  })
}

export function obracunImovine(nekretnine: Nekretnina[], p: ParametriImovina): ObracunImovina {
  const osnove = nekretnine.map((n) => osnovicaZa(n, p))
  const osnovice = osnove.map((o) => o.osnovica)
  const primarni = nekretnine.map((n) => n.primarniDom)

  // Trenutni scenario
  const porezDanas: Pare[] = new Array(nekretnine.length).fill(0)
  if (p.nacinDanas === 'pojedinacno') {
    nekretnine.forEach((_, i) => {
      porezDanas[i] = porezGrupe([osnovice[i]], [primarni[i]], p.razrediDanas)[0]
    })
  } else {
    const grupe = new Map<string, number[]>()
    nekretnine.forEach((n, i) => {
      const k = kljucOpstine(n.opstina)
      grupe.set(k, [...(grupe.get(k) ?? []), i])
    })
    for (const indeksi of grupe.values()) {
      const rez = porezGrupe(
        indeksi.map((i) => osnovice[i]),
        indeksi.map((i) => primarni[i]),
        p.razrediDanas,
      )
      indeksi.forEach((idx, j) => (porezDanas[idx] = rez[j]))
    }
  }

  // Hipotetički scenario: sve nekretnine zbirno
  const porezPredlog = porezGrupe(osnovice, primarni, p.razrediPredlog)
  const dodatniBp = uBp(p.dodatniPorezPrazniPct)
  const dodatni = nekretnine.map((n, i) =>
    n.prazna && n.mesecaPrazna > 12 ? primeniBp(osnovice[i], dodatniBp) : 0,
  )

  const stavke: StavkaObracun[] = nekretnine.map((n, i) => {
    const trzisna = uPare(n.vrednostEur * p.kursEur)
    return {
      id: n.id,
      naziv: n.naziv,
      opstina: n.opstina.trim(),
      trzisnaRsd: trzisna,
      trzisnaUdeoRsd: primeniBp(trzisna, uBp(Math.min(100, Math.max(0, n.udeo)))),
      osnovica: osnovice[i],
      osnovicaIzResenja: osnove[i].izResenja,
      porezDanas: porezDanas[i],
      porezPredlog: porezPredlog[i],
      dodatniPrazna: dodatni[i],
    }
  })

  const poOpstinamaMapa = new Map<string, { opstina: string; trzisnaUdeoRsd: Pare; osnovica: Pare; porezDanas: Pare }>()
  for (const s of stavke) {
    const k = kljucOpstine(s.opstina)
    const t = poOpstinamaMapa.get(k) ?? { opstina: s.opstina || '(bez opštine)', trzisnaUdeoRsd: 0, osnovica: 0, porezDanas: 0 }
    t.trzisnaUdeoRsd += s.trzisnaUdeoRsd
    t.osnovica += s.osnovica
    t.porezDanas += s.porezDanas
    poOpstinamaMapa.set(k, t)
  }

  const zbir = (f: (s: StavkaObracun) => Pare) => stavke.reduce((s, x) => s + f(x), 0)
  const ukupnoDanas = zbir((s) => s.porezDanas)
  const predlogOsnovni = zbir((s) => s.porezPredlog)
  const dodatniUkupno = zbir((s) => s.dodatniPrazna)
  const ukupnoTrzisnaRsd = zbir((s) => s.trzisnaRsd)

  return {
    stavke,
    ukupnoTrzisnaRsd,
    ukupnoTrzisnaUdeoRsd: zbir((s) => s.trzisnaUdeoRsd),
    ukupnoTrzisnaEur: nekretnine.reduce((s, n) => s + (Number.isFinite(n.vrednostEur) ? n.vrednostEur : 0), 0),
    ukupnoOsnovica: zbir((s) => s.osnovica),
    brojNekretnina: nekretnine.length,
    ukupnaPovrsina: nekretnine.reduce((s, n) => s + (Number.isFinite(n.povrsina) ? n.povrsina : 0), 0),
    brojOpstina: poOpstinamaMapa.size,
    poOpstinama: [...poOpstinamaMapa.values()],
    porezDanas: ukupnoDanas,
    porezPredlogOsnovni: predlogOsnovni,
    dodatniPrazni: dodatniUkupno,
    porezPredlog: predlogOsnovni + dodatniUkupno,
    razlika: predlogOsnovni + dodatniUkupno - ukupnoDanas,
  }
}

export function proveriNekretnine(nekretnine: Nekretnina[]): string[] {
  const p: string[] = []
  if (nekretnine.length === 0) {
    p.push('Dodajte bar jednu nekretninu da biste videli obračun.')
    return p
  }
  if (nekretnine.filter((n) => n.primarniDom).length > 1) {
    p.push('Samo jedna nekretnina može biti primarni dom (mesto stanovanja).')
  }
  nekretnine.forEach((n, i) => {
    const ime = n.naziv.trim() || `Nekretnina ${i + 1}`
    if (!(n.vrednostEur > 0) && !(n.osnovicaIzResenja > 0)) p.push(`${ime}: unesite procenjenu tržišnu vrednost.`)
    if (!(n.udeo > 0 && n.udeo <= 100)) p.push(`${ime}: udeo vlasništva mora biti između 1% i 100%.`)
    if (!n.opstina.trim()) p.push(`${ime}: unesite grad ili opštinu (potrebno za trenutni obračun po opštini).`)
    if (n.prazna && n.izdaje) p.push(`${ime}: nekretnina ne može istovremeno da se izdaje i da bude prazna.`)
  })
  return p
}
