'use client'

import { useState, useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  BarController,
  LineController,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  BarController,
  LineController,
)

const PRESETS = [
  { naziv: 'Oročena štednja', stopa: 3, opis: 'Srpske banke' },
  { naziv: 'ETF VWCE', stopa: 9, opis: 'Globalni indeks' },
  {
    naziv: 'Bitcoin',
    stopa: 27,
    opis: 'Power Law projekcija (10g prosek)',
    upozorenje: true,
    tooltip: 'Bitcoin Power Law model projektuje prosečni godišnji rast od ~27% na 10-godišnjem horizontu. Istorijski CAGR 2015-2025 bio je ~76%, ali uz ekstremne oscilacije. Power Law daje konzervativniju dugoročnu procenu.',
  },
]

function PresetTooltip({ tekst }: { tekst: string }) {
  const [visible, setVisible] = useState(false)
  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', flexShrink: 0, verticalAlign: 'middle', marginLeft: '3px' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '13px',
          height: '13px',
          borderRadius: '50%',
          border: '1px solid rgba(37,39,40,0.3)',
          fontSize: '8px',
          fontWeight: 700,
          color: 'var(--text-muted)',
          cursor: 'default',
          userSelect: 'none',
          lineHeight: 1,
        }}
      >
        ?
      </span>
      {visible && (
        <span
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#3c3e40',
            color: 'rgba(255,255,255,0.85)',
            padding: '10px 14px',
            borderRadius: '8px',
            boxShadow: '0 8px 32px rgba(37,39,40,0.28)',
            width: '220px',
            fontSize: '11px',
            lineHeight: 1.55,
            fontWeight: 400,
            pointerEvents: 'none',
            zIndex: 30,
            whiteSpace: 'normal',
            textAlign: 'left',
          }}
        >
          {tekst}
        </span>
      )}
    </span>
  )
}

function fmtBroj(n: number): string {
  return Math.round(n).toLocaleString('sr-Latn-RS')
}

function fmtEur(n: number): string {
  return `€${fmtBroj(n)}`
}

