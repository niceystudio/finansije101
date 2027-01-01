// Obračun za kalkulator penzije. Čiste funkcije, bez Reacta,
// da bi se mogle testirati (tests/penzija.test.ts).
//
// Svi iznosi su u DANAŠNJEM novcu, osim kad se izričito kaže "nominalno".
// Pretpostavka: do odlaska u penziju vrednost opšteg boda, prosečna plata i
// najniža penzija čuvaju realnu vrednost (rastu bar koliko inflacija), pa je
// penzija po današnjim parametrima ujedno i realna penzija na dan odlaska.
// Godišnje usklađivanje penzija (parametar "rast") važi tek kad se penzija prima.

// Prosečna bruto zarada (RZS, januar–septembar 2026 = 164.714 RSD), poslednji objavljeni prosek.
// Korisnik unosi današnju platu, pa se deli prosekom iste godine (tako radi i PIO).
// NE koristiti decembarsku zaradu: decembar je zbog bonusa najviši mesec u godini
// i precenjuje prosek, čime se svima potceni lični koeficijent.
// Ažurirati kad RZS objavi prosek za celu godinu (februar/mart).
export const PROSECNA_BRUTO = 164_714
// Vrednost opšteg boda od 1.12.2026, posle usklađivanja od 7,5% (prethodno 1.674,67).
// Provera: 3,8 (maks. lični koeficijent) × 45 (maks. staž) × 1.800,27 = 307.846 RSD,
// što je zakonski maksimum penzije. PIO usklađuje bod svakog decembra.
export const VREDNOST_BODA = 1_800.27
// Najniži iznos starosne penzije (zaposleni), od 1.12.2026: 31.092,11 × 1,075.
export const NAJNIZA_PENZIJA = 33_424
// Prosečna penzija, PIO fond, posle usklađivanja od decembra 2026.
export const PROSECNA_PENZIJA = 61_101
// Najniža mesečna osnovica doprinosa za 2027. (Sl. glasnik RS 123/26, prethodno 51.297). Doprinosi (pa i lični koeficijent)
// računaju se najmanje na ovaj iznos.
export const MIN_OSNOVICA = 57_172
// Član 78 Zakona o PIO: lični koeficijent u obračunu penzije najviše 3,8.
export const MAX_KOEFICIJENT = 3.8
// Staž koji ulazi u obračun, najviše 45 godina.
export const MAX_STAZ = 45

// Uslovi za penziju (Zakon o PIO, članovi 19 i 19b). Za žene do 2032. važi
// niža starosna granica, vidi granicaMeseci.
export const STAROSNA_GODINE = 65
export const MIN_STAZ = 15
export const PREVREMENA_GODINE = 60
export const PREVREMENA_STAZ = 40
// Sa 45 godina staža penzija se stiče bez obzira na godine i bez umanjenja.
export const STAZ_BEZ_GODINA = 45
// Prevremena penzija: trajno umanjenje 0,34% po mesecu ranijeg odlaska, najviše 20,4%.
export const UMANJENJE_PO_MESECU = 0.0034
export const MAX_UMANJENJE = 0.204

export type Pol = 'zena' | 'muskarac'

/**
 * Starosna granica (u mesecima) za penziju bez umanjenja, za odlazak u datoj godini.
 * Član 19a: za žene 64 godine u 2026, pa po dva meseca više svake godine do 65 u 2032.
 */
export function granicaMeseci(pol: Pol, godinaOdlaska: number): number {
  const puna = STAROSNA_GODINE * 12
  if (pol === 'muskarac') return puna
  return Math.min(puna, 64 * 12 + 2 * Math.max(0, godinaOdlaska - 2026))
}

// Neto zarada se ne dobija množenjem fiksnim faktorom: porez se plaća samo na
// deo iznad neoporezivog iznosa, pa odnos neto/bruto raste kako plata pada.
// Doprinosi na teret zaposlenog: PIO 14% + zdravstvo 5,15% + nezaposlenost 0,75%.
export const DOPRINOSI_STOPA = 0.199
export const POREZ_STOPA = 0.1
// Neoporezivi iznos zarade za 2027. (od 1.1.2027, prethodno 34.221).
export const NEOPOREZIVI_IZNOS = 37_369

