/**
 * Poreski parametri za kalkulator progresivnog oporezivanja.
 *
 * Dve grupe vrednosti, strogo odvojene:
 * 1. VAZECE: važeći propisi u Srbiji (trenutni scenario). Proveriti pri svakoj
 *    promeni zakona ili usklađivanju neoporezivog iznosa.
 * 2. PRETPOSTAVKE: ilustrativne vrednosti za hipotetički scenario. Program
 *    Studentske liste ("Privreda i finansije", deo "Porezi") ne definiše
 *    konkretne stope i pragove, pa ovo NISU brojke iz predloga.
 */
import type { Razred } from './aritmetika.ts'

export const IZVOR_PROGRAMA = 'https://studenti.org.rs/sr-lat/program/privreda_finansije/'

/** Datum poslednje provere važećih vrednosti. */
export const PROVERENO = '12. decembar 2026.'

export const VAZECE = {
  // Zakon o porezu na dohodak građana, čl. 15a i 16.
  porezNaZaradeStopa: 10,
  // Neoporezivi iznos zarade od 1.1.2026.
  neoporeziviIznos2026: 34_221,
  // Neoporezivi iznos od 1.1.2027 (usvojene izmene, KPMG, septembar 2026).
  neoporeziviIznos2027: 37_369,
  // Program navodi da je neoporezivi deo danas oko 23% prosečne zarade.
  neoporeziviProcenatPoPrograma: 23,
  // Prosečna bruto zarada, RZS, septembar 2026.
  prosecnaBrutoZarada: 164_746,
  // Doprinosi na teret zaposlenog: PIO 14% + zdravstvo 5,15% + nezaposlenost 0,75%.
  doprinosiZaposleni: 19.9,
  // Najviša mesečna osnovica doprinosa: petostruka prosečna zarada.
  najvisaOsnovicaDoprinosaPuta: 5,
  // Godišnji porez na dohodak građana (čl. 87 i 88).
  godisnji: {
    pragPuta: 3, // neoporezivo: trostruki iznos prosečne godišnje zarade
    licniOdbitakObveznik: 40, // % prosečne godišnje zarade
    licniOdbitakIzdrzavani: 15, // % po izdržavanom članu
    odbiciNajvisePct: 50, // odbici najviše 50% dohotka za oporezivanje
    granicaNizeStopePuta: 6, // 10% do šestostrukog proseka, 15% iznad
    nizaStopa: 10,
    visaStopa: 15,
  },
  // Zakon o porezima na imovinu, čl. 11: najviše stope za obveznike koji ne
  // vode poslovne knjige. Opština određuje stvarnu stopu do ovog maksimuma.
  imovinaRazredi: [
    { do: 10_000_000, stopa: 0.4 },
    { do: 25_000_000, stopa: 0.6 },
    { do: 50_000_000, stopa: 1.0 },
    { do: null, stopa: 2.0 },
  ] as Razred[],
  // Čl. 13: umanjenje za stan ili kuću u kojoj obveznik stanuje.
  umanjenjeZaStanovanjePct: 50,
  umanjenjeZaStanovanjeNajvise: 20_000,
  // Porez na nasleđe i poklon, čl. 19 i 21.
  nasledjeDrugiRed: 1.5,
  nasledjeOstali: 2.5,
  // Srednji kurs NBS na dan 4.12.2026 (isti kao u ostalim kalkulatorima).
  kursEur: 117.65,
} as const

export const PRETPOSTAVKE = {
  // Iz programa: neoporezivi deo raste na 35% prosečne zarade. Ovo jeste u programu.
  neoporeziviPredlogPct: 35,
  // Ilustrativni razredi za zaradu, primenjuju se na mesečnu poresku osnovicu.
  razrediZarada: [
    { do: 100_000, stopa: 10 },
    { do: 200_000, stopa: 15 },
    { do: null, stopa: 20 },
  ] as Razred[],
  // Odnos poreske osnovice i tržišne vrednosti kada korisnik nema rešenje.
  odnosOsnovicePct: 80,
  // Ilustrativni dodatni godišnji namet na stanove prazne duže od 12 meseci.
  dodatniPorezPrazniPct: 0.5,
  // Ilustrativni neoporezivi iznos nasledstva po nasledniku.
  nasledstvoNeoporeziviRsd: 30_000_000,
  // Ilustrativni razredi za nasledstvo, primenjuju se na iznos iznad neoporezivog.
  razrediNasledstvo: [
    { do: 50_000_000, stopa: 5 },
    { do: null, stopa: 10 },
  ] as Razred[],
} as const

/** Gotovi hipotetički modeli za zaradu (svi ilustrativni). */
export const MODELI_ZARADA: { id: string; naziv: string; opis: string; razredi: Razred[] }[] = [
  {
    id: 'samo-neoporezivi',
    naziv: 'Samo viši neoporezivi deo',
    opis: 'Jedna stopa od 10% kao danas. Pokazuje efekat samo podizanja neoporezivog dela na 35% proseka.',
    razredi: [{ do: null, stopa: 10 }],
  },
  {
    id: 'umerena',
    naziv: 'Umerena progresija',
    opis: 'Tri razreda: 10%, 15% i 20%.',
    razredi: [
      { do: 100_000, stopa: 10 },
      { do: 200_000, stopa: 15 },
      { do: null, stopa: 20 },
    ],
  },
  {
    id: 'izrazenija',
    naziv: 'Izraženija progresija',
    opis: 'Četiri razreda: 5%, 12%, 20% i 25%.',
    razredi: [
      { do: 60_000, stopa: 5 },
      { do: 150_000, stopa: 12 },
      { do: 300_000, stopa: 20 },
      { do: null, stopa: 25 },
    ],
  },
]
