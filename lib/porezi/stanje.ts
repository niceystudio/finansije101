/**
 * Stanje kalkulatora progresivnog oporezivanja: podrazumevane vrednosti,
 * ilustrativni primeri i zapis u link (za čuvanje i deljenje bez servera).
 */
import type { Razred } from './aritmetika.ts'
import type { NacinDanas, Nekretnina } from './imovina.ts'
import type { Srodstvo, Valuta, VrstaImovine } from './nasledstvo.ts'
import { PRETPOSTAVKE, VAZECE } from './parametri.ts'

export interface StanjeZarada {
  bruto: number
  prosecnaBruto: number
  brojIsplata: number
  dodatniGodisnji: number
  drugiClanBruto: number
  neoporeziviDanas: number
  neoporeziviPredlogPct: number
  razredi: Razred[]
  mladjiOd40: boolean
  izdrzavani: number
}

export interface StanjeImovina {
  nekretnine: Nekretnina[]
  odnosOsnovicePct: number
  razrediDanas: Razred[]
  /** false = iste stope kao danas (samo zbirni obračun, kako kaže program). */
  sopstveneStope: boolean
  razrediPredlog: Razred[]
  dodatniPorezPrazniPct: number
  nacinDanas: NacinDanas
}

export interface StanjeNasledstvo {
  vrednost: number
  ostalaImovina: number
  valuta: Valuta
  vrstaImovine: VrstaImovine
  brojNaslednika: number
  srodstvo: Srodstvo
  supruznik: boolean
  porodicniDom: boolean
  ziveoSaOstaviocem: boolean
  neoporeziviPoNaslednikuRsd: number
  razredi: Razred[]
  danasOslobodjeniOstaju: boolean
}

export interface Stanje {
  kursEur: number
  zarada: StanjeZarada
  imovina: StanjeImovina
  nasledstvo: StanjeNasledstvo
}

const kopijaRazreda = (r: readonly Razred[]): Razred[] => r.map((x) => ({ ...x }))

let brojac = 0
export function noviId(): string {
  brojac += 1
  return `n${Date.now().toString(36)}${brojac}`
}

export function novaNekretnina(delimicno: Partial<Nekretnina> = {}): Nekretnina {
  return {
    id: noviId(),
    naziv: '',
    opstina: '',
    povrsina: 0,
    vrednostEur: 0,
    primarniDom: false,
    izdaje: false,
    prazna: false,
    mesecaPrazna: 0,
    udeo: 100,
    osnovicaIzResenja: 0,
    ...delimicno,
  }
}

export function podrazumevanoStanje(): Stanje {
  return {
    kursEur: VAZECE.kursEur,
    zarada: {
      bruto: VAZECE.prosecnaBrutoZarada,
      prosecnaBruto: VAZECE.prosecnaBrutoZarada,
      brojIsplata: 12,
      dodatniGodisnji: 0,
      drugiClanBruto: 0,
      neoporeziviDanas: VAZECE.neoporeziviIznos2026,
      neoporeziviPredlogPct: PRETPOSTAVKE.neoporeziviPredlogPct,
      razredi: kopijaRazreda(PRETPOSTAVKE.razrediZarada),
      mladjiOd40: false,
      izdrzavani: 0,
    },
    imovina: {
      nekretnine: [
        novaNekretnina({
          naziv: 'Stan u kome živim',
          opstina: 'Beograd',
          povrsina: 60,
          vrednostEur: 150_000,
          primarniDom: true,
        }),
      ],
      odnosOsnovicePct: PRETPOSTAVKE.odnosOsnovicePct,
      razrediDanas: kopijaRazreda(VAZECE.imovinaRazredi),
      sopstveneStope: false,
      razrediPredlog: kopijaRazreda(VAZECE.imovinaRazredi),
      dodatniPorezPrazniPct: PRETPOSTAVKE.dodatniPorezPrazniPct,
      nacinDanas: 'opstina',
    },
    nasledstvo: {
      vrednost: 150_000,
      ostalaImovina: 0,
      valuta: 'EUR',
      vrstaImovine: 'stan_kuca',
      brojNaslednika: 1,
      srodstvo: 'potomak',
      supruznik: false,
      porodicniDom: false,
      ziveoSaOstaviocem: false,
      neoporeziviPoNaslednikuRsd: PRETPOSTAVKE.nasledstvoNeoporeziviRsd,
      razredi: kopijaRazreda(PRETPOSTAVKE.razrediNasledstvo),
      danasOslobodjeniOstaju: false,
    },
  }
}

