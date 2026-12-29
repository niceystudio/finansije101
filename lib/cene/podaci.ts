// Prosečne maloprodajne cene osnovnih namirnica i minimalna cena rada.
//
// Cene: RZS (prosečne potrošačke cene), objavljuje ministarstvo trgovine u
// mesečnom izveštaju "Prosečne maloprodajne cene osnovnih prehrambenih
// proizvoda". Sve četiri kolone su NOVEMBAR iste serije, da se poredi isto
// doba godine. Vrednosti su prepisane bez zaokruživanja.
// Minimalna cena rada: Socijalno-ekonomski savet, neto dinara po satu, stopa
// koja je važila u novembru te godine.
//
// Ažuriranje: uzeti novi izveštaj za novembar, dodati novu godinu i pomeriti
// SADA i PERIODI.

export const SADA = 2026
export const PERIODI = [5, 10, 15] as const
export type Period = (typeof PERIODI)[number]
export const GODINE = [2011, 2016, 2021, 2026] as const
export type Godina = (typeof GODINE)[number]

export const IZVOR_CENE = 'https://must.gov.rs/extfile/sr/23401/Indeksi%20novembar%202026.pdf'
export const IZVOR_ZARADA = 'https://www.socijalnoekonomskisavet.rs/lat/minimalna%20zarada%20lat.htm'

export const SATNICA: Record<Godina, number> = { 2011: 102, 2016: 121, 2021: 183.93, 2026: 371 }

export interface Namirnica {
  id: string
  naziv: string
  /** Genitiv, za rečenice tipa "za litar mleka". */
  zaKolicinu: string
  jedinica: 'l' | 'kg'
  cene: Record<Godina, number>
}

function n(id: string, naziv: string, zaKolicinu: string, jedinica: 'l' | 'kg', c: [number, number, number, number]): Namirnica {
  return { id, naziv, zaKolicinu, jedinica, cene: { 2011: c[0], 2016: c[1], 2021: c[2], 2026: c[3] } }
}

export const NAMIRNICE: Namirnica[] = [
  n('mleko', 'Sveže mleko', 'litar mleka', 'l', [63.5, 87.84, 93.62, 147.81]),
  n('hleb', 'Beli hleb', 'kilogram hleba', 'kg', [88.5, 84.73, 97.56, 129.43]),
  n('ulje', 'Jestivo ulje', 'litar ulja', 'l', [132.42, 137.95, 197.25, 197.29]),
  n('secer', 'Šećer', 'kilogram šećera', 'kg', [107.79, 89.5, 85.24, 101.73]),
  n('junetina', 'Junetina sa kostima', 'kilogram junetine', 'kg', [483.11, 542.49, 709.45, 1247.01]),
  n('svinjetina', 'Svinjsko meso sa kostima', 'kilogram svinjskog', 'kg', [414.06, 443.72, 546.66, 709.13]),
  n('batak', 'Pileći batak i karabatak', 'kilogram bataka', 'kg', [311.46, 324, 357.95, 402.11]),
  n('jogurt', 'Jogurt', 'litar jogurta', 'l', [92.62, 102.3, 106.07, 160.52]),
  n('dugotrajno', 'Dugotrajno mleko', 'litar dugotrajnog mleka', 'l', [86.55, 99.05, 98.18, 124.8]),
  n('brasno', 'Brašno T-500', 'kilogram brašna', 'kg', [58.64, 50.13, 67.15, 70.95]),
]

/** Namirnice u igri pogađanja, redom kojim se pojavljuju. */
export const IGRA_IDS = ['mleko', 'hleb', 'ulje', 'secer', 'junetina']
export const IGRA = IGRA_IDS.map((id) => NAMIRNICE.find((x) => x.id === id)!)
