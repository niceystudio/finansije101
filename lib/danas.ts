'use client'

import { useSyncExternalStore } from 'react'

// Današnji datum u pregledaču, kao "gggg-mm-dd". Stranice su statičke, pa bi
// datum iz builda bio zastareo, a new Date() u renderu bi se razlikovao od
// HTML-a sa servera. Zato server i prvo iscrtavanje koriste stalan datum.
const DATUM_ZA_SERVER = '2026-12-30'

function citaj(): string {
  const d = new Date()
  const dva = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dva(d.getMonth() + 1)}-${dva(d.getDate())}`
}

const pretplati = () => () => {}

export function useDanas(): { g: number; m: number; d: number } {
  const [g, m, d] = useSyncExternalStore(pretplati, citaj, () => DATUM_ZA_SERVER).split('-').map(Number)
  return { g, m, d }
}