export type Modul = 'zarada' | 'imovina' | 'nasledstvo' | 'ukupno'

export interface Primer {
  id: string
  naziv: string
  opis: string
  modul: Exclude<Modul, 'ukupno'>
  primeni: (s: Stanje) => Stanje
}

const P = VAZECE.prosecnaBrutoZarada

function saZaradom(s: Stanje, z: Partial<StanjeZarada>): Stanje {
  const pocetna = podrazumevanoStanje().zarada
  return { ...s, zarada: { ...pocetna, razredi: s.zarada.razredi, neoporeziviPredlogPct: s.zarada.neoporeziviPredlogPct, prosecnaBruto: s.zarada.prosecnaBruto, neoporeziviDanas: s.zarada.neoporeziviDanas, ...z } }
}

function saNekretninama(s: Stanje, nekretnine: Partial<Nekretnina>[]): Stanje {
  return { ...s, imovina: { ...s.imovina, nekretnine: nekretnine.map((n) => novaNekretnina(n)) } }
}

/** Ilustrativni primeri. Vrednosti nisu stvarni podaci ni proseci, samo primeri. */
export const PRIMERI: Primer[] = [
  {
    id: 'prosecna',
    naziv: 'Zaposleni sa prosečnom zaradom',
    opis: `Bruto ${P.toLocaleString('sr-RS')} RSD mesečno, 12 isplata.`,
    modul: 'zarada',
    primeni: (s) => saZaradom(s, { bruto: P }),
  },
  {
    id: 'it',
    naziv: 'IT stručnjak sa visokom zaradom',
    opis: 'Bruto 800.000 RSD mesečno, 42 godine, bez izdržavanih članova.',
    modul: 'zarada',
    primeni: (s) => saZaradom(s, { bruto: 800_000 }),
  },
  {
    id: 'freelancer',
    naziv: 'Freelancer sa dodatnim prihodima',
    opis: 'Bruto 120.000 RSD mesečno i 1.800.000 RSD godišnje od ugovora (posle poreza).',
    modul: 'zarada',
    primeni: (s) => saZaradom(s, { bruto: 120_000, dodatniGodisnji: 1_800_000, mladjiOd40: true }),
  },
  {
    id: 'preduzetnik',
    naziv: 'Preduzetnik',
    opis: 'Preduzetnik na ličnoj zaradi: bruto 250.000 RSD mesečno.',
    modul: 'zarada',
    primeni: (s) => saZaradom(s, { bruto: 250_000 }),
  },
  {
    id: 'porodica',
    naziv: 'Porodica sa dva zaposlena člana',
    opis: 'Bruto 140.000 i 110.000 RSD mesečno, dvoje dece.',
    modul: 'zarada',
    primeni: (s) => saZaradom(s, { bruto: 140_000, drugiClanBruto: 110_000, izdrzavani: 2, mladjiOd40: true }),
  },
  {
    id: 'jedan-stan',
    naziv: 'Vlasnik jednog stana',
    opis: 'Stan od 60 m² u Beogradu u kome vlasnik živi, 150.000 EUR.',
    modul: 'imovina',
    primeni: (s) =>
      saNekretninama(s, [
        { naziv: 'Stan u kome živim', opstina: 'Beograd', povrsina: 60, vrednostEur: 150_000, primarniDom: true },
      ]),
  },
  {
    id: 'tri-stana',
    naziv: 'Vlasnik tri stana',
    opis: 'Stan u kome živi, stan koji izdaje i stan koji je prazan 18 meseci.',
    modul: 'imovina',
    primeni: (s) =>
      saNekretninama(s, [
        { naziv: 'Stan u kome živim', opstina: 'Beograd', povrsina: 75, vrednostEur: 190_000, primarniDom: true },
        { naziv: 'Stan za izdavanje', opstina: 'Beograd', povrsina: 45, vrednostEur: 120_000, izdaje: true },
        { naziv: 'Prazan stan', opstina: 'Novi Sad', povrsina: 50, vrednostEur: 110_000, prazna: true, mesecaPrazna: 18 },
      ]),
  },
  {
    id: 'stan-vikendica',
    naziv: 'Vlasnik stana i vikendice',
    opis: 'Stan u Nišu u kome živi i vikendica na Zlatiboru.',
    modul: 'imovina',
    primeni: (s) =>
      saNekretninama(s, [
        { naziv: 'Stan u kome živim', opstina: 'Niš', povrsina: 65, vrednostEur: 95_000, primarniDom: true },
        { naziv: 'Vikendica', opstina: 'Čajetina', povrsina: 55, vrednostEur: 60_000 },
      ]),
  },
  {
    id: 'porodicna-kuca',
    naziv: 'Osoba koja nasleđuje porodičnu kuću',
    opis: 'Dvoje dece nasleđuje kuću od 180.000 EUR i 20.000 EUR ušteđevine.',
    modul: 'nasledstvo',
    primeni: (s) => ({
      ...s,
      nasledstvo: {
        ...s.nasledstvo,
        vrednost: 180_000,
        ostalaImovina: 20_000,
        valuta: 'EUR',
        vrstaImovine: 'stan_kuca',
        brojNaslednika: 2,
        srodstvo: 'potomak',
        supruznik: false,
        porodicniDom: true,
        ziveoSaOstaviocem: false,
      },
    }),
  },
]

