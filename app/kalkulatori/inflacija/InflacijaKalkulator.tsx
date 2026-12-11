'use client'

import { useId, useState } from 'react'
import { godine } from '@/lib/godine'
import {
  CalculatorBandStat,
  CalculatorCallout,
  CalculatorDisclaimer,
  CalculatorResultBand,
  calcCompactInputStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  getRangeStyle,
} from '@/components/calculators/CalculatorPrimitives'

type Valuta = 'RSD' | 'EUR'

const DEFAULTS: Record<Valuta, number> = { RSD: 100000, EUR: 1000 }

const PRESETS: { stopa: number; label: string }[] = [
  { stopa: 2, label: 'Niska' },
  { stopa: 4, label: 'Prosek' },
  { stopa: 7, label: 'Visoka' },
  { stopa: 10, label: 'Krizna' },
]

function fmtBroj(n: number): string {
  return Math.round(n).toLocaleString('sr-Latn-RS')
}

function barBoja(pct: number): string {
  if (pct > 80) return 'var(--green)'
  if (pct >= 55) return 'var(--warning)'
  return 'var(--red)'
}

const microLabel = calcMicroLabelStyle
const inputStyle = calcInputStyle

const godLabel = (g: number) => godine(g)

/** Akuzativ: "za 1 godinu", "za 22 godine", "za 10 godina". */
const godLabelAkuzativ = (g: number) => godine(g, 'akuz')

/** Srpski decimalni separator je zarez, ne tačka. */
function pct(n: number, decimala = 1): string {
  return n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: decimala, maximumFractionDigits: decimala })
}