function fmtY(n: number): string {
  if (n >= 1_000_000) return `€${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `€${Math.round(n / 1_000)}k`
  return `€${Math.round(n)}`
}

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  display: 'block',
  marginBottom: '8px',
}

const inputBase: React.CSSProperties = {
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

const smallInput: React.CSSProperties = {
  width: '100%',
  padding: '6px 28px 6px 10px',
  border: '1.5px solid rgba(37,39,40,0.15)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--bg-light)',
  fontSize: '14px',
  fontWeight: 600,
  color: 'var(--text-primary)',
  fontFamily: 'inherit',
  outline: 'none',
  textAlign: 'right' as const,
}

interface YearData {
  contributions: number
  gains: number
  balance: number
  realValue: number
}

function StatKartica({ label, vrednost, boja }: { label: string; vrednost: string; boja: string }) {
  return (
    <div style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '14px 16px' }}>
      <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>
        {label}
      </p>
      <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(16px, 2vw, 20px)', fontWeight: 400, color: boja, lineHeight: 1.1 }}>
        {vrednost}
      </p>
    </div>
  )
}

export default function InvesticioniKalkulator() {
  const [initial, setInitial] = useState(5000)
  const [monthly, setMonthly] = useState(100)
  const [years, setYears] = useState(20)
  const [rate, setRate] = useState(9)
  const [inflacijaOn, setInflacijaOn] = useState(false)
  const [inflRate, setInflRate] = useState(5.3)

  const yearlyData = useMemo<YearData[]>(() => {
    const yearly = monthly * 12
    const data: YearData[] = []
    let balance = initial
    for (let y = 1; y <= years; y++) {
      balance = (balance + yearly) * (1 + rate / 100)
      const totalContribs = initial + yearly * y
      const gains = Math.max(0, balance - totalContribs)
      const realValue = balance / Math.pow(1 + inflRate / 100, y)
      data.push({ contributions: totalContribs, gains, balance, realValue })
    }
    return data
  }, [initial, monthly, years, rate, inflRate])

  const last = yearlyData[yearlyData.length - 1] ?? {
    contributions: initial,
    gains: 0,
    balance: initial,
    realValue: initial,
  }

  const finalBalance = last.balance
  const totalContributions = last.contributions
  const totalGains = last.gains
  const finalReal = last.realValue
  const realDiff = finalBalance - finalReal

  const labels = Array.from({ length: years }, (_, i) => String(i + 1))

  const chartData = {
    labels,
    datasets: [
      {
        type: 'bar' as const,
        label: 'Ukupne uplate',
        data: yearlyData.map((d) => d.contributions),
        backgroundColor: 'rgba(214,195,170,0.85)',
        stack: 'main',
        borderWidth: 0,
      },
      {
        type: 'bar' as const,
        label: 'Prinos',
        data: yearlyData.map((d) => d.gains),
        backgroundColor: 'rgba(108,158,171,0.85)',
        stack: 'main',
        borderWidth: 0,
      },
      ...(inflacijaOn
        ? [
            {
              type: 'line' as const,
              label: 'Realna vrednost',
              data: yearlyData.map((d) => d.realValue),
              borderColor: '#C0622A',
              borderDash: [5, 3],
              borderWidth: 2,
              pointRadius: 0,
              fill: false,
              tension: 0.1,
            },
          ]
        : []),
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400, easing: 'easeOutQuart' as const },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: {
          maxTicksLimit: 8,
          color: 'rgba(37,39,40,0.45)',
          font: { size: 11, family: 'DM Sans, sans-serif' },
        },
        border: { display: false },
      },
      y: {
        stacked: true,
        grid: { color: 'rgba(37,39,40,0.06)' },
        ticks: {
          maxTicksLimit: 5,
          color: 'rgba(37,39,40,0.45)',
          font: { size: 11, family: 'DM Sans, sans-serif' },
          callback: (value: string | number) => fmtY(Number(value)),
        },
        border: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: '#ffffff',
        titleColor: '#252728',
        bodyColor: 'rgba(37,39,40,0.7)',
        borderColor: 'rgba(37,39,40,0.12)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          title: (items: { label: string }[]) => `Godina ${items[0]?.label}`,
          label: (item: { dataset: { label: string }; raw: number; dataIndex: number }) => {
            if (item.dataset.label === 'Ukupne uplate') return `  Uplate: ${fmtEur(item.raw)}`
            if (item.dataset.label === 'Prinos') return `  Prinos: ${fmtEur(item.raw)}`
            if (item.dataset.label === 'Realna vrednost') return `  Realna vrednost: ${fmtEur(item.raw)}`
            return ''
          },
          afterBody: (items: { dataIndex: number; dataset: { label: string } }[]) => {
            const idx = items[0]?.dataIndex
            if (idx === undefined) return []
            const d = yearlyData[idx]
            if (!d) return []
            return [``, `  Bilans: ${fmtEur(d.balance)}`]
          },
        },
      },
    },
  }

  return (
    <div className="kalkulator-full-grid">
      {/* Inputs */}
      <div
        style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow-sm)',
          padding: '28px',
        }}
      >
        {/* Početno ulaganje */}
        <div style={{ marginBottom: '20px' }}>
          <span style={microLabel}>Početno ulaganje</span>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
              €
            </span>
            <input
              type="number"
              min={0}
              step={100}
              value={initial}
              onChange={(e) => setInitial(Math.max(0, Number(e.target.value) || 0))}
              style={inputBase}
            />
          </div>
        </div>

        {/* Mesečna uplata */}
        <div style={{ marginBottom: '20px' }}>
          <span style={microLabel}>Mesečna uplata (opciono)</span>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
              €
            </span>
            <input
              type="number"
              min={0}
              step={50}
              value={monthly}
              onChange={(e) => setMonthly(Math.max(0, Number(e.target.value) || 0))}
              style={inputBase}
            />
          </div>
        </div>

        {/* Broj godina */}
        <div style={{ marginBottom: '20px' }}>
          <span style={microLabel}>Broj godina</span>
          <input
            type="number"
            min={1}
            max={50}
            step={1}
            value={years}
            onChange={(e) => setYears(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
            style={{ ...inputBase, paddingLeft: '14px' }}
          />
        </div>

        {/* Godišnja stopa prinosa */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={microLabel}>Godišnja stopa prinosa</span>
            <div style={{ position: 'relative', width: '80px' }}>
              <input
                type="number"
                min={0}
                max={200}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Math.min(200, Math.max(0, Number(e.target.value) || 0)))}
                style={smallInput}
              />
              <span style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                %
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {PRESETS.map((p) => {
              const aktivan = rate === p.stopa
              const isBitcoin = !!p.upozorenje
              return (
                <button
                  key={p.naziv}
                  onClick={() => setRate(p.stopa)}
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
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: isBitcoin
                        ? 'var(--orange)'
                        : aktivan
                        ? 'var(--blue-dark)'
                        : 'var(--text-primary)',
                    }}
                  >
                    {p.stopa}%
                    {'tooltip' in p && p.tooltip && <PresetTooltip tekst={p.tooltip} />}
                  </span>
                  <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px', lineHeight: 1.3 }}>
                    {p.naziv}
                  </span>
                  {'opis' in p && p.opis && (
                    <span style={{ display: 'block', fontSize: '9px', color: isBitcoin ? 'var(--orange)' : 'var(--text-muted)', marginTop: '4px', lineHeight: 1.3 }}>
                      {p.opis}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Inflacija toggle */}
        <div
          style={{
            background: 'var(--beige-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '14px 16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
              Prikaži uticaj inflacije
            </span>
            <button
              onClick={() => setInflacijaOn(!inflacijaOn)}
              aria-pressed={inflacijaOn}
              style={{
                position: 'relative',
                width: '44px',
                height: '24px',
                borderRadius: '12px',
                border: 'none',
                background: inflacijaOn ? 'var(--blue-primary)' : 'rgba(37,39,40,0.2)',
                cursor: 'pointer',
                transition: 'background 0.2s',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '3px',
                  left: inflacijaOn ? '23px' : '3px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: 'white',
                  transition: 'left 0.2s',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                }}
              />
            </button>
          </div>

          {inflacijaOn && (
            <div style={{ marginTop: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Godišnja stopa inflacije
              </span>
              <div style={{ position: 'relative', width: '100px' }}>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.1}
                  value={inflRate}
                  onChange={(e) => setInflRate(Math.min(50, Math.max(0, Number(e.target.value) || 0)))}
                  style={{ ...smallInput, background: 'var(--white)' }}
                />
                <span style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                  %
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          className="inv-results-panel"
          style={{
            background: 'var(--white)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-sm)',
            padding: '28px',
          }}
        >
          {/* Hero */}
          <div style={{ marginBottom: inflacijaOn ? '4px' : '20px' }}>
            <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
              Konačni bilans
            </p>
            <p
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: 'clamp(32px, 5vw, 48px)',
                fontWeight: 400,
                color: 'var(--grey-dark)',
                lineHeight: 1.1,
              }}
            >
              {fmtEur(finalBalance)}
            </p>
          </div>

          {/* Inflacija napomena */}
          {inflacijaOn && (
            <p style={{ fontSize: '13px', color: 'var(--orange)', marginBottom: '20px', marginTop: '8px', lineHeight: 1.5 }}>
              Realna vrednost uz inflaciju od {inflRate}%:{' '}
              <strong>{fmtEur(finalReal)}</strong>{' '}
              (−{fmtEur(realDiff)})
            </p>
          )}

          {/* Stat kartice */}
          <div
            className="inv-stats-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: inflacijaOn ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
              gap: '12px',
              marginBottom: '24px',
            }}
          >
            <StatKartica label="Ukupne uplate" vrednost={fmtEur(totalContributions)} boja="var(--blue-dark)" />
            <StatKartica label="Zarada od prinosa" vrednost={fmtEur(totalGains)} boja="var(--green)" />
            {inflacijaOn && (
              <StatKartica label="Realna vrednost" vrednost={fmtEur(finalReal)} boja="var(--orange)" />
            )}
          </div>

          {/* Chart */}
          <div style={{ overflowX: 'auto' }}>
            <div style={{ height: '220px', minWidth: '300px' }}>
              <Chart type="bar" data={chartData as any} options={chartOptions as any} />
            </div>
          </div>

          {/* Disclaimer */}
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginTop: '16px' }}>
            Rezultati su okvirna procena i ne predstavljaju finansijski savet.
          </p>
        </div>
      </div>
    </div>
  )
}
