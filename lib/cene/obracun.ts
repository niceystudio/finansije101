import { PERIODI, SADA, SATNICA, type Godina, type Namirnica, type Period } from './podaci.ts'

export function godinaZa(period: Period): Godina {
  return (SADA - period) as Godina
}

/** ?pre=5|10|15; sve ostalo je podrazumevanih 15 godina. */
export function procitajPeriod(vrednost: string | null): Period {
  return PERIODI.find((p) => String(p) === vrednost) ?? 15
}

export function minutaRada(x: Namirnica, godina: Godina): number {
  return Math.round((x.cene[godina] / SATNICA[godina]) * 60)
}

/** Promena cene u procentima, od date godine do danas. */
export function promenaCene(x: Namirnica, od: Godina): number {
  return Math.round((x.cene[SADA as Godina] / x.cene[od] - 1) * 100)
}

/** Koliko se kupi za dati iznos. */
export function kolicinaZa(iznos: number, x: Namirnica, godina: Godina): number {
  return iznos / x.cene[godina]
}

export const TOLERANCIJA = 0.15

/** Pogodak je procena koja od prave cene odstupa najviše 15%. */
export function jePogodak(procena: number, prava: number): boolean {
  return Math.abs(procena - prava) <= prava * TOLERANCIJA
}

/** Klizač: od nule do 1,5 današnje cene, sa korakom koji odgovara iznosu. */
export function opsegKlizaca(danas: number): { max: number; korak: number } {
  const korak = danas > 500 ? 10 : 1
  return { max: Math.ceil((danas * 1.5) / 10) * 10, korak }
}

export function satnicaPuta(od: Godina): number {
  return SATNICA[SADA as Godina] / SATNICA[od]
}

// Zapis bez toLocaleString: isti rezultat na serveru i u pregledaču.
export function broj(v: number, decimale = 0): string {
  const [ceo, dec] = v.toFixed(decimale).split('.')
  const saTackom = ceo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return dec ? `${saTackom},${dec}` : saTackom
}

export function trajanje(minuta: number): string {
  if (minuta < 60) return `${minuta} min`
  const h = Math.floor(minuta / 60)
  const m = minuta % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export function promenaTekst(p: number): string {
  return p === 0 ? 'ista cena' : p > 0 ? `+${p}%` : `−${-p}%`
}
