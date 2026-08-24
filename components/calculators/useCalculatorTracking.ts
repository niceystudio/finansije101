'use client'

import { useCallback, useEffect, useRef } from 'react'
import { track } from '@/lib/analytics'

type Vrednosti = Record<string, string | number | boolean>

/** Koliko dugo mirovanje unosa čekamo pre nego što pošaljemo rezultat (ms). */
const ODLAGANJE_MS = 2500

/** Gornja granica poslatih rezultata po jednom otvaranju kalkulatora. */
const MAX_REZULTATA = 8

/**
 * Prati korišćenje kalkulatora.
 *
 * Kalkulatori nemaju dugme "Izračunaj": rezultat se osvežava na svaku promenu unosa.
 * Zato pratimo dva događaja umesto klika na dugme:
 *
 * - `kalkulator_start`: jednom, čim korisnik prvi put pomeri bilo koji unos. Meri
 *   koliki deo posetilaca zaista dodirne kalkulator, a ne samo otvori stranicu.
 * - `kalkulator_rezultat`: pošto se unosi umire na {@link ODLAGANJE_MS}, sa
 *   vrednostima koje su tada na ekranu. Odlaganje sprečava da povlačenje slajdera
 *   pošalje stotine događaja.
 *
 * @param kalkulator Stabilan identifikator (npr. `penzija`), koristi se za grupisanje.
 * @param vrednosti Ključni unosi i rezultat koje želimo u statistici.
 */
export function useCalculatorTracking(kalkulator: string, vrednosti: Vrednosti) {
  const snapshot = JSON.stringify(vrednosti)

  const prviRender = useRef(true)
  const zapocet = useRef(false)
  const poslato = useRef(0)
  const poslednjiSnapshot = useRef<string | null>(null)

  useEffect(() => {
    // Početno stanje su podrazumevane vrednosti, ne korisnikov unos.
    if (prviRender.current) {
      prviRender.current = false
      poslednjiSnapshot.current = snapshot
      return
    }

    if (!zapocet.current) {
      zapocet.current = true
      track('kalkulator_start', { kalkulator })
    }

    if (poslato.current >= MAX_REZULTATA) return

    const timer = window.setTimeout(() => {
      // Vrednosti su se u međuvremenu možda vratile na već poslato stanje.
      if (snapshot === poslednjiSnapshot.current) return

      poslednjiSnapshot.current = snapshot
      poslato.current += 1
      track('kalkulator_rezultat', { kalkulator, ...vrednosti })
    }, ODLAGANJE_MS)

    return () => window.clearTimeout(timer)
    // `snapshot` je serijalizovan oblik `vrednosti`, pa pokriva sve promene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot, kalkulator])

  /** Za pojedinačne radnje unutar kalkulatora (otvaranje naprednih opcija i slično). */
  const trackAkciju = useCallback(
    (akcija: string, data?: Vrednosti) => {
      track('kalkulator_akcija', { kalkulator, akcija, ...data })
    },
    [kalkulator],
  )

  return { trackAkciju }
}