// ── Zapis u link ──────────────────────────────────────────────────────────

function base64UrlEncode(tekst: string): string {
  const bajtovi = new TextEncoder().encode(tekst)
  let bin = ''
  bajtovi.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlDecode(kod: string): string {
  const b64 = kod.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  const bajtovi = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bajtovi)
}

export function zapisiStanje(s: Stanje): string {
  return base64UrlEncode(JSON.stringify(s))
}

const jeBroj = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const broj = (v: unknown, pod: number, min = -Infinity, max = Infinity) =>
  jeBroj(v) ? Math.min(max, Math.max(min, v)) : pod
const bul = (v: unknown, pod: boolean) => (typeof v === 'boolean' ? v : pod)
const tekst = (v: unknown, pod: string, maxDuzina = 80) => (typeof v === 'string' ? v.slice(0, maxDuzina) : pod)
function izbor<T extends string>(v: unknown, dozvoljeno: readonly T[], pod: T): T {
  return typeof v === 'string' && (dozvoljeno as readonly string[]).includes(v) ? (v as T) : pod
}
function razredi(v: unknown, pod: Razred[]): Razred[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > 8) return pod
  const r = v.map((x, i) => ({
    do: i === v.length - 1 ? null : jeBroj(x?.do) ? x.do : NaN,
    stopa: jeBroj(x?.stopa) ? x.stopa : NaN,
  }))
  return r.every((x) => (x.do === null || Number.isFinite(x.do)) && Number.isFinite(x.stopa)) ? r : pod
}

