'use client'

import { useId, useState, useMemo } from 'react'
import ponudeData from '@/data/banke-ponude.json'
import {
  CalculatorCallout,
  calcHeroPanelStyle,
  calcMicroLabelStyle,
  getRangeStyle,
} from '@/components/calculators/CalculatorPrimitives'

type Valuta = 'EUR' | 'RSD'

interface Rezultat {
  banka: string
  eks: number
  profit: number
  mesecniProfit: number
  ukupnaIsplata: number
}

const PERIODI = [3, 6, 12, 25]

const CFG = {
  EUR: { min: 500,    max: 50_000,    step: 500,    default: 5_000   },
  RSD: { min: 50_000, max: 5_000_000, step: 50_000, default: 500_000 },
}

function fmtBroj(n: number): string {
  return Math.round(n).toLocaleString('sr-Latn-RS')
}

function fmtIznos(n: number, valuta: Valuta): string {
  if (valuta === 'EUR') {
    return '€' + n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return fmtBroj(n) + ' RSD'
}

function fmtIznosSmall(n: number, valuta: Valuta): string {
  if (valuta === 'EUR') {
    return '€' + n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return fmtBroj(n) + ' RSD'
}

function fmtEks(n: number): string {
  return n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'
}

function periodLabel(p: number): string {
  const map: Record<number, string> = { 3: '3 mes.', 6: '6 mes.', 12: '12 mes.', 25: '25 mes.' }
  return map[p] ?? `${p} mes.`
}

const MESECI_PUNO = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar']

/** Datum ažuriranja se čita iz podataka, da se labela ne razilazi sa ponudama. */
function azuriranoIzPodataka(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return `${MESECI_PUNO[d.getMonth()]} ${d.getFullYear()}.`
}

/** Ponude banaka zastarevaju brzo: posle 90 dana korisnika treba upozoriti. */
function podaciZastareli(iso: string): boolean {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return false
  return Date.now() - d.getTime() > 90 * 24 * 60 * 60 * 1000
}

const microLabel = calcMicroLabelStyle

const panelBase: React.CSSProperties = {
  ...calcHeroPanelStyle,
}

export default function OrocenaStedjnjaKalkulator() {
  const valutaId = useId()
  const iznosId = useId()
  const periodId = useId()
  const azuriranoLabel = azuriranoIzPodataka(ponudeData.lastUpdated)
  const zastarelo = podaciZastareli(ponudeData.lastUpdated)

  const [valuta, setValuta] = useState<Valuta>('EUR')
  const [iznos, setIznos] = useState(5_000)
  const [period, setPeriod] = useState(12)

  const cfg = CFG[valuta]

  const aktivniPeriodi = useMemo(
    () =>
      PERIODI.filter((p) =>
        ponudeData.ponude.some((o) => o.valuta === valuta && o.period === p && o.eks !== null)
      ),
    [valuta]
  )

  const handleValutaChange = (v: Valuta) => {
    setValuta(v)
    setIznos(CFG[v].default)
    const valid = ponudeData.ponude.some((o) => o.valuta === v && o.period === period && o.eks !== null)
    if (!valid) {
      const fallback = PERIODI.find((p) =>
        ponudeData.ponude.some((o) => o.valuta === v && o.period === p && o.eks !== null)
      )
      if (fallback) setPeriod(fallback)
    }
  }

  const rezultati = useMemo<Rezultat[]>(
    () =>
      ponudeData.ponude
        .filter((o) => o.valuta === valuta && o.period === period && o.eks !== null)
        .map((o) => {
          const eks = o.eks as number
          // EKS je efektivna GODIŠNJA stopa: već sadrži pripis kamate.
          // Zato se za period različit od 12 meseci mora ukamaćivati,
          // a ne linearno deliti (to bi precenilo kratke i potcenilo duge rokove).
          const profit = iznos * (Math.pow(1 + eks / 100, period / 12) - 1)
          return {
            banka: o.banka,
            eks,
            profit,
            mesecniProfit: profit / period,
            ukupnaIsplata: iznos + profit,
          }
        })
        .sort((a, b) => b.eks - a.eks),
    [valuta, period, iznos]
  )

  const top3 = rezultati.slice(0, 3)

  return (
    <div className="kalkulator-full-grid">

      {/* ── Levi panel: inputi ── */}
      <div style={{ ...panelBase, padding: '24px' }}>

        {/* Valuta toggle */}
        <div style={{ marginBottom: '28px' }}>
          <span id={`${valutaId}-label`} style={microLabel}>Valuta</span>
          <div className="calc-segmented" role="group" aria-labelledby={`${valutaId}-label`}>
            {(['EUR', 'RSD'] as Valuta[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleValutaChange(v)}
                aria-pressed={valuta === v}
                className={valuta === v ? 'is-active' : undefined}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Iznos */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
            <label htmlFor={iznosId} style={{ ...microLabel, marginBottom: 0 }}>Iznos štednje</label>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {fmtIznos(iznos, valuta)}
            </span>
          </div>
          <input
            id={iznosId}
            type="range"
            min={cfg.min}
            max={cfg.max}
            step={cfg.step}
            value={iznos}
            onChange={(e) => setIznos(Number(e.target.value))}
            className="range-slider"
            style={{ ...getRangeStyle(iznos, cfg.min, cfg.max), width: '100%', marginBottom: '10px' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            <span>{valuta === 'EUR' ? `€${fmtBroj(cfg.min)}` : `${fmtBroj(cfg.min)} RSD`}</span>
            <span>{valuta === 'EUR' ? `€${fmtBroj(cfg.max)}` : `${fmtBroj(cfg.max)} RSD`}</span>
          </div>
          <div style={{ position: 'relative' }}>
            {valuta === 'EUR' && (
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                €
              </span>
            )}
            <input
              type="text"
              inputMode="numeric"
              aria-label={valuta === 'EUR' ? 'Iznos štednje u evrima' : 'Iznos štednje u dinarima'}
              value={iznos.toLocaleString('sr-RS')}
              onChange={(e) => {
                const raw = e.target.value.replace(/\./g, '').replace(/[^\d]/g, '')
                if (raw === '') return
                const v = Number(raw)
                if (!isNaN(v)) setIznos(Math.min(Math.max(v, cfg.min), cfg.max))
              }}
              style={{
                width: '100%',
                padding: valuta === 'EUR' ? '11px 14px 11px 32px' : '11px 52px 11px 14px',
                border: '1.5px solid rgba(37,39,40,0.15)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-light)',
                fontSize: '15px',
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            {valuta === 'RSD' && (
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                RSD
              </span>
            )}
          </div>
        </div>

        {/* Period */}
        <div>
          <span id={`${periodId}-label`} style={microLabel}>Period oročenja</span>
          <div className="calc-chip-group" role="group" aria-labelledby={`${periodId}-label`}>
            {aktivniPeriodi.map((p) => {
              const aktivan = period === p
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  aria-pressed={aktivan}
                  className={`calc-chip-btn${aktivan ? ' is-active' : ''}`}
                >
                  {periodLabel(p)}
                </button>
              )
            })}
          </div>
        </div>

      </div>

      {/* ── Desni panel: rezultati ── */}
      <div>

        {/* Top 3 kartice */}
        {top3.length > 0 ? (
          <div
            className="calc-top3-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(top3.length, 3)}, 1fr)`,
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            {top3.map((r, i) => (
              <div
                key={r.banka}
                style={{
                  ...panelBase,
                  padding: '20px',
                  background: i === 0 ? 'var(--green-light)' : 'var(--white)',
                  border: i === 0 ? '1.5px solid var(--green)' : '1px solid rgba(37,39,40,0.08)',
                  boxShadow: i === 0 ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                }}
              >
                {i === 0 ? (
                  <p style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--green)', marginBottom: '6px' }}>
                    Najbolja ponuda
                  </p>
                ) : (
                  <div style={{ height: '22px' }} />
                )}
                <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: '16px', color: 'var(--text-primary)', marginBottom: '10px', lineHeight: 1.3 }}>
                  {r.banka}
                </p>
                <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: '30px', fontWeight: 400, color: 'var(--green)', lineHeight: 1, marginBottom: '4px' }}>
                  {fmtEks(r.eks)}
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>godišnje</p>
                <div style={{ borderTop: '1px solid rgba(37,39,40,0.08)', paddingTop: '14px' }}>
                  <div style={{ marginBottom: '10px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Ukupna isplata</p>
                    <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: '24px', fontWeight: 400, color: 'var(--grey-dark)', lineHeight: 1.1 }}>{fmtIznosSmall(r.ukupnaIsplata, valuta)}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '3px' }}>Profit</p>
                    <p style={{ fontSize: '13px', color: 'var(--green)' }}>{fmtIznosSmall(r.profit, valuta)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <CalculatorCallout style={{ ...panelBase, padding: '32px', textAlign: 'center', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Nema ponuda za izabranu valutu i period.
          </CalculatorCallout>
        )}

        {/* Kompletna tabela */}
        {rezultati.length > 0 && (
          <div style={{ ...panelBase, overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(37,39,40,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ ...microLabel, marginBottom: 0 }}>Sve ponude</p>
              <span style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--blue-dark)',
                background: 'rgba(108,158,171,0.12)',
                border: '1px solid rgba(108,158,171,0.35)',
                borderRadius: '20px',
                padding: '3px 10px',
                letterSpacing: '0.03em',
              }}>
                Ažurirano: {azuriranoLabel}{zastarelo ? ' (proveriti aktuelne ponude kod banaka)' : ''}
              </span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-light)' }}>
                    {['Banka', 'EKS', 'Profit', 'Mes. profit', 'Ukupna isplata'].map((col) => (
                      <th
                        key={col}
                        style={{
                          padding: '10px 16px',
                          textAlign: 'left',
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {col}
                        {col === 'EKS' && (
                          <span style={{ display: 'block', fontSize: '11px', fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'var(--text-muted)' }}>godišnje</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rezultati.map((r, i) => (
                    <tr
                      key={r.banka}
                      style={{ borderBottom: '1px solid rgba(37,39,40,0.07)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(108,158,171,0.04)' }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                    >
                      <td style={{ padding: '13px 16px', color: 'var(--text-primary)' }}>{r.banka}</td>
                      <td style={{ padding: '13px 16px', fontWeight: i === 0 ? 600 : 400, color: i === 0 ? 'var(--green)' : 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {fmtEks(r.eks)}
                      </td>
                      <td style={{ padding: '13px 16px', color: 'var(--green)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                        {fmtIznos(r.profit, valuta)}
                      </td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {fmtIznos(r.mesecniProfit, valuta)}
                      </td>
                      <td style={{ padding: '13px 16px', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {fmtIznos(r.ukupnaIsplata, valuta)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer tabele */}
            <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(37,39,40,0.07)', background: 'var(--bg-light)' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Rezultati su okvirna procena i ne predstavljaju finansijski savet. Ponude su indikativne. Prevremeni raskid oročenja rezultuje nultom kamatom. Kamata na dinarsku štednju ne oporezuje se, dok je porez od 15% na deviznu štednju već uračunat u EKS koji banke objavljuju.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