// Pojednostavljenje: ne modeliraju se najniža i najviša osnovica doprinosa
// pri računanju neto plate; to menja neto samo na krajevima raspona.
export function netoOdBruto(bruto: number): number {
  if (bruto <= 0) return 0
  const doprinosi = bruto * DOPRINOSI_STOPA
  const poreskaOsnovica = Math.max(0, bruto - NEOPOREZIVI_IZNOS)
  return Math.max(0, bruto - doprinosi - poreskaOsnovica * POREZ_STOPA)
}

export type VrstaPenzije = 'starosna' | 'staz45' | 'prevremena' | 'nema'

export interface Uslov {
  vrsta: VrstaPenzije
  /** Trajno umanjenje kao udeo (0,204 = 20,4%). */
  umanjenje: number
  /** Meseci ranijeg odlaska u odnosu na starosnu granicu (samo za prevremenu). */
  meseciRanije: number
}

/**
 * Da li se sa datim godinama i ukupnim stažom stiče pravo na penziju, i uz koje umanjenje.
 * Granica je starosna granica u mesecima (granicaMeseci); umanjenje se računa do nje
 * (članovi 70a i 70b), pa je ženama do 2032. manje nego muškarcima istih godina.
 */
export function uslovPenzije(uzrast: number, stazUkupno: number, granica = STAROSNA_GODINE * 12): Uslov {
  if (uzrast * 12 >= granica && stazUkupno >= MIN_STAZ) {
    return { vrsta: 'starosna', umanjenje: 0, meseciRanije: 0 }
  }
  if (stazUkupno >= STAZ_BEZ_GODINA) {
    return { vrsta: 'staz45', umanjenje: 0, meseciRanije: 0 }
  }
  if (uzrast >= PREVREMENA_GODINE && uzrast * 12 < granica && stazUkupno >= PREVREMENA_STAZ) {
    const meseciRanije = Math.round(granica - uzrast * 12)
    return {
      vrsta: 'prevremena',
      umanjenje: Math.min(meseciRanije * UMANJENJE_PO_MESECU, MAX_UMANJENJE),
      meseciRanije,
    }
  }
  return { vrsta: 'nema', umanjenje: 0, meseciRanije: 0 }
}

/**
 * Najmanji uzrast (od planiranog naviše, do 75) sa kojim se stiče pravo na penziju
 * (bilo koje vrste), ako se radi bez prekida. Null ako ga nema do 75.
 */
export function najranijiUzrast(
  starost: number, staz: number, odUzrasta: number, pol: Pol = 'muskarac', godinaDanas = 2026
): number | null {
  for (let u = Math.max(odUzrasta, starost); u <= 75; u++) {
    const granica = granicaMeseci(pol, godinaDanas + (u - starost))
    if (uslovPenzije(u, staz + (u - starost), granica).vrsta !== 'nema') return u
  }
  return null
}

export interface Ulaz {
  /** Bez pola se računa granica za muškarce (65). */
  pol?: Pol
  /** Tekuća kalendarska godina; od nje zavisi granica za žene. */
  godinaDanas?: number
  starost: number
  penzijaUzrast: number
  /** Dosadašnji staž u godinama. */
  staz: number
  /** Današnja mesečna bruto plata, RSD. */
  plata: number
  /** Godišnje usklađivanje penzija posle odlaska u penziju, u procentima. */
  rast: number
  /** Prosečna godišnja inflacija, u procentima. */
  inflacija: number
  /** Koliko godina u penziji prikazuje grafikon. */
  godineUPenziji: number
}