/** Čita stanje iz linka. Svako polje se proverava; neispravno se zamenjuje podrazumevanim. */
export function procitajStanje(kod: string): Stanje | null {
  let sirovo: Record<string, unknown>
  try {
    sirovo = JSON.parse(base64UrlDecode(kod))
  } catch {
    return null
  }
  if (!sirovo || typeof sirovo !== 'object') return null
  const d = podrazumevanoStanje()
  const z = (sirovo.zarada ?? {}) as Record<string, unknown>
  const im = (sirovo.imovina ?? {}) as Record<string, unknown>
  const na = (sirovo.nasledstvo ?? {}) as Record<string, unknown>
  const nekretnine = Array.isArray(im.nekretnine)
    ? (im.nekretnine as Record<string, unknown>[]).slice(0, 50).map((n) =>
        novaNekretnina({
          naziv: tekst(n?.naziv, ''),
          opstina: tekst(n?.opstina, ''),
          povrsina: broj(n?.povrsina, 0, 0, 100_000),
          vrednostEur: broj(n?.vrednostEur, 0, 0, 1e10),
          primarniDom: bul(n?.primarniDom, false),
          izdaje: bul(n?.izdaje, false),
          prazna: bul(n?.prazna, false),
          mesecaPrazna: broj(n?.mesecaPrazna, 0, 0, 600),
          udeo: broj(n?.udeo, 100, 0, 100),
          osnovicaIzResenja: broj(n?.osnovicaIzResenja, 0, 0, 1e12),
        }),
      )
    : d.imovina.nekretnine
  return {
    kursEur: broj(sirovo.kursEur, d.kursEur, 1, 1000),
    zarada: {
      bruto: broj(z.bruto, d.zarada.bruto, 0, 1e9),
      prosecnaBruto: broj(z.prosecnaBruto, d.zarada.prosecnaBruto, 1, 1e8),
      brojIsplata: broj(z.brojIsplata, 12, 1, 14),
      dodatniGodisnji: broj(z.dodatniGodisnji, 0, 0, 1e10),
      drugiClanBruto: broj(z.drugiClanBruto, 0, 0, 1e9),
      neoporeziviDanas: broj(z.neoporeziviDanas, d.zarada.neoporeziviDanas, 0, 1e7),
      neoporeziviPredlogPct: broj(z.neoporeziviPredlogPct, d.zarada.neoporeziviPredlogPct, 0, 100),
      razredi: razredi(z.razredi, d.zarada.razredi),
      mladjiOd40: bul(z.mladjiOd40, false),
      izdrzavani: broj(z.izdrzavani, 0, 0, 10),
    },
    imovina: {
      nekretnine,
      odnosOsnovicePct: broj(im.odnosOsnovicePct, d.imovina.odnosOsnovicePct, 1, 100),
      razrediDanas: razredi(im.razrediDanas, d.imovina.razrediDanas),
      sopstveneStope: bul(im.sopstveneStope, false),
      razrediPredlog: razredi(im.razrediPredlog, d.imovina.razrediPredlog),
      dodatniPorezPrazniPct: broj(im.dodatniPorezPrazniPct, d.imovina.dodatniPorezPrazniPct, 0, 100),
      nacinDanas: izbor(im.nacinDanas, ['opstina', 'pojedinacno'] as const, 'opstina'),
    },
    nasledstvo: {
      vrednost: broj(na.vrednost, d.nasledstvo.vrednost, 0, 1e12),
      ostalaImovina: broj(na.ostalaImovina, 0, 0, 1e12),
      valuta: izbor(na.valuta, ['RSD', 'EUR'] as const, 'EUR'),
      vrstaImovine: izbor(na.vrstaImovine, ['stan_kuca', 'novac', 'zemljiste', 'akcije', 'vozilo', 'ostalo'] as const, 'stan_kuca'),
      brojNaslednika: broj(na.brojNaslednika, 1, 1, 20),
      srodstvo: izbor(na.srodstvo, ['potomak', 'roditelj', 'drugi_red', 'ostali'] as const, 'potomak'),
      supruznik: bul(na.supruznik, false),
      porodicniDom: bul(na.porodicniDom, false),
      ziveoSaOstaviocem: bul(na.ziveoSaOstaviocem, false),
      neoporeziviPoNaslednikuRsd: broj(na.neoporeziviPoNaslednikuRsd, d.nasledstvo.neoporeziviPoNaslednikuRsd, 0, 1e12),
      razredi: razredi(na.razredi, d.nasledstvo.razredi),
      danasOslobodjeniOstaju: bul(na.danasOslobodjeniOstaju, false),
    },
  }
}
