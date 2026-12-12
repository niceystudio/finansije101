'use client'

import { useEffect, useRef, useState } from 'react'
import type { TocStavka } from '@/lib/clanak'

// Traka napretka čitanja i sadržaj teksta koji označava sekciju koja se čita.
// Na širokom ekranu stoji sa strane i prati skrol, na užem je sklopiv blok
// iznad teksta. Linkovi rade i bez JavaScript-a (obična sidra).

/** Koliki deo teksta je pročitan, od 0 do 1. */
function useNapredak(): number {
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

  return napredak
}

export function NapredakCitanja() {
  const napredak = useNapredak()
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
        if (el.getBoundingClientRect().top <= 160) trenutna = el.id
      }
      setAktivna(trenutna)
    }
    izracunaj()
    window.addEventListener('scroll', izracunaj, { passive: true })
    return () => window.removeEventListener('scroll', izracunaj)
  }, [toc])

  return aktivna
}

function Lista({
  toc,
  aktivna,
  onIzbor,
}: {
  toc: TocStavka[]
  aktivna: string | null
  onIzbor?: () => void
}) {
  return (
    <ol className="clanak-toc-lista">
      {toc.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} aria-current={aktivna === t.id ? 'location' : undefined} onClick={onIzbor}>
            {t.naslov}
          </a>
        </li>
      ))}
    </ol>
  )
}

function Napredak({ napredak, minuta }: { napredak: number; minuta?: number }) {
  const preostalo = minuta ? Math.ceil(minuta * (1 - napredak)) : null
  return (
    <div className="clanak-toc-napredak">
      <div className="clanak-toc-napredak-traka" aria-hidden="true">
        <div style={{ transform: `scaleX(${napredak})` }} />
      </div>
      {preostalo !== null ? (
        <span>{napredak >= 0.98 ? 'Pročitano' : preostalo <= 1 ? 'Još oko minut' : `Još oko ${preostalo} min`}</span>
      ) : null}
    </div>
  )
}

export function SadrzajSaStrane({ toc, minuta }: { toc: TocStavka[]; minuta?: number }) {
  const aktivna = useAktivnaSekcija(toc)
  const napredak = useNapredak()
  if (toc.length < 3) return null
  return (
    <nav aria-label="Sadržaj teksta" className="clanak-toc clanak-toc-strana">
      <p className="clanak-toc-naslov">U ovom tekstu</p>
      <Napredak napredak={napredak} minuta={minuta} />
      <Lista toc={toc} aktivna={aktivna} />
    </nav>
  )
}

// Na telefonu: traka koja se lepi ispod menija dok se čita tekst, pokazuje
// trenutnu sekciju i otvara ceo sadržaj na dodir. Izbor sekcije je zatvara.
export function SadrzajSklopiv({ toc }: { toc: TocStavka[] }) {
  const aktivna = useAktivnaSekcija(toc)
  const napredak = useNapredak()
  const ref = useRef<HTMLDetailsElement>(null)
  if (toc.length < 3) return null
  const trenutna = toc.find((t) => t.id === aktivna)?.naslov

  return (
    <details ref={ref} className="clanak-toc clanak-toc-sklopiv">
      <summary>
        <span className="clanak-toc-sklopiv-naslov">U ovom tekstu</span>
        {trenutna ? <span className="clanak-toc-sklopiv-trenutna">{trenutna}</span> : null}
        <span className="clanak-toc-sklopiv-traka" aria-hidden="true" style={{ transform: `scaleX(${napredak})` }} />
      </summary>
      <Lista
        toc={toc}
        aktivna={aktivna}
        onIzbor={() => {
          if (ref.current) ref.current.open = false
        }}
      />
    </details>
  )
}
