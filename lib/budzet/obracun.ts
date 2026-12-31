import type { BilansGodine, Stavka } from './podaci.ts'

export const zbir = (stavke: Stavka[]) => stavke.reduce((s, x) => s + x.iznos, 0)

/** Ukupno potrošeno. Isto što i prihodi plus manjak. */
export const ukupnoRashodi = (b: BilansGodine) => zbir(b.rashodi)
export const ukupnoPrihodi = (b: BilansGodine) => zbir(b.prihodi.filter((x) => !x.manjak))

// Zapis bez toLocaleString: isti rezultat na serveru i u pregledaču.
export function milijarde(miliona: number): string {
  return Math.round(miliona / 1000).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function udeo(iznos: number, ukupno: number): string {
  return `${((iznos / ukupno) * 100).toFixed(1).replace('.', ',')}%`
}

export interface Cvor {
  stavka: Stavka
  /** Vrh stubića. */
  y: number
  /** Vrh trake na strani iz koje stiže (ili u koju ulazi). */
  yVeza: number
  h: number
}

/** Ređa stavke jednu ispod druge sa razmakom, a njihove veze bez razmaka. */
export function rasporedi(stavke: Stavka[], k: number, razmak: number, odY: number, odVeze: number): Cvor[] {
  let y = odY
  let yVeza = odVeze
  return stavke.map((stavka) => {
    const h = stavka.iznos * k
    const cvor = { stavka, y, yVeza, h }
    y += h + razmak
    yVeza += h
    return cvor
  })
}

export function traka(x0: number, y0: number, x1: number, y1: number, h: number): string {
  const c = (x0 + x1) / 2
  const n = (v: number) => v.toFixed(1)
  return `M${x0},${n(y0)}C${c},${n(y0)} ${c},${n(y1)} ${x1},${n(y1)}V${n(y1 + h)}C${c},${n(y1 + h)} ${c},${n(y0 + h)} ${x0},${n(y0 + h)}Z`
}
