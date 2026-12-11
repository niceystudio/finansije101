'use client'

import { useState } from 'react'
import Link from 'next/link'

// Prosek godišnjih stopa inflacije u Srbiji 2015-2024 (RZS): 4,4%.
// Aritmetički prosek serije 1,9 / 1,2 / 3,0 / 2,0 / 1,9 / 1,6 / 4,0 / 11,9 / 12,1 / 4,5.
const INFLACIJA = 0.044

/** Srpski decimalni separator je zarez, ne tačka. */
function pct(n: number): string {
  return n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('sr-RS')
}

function barBoja(procenat: number): string {
  if (procenat >= 80) return 'var(--green)'
  if (procenat >= 60) return 'var(--brand-gold-soft)'
  return 'var(--orange)'
}

export default function InflacijaMiniDemo() {
  const [iznos, setIznos] = useState(1000)
  const [godine, setGodine] = useState(10)

  const finalno = iznos / Math.pow(1 + INFLACIJA, godine)
  const procenat = (finalno / iznos) * 100
  const gubitak = iznos - finalno

  const godLabel = (g: number) =>
    g === 1 ? '1 godina' : g < 5 ? `${g} godine` : `${g} godina`

  return (
    <div
      style={{
        background: 'var(--white)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-sm)',
        padding: '40px',
      }}
    >
      {/* Iznos */}
      <div style={{ marginBottom: '20px' }}>
        <label
          htmlFor="demo-iznos"
          style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-secondary)',
            marginBottom: '7px',
          }}
        >
          Iznos
        </label>
        <div style={{ position: 'relative' }}>
          <span
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '14px',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          >
            €
          </span>
          <input
            id="demo-iznos"
            type="number"
            min={1}
            value={iznos}
            onChange={(e) => setIznos(Math.max(1, Number(e.target.value)))}
            style={{
              width: '100%',
              padding: '11px 14px 11px 30px',
              border: '1.5px solid color-mix(in srgb, var(--text-primary) 15%, transparent)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-light)',
              fontSize: '15px',
              color: 'var(--text-primary)',
              fontFamily: 'inherit',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Slider */}
      <div style={{ marginBottom: '24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '7px',
          }}
        >
          <label
            htmlFor="demo-godine"
            style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}
          >
            Period
          </label>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {godLabel(godine)}
          </span>
        </div>
        <input
          id="demo-godine"
          type="range"
          min={1}
          max={30}
          value={godine}
          onChange={(e) => setGodine(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--blue-primary)', cursor: 'pointer' }}
        />
        <div
          style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>1 god.</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>30 god.</span>
        </div>
      </div>

      {/* Rezultat */}
      <div
        style={{
          background: 'var(--bg-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '16px',
          marginBottom: '12px',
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
          Kupovna moć za {godLabel(godine)}
        </p>
        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '30px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '4px',
            transition: 'all 0.3s ease',
          }}
        >
          €{fmt(finalno)}
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Gubitak: €{fmt(gubitak)} ({pct(100 - procenat)}% kupovne moći)
        </p>
      </div>

      {/* Bar */}
      <div style={{ marginBottom: '20px' }}>
        <div
          style={{
            height: '8px',
            background: 'color-mix(in srgb, var(--text-primary) 8%, transparent)',
            borderRadius: '4px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${procenat}%`,
              background: barBoja(procenat),
              borderRadius: '4px',
              transition: 'width 0.4s ease, background 0.4s ease',
            }}
          />
        </div>
        <div
          style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>€0</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>€{fmt(iznos)}</span>
        </div>
      </div>

      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
        Izračun koristi prosek inflacije u Srbiji od 4,4% godišnje (2015-2024).
      </p>

      <Link href="/kalkulatori/inflacija" className="btn-primary" style={{ display: 'block', textAlign: 'center' }}>
        Otvorite puni kalkulator →
      </Link>
    </div>
  )
}
