'use client'

import { useState } from 'react'
import {
  CalculatorCallout,
  calcCompactInputStyle,
  calcEyebrowStyle,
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

function BandStat({
  label,
  vrednost,
  opis,
  boja,
  dot,
}: {
  label: string
  vrednost: string
  opis?: string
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
      {opis ? (
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.45 }}>
          {opis}
        </span>
      ) : null}
    </div>
  )
}

function godLabel(g: number): string {
  if (g === 1) return '1 godina'
  if (g < 5) return `${g} godine`
  return `${g} godina`
}

export default function InflacijaKalkulator() {
  const [valuta, setValuta] = useState<Valuta>('RSD')
  const [iznos, setIznos] = useState(100000)
  const [period, setPeriod] = useState(10)
  const [inflacija, setInflacija] = useState(4)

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
          <span style={microLabel}>Valuta</span>
          <div className="calc-segmented">
            {(['RSD', 'EUR'] as Valuta[]).map((v) => (
              <button
                key={v}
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
          <span style={microLabel}>Iznos koji čuvaš</span>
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
              type="number"
              min={1}
              value={iznos}
              onChange={(e) => setIznos(Math.max(1, Number(e.target.value) || 1))}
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
            <span style={microLabel}>Period</span>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {godLabel(period)}
            </span>
          </div>
          <input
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
            <span style={microLabel}>Godišnja inflacija</span>
            <div style={{ position: 'relative', width: '80px' }}>
              <input
                type="number"
                min={0.1}
                max={50}
                step={0.1}
                value={inflacija}
                onChange={(e) => setInflacija(Math.max(0.1, Math.min(50, Number(e.target.value) || 0.1)))}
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {PRESETS.map(({ stopa, label }) => {
              const aktivan = inflacija === stopa
              return (
                <button
                  key={stopa}
                  onClick={() => setInflacija(stopa)}
                  style={{
                    padding: '10px 6px',
                    border: '1.5px solid',
                    borderColor: aktivan ? 'var(--brand-navy)' : 'var(--border-medium)',
                    borderRadius: 'var(--radius-sm)',
                    background: aktivan ? 'rgba(38,56,77,0.06)' : 'var(--surface-card)',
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
        <div className="calc-result-band">
          <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Realna kupovna moć</p>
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
            {fmt(realnaVrednost)}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.55, margin: '6px 0 0' }}>
            za {godLabel(period)}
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
            <BandStat
              label="Izgubljena kupovna moć"
              vrednost={`−${fmt(gubitak)}`}
              opis={`${(100 - preostalo).toFixed(1)}% vrednosti`}
              boja="var(--warning)"
              dot="#b86b3d"
            />
            <BandStat
              label="Kumulativna inflacija"
              vrednost={`+${kumulativ.toFixed(1)}%`}
              opis={`za ${godLabel(period)}`}
              dot="#c7b08a"
            />
            <BandStat
              label="Potrebno za isti standard"
              vrednost={fmt(potrebno)}
              opis="u budućim cenama"
              dot="#26384d"
            />
          </div>
        </div>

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
                {preostalo.toFixed(1)}%
              </span>
            </div>
            <div
              style={{
                height: '10px',
                background: 'rgba(37,39,40,0.08)',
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
              ? `Za ${godLabel(period)} pri inflaciji od ${inflacija}%, pad kupovne moći je relativno blag. Ipak, ${fmt(gubitak)} realne vrednosti je izgubljeno.`
              : preostalo >= 55
              ? `Za ${godLabel(period)} pri inflaciji od ${inflacija}%, gubite ${(100 - preostalo).toFixed(0)}% kupovne moći. Realna vrednost postaje značajno manja.`
              : `Za ${godLabel(period)} pri inflaciji od ${inflacija}%, inflacija ozbiljno topi vrednost novca. Ostaje vam manje od ${Math.ceil(preostalo / 10) * 10}% kupovne moći.`}
          </CalculatorCallout>

          {/* Disclaimer */}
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
  )
}
