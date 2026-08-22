'use client'

import { useState, useMemo } from 'react'
import ponudeData from '@/data/banke-ponude.json'
import {
  CalculatorCallout,
  calcEyebrowStyle,
  calcInputStyle,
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

function fmtEks(n: number): string {
  return n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'
}

function periodLabel(p: number): string {
  const map: Record<number, string> = { 3: '3 mes.', 6: '6 mes.', 12: '12 mes.', 25: '25 mes.' }
  return map[p] ?? `${p} mes.`
}

function BandStat({
  label,
  vrednost,
  boja,
  dot,
}: {
  label: string
  vrednost: string
  boja?: string
  dot: string
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          fontSize: '13px',
          color: 'var(--text-secondary)',
        }}
      >
        <span
          style={{
            width: '9px',
            height: '9px',
            borderRadius: '50%',
            background: dot,
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
        {label}
      </span>
      <span
        style={{
          fontSize: '18px',
          fontWeight: 700,
          color: boja ?? 'var(--text-primary)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {vrednost}
      </span>
    </div>
  )
}

export default function OrocenaStedjnjaKalkulator() {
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
          const profit = iznos * (eks / 100) * (period / 12)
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
  const best = rezultati[0]

  return (
    <>
      <div className="calc-joined-card calc-joined-grid">

        {/* ── Leva kolona: inputi ── */}
        <div className="calc-joined-inputs">
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Detalji štednje
          </p>

          {/* Valuta toggle */}
          <div>
            <span style={calcMicroLabelStyle}>Valuta</span>
            <div className="calc-segmented">
              {(['EUR', 'RSD'] as Valuta[]).map((v) => (
                <button
                  key={v}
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
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
              <span style={{ ...calcMicroLabelStyle, marginBottom: 0 }}>Iznos štednje</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {fmtIznos(iznos, valuta)}
              </span>
            </div>
            <input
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
                value={iznos.toLocaleString('sr-RS')}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\./g, '').replace(/[^\d]/g, '')
                  if (raw === '') return
                  const v = Number(raw)
                  if (!isNaN(v)) setIznos(Math.min(Math.max(v, cfg.min), cfg.max))
                }}
                style={{
                  ...calcInputStyle,
                  paddingLeft: valuta === 'EUR' ? '32px' : '14px',
                  paddingRight: valuta === 'RSD' ? '52px' : '14px',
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
            <span style={calcMicroLabelStyle}>Period oročenja</span>
            <div className="calc-chip-group">
              {aktivniPeriodi.map((p) => {
                const aktivan = period === p
                return (
                  <button
                    key={p}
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

        {/* ── Desna kolona: rezultat ── */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="calc-result-band">
            <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Ukupna isplata</p>
            {best ? (
              <>
                <p
                  style={{
                    fontFamily: "'DM Serif Display', serif",
                    fontSize: 'clamp(34px, 4.5vw, 52px)',
                    fontWeight: 400,
                    color: 'var(--text-primary)',
                    lineHeight: 1.05,
                    margin: '8px 0 0',
                  }}
                >
                  {fmtIznos(best.ukupnaIsplata, valuta)}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '20px 36px',
                    marginTop: '20px',
                    paddingTop: '18px',
                    borderTop: '1px solid #e3d9c8',
                  }}
                >
                  <BandStat label="Najbolja ponuda" vrednost={best.banka} dot="#26384d" />
                  <BandStat label="Iznos štednje" vrednost={fmtIznos(iznos, valuta)} dot="#c7b08a" />
                  <BandStat label="Profit" vrednost={fmtIznos(best.profit, valuta)} dot="#26384d" />
                  <BandStat label="EKS godišnje" vrednost={fmtEks(best.eks)} dot="#26384d" />
                </div>
              </>
            ) : null}
          </div>

          <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            {top3.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {top3.map((r, i) => (
                  <div
                    key={r.banka}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: '12px',
                      padding: i === 0 ? '0 0 12px' : '12px 0',
                      borderBottom: i < top3.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, lineHeight: 1.35 }}>
                        {r.banka}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        EKS {fmtEks(r.eks)} godišnje
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums', margin: 0 }}>
                        {fmtIznos(r.ukupnaIsplata, valuta)}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', margin: '2px 0 0' }}>
                        Profit: {fmtIznos(r.profit, valuta)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <CalculatorCallout style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                Nema ponuda za izabranu valutu i period.
              </CalculatorCallout>
            )}

            <p
              style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                lineHeight: 1.55,
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '12px',
                marginTop: 'auto',
              }}
            >
              Rezultati su okvirna procena i ne predstavljaju finansijski savet.
            </p>
          </div>
        </div>
      </div>

      {/* ── Kompletna tabela: ispod kartice ── */}
      {rezultati.length > 0 && (
        <div className="calc-table-wrap" style={{ marginTop: '24px' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(37,39,40,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ ...calcMicroLabelStyle, marginBottom: 0 }}>Sve ponude</p>
            <span style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--blue-dark)',
              background: 'rgba(38,56,77,0.07)',
              border: '1px solid rgba(38,56,77,0.35)',
              borderRadius: '20px',
              padding: '3px 10px',
              letterSpacing: '0.03em',
            }}>
              Ažurirano: Maj 2026.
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
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(38,56,77,0.04)' }}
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
              Rezultati su indikativni. Prevremeni raskid oročenja rezultuje nultom kamatom.
            </p>
          </div>
        </div>
      )}
    </>
  )
}
