/** Pomoćne funkcije za interaktivne delove teksta o progresivnom oporezivanju. */
import { uDinare, type Pare } from '@/lib/porezi/aritmetika.ts'

export const KALKULATOR_URL = '/kalkulatori/progresivno-oporezivanje'

export function fmtRsd(pare: Pare): string {
  const v = Math.round(uDinare(pare))
  return `${(Object.is(v, -0) ? 0 : v).toLocaleString('sr-RS')} RSD`
}

export function fmtBroj(n: number, decimale = 0): string {
  return n.toLocaleString('sr-RS', { minimumFractionDigits: 0, maximumFractionDigits: decimale })
}

export function fmtPct(n: number, decimale = 1): string {
  return `${fmtBroj(n, decimale)}%`
}

/** Razlika sa znakom: minus znači manje poreza. */
export function fmtRazlika(pare: Pare): string {
  const v = Math.round(uDinare(pare))
  if (v === 0) return '0 RSD'
  return `${v < 0 ? '−' : '+'}${Math.abs(v).toLocaleString('sr-RS')} RSD`
}

/** Boje razreda: od najniže ka najvišoj stopi. */
export const BOJE_RAZREDA = [
  'var(--chart-growth)',
  'var(--chart-etf)',
  'var(--chart-real-estate)',
  'var(--chart-inflation)',
  'var(--chart-negative)',
]
