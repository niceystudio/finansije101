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

/** Šta je čitalac izabrao: svetlu, tamnu ili da prati podešavanje sistema. */
export type IzborTeme = Tema | 'system'

const IZBOR_DOGADJAJ = 'tema-izbor'

function citajIzbor(): IzborTeme {
  try {
    const t = localStorage.getItem('tema')
    return t === 'light' || t === 'dark' ? t : 'system'
  } catch {
    return 'system'
  }
}

function pretplatiIzbor(onChange: () => void) {
  window.addEventListener(IZBOR_DOGADJAJ, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(IZBOR_DOGADJAJ, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function useIzborTeme(): IzborTeme {
  return useSyncExternalStore(pretplatiIzbor, citajIzbor, () => 'system')
}

// Kad nema sačuvanog izbora, skripta u app/layout.tsx prati promenu teme
// sistema (matchMedia), pa ovde treba samo obrisati izbor i postaviti temu.
export function postaviIzborTeme(izbor: IzborTeme) {
  const tema: Tema =
    izbor === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : izbor
  document.documentElement.dataset.theme = tema
  try {
    if (izbor === 'system') localStorage.removeItem('tema')
    else localStorage.setItem('tema', izbor)
  } catch {
    // privatni režim pregledača: tema važi do zatvaranja stranice
  }
  window.dispatchEvent(new Event(IZBOR_DOGADJAJ))
}

/** Vrednost CSS promenljive u trenutnoj temi (za canvas i iframe widgete). */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** Stvarno ime učitanog fonta za tekst (next/font mu menja ime). */
export function bodyFontFamily(): string {
  return getComputedStyle(document.body).fontFamily
}
