'use client'

import { useId, useMemo, useState } from 'react'
import { useCalculatorTracking } from '@/components/calculators/useCalculatorTracking'
import { Chart } from 'react-chartjs-2'
import {
  CalculatorBandStat,
  CalculatorDisclaimer,
  CalculatorResultBand,
  calcCompactInputStyle,
  calcHelperTextStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  calcSoftPanelStyle,
} from '@/components/calculators/CalculatorPrimitives'
import { TooltipIcon } from '@/components/TooltipIcon'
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

interface Preset {
  naziv: string
  stopa: number
  opis: string
  tooltip: string
  /** Bitcoin nosi obaveznu napomenu o volatilnosti vidljivu bez hovera. */
  upozorenje?: boolean
}

const PRESETS: Preset[] = [
  {
    naziv: 'Oročena štednja',
    stopa: 3,
    opis: 'Srpske banke',
    tooltip:
      'Okvirna stopa na oročenu štednju u evrima kod banaka u Srbiji. Ovo nije istorijski CAGR nego tipična vrednost iz aktuelne ponude: stvarna stopa zavisi od banke, ročnosti i iznosa, a prevremeni raskid oročenja znači nula kamate.',
  },
  {
    naziv: 'S&P 500',
    stopa: 14,
    opis: '15g CAGR',
    tooltip:
      'Prosečan godišnji prinos (CAGR) indeksa S&P 500 za poslednjih 15 godina, u dolarima i sa reinvestiranim dividendama. Taj period je bio natprosečno dobar za američko tržište, pa je stopa osetno viša od dugoročnog istorijskog proseka od oko 10%.',
  },
  {
    naziv: 'All-World (VWCE)',
    stopa: 11,
    opis: '15g CAGR',
    tooltip:
      'Prosečan godišnji prinos (CAGR) globalnog indeksa FTSE All-World za poslednjih 15 godina, u dolarima i sa reinvestiranim dividendama. Sam VWCE fond nema 15 godina istorije, pa je stopa računata na indeksu koji fond prati. Niža je od S&P 500 jer uključuje i tržišta izvan SAD.',
  },
  {
    naziv: 'Bitcoin',
    stopa: 30,
    opis: 'Power Law projekcija',
    upozorenje: true,
    tooltip:
      'Bitcoin je izrazito volatilna imovina: cena je istorijski padala i preko 70% u pojedinim ciklusima. CAGR za poslednjih 15 godina prelazi 90%, ali je to posledica vrlo niske početne cene i ne može se projektovati unapred. Zato je ovde 30%, Power Law referentna pretpostavka za dugoročan horizont: ilustrativan scenario, ne očekivani ni garantovani prinos.',
  },
]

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

