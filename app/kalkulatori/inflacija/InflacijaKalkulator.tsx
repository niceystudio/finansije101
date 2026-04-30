'use client'

import { useState } from 'react'

type Valuta = 'RSD' | 'EUR'

const DEFAULTS: Record<Valuta, number> = { RSD: 100000, EUR: 1000 }

const PRESETS: { stopa: number; label: string }[] = [
  { stopa: 2, label: 'Niska' },
  { stopa: 4, label: 'Prosek' },
  { stopa: 7, label: 'Visoka' },
  { stopa: 10, label: 'Krizna' },
]

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  display: 'block',
  marginBottom: '8px',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px 11px 36px',
  border: '1.5px solid rgba(37,39,40,0.15)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--bg-light)',
  fontSize: '15px',
  color: 'var(--text-primary)',
  fontFamily: 'inherit',
  outline: 'none',
}

function fmtBroj(n: number): string {
  return Math.round(n).toLocaleString('sr-Latn-RS')
}

function barBoja(pct: number): string {
  if (pct > 80) return 'var(--green)'
  if (pct >= 55) return '#C09A2A'
  return 'var(--red)'
}

function godLabel(g: number): string {
  if (g === 1) return '1 godina'
  if (g < 5) return `${g} godine`
  return `${g} godina`
}

interface StatKarticaProps {
  label: string
  vrednost: string
  opis?: string
  boja: string
}

function StatKartica({ label, vrednost, opis, boja }: StatKarticaProps) {
  return (
    <div
      style={{
        background: 'var(--bg-light)',
        borderRadius: 'var(--radius-sm)',
        padding: '16px',
      }}
    >
      <p
        style={{
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          marginBottom: '8px',
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: 'clamp(20px, 2.5vw, 26px)',
          fontWeight: 400,
          color: boja,
          lineHeight: 1.1,
          marginBottom: opis ? '6px' : 0,
        }}
      >
        {vrednost}
      </p>
      {opis && (
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.4 }}>{opis}</p>
      )}
    </div>
  )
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
    <div className="kalkulator-full-grid">
      {/* ── Inputs panel ── */}
      <div
        style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow-sm)',
          padding: '28px',
        }}
      >
        {/* Valuta toggle */}
        <div style={{ marginBottom: '24px' }}>
          <span style={microLabel}>Valuta</span>
          <div
            style={{
              display: 'flex',
              background: 'var(--beige-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '4px',
              gap: '4px',
            }}
          >
            {(['RSD', 'EUR'] as Valuta[]).map((v) => (
              <button
                key={v}
                onClick={() => handleValuta(v)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  background: valuta === v ? 'var(--white)' : 'transparent',
                  color: 'var(--text-primary)',
                  boxShadow: valuta === v ? 'var(--shadow-sm)' : 'none',
                  transition: 'background 0.2s, box-shadow 0.2s',
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Iznos */}
        <div style={{ marginBottom: '24px' }}>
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
        <div style={{ marginBottom: '24px' }}>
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
            style={{ width: '100%', accentColor: 'var(--blue-primary)', cursor: 'pointer' }}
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
                style={{
                  width: '100%',
                  padding: '6px 24px 6px 10px',
                  border: '1.5px solid rgba(37,39,40,0.15)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-light)',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                  outline: 'none',
                  textAlign: 'right',
                }}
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
                    borderColor: aktivan ? 'var(--blue-primary)' : 'rgba(37,39,40,0.12)',
                    borderRadius: 'var(--radius-sm)',
                    background: aktivan ? 'rgba(108,158,171,0.08)' : 'var(--white)',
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
                      color: aktivan ? 'var(--blue-dark)' : 'var(--text-primary)',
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

      {/* ── Results panel ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Stat kartice 2×2 */}
        <div
          style={{
            background: 'var(--white)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-sm)',
            padding: '28px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
            <StatKartica
              label="Realna kupovna moć"
              vrednost={fmt(realnaVrednost)}
              opis={`za ${godLabel(period)}`}
              boja="var(--text-primary)"
            />
            <StatKartica
              label="Izgubljena kupovna moć"
              vrednost={`−${fmt(gubitak)}`}
              opis={`${(100 - preostalo).toFixed(1)}% vrednosti`}
              boja="var(--red)"
            />
            <StatKartica
              label="Kumulativna inflacija"
              vrednost={`+${kumulativ.toFixed(1)}%`}
              opis={`za ${godLabel(period)}`}
              boja="var(--orange)"
            />
            <StatKartica
              label="Potrebno za isti standard"
              vrednost={fmt(potrebno)}
              opis="u budućim cenama"
              boja="var(--text-primary)"
            />
          </div>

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
        </div>

        {/* Kontekst */}
        <div
          style={{
            background: 'var(--beige-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '16px 20px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
          }}
        >
          {preostalo > 80
            ? `Za ${godLabel(period)} pri inflaciji od ${inflacija}%, pad kupovne moći je relativno blag. Ipak, ${fmt(gubitak)} realne vrednosti je izgubljeno.`
            : preostalo >= 55
            ? `Za ${godLabel(period)} pri inflaciji od ${inflacija}%, gubite ${(100 - preostalo).toFixed(0)}% kupovne moći. Realna vrednost postaje značajno manja.`
            : `Za ${godLabel(period)} pri inflaciji od ${inflacija}%, inflacija ozbiljno topi vrednost novca. Ostaje vam manje od ${Math.ceil(preostalo / 10) * 10}% kupovne moći.`}
        </div>

        {/* Disclaimer */}
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '12px 16px' }}>
          Rezultati su okvirna procena i ne predstavljaju finansijski savet.
        </p>
      </div>
    </div>
  )
}
