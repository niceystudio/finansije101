'use client'

import { useEffect, useState } from 'react'
import type { TocStavka } from '@/lib/clanak'

// Traka napretka čitanja i sadržaj teksta koji označava sekciju koja se čita.
// Na širokom ekranu stoji sa strane i prati skrol, na užem je sklopiv blok
// iznad teksta. Linkovi rade i bez JavaScript-a (obična sidra).

export function NapredakCitanja() {
  const [napredak, setNapredak] = useState(0)

  useEffect(() => {
    const clanak = document.querySelector<HTMLElement>('[data-clanak-telo]')
    if (!clanak) return
    const izracunaj = () => {
      const r = clanak.getBoundingClientRect()
      const ukupno = r.height - window.innerHeight
      const p = ukupno > 0 ? Math.min(1, Math.max(0, -r.top / ukupno)) : 1
      setNapredak(p)
    }
    izracunaj()
    window.addEventListener('scroll', izracunaj, { passive: true })
    window.addEventListener('resize', izracunaj)
    return () => {
      window.removeEventListener('scroll', izracunaj)
      window.removeEventListener('resize', izracunaj)
    }
  }, [])

  return (
    <div className="napredak-citanja" aria-hidden="true">
      <div style={{ transform: `scaleX(${napredak})` }} />
    </div>
  )
}

function useAktivnaSekcija(toc: TocStavka[]): string | null {
  const [aktivna, setAktivna] = useState<string | null>(null)

  useEffect(() => {
    const naslovi = toc
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => el !== null)
    if (naslovi.length === 0) return
    const izracunaj = () => {
      let trenutna: string | null = null
      for (const el of naslovi) {
        if (el.getBoundingClientRect().top <= 120) trenutna = el.id
      }
      setAktivna(trenutna)
    }
    izracunaj()
    window.addEventListener('scroll', izracunaj, { passive: true })
    return () => window.removeEventListener('scroll', izracunaj)
  }, [toc])

  return aktivna
}

function Lista({ toc, aktivna }: { toc: TocStavka[]; aktivna: string | null }) {
  return (
    <ol className="clanak-toc-lista">
      {toc.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} aria-current={aktivna === t.id ? 'location' : undefined}>
            {t.naslov}
          </a>
        </li>
      ))}
    </ol>
  )
}

export function SadrzajSaStrane({ toc }: { toc: TocStavka[] }) {
  const aktivna = useAktivnaSekcija(toc)
  if (toc.length < 3) return null
  return (
    <nav aria-label="Sadržaj teksta" className="clanak-toc clanak-toc-strana">
      <p className="clanak-toc-naslov">U ovom tekstu</p>
      <Lista toc={toc} aktivna={aktivna} />
    </nav>
  )
}

export function SadrzajSklopiv({ toc }: { toc: TocStavka[] }) {
  if (toc.length < 3) return null
  return (
    <details className="clanak-toc clanak-toc-sklopiv">
      <summary>U ovom tekstu</summary>
      <Lista toc={toc} aktivna={null} />
    </details>
  )
}
