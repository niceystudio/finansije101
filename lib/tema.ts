'use client'

import { useSyncExternalStore } from 'react'

export type Tema = 'light' | 'dark'

// Tema živi u atributu data-theme na <html> (postavlja ga skripta u
// app/layout.tsx pre prvog iscrtavanja). Komponente koje crtaju na canvas-u
// (Chart.js, TradingView) ne vide CSS promenljive, pa preko ovog hook-a
// saznaju kad se tema promeni i ponovo se iscrtaju.

function citaj(): Tema {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function pretplati(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

export function useTema(): Tema {
  return useSyncExternalStore(pretplati, citaj, () => 'light')
}

export function postaviTemu(tema: Tema) {
  document.documentElement.dataset.theme = tema
  try {
    localStorage.setItem('tema', tema)
  } catch {
    // privatni režim pregledača: tema važi do zatvaranja stranice
  }
}

/** Vrednost CSS promenljive u trenutnoj temi (za canvas i iframe widgete). */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** Stvarno ime učitanog fonta za tekst (next/font mu menja ime). */
export function bodyFontFamily(): string {
  return getComputedStyle(document.body).fontFamily
}
