'use client'

import { useEffect, useState } from 'react'

// Dugme "Idi na vrh": pojavi se kad je pročitano više od dva ekrana teksta.
export function NaVrh() {
  const [vidljivo, setVidljivo] = useState(false)

  useEffect(() => {
    const proveri = () => setVidljivo(window.scrollY > window.innerHeight * 2)
    proveri()
    window.addEventListener('scroll', proveri, { passive: true })
    return () => window.removeEventListener('scroll', proveri)
  }, [])

  return (
    <button
      type="button"
      className="na-vrh"
      data-vidljivo={vidljivo ? '' : undefined}
      tabIndex={vidljivo ? 0 : -1}
      aria-hidden={!vidljivo}
      aria-label="Idi na vrh stranice"
      onClick={() => {
        const glatko = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: glatko ? 'smooth' : 'auto' })
        document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  )
}
