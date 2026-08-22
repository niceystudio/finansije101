'use client'

import { useId, useMemo, useState } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  CalculatorCallout,
  calcCompactInputStyle,
  calcHeroPanelStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  calcSoftPanelStyle,
} from '@/components/calculators/CalculatorPrimitives'
import { createCartesianChartOptions, CHART_AXIS } from '@/components/calculators/chartTheme'
import type { ChartData, ChartOptions } from 'chart.js'
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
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
  { naziv: 'S&P 500', stopa: 10, opis: 'Američki indeks' },
  {
    naziv: 'Bitcoin',
    stopa: 30,
    opis: 'Power Law projekcija',
    upozorenje: true,
    tooltip:
      'Bitcoin 30% ovde nije nasumično odabran broj, već Power Law referentna pretpostavka za dugoročan horizont. To nije garantovani prinos, već ilustrativan scenario za veoma volatilnu imovinu.',
  },
]

/**
 * Napomena o volatilnosti mora biti vidljiva bez hovera: na dodiru i tastaturi
 * tooltip nije dostupan, a pravilo je da se Bitcoin uvek prikazuje uz upozorenje.
 */
const BITCOIN_STOPA = 30

const BITCOIN_VOLATILNOST =
  'Bitcoin je izrazito volatilna imovina: cena je istorijski padala i preko 70% u pojedinim ciklusima. ' +
  'Stopa od 30% je ilustrativna dugoročna projekcija, ne očekivani ni garantovani prinos.'

