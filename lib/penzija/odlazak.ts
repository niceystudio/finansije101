// Obračun za kalkulator "Kada mogu u penziju". Čiste funkcije, bez Reacta
// (tests/odlazak.test.ts).
//
// Pravila: Zakon o PIO, članovi 19, 19a, 19b, 70a, 70b i 70v.
// Uslovi važe za godinu u kojoj se podnosi zahtev, pa se za žene do 2032.
// granica pomera i dok se čeka na nju.
import {
  MAX_UMANJENJE,
  MIN_STAZ,
  PREVREMENA_GODINE,
  PREVREMENA_STAZ,
  STAZ_BEZ_GODINA,
  UMANJENJE_PO_MESECU,
  granicaMeseci,
  type Pol,
} from './obracun.ts'

/** Kalendarski datum bez vremena i vremenske zone; mesec je 1–12. */
export interface Datum {
  g: number
  m: number
  d: number
}

export function uporedi(a: Datum, b: Datum): number {
  return a.g - b.g || a.m - b.m || a.d - b.d
}

function kasniji(...datumi: Datum[]): Datum {
  return datumi.reduce((a, b) => (uporedi(b, a) > 0 ? b : a))
}

export function danaUMesecu(g: number, m: number): number {
  return new Date(Date.UTC(g, m, 0)).getUTCDate()
}

/** Dodaje mesece; ako dan ne postoji (npr. 31. u junu), uzima poslednji dan meseca. */
export function dodajMesece(x: Datum, meseci: number): Datum {
  const ukupno = x.g * 12 + (x.m - 1) + meseci
  const g = Math.floor(ukupno / 12)
  const m = (ukupno % 12) + 1
  return { g, m, d: Math.min(x.d, danaUMesecu(g, m)) }
}

/** Broj punih meseci od a do b (0 ako je b pre a). */
export function punihMeseci(a: Datum, b: Datum): number {
  let n = (b.g - a.g) * 12 + (b.m - a.m)
  if (uporedi(dodajMesece(a, n), b) > 0) n--
  return Math.max(0, n)
}

/** Kao punihMeseci, ali se započeti mesec računa kao ceo. */
export function zapocetihMeseci(a: Datum, b: Datum): number {
  if (uporedi(a, b) >= 0) return 0
  const n = punihMeseci(a, b)
  return uporedi(dodajMesece(a, n), b) < 0 ? n + 1 : n
}

export interface UlazOdlazak {
  pol: Pol
  rodjen: Datum
  /** Dosadašnji staž osiguranja, u mesecima. */
  stazMeseci: number
  /** Da li se staž i dalje skuplja (rad bez prekida do penzije). */
  radi: boolean
  danas: Datum
}

export type VrstaOdlaska = 'starosna' | 'prevremena' | 'staz45'

export interface Opcija {
  vrsta: VrstaOdlaska
  datum: Datum
  /** Uzrast na taj dan, u punim mesecima. */
  uzrastMeseci: number
  /** Staž na taj dan, u mesecima. */
  stazMeseci: number
  umanjenje: number
  meseciRanije: number
}

export interface RezultatOdlazak {
  /** Prvi datum sa kojim je ispunjen bilo koji uslov; null ako ga bez novog staža nema. */
  najranija: Opcija | null
  /** Prvi datum odlaska bez umanjenja. */
  bezUmanjenja: Opcija | null
  starosna: Opcija | null
  /** Null i kad bi uslov bio ispunjen tek kad i pravo na punu penziju. */
  prevremena: Opcija | null
  staz45: Opcija | null
  /** Koliko meseci staža nedostaje do 15 godina, kad se staž više ne skuplja. */
  nedostajeStaza: number
}

/** Kad staž dostiže traženi broj godina. Null ako se staž više ne skuplja. */
function datumStaza(u: UlazOdlazak, godina: number): Datum | null {
  const fali = godina * 12 - u.stazMeseci
  if (fali <= 0) return u.danas
  return u.radi ? dodajMesece(u.danas, fali) : null
}

function datumStarosne(u: UlazOdlazak): Datum | null {
  const staz = datumStaza(u, MIN_STAZ)
  if (!staz) return null
  // Svaka godina ima svoju granicu: prva godina u kojoj su ispunjeni i njena
  // granica i staž daje datum. Od 2032. granica je ista, pa petlja uvek staje.
  for (let g = staz.g; ; g++) {
    const datum = kasniji(dodajMesece(u.rodjen, granicaMeseci(u.pol, g)), staz, { g, m: 1, d: 1 })
    if (datum.g === g) return datum
  }
}

export function izracunajOdlazak(u: UlazOdlazak): RezultatOdlazak {
  function opcija(vrsta: VrstaOdlaska, datum: Datum, meseciRanije = 0): Opcija {
    return {
      vrsta,
      datum,
      uzrastMeseci: punihMeseci(u.rodjen, datum),
      stazMeseci: u.stazMeseci + (u.radi ? punihMeseci(u.danas, datum) : 0),
      umanjenje: Math.min(meseciRanije * UMANJENJE_PO_MESECU, MAX_UMANJENJE),
      meseciRanije,
    }
  }

  const dStarosna = datumStarosne(u)
  const starosna = dStarosna && opcija('starosna', dStarosna)

  const d45 = datumStaza(u, STAZ_BEZ_GODINA)
  const staz45 = d45 && opcija('staz45', d45)

  const bezUmanjenja =
    starosna && staz45
      ? uporedi(staz45.datum, starosna.datum) < 0 ? staz45 : starosna
      : starosna ?? staz45

  const d40 = datumStaza(u, PREVREMENA_STAZ)
  let prevremena: Opcija | null = null
  if (d40) {
    const datum = kasniji(dodajMesece(u.rodjen, PREVREMENA_GODINE * 12), d40)
    if (!bezUmanjenja || uporedi(datum, bezUmanjenja.datum) < 0) {
      // Član 70b: umanjenje se računa do granice koja važi u godini odlaska.
      // Zakon ne uređuje nepotpun mesec, pa se započeti mesec računa kao ceo.
      const granica = dodajMesece(u.rodjen, granicaMeseci(u.pol, datum.g))
      prevremena = opcija('prevremena', datum, zapocetihMeseci(datum, granica))
    }
  }

  return {
    najranija: prevremena ?? bezUmanjenja,
    bezUmanjenja,
    starosna,
    prevremena,
    staz45,
    nedostajeStaza: u.radi ? 0 : Math.max(0, MIN_STAZ * 12 - u.stazMeseci),
  }
}

/**
 * Žena koja uslov po godinama stekne pred kraj godine može da ga izgubi
 * 1. januara, kad granica poraste za dva meseca. Vraća novi datum ako
 * zahtev ne podnese do 31. decembra, ili null ako se ništa ne menja.
 */
export function pomeranjePosleNoveGodine(u: UlazOdlazak, datum: Datum): Datum | null {
  const g = datum.g + 1
  const novi = dodajMesece(u.rodjen, granicaMeseci(u.pol, g))
  return uporedi(novi, { g, m: 1, d: 1 }) > 0 ? novi : null
}