export default function InvesticioniKalkulator() {
  const initialId = useId()
  const monthlyId = useId()
  const yearsId = useId()
  const rateId = useId()

  const [initial, setInitial] = useState(5000)
  const [monthly, setMonthly] = useState(100)
  const [years, setYears] = useState(20)
  // Podrazumevana stopa prati All-World preset da bi na ucitavanju jedan preset bio aktivan.
  const [rate, setRate] = useState(11)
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

  const { trackAkciju } = useCalculatorTracking('investiranje', {
    pocetni_ulog: initial,
    mesecno: monthly,
    godine: years,
    prinos: rate,
    inflacija_ukljucena: inflacijaOn,
    krajnji_iznos: Math.round(finalBalance),
  })

  const labels = Array.from({ length: years }, (_, i) => String(i + 1))

  const chartData = {
    labels,
    datasets: [
      {
        type: 'bar' as const,
        label: 'Ukupne uplate',
        data: yearlyData.map((d) => d.contributions),
        backgroundColor: 'rgba(199,176,138,0.9)',
        stack: 'main',
        borderWidth: 0,
        order: 3,
      },
      {
        type: 'bar' as const,
        label: 'Prinos',
        data: yearlyData.map((d) => d.gains),
        backgroundColor: 'rgba(38,56,77,0.85)',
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
              borderColor: '#b86b3d',
              backgroundColor: '#b86b3d',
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
    <>
    <div className="calc-joined-card calc-joined-grid">
      <div className="calc-joined-inputs">
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          Detalji ulaganja
        </p>

        <div>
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

        <div>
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
          <p style={{ ...calcHelperTextStyle, margin: '6px 0 0' }}>
            Iznos koji planiraš da uplaćuješ svakog meseca.
          </p>
        </div>

        <div>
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

        <div>
          <span style={calcMicroLabelStyle}>Godišnja stopa prinosa</span>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              marginBottom: '12px',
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

          <p style={{ ...calcHelperTextStyle, margin: '0 0 8px' }}>
            Ili izaberi referentnu vrednost:
          </p>

          <div className="calc-preset-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {PRESETS.map((p, i) => {
              const aktivan = rate === p.stopa
              const isBitcoin = !!p.upozorenje

              return (
                <div key={p.naziv} style={{ position: 'relative', display: 'flex' }}>
                <button
                  type="button"
                  className="calc-preset-btn"
                  aria-pressed={aktivan}
                  onClick={() => setRate(p.stopa)}
                  style={{
                    flex: 1,
                    padding: '10px 18px 10px 6px',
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
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      fontWeight: aktivan ? 700 : 600,
                      color: isBitcoin
                        ? 'var(--warning-text)'
                        : aktivan
                          ? 'var(--brand-navy)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {p.stopa}%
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
                      color: isBitcoin ? 'var(--warning-text)' : 'var(--text-muted)',
                      marginTop: '4px',
                      lineHeight: 1.3,
                    }}
                  >
                    {p.opis}
                  </span>
                </button>
                {/* Tooltip je sibling dugmeta, ne potomak: <button> u <button> je nevalidan
                    HTML i ruši hidraciju, a klik na ikonicu bi menjao i izabranu stopu. */}
                <span
                  className="calc-preset-tooltip"
                  style={{ position: 'absolute', top: '4px', right: '4px', lineHeight: 0 }}
                >
                  <TooltipIcon
                    tekst={p.tooltip}
                    on="light"
                    label={`Više informacija: ${p.naziv}`}
                    align={i % 2 === 1 ? 'right' : 'center'}
                  />
                </span>
                </div>
              )
            })}
          </div>

          <p className="calc-preset-note" style={{ ...calcHelperTextStyle, margin: '8px 0 0' }}>
            <a
              href="#objasnjenja-stopa"
              style={{ color: 'var(--blue-primary)', textDecoration: 'underline' }}
            >
              Pogledaj objašnjenja stopa ispod kalkulatora
            </a>
          </p>
        </div>

        <div style={calcSoftPanelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span id="inv-infl-label" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
              Prikaži uticaj inflacije
            </span>
            <button
              onClick={() => {
                trackAkciju('prikaz_inflacije', { ukljuceno: !inflacijaOn })
                setInflacijaOn(!inflacijaOn)
              }}
              role="switch"
              aria-checked={inflacijaOn}
              aria-labelledby="inv-infl-label"
              style={{
                position: 'relative',
                width: '44px',
                height: '24px',
                borderRadius: '12px',
                border: 'none',
                background: inflacijaOn ? 'var(--brand-navy)' : 'rgba(37,39,40,0.2)',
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
              <label
                htmlFor="inv-inflacija"
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Godišnja stopa inflacije
              </label>
              <div style={{ position: 'relative', width: '100px' }}>
                <input
                  id="inv-inflacija"
                  type="number"
                  min={0}
                  max={50}
                  step={0.1}
                  value={inflRate}
                  onChange={(e) => setInflRate(Math.min(50, Math.max(0, Number(e.target.value) || 0)))}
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
          ) : null}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <CalculatorResultBand
          eyebrow="Konačni bilans"
          figure={fmtEur(finalBalance)}
          stats={
            <>
              <CalculatorBandStat label="Ukupne uplate" vrednost={fmtEur(totalContributions)} dot="var(--chart-contribution)" />
              <CalculatorBandStat label="Zarada od prinosa" vrednost={fmtEur(totalGains)} dot="var(--brand-navy)" />
              {inflacijaOn ? (
                <CalculatorBandStat
                  label="Realna vrednost"
                  vrednost={fmtEur(finalReal)}
                  boja="var(--warning-text)"
                  dot="var(--chart-inflation)"
                />
              ) : null}
            </>
          }
          footnote={
            inflacijaOn ? (
              <>
                Nakon odbitka inflacije od {inflRate}% kroz {years}{' '}
                {years === 1 ? 'godinu' : years < 5 ? 'godine' : 'godina'}. Realni gubitak:{' '}
                <strong style={{ color: 'var(--warning-text)', fontWeight: 600 }}>
                  -{fmtEur(realDiff)}
                </strong>
              </>
            ) : null
          }
        />

        <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="chart-legend" aria-hidden="true">
            <span>
              <span className="legend-dot" style={{ background: 'var(--chart-contribution)' }} />
              Uplate
            </span>
            <span>
              <span className="legend-dot" style={{ background: 'var(--brand-navy)' }} />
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
              Isprekidana linija prikazuje realnu vrednost portfolija nakon inflacije.
            </p>
          ) : null}

          <CalculatorDisclaimer />
        </div>
      </div>
    </div>

    <div
      className="calc-rate-notes"
      id="objasnjenja-stopa"
      style={{
        marginTop: '20px',
        background: 'var(--surface-soft)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '18px 20px',
        scrollMarginTop: '80px',
      }}
    >
      <p
        style={{
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          margin: '0 0 14px',
        }}
      >
        Objašnjenja referentnih stopa
      </p>

      <dl style={{ margin: 0 }}>
        {PRESETS.map((p, i) => (
          <div
            key={p.naziv}
            style={{
              borderTop: i > 0 ? '1px solid var(--border-subtle)' : 'none',
              paddingTop: i > 0 ? '12px' : 0,
              marginTop: i > 0 ? '12px' : 0,
            }}
          >
            <dt
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: p.upozorenje ? 'var(--warning-text)' : 'var(--text-primary)',
                marginBottom: '4px',
              }}
            >
              {p.stopa}% {p.naziv}
            </dt>
            <dd
              style={{
                margin: 0,
                fontSize: '13px',
                lineHeight: 1.55,
                color: 'var(--text-muted)',
              }}
            >
              {p.tooltip}
            </dd>
          </div>
        ))}
      </dl>
    </div>
    </>
  )
}
