'use client'

import { useState, type KeyboardEvent } from 'react'

import type { BilansGodine, Stavka } from '@/lib/budzet/podaci'
import { milijarde, rasporedi, traka, udeo, ukupnoPrihodi, ukupnoRashodi, type Cvor } from '@/lib/budzet/obracun'

// Raspored u jedinicama viewBox-a: širina odgovara širini stranice, pa je 13px tekst zaista oko 13px.
const SIRINA = 1100
const VISINA = 706
const STUB = 12
const X_PRIHODI = 242
const X_SREDINA = 446
const X_RASHODI = 712
const X_DELOVI = 872
const VISINA_TOKA = 460

type Strana = 'prihod' | 'rashod'

function Natpis({ x, y, anchor, naziv, vrednost }: { x: number; y: number; anchor: 'start' | 'end'; naziv: string; vrednost: string }) {
  return (
    <text x={x} y={y + 4.5} textAnchor={anchor} className="budzet-naziv">
      {naziv}
      <tspan className="budzet-iznos" dx="6">
        {vrednost}
      </tspan>
    </text>
  )
}

export default function BudzetGrafikon({ bilans }: { bilans: BilansGodine }) {
  const [izabrano, setIzabrano] = useState<string | null>(null)
  const [podMisem, setPodMisem] = useState<string | null>(null)

  const ukupno = ukupnoRashodi(bilans)
  const prihodiUkupno = ukupnoPrihodi(bilans)
  const manjak = bilans.prihodi.find((s) => s.manjak)
  const roditelj = bilans.rashodi.find((s) => s.delovi)

  const k = VISINA_TOKA / ukupno
  const ySredina = 110
  const levo = rasporedi(bilans.prihodi, k, 16, 38, ySredina)
  const desno = rasporedi(bilans.rashodi, k, 25, 38, ySredina)
  const roditeljCvor = desno.find((c) => c.stavka === roditelj)
  const delovi = roditelj?.delovi && roditeljCvor ? rasporedi(roditelj.delovi, k, 17, 8, roditeljCvor.y) : []

  const aktivno = podMisem ?? izabrano
  const sve: { stavka: Stavka; strana: Strana }[] = [
    ...bilans.prihodi.map((stavka) => ({ stavka, strana: 'prihod' as const })),
    ...[...bilans.rashodi, ...(roditelj?.delovi ?? [])].map((stavka) => ({ stavka, strana: 'rashod' as const })),
  ]
  const prikaz = sve.find((x) => x.stavka.id === aktivno)

  // Kad je izabran deo, ostaje istaknuta i celina iz koje je, i obrnuto.
  const istaknuto = (id: string) => {
    if (!aktivno || id === aktivno) return true
    if (!roditelj) return false
    const deo = (x: string) => roditelj.delovi?.some((d) => d.id === x)
    return (id === roditelj.id && deo(aktivno)) || (aktivno === roditelj.id && deo(id))
  }

  const izaberi = (id: string) => setIzabrano((pre) => (pre === id ? null : id))

  function udeoTekst(s: Stavka, strana: Strana) {
    if (s.manjak) return `${udeo(s.iznos, ukupno)} rashoda`
    return strana === 'prihod' ? `${udeo(s.iznos, prihodiUkupno)} prihoda` : `${udeo(s.iznos, ukupno)} rashoda`
  }

  const dugme = (s: Stavka, strana: Strana) => ({
    role: 'button',
    tabIndex: 0,
    'aria-pressed': izabrano === s.id,
    'aria-label': `${s.naziv}, ${milijarde(s.iznos)} milijardi dinara, ${udeoTekst(s, strana)}`,
    className: `budzet-stavka budzet-${s.manjak ? 'manjak' : strana}${istaknuto(s.id) ? '' : ' je-prigusena'}`,
    onClick: () => izaberi(s.id),
    onMouseEnter: () => setPodMisem(s.id),
    onMouseLeave: () => setPodMisem(null),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        izaberi(s.id)
      }
    },
  })

  const stub = (x: number, c: Cvor) => <rect className="budzet-stub" x={x} y={c.y} width={STUB} height={Math.max(c.h, 1.5)} rx={2} />

  const red = (s: Stavka, strana: Strana, najvise: number, deo = false) => (
    <li key={s.id} className={deo ? 'budzet-deo' : undefined}>
      <button
        type="button"
        className={`budzet-red budzet-${s.manjak ? 'manjak' : strana}`}
        aria-expanded={izabrano === s.id}
        aria-controls={`budzet-opis-${s.id}`}
        onClick={() => izaberi(s.id)}
      >
        <span className="budzet-red-vrh">
          <span>{s.naziv}</span>
          <span>{milijarde(s.iznos)} mlrd</span>
        </span>
        <span className="budzet-red-traka" aria-hidden="true">
          <span style={{ width: `${(s.iznos / najvise) * 100}%` }} />
        </span>
      </button>
      <p id={`budzet-opis-${s.id}`} hidden={izabrano !== s.id}>
        <strong>{udeoTekst(s, strana)}.</strong> {s.opis}
      </p>
    </li>
  )
  const najvise = Math.max(...bilans.prihodi.map((s) => s.iznos), ...bilans.rashodi.map((s) => s.iznos))

  return (
    <div className="budzet-grafikon">
      <div className="budzet-tok">
        {/* Iznad grafikona, da objašnjenje bude na ekranu dok se bira stavka. */}
        <div className="budzet-detalj" aria-live="polite">
          {prikaz ? (
            <>
              <p className="budzet-detalj-naziv">
                {prikaz.stavka.naziv}: {milijarde(prikaz.stavka.iznos)} milijardi dinara, {udeoTekst(prikaz.stavka, prikaz.strana)}
              </p>
              <p>{prikaz.stavka.opis}</p>
            </>
          ) : (
            <>
              <p className="budzet-detalj-naziv">Izaberite stavku na grafikonu</p>
              <p>
                Iznosi su u milijardama dinara. Šrafirani deo je manjak
                {manjak ? ` od ${milijarde(manjak.iznos)} milijardi` : ''}, koji država pokriva uglavnom zaduživanjem.
              </p>
            </>
          )}
        </div>

        <svg viewBox={`0 0 ${SIRINA} ${VISINA}`} role="group" aria-label={`Prihodi i rashodi države u ${bilans.godina}. godini`}>
          <defs>
            <pattern id="budzet-srafura" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="1.6" height="6" className="budzet-srafura" />
            </pattern>
          </defs>

          <text x={X_PRIHODI + STUB} y={18} textAnchor="end" className="budzet-kolona">
            Odakle dolazi
          </text>
          <text x={X_RASHODI + STUB} y={18} textAnchor="end" className="budzet-kolona">
            Na šta odlazi
          </text>

          {levo.map((c) => (
            <g key={c.stavka.id} {...dugme(c.stavka, 'prihod')}>
              <rect className="budzet-meta" x={0} y={c.y + c.h / 2 - Math.max(c.h, 20) / 2} width={X_PRIHODI} height={Math.max(c.h, 20)} />
              <path className="budzet-traka" d={traka(X_PRIHODI + STUB, c.y, X_SREDINA, c.yVeza, c.h)} />
              {stub(X_PRIHODI, c)}
              <Natpis x={X_PRIHODI - 10} y={c.y + c.h / 2} anchor="end" naziv={c.stavka.naziv} vrednost={milijarde(c.stavka.iznos)} />
            </g>
          ))}

          {desno.map((c) => {
            const jeRoditelj = c === roditeljCvor
            return (
              <g key={c.stavka.id} {...dugme(c.stavka, 'rashod')}>
                {!jeRoditelj && (
                  <rect className="budzet-meta" x={X_RASHODI} y={c.y + c.h / 2 - Math.max(c.h, 20) / 2} width={300} height={Math.max(c.h, 20)} />
                )}
                <path className="budzet-traka" d={traka(X_SREDINA + STUB, c.yVeza, X_RASHODI, c.y, c.h)} />
                {stub(X_RASHODI, c)}
                {jeRoditelj ? (
                  <text x={X_RASHODI - 10} y={c.y + c.h / 2 - 4} textAnchor="end" className="budzet-naziv">
                    {c.stavka.naziv}
                    <tspan x={X_RASHODI - 10} dy="18" className="budzet-iznos">
                      {milijarde(c.stavka.iznos)} · {udeo(c.stavka.iznos, ukupno)}
                    </tspan>
                  </text>
                ) : (
                  <Natpis
                    x={X_RASHODI + STUB + 10}
                    y={c.y + c.h / 2}
                    anchor="start"
                    naziv={c.stavka.naziv}
                    vrednost={`${milijarde(c.stavka.iznos)} · ${udeo(c.stavka.iznos, ukupno)}`}
                  />
                )}
              </g>
            )
          })}

          {delovi.map((c) => (
            <g key={c.stavka.id} {...dugme(c.stavka, 'rashod')}>
              <rect className="budzet-meta" x={X_DELOVI} y={c.y + c.h / 2 - Math.max(c.h, 18) / 2} width={SIRINA - X_DELOVI} height={Math.max(c.h, 18)} />
              <path className="budzet-traka budzet-traka-deo" d={traka(X_RASHODI + STUB, c.yVeza, X_DELOVI, c.y, c.h)} />
              {stub(X_DELOVI, c)}
              <Natpis x={X_DELOVI + STUB + 10} y={c.y + c.h / 2} anchor="start" naziv={c.stavka.naziv} vrednost={milijarde(c.stavka.iznos)} />
            </g>
          ))}

          <rect className="budzet-sredina" x={X_SREDINA} y={ySredina} width={STUB} height={VISINA_TOKA} rx={2} />
          <text x={X_SREDINA + STUB / 2} y={ySredina - 30} textAnchor="middle" className="budzet-ukupno">
            {milijarde(ukupno)} mlrd
          </text>
          <text x={X_SREDINA + STUB / 2} y={ySredina - 12} textAnchor="middle" className="budzet-iznos">
            ukupno potrošeno
          </text>
        </svg>
      </div>

      <div className="budzet-liste">
        <h2>Odakle dolazi</h2>
        <p>
          Prihodi {milijarde(prihodiUkupno)} milijardi dinara
          {manjak ? `, a manjak ${milijarde(manjak.iznos)}` : ''}. Dodirnite stavku za objašnjenje.
        </p>
        <ul>{bilans.prihodi.map((s) => red(s, 'prihod', najvise))}</ul>

        <h2>Na šta odlazi</h2>
        <p>Rashodi {milijarde(ukupno)} milijardi dinara.</p>
        <ul>{bilans.rashodi.flatMap((s) => [red(s, 'rashod', najvise), ...(s.delovi ?? []).map((d) => red(d, 'rashod', najvise, true))])}</ul>
      </div>
    </div>
  )
}