function PresetTooltip({ tekst }: { tekst: string }) {
  const [visible, setVisible] = useState(false)
  const tipId = useId()
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexShrink: 0,
        verticalAlign: 'middle',
        marginLeft: '3px',
      }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        role="button"
        tabIndex={0}
        aria-label="Objašnjenje pretpostavke"
        aria-describedby={visible ? tipId : undefined}
        aria-expanded={visible}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setVisible(false)
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setVisible((v) => !v) }
        }}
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
          cursor: 'help',
          userSelect: 'none',
          lineHeight: 1,
        }}
      >
        ?
      </span>
      {visible && (
        <span
          id={tipId}
          role="tooltip"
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
  return `EUR ${fmtBroj(n)}`
}

function fmtY(n: number): string {
  if (n >= 1_000_000) return `EUR ${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `EUR ${Math.round(n / 1_000)}k`
  return `EUR ${Math.round(n)}`
}

interface YearData {
  contributions: number
  gains: number
  balance: number
  realValue: number
}

function StatKartica({
  label,
  vrednost,
  boja,
}: {
  label: string
  vrednost: string
  boja: string
}) {
  return (
    <div
      style={{
        background: 'var(--bg-light)',
        borderRadius: 'var(--radius-sm)',
        padding: '14px 16px',
      }}
    >
      <p
        style={{
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          marginBottom: '6px',
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: 'clamp(16px, 2vw, 20px)',
          fontWeight: 400,
          color: boja,
          lineHeight: 1.1,
        }}
      >
        {vrednost}
      </p>
    </div>
  )
}

export default function InvesticioniKalkulator() {
  const initialId = useId()
  const monthlyId = useId()
  const yearsId = useId()
  const rateId = useId()

  const [initial, setInitial] = useState(5000)
  const [monthly, setMonthly] = useState(100)
  const [years, setYears] = useState(20)
  const [rate, setRate] = useState(10)
  const [inflacijaOn, setInflacijaOn] = useState(false)
  const [inflRate, setInflRate] = useState(4.4)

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
        backgroundColor: 'rgba(196,170,138,0.85)',
        stack: 'main',
        borderWidth: 0,
        order: 3,
      },
      {
        type: 'bar' as const,
        label: 'Prinos',
        data: yearlyData.map((d) => d.gains),
        backgroundColor: 'rgba(58,125,92,0.85)',
        stack: 'main',
        borderWidth: 0,
        order: 2,
      },
      ...(inflacijaOn
        ? [
            {
              type: 'line' as const,
              label: 'Realna kupovna vrednost',
              data: yearlyData.map((d) => d.realValue),
              borderColor: '#C0622A',
              backgroundColor: '#C0622A',
              borderDash: [8, 4],
              borderWidth: 3,
              pointRadius: 0,
              pointHoverRadius: 4,
              pointHitRadius: 10,
              fill: false,
              tension: 0.18,
              order: 1,
            },
          ]
        : []),
    ],
  }

  const chartOptions = {
    ...createCartesianChartOptions({
      stacked: true,
      legend: false,
      yMaxTicks: 4,
      yTickCallback: (value) => fmtY(Number(value)),
      tooltipCallbacks: {
        title: (items: { label: string }[]) => `Godina ${items[0]?.label}`,
        label: (item: { dataset: { label: string }; raw: number }) => {
          if (item.dataset.label === 'Ukupne uplate') return `  Uplate: ${fmtEur(item.raw)}`
          if (item.dataset.label === 'Prinos') return `  Prinos: ${fmtEur(item.raw)}`
          if (item.dataset.label === 'Realna kupovna vrednost') {
            return `  Realna kupovna vrednost: ${fmtEur(item.raw)}`
          }
          return ''
        },
        afterBody: (items: { dataIndex: number }[]) => {
          const idx = items[0]?.dataIndex
          if (idx === undefined) return []
          const d = yearlyData[idx]
          if (!d) return []
          return ['', `  Bilans: ${fmtEur(d.balance)}`]
        },
      },
    }),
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
          label: (item: { dataset: { label: string }; raw: number }) => {
            if (item.dataset.label === 'Ukupne uplate') return `  Uplate: ${fmtEur(item.raw)}`
            if (item.dataset.label === 'Prinos') return `  Prinos: ${fmtEur(item.raw)}`
            if (item.dataset.label === 'Realna kupovna vrednost') {
              return `  Realna kupovna vrednost: ${fmtEur(item.raw)}`
            }
            return ''
          },
          afterBody: (items: { dataIndex: number }[]) => {
            const idx = items[0]?.dataIndex
            if (idx === undefined) return []
            const d = yearlyData[idx]
            if (!d) return []
            return ['', `  Bilans: ${fmtEur(d.balance)}`]
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        border: { display: false },
      },
      y: {
        stacked: true,
        border: { display: false },
        grid: {
          color: 'rgba(35, 35, 35, 0.05)',
          lineWidth: 1,
          drawTicks: false,
        },
        ticks: {
          maxTicksLimit: 4,
          color: CHART_AXIS,
          callback: (value: unknown) => fmtY(Number(value)),
        },
      },
    },
  }

  return (
    <div className="kalkulator-full-grid">
      <div
        style={{
          ...calcHeroPanelStyle,
          padding: '28px',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor={initialId} style={calcMicroLabelStyle}>Početno ulaganje</label>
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
              EUR
            </span>
            <input
              id={initialId}
              type="number"
              min={0}
              step={100}
              value={initial}
              onChange={(e) => setInitial(Math.max(0, Number(e.target.value) || 0))}
              style={{ ...calcInputStyle, paddingLeft: '48px' }}
            />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor={monthlyId} style={calcMicroLabelStyle}>Mesečna uplata (opciono)</label>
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
              EUR
            </span>
            <input
              id={monthlyId}
              type="number"
              min={0}
              step={50}
              value={monthly}
              onChange={(e) => setMonthly(Math.max(0, Number(e.target.value) || 0))}
              style={{ ...calcInputStyle, paddingLeft: '48px' }}
            />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor={yearsId} style={calcMicroLabelStyle}>Broj godina</label>
          <input
            id={yearsId}
            type="number"
            min={1}
            max={50}
            step={1}
            value={years}
            onChange={(e) => setYears(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
            style={calcInputStyle}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <span style={{ ...calcMicroLabelStyle, display: 'block', marginBottom: '10px' }}>
            Godišnja stopa prinosa
          </span>

          <div
            style={{
              ...calcSoftPanelStyle,
              marginBottom: '12px',
              background: 'rgba(255,255,255,0.72)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <label htmlFor={rateId} style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Ručni unos
              </label>
              <div style={{ position: 'relative', width: '88px' }}>
                <input
                  id={rateId}
                  type="number"
                  min={0}
                  max={200}
                  step={0.1}
                  value={rate}
                  onChange={(e) => setRate(Math.min(200, Math.max(0, Number(e.target.value) || 0)))}
                  placeholder="Unesite %"
                  style={calcCompactInputStyle}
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
          </div>

          <p
            style={{
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              margin: '0 0 8px',
            }}
          >
            Ili izaberi referentnu vrednost
          </p>

          <div className="calc-preset-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {PRESETS.map((p) => {
              const aktivan = rate === p.stopa
              const isBitcoin = !!p.upozorenje

              return (
                <button
                  key={p.naziv}
                  type="button"
                  aria-pressed={aktivan}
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
                    {p.tooltip ? <PresetTooltip tekst={p.tooltip} /> : null}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      marginTop: '2px',
                      lineHeight: 1.3,
                    }}
                  >
                    {p.naziv}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '9px',
                      color: isBitcoin ? 'var(--orange)' : 'var(--text-muted)',
                      marginTop: '4px',
                      lineHeight: 1.3,
                    }}
                  >
                    {p.opis}
                  </span>
                </button>
              )
            })}
          </div>

          {rate === BITCOIN_STOPA && (
            <CalculatorCallout tone="warning" style={{ marginTop: '10px', fontSize: '12px' }}>
              <strong>Napomena o volatilnosti:</strong> {BITCOIN_VOLATILNOST}
            </CalculatorCallout>
          )}
        </div>

        <div style={calcSoftPanelStyle}>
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

          {inflacijaOn ? (
            <div style={{ marginTop: '12px' }}>
              <span
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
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
                  style={{ ...calcCompactInputStyle, background: 'var(--white)' }}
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
          ) : null}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          className="inv-results-panel"
          style={{
            ...calcHeroPanelStyle,
            padding: '28px',
          }}
        >
          <div style={{ paddingTop: '32px', marginBottom: inflacijaOn ? '4px' : '20px' }}>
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
              Konacni bilans
            </p>
            <p
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: 'clamp(32px, 5vw, 48px)',
                fontWeight: 400,
                color: 'var(--grey-dark)',
                lineHeight: 1.1,
                marginBottom: '24px',
              }}
            >
              {fmtEur(finalBalance)}
            </p>
          </div>

          <div className="section-divider" />

          <div
            className="inv-stats-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              marginBottom: inflacijaOn ? '8px' : '24px',
            }}
          >
            <StatKartica
              label="Ukupne uplate"
              vrednost={fmtEur(totalContributions)}
              boja="var(--blue-dark)"
            />
            <StatKartica
              label="Zarada od prinosa"
              vrednost={fmtEur(totalGains)}
              boja="var(--green)"
            />
          </div>

          {inflacijaOn ? (
            <div className="stat-featured">
              <div>
                <p
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    marginBottom: '6px',
                  }}
                >
                  Realna vrednost
                </p>
                <p
                  style={{
                    fontFamily: "'DM Serif Display', serif",
                    fontSize: 'clamp(20px, 3vw, 24px)',
                    fontWeight: 400,
                    color: 'var(--orange)',
                    lineHeight: 1.1,
                    margin: 0,
                  }}
                >
                  {fmtEur(finalReal)}
                </p>
              </div>

              <div className="stat-helper">
                Nakon odbitka inflacije od {inflRate}% kroz {years}{' '}
                {years === 1 ? 'godinu' : years < 5 ? 'godine' : 'godina'}.
                <br />
                Realni gubitak: <strong>-{fmtEur(realDiff)}</strong>
              </div>
            </div>
          ) : null}

          <div className="chart-legend" aria-hidden="true">
            <span>
              <span className="legend-dot" style={{ background: '#C4AA8A' }} />
              Uplate
            </span>
            <span>
              <span className="legend-dot" style={{ background: '#3A7D5C' }} />
              Prinos
            </span>
            {inflacijaOn ? (
              <span>
                <span className="legend-dot legend-dot--line" />
                Realna vrednost
              </span>
            ) : null}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <div style={{ height: '220px', minWidth: '300px' }}>
              <Chart type="bar" data={chartData as ChartData<'bar'>} options={chartOptions as ChartOptions<'bar'>} />
            </div>
          </div>

          {inflacijaOn ? (
            <p
              style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                marginTop: '10px',
                lineHeight: 1.55,
              }}
            >
              Narandžasta linija prikazuje realnu vrednost portfolija nakon inflacije.
            </p>
          ) : null}

          <p
            style={{
              fontSize: '13px',
              color: 'var(--text-muted)',
              background: 'var(--bg-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px 16px',
              marginTop: '16px',
            }}
          >
            Rezultati su okvirna procena i ne predstavljaju finansijski savet.
          </p>
        </div>
      </div>
    </div>
  )
}
