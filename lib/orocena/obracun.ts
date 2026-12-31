// Obračun za kalkulator oročene štednje. Čiste funkcije, bez Reacta,
// da bi se mogle testirati (tests/orocena.test.ts).

export type Valuta = 'EUR' | 'RSD'

export interface Ponuda {
  banka: string
  valuta: string
  /** Kolona u tabeli ponuda (3, 6, 12, 25). */
  period: number
  /** Efektivna GODIŠNJA stopa u procentima; za EUR već posle poreza od 15%. */
  eks: number | null
  provereno: boolean | null
  /** Najmanji iznos za ponudu, u valuti ponude. */
  minIznos?: number
  /** Najveći iznos za ponudu, u valuti ponude. */
  maxIznos?: number
  /** Stvarni rok u mesecima kada se razlikuje od kolone period (npr. 24 umesto 25). */
  meseci?: number
  /** Poslednji dan važenja akcijske ponude, YYYY-MM-DD. */
  vaziDo?: string
}

export interface Rezultat {
  banka: string
  eks: number
  /** Stvarni rok oročenja u mesecima. */
  meseci: number
  provereno: boolean
  profit: number
  mesecniProfit: number
  ukupnaIsplata: number
}

export interface Obracun {
  rezultati: Rezultat[]
  /** Ponude za valutu i period koje postoje, ali ne važe za uneti iznos. */
  vanIznosa: { banka: string; minIznos?: number; maxIznos?: number }[]
}

/**
 * Kamata za rok od `meseci` meseci iz godišnjeg EKS.
 * EKS već sadrži pripis kamate (konformna godišnja stopa), pa se za rok
 * različit od 12 meseci ukamaćuje, a ne deli linearno.
 */
export function kamata(iznos: number, eksProcenat: number, meseci: number): number {
  return iznos * (Math.pow(1 + eksProcenat / 100, meseci / 12) - 1)
}

/** Da li je akcijska ponuda istekla na dan `danas` (YYYY-MM-DD). Bez datuma: ne zna se, ne skriva se. */
export function istekla(p: Pick<Ponuda, 'vaziDo'>, danas: string | null): boolean {
  if (!p.vaziDo || !danas) return false
  return danas > p.vaziDo
}

export function uIznosu(p: Pick<Ponuda, 'minIznos' | 'maxIznos'>, iznos: number): boolean {
  if (p.minIznos !== undefined && iznos < p.minIznos) return false
  if (p.maxIznos !== undefined && iznos > p.maxIznos) return false
  return true
}

/** Ponude koje postoje za valutu i period (imaju EKS i nisu istekle), bez obzira na iznos. */
export function dostupne(ponude: Ponuda[], valuta: Valuta, period: number, danas: string | null): Ponuda[] {
  return ponude.filter(
    (o) => o.valuta === valuta && o.period === period && o.eks !== null && !istekla(o, danas)
  )
}

export function obracunaj(
  ponude: Ponuda[],
  valuta: Valuta,
  period: number,
  iznos: number,
  danas: string | null
): Obracun {
  const kandidati = dostupne(ponude, valuta, period, danas)
  const sviRezultati = kandidati
    .filter((o) => uIznosu(o, iznos))
    .map((o): Rezultat => {
      const eks = o.eks as number
      const meseci = o.meseci ?? o.period
      const profit = kamata(iznos, eks, meseci)
      return {
        banka: o.banka,
        eks,
        meseci,
        provereno: o.provereno === true,
        profit,
        mesecniProfit: profit / meseci,
        ukupnaIsplata: iznos + profit,
      }
    })
    // Rang po stvarnoj zaradi: kod istog EKS duži rok (25 prema 24 meseca) donosi više.
    .sort((a, b) => b.profit - a.profit || b.eks - a.eks)
  // Banka može imati više ponuda za isti rok (akcijska i redovna): ostaje najbolja.
  const rezultati = sviRezultati.filter((r, i) => sviRezultati.findIndex((x) => x.banka === r.banka) === i)
  const vanIznosa = kandidati
    .filter((o, i) => !rezultati.some((r) => r.banka === o.banka) && kandidati.findIndex((x) => x.banka === o.banka) === i)
    .map((o) => ({ banka: o.banka, minIznos: o.minIznos, maxIznos: o.maxIznos }))
  return { rezultati, vanIznosa }
}

/** Najviši EKS potvrđen kod banke za valutu, među ponudama koje važe na dan `danas`; null ako ih nema. */
export function najvisiPotvrdjenEks(ponude: Ponuda[], valuta: Valuta, danas: string): number | null {
  const stope = ponude
    .filter((o) => o.valuta === valuta && o.provereno === true && o.eks !== null && !istekla(o, danas))
    .map((o) => o.eks as number)
  return stope.length > 0 ? Math.max(...stope) : null
}

/** Današnji datum u Beogradu kao YYYY-MM-DD. */
export function danasBeograd(sada: Date = new Date()): string {
  return sada.toLocaleDateString('sv-SE', { timeZone: 'Europe/Belgrade' })
}

/**
 * Tekst iz polja za iznos u broj. Prihvata tačke kao separator hiljada
 * ("8.000"), razmake i oznake valute. Prazno ili bez cifara: null.
 */
export function procitajIznos(tekst: string): number | null {
  // Decimale ("8.000,50") se odbacuju: iznos štednje se unosi u celim jedinicama.
  const ceo = tekst.split(',')[0]
  const cifre = ceo.replace(/[^\d]/g, '')
  if (cifre === '') return null
  const v = Number(cifre)
  return Number.isFinite(v) ? v : null
}

export function ogranici(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max)
}