export interface Rezultat {
  godineDoPenzije: number
  /** Ukupan staž na dan odlaska (bez ograničenja od 45). */
  stazUkupno: number
  /** Staž koji ulazi u obračun (najviše 45). */
  stazObracun: number
  licniKoeficijent: number
  /** Da li je lični koeficijent računat na najnižu osnovicu umesto na platu. */
  naMinOsnovicu: boolean
  /** Da li je plata iznad granice od 3,8 proseka. */
  iznadMaxKoeficijenta: boolean
  uslov: Uslov
  /** Penzija po formuli, pre umanjenja i najnižeg iznosa. */
  poFormuli: number
  /** Penzija u današnjem novcu: posle umanjenja, najmanje najniži iznos. */
  penzija: number
  primenjenaNajniza: boolean
  /** Nominalni iznos prve penzije, u dinarima iz godine odlaska. */
  nominalnaNaOdlasku: number
  /** Realna vrednost (današnji novac) na kraju perioda sa grafikona. */
  realnaNaKraju: number
  netoPlata: number
  /** Zamenska stopa u procentima: penzija / današnja neto plata. */
  zamenskaStopa: number
  nominalne: number[]
  realne: number[]
  prosek: number[]
}

export function obracunaj(u: Ulaz): Rezultat {
  const godineDoPenzije = Math.max(0, u.penzijaUzrast - u.starost)
  const stazUkupno = u.staz + godineDoPenzije
  const stazObracun = Math.min(stazUkupno, MAX_STAZ)
  const osnovica = Math.max(u.plata, MIN_OSNOVICA)
  const licniKoeficijent = Math.min(osnovica / PROSECNA_BRUTO, MAX_KOEFICIJENT)
  const uslov = uslovPenzije(
    u.penzijaUzrast,
    stazUkupno,
    granicaMeseci(u.pol ?? 'muskarac', (u.godinaDanas ?? 2026) + godineDoPenzije)
  )

  const poFormuli = licniKoeficijent * stazObracun * VREDNOST_BODA
  const umanjena = poFormuli * (1 - uslov.umanjenje)
  const imaPravo = uslov.vrsta !== 'nema'
  const primenjenaNajniza = imaPravo && umanjena < NAJNIZA_PENZIJA
  const penzija = imaPravo ? Math.max(umanjena, NAJNIZA_PENZIJA) : 0

  const inf = 1 + u.inflacija / 100
  const rast = 1 + u.rast / 100
  const nominalnaNaOdlasku = penzija * Math.pow(inf, godineDoPenzije)

  const n = u.godineUPenziji + 1
  const nominalne = Array.from({ length: n }, (_, i) => nominalnaNaOdlasku * Math.pow(rast, i))
  const realne = nominalne.map((v, i) => v / Math.pow(inf, godineDoPenzije + i))
  // Prosečna penzija čuva realnu vrednost do odlaska, pa se usklađuje istom stopom.
  const prosek = Array.from({ length: n }, (_, i) =>
    PROSECNA_PENZIJA * Math.pow(inf, godineDoPenzije) * Math.pow(rast, i)
  )

  const netoPlata = netoOdBruto(u.plata)
  return {
    godineDoPenzije,
    stazUkupno,
    stazObracun,
    licniKoeficijent,
    naMinOsnovicu: u.plata < MIN_OSNOVICA,
    iznadMaxKoeficijenta: u.plata > MAX_KOEFICIJENT * PROSECNA_BRUTO,
    uslov,
    poFormuli,
    penzija,
    primenjenaNajniza,
    nominalnaNaOdlasku,
    realnaNaKraju: realne[realne.length - 1],
    netoPlata,
    zamenskaStopa: netoPlata > 0 ? (penzija / netoPlata) * 100 : 0,
    nominalne,
    realne,
    prosek,
  }
}

/** Čita ceo broj iz teksta kao "100.000" ili "100000"; decimale posle zareza se odbacuju. */
export function procitajIznos(tekst: string): number | null {
  const ceo = tekst.split(',')[0]
  const cifre = ceo.replace(/[^\d]/g, '')
  if (cifre === '') return null
  const v = Number(cifre)
  return Number.isFinite(v) ? v : null
}

export function ogranici(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max)
}