export default function InflacijaKalkulator() {
  const valutaId = useId()
  const iznosId = useId()
  const periodId = useId()
  const stopaId = useId()

  const [valuta, setValuta] = useState<Valuta>('RSD')
  const [iznos, setIznos] = useState(100000)
  // Tekst polja se čuva posebno da bi moglo da se obriše i otkuca ispočetka.
  const [iznosTekst, setIznosTekst] = useState('100000')
  const [period, setPeriod] = useState(10)
  const [inflacija, setInflacijaBroj] = useState(4)
  const [inflacijaTekst, setInflacijaTekst] = useState('4')
  function setInflacija(v: number) {
    setInflacijaBroj(v)
    setInflacijaTekst(String(v))
  }

  // Formule
  const r = inflacija / 100
  const realnaVrednost = iznos / Math.pow(1 + r, period)
  const gubitak = iznos - realnaVrednost
  const kumulativ = (Math.pow(1 + r, period) - 1) * 100
  const potrebno = iznos * Math.pow(1 + r, period)
  const preostalo = (realnaVrednost / iznos) * 100

  const pre = valuta === 'EUR' ? '€' : ''
  const suf = valuta === 'RSD' ? ' RSD' : ''
  const fmt = (n: number) => `${pre}${fmtBroj(n)}${suf}`

  function handleValuta(v: Valuta) {
    setValuta(v)
    setIznos(DEFAULTS[v])
    setIznosTekst(String(DEFAULTS[v]))
  }

  return (
    <div className="calc-joined-card calc-joined-grid">
      {/* ── Inputs column ── */}
      <div className="calc-joined-inputs">
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          Detalji obračuna
        </p>

        {/* Valuta toggle */}
        <div>
          <span id={`${valutaId}-label`} style={microLabel}>Valuta</span>
          <div className="calc-segmented" role="group" aria-labelledby={`${valutaId}-label`}>
            {(['RSD', 'EUR'] as Valuta[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleValuta(v)}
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
          <label htmlFor={iznosId} style={microLabel}>Iznos koji čuvaš</label>
          <div style={{ position: 'relative' }}>
            {valuta === 'EUR' && (
              <span
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '14px',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                  fontWeight: 500,
                }}
              >
                €
              </span>
            )}
            <input
              id={iznosId}
              type="number"
              min={1}
              value={iznosTekst}
              onChange={(e) => {
                setIznosTekst(e.target.value)
                const v = Number(e.target.value)
                if (v > 0) setIznos(v)
              }}
              onBlur={() => setIznosTekst(String(iznos))}
              style={{ ...inputStyle, paddingLeft: valuta === 'RSD' ? '14px' : '36px' }}
            />
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {valuta === 'RSD' ? 'u dinarima' : 'u evrima'}
          </p>
        </div>

        {/* Period */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label htmlFor={periodId} style={microLabel}>Period</label>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {godLabel(period)}
            </span>
          </div>
          <input
            id={periodId}
            type="range"
            min={1}
            max={40}
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="range-slider"
            style={{ ...getRangeStyle(period, 1, 40), width: '100%', cursor: 'pointer' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>1 god.</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>40 god.</span>
          </div>
        </div>

        {/* Stopa inflacije */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label htmlFor={stopaId} style={microLabel}>Godišnja inflacija</label>
            <div style={{ position: 'relative', width: '80px' }}>
              <input
                id={stopaId}
                type="number"
                min={0.1}
                max={50}
                step={0.1}
                value={inflacijaTekst}
                onChange={(e) => {
                  setInflacijaTekst(e.target.value)
                  const v = Number(e.target.value)
                  if (e.target.value !== '' && v >= 0.1 && v <= 50) setInflacijaBroj(v)
                }}
                onBlur={() => setInflacijaTekst(String(inflacija))}
                style={{ ...calcCompactInputStyle, width: '100%', paddingRight: '24px' }}
              />
              <span
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              >
                %
              </span>
            </div>
          </div>

          <div role="group" aria-label="Brzi izbor stope inflacije" className="calc-preset-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {PRESETS.map(({ stopa, label }) => {
              const aktivan = inflacija === stopa
              return (
                <button
                  key={stopa}
                  type="button"
                  aria-pressed={aktivan}
                  onClick={() => setInflacija(stopa)}
                  style={{
                    padding: '10px 6px',
                    border: '1.5px solid',
                    borderColor: aktivan ? 'var(--brand-navy)' : 'var(--border-medium)',
                    borderRadius: 'var(--radius-sm)',
                    background: aktivan ? 'color-mix(in srgb, var(--brand-navy) 6%, transparent)' : 'var(--surface-card)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'border-color 0.15s, background 0.15s',
                    fontFamily: 'inherit',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      fontSize: '15px',
                      fontWeight: 600,
                      color: aktivan ? 'var(--brand-navy)' : 'var(--text-primary)',
                    }}
                  >
                    {stopa}%
                  </span>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Results column ── */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <CalculatorResultBand
          eyebrow="Realna kupovna moć"
          figure={fmt(realnaVrednost)}
          sub={`za ${godLabelAkuzativ(period)}`}
          stats={
            <>
              <CalculatorBandStat
                label="Izgubljena kupovna moć"
                vrednost={`−${fmt(gubitak)}`}
                opis={`${pct(100 - preostalo)}% vrednosti`}
                boja="var(--warning)"
                dot="var(--chart-inflation)"
              />
              <CalculatorBandStat
                label="Kumulativna inflacija"
                vrednost={`+${pct(kumulativ)}%`}
                opis={`za ${godLabelAkuzativ(period)}`}
                dot="var(--chart-contribution)"
              />
              <CalculatorBandStat
                label="Potrebno za isti standard"
                vrednost={fmt(potrebno)}
                opis="u budućim cenama"
                dot="var(--brand-navy)"
              />
            </>
          }
        />

        <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Power bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Preostala kupovna moć</span>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: barBoja(preostalo),
                }}
              >
                {pct(preostalo)}%
              </span>
            </div>
            <div
              style={{
                height: '10px',
                background: 'color-mix(in srgb, var(--text-primary) 8%, transparent)',
                borderRadius: '5px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.max(0, preostalo)}%`,
                  background: barBoja(preostalo),
                  borderRadius: '5px',
                  transition: 'width 0.4s ease, background 0.4s ease',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>0%</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>100%</span>
            </div>
          </div>

          {/* Kontekst */}
          <CalculatorCallout
            tone="warning"
            style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '16px' }}
          >
            {preostalo > 80
              ? `Za ${godLabelAkuzativ(period)} pri inflaciji od ${pct(inflacija)}%, pad kupovne moći je relativno blag. Ipak, ${fmt(gubitak)} realne vrednosti je izgubljeno.`
              : preostalo >= 55
              ? `Za ${godLabelAkuzativ(period)} pri inflaciji od ${pct(inflacija)}%, gubiš ${pct(100 - preostalo, 0)}% kupovne moći. Realna vrednost postaje značajno manja.`
              : `Za ${godLabelAkuzativ(period)} pri inflaciji od ${pct(inflacija)}%, inflacija ozbiljno topi vrednost novca. Ostaje ti samo ${pct(preostalo, 0)}% kupovne moći.`}
          </CalculatorCallout>

          {/* Disclaimer */}
          <CalculatorDisclaimer />
        </div>
      </div>
    </div>
  )
}
