'use client'

import { useState, useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  calcEyebrowStyle,
  calcHelperTextStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  getRangeStyle,
} from '@/components/calculators/CalculatorPrimitives'
import { createCartesianChartOptions } from '@/components/calculators/chartTheme'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  LineController,
  Tooltip,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, LineController, Tooltip)

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtEur(n: number): string {
  return '€' + Math.round(n).toLocaleString('sr-RS')
}

function fmtNum(n: number): string {
  return Math.round(n).toLocaleString('sr-RS')
}

function fmtShort(n: number): string {
  if (n >= 1_000_000) return '€' + (n / 1_000_000).toFixed(1).replace('.', ',') + 'M'
  if (n >= 1_000) return '€' + Math.round(n / 1_000) + 'k'
  return fmtEur(n)
}

function stripFmt(s: string): string {
  return s.replace(/\./g, '').replace(/[^\d]/g, '')
}

// ── Styles ────────────────────────────────────────────────────────────────────

const microLabel = calcMicroLabelStyle
const inputBase: React.CSSProperties = { ...calcInputStyle, boxSizing: 'border-box' as const }

const DEPOSIT_OPTS = [
  { label: 'Bez', mult: 0 },
  { label: '1 kirija', mult: 1 },
  { label: '2 kirije', mult: 2 },
  { label: '3 kirije', mult: 3 },
]

const TERMS = [15, 20, 25, 30]

// ── Slider ────────────────────────────────────────────────────────────────────

function SliderInput({
  label, value, onChange, min, max, step, suffix, helper,
}: {
  label: string; value: number; onChange: (v: number) => void
  min: number; max: number; step: number; suffix: string; helper?: string
}) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
        <span style={{ ...microLabel, marginBottom: 0 }}>{label}</span>
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {value.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{suffix}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-slider"
        style={{ ...getRangeStyle(value, min, max), width: '100%', marginBottom: '4px' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
        <span>{min}{suffix}</span><span>{max}{suffix}</span>
      </div>
      {helper && <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{helper}</p>}
    </div>
  )
}

// ── Band stat ─────────────────────────────────────────────────────────────────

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

// ── Simulation types ──────────────────────────────────────────────────────────

interface YearSnap {
  year: number
  buyNW: number
  rentNW: number
  propValue: number
  loanBalance: number
  rentPool: number
  totalRentPaid: number
  totalMortPaid: number
  totalMaintPaid: number
}

// ── Main component ────────────────────────────────────────────────────────────

export default function IznajmljivanjeVsKupovinaKalkulator() {
  const [rent, setRent] = useState(550)
  const [rentTxt, setRentTxt] = useState('550')
  const [depositMult, setDepositMult] = useState(1)

  const [price, setPrice] = useState(120_000)
  const [priceTxt, setPriceTxt] = useState('120.000')
  const [downPct, setDownPct] = useState(20)
  const [interestRate, setInterestRate] = useState(3.5)
  const [loanTerm, setLoanTerm] = useState(25)

  const [rentGrowth, setRentGrowth] = useState(3)
  const [closingPct, setClosingPct] = useState(4)
  const [maintPct, setMaintPct] = useState(0.5)
  const [appre, setAppre] = useState(5)
  const [invReturn, setInvReturn] = useState(7)

  const [showAdv, setShowAdv] = useState(false)
  const [horizon, setHorizon] = useState<10 | 20 | 30>(20)

  // ── Simulation ──
  const sim = useMemo(() => {
    const downAmt = price * downPct / 100
    const loan = price - downAmt
    const closing = price * closingPct / 100
    const deposit = rent * depositMult

    const mRate = interestRate / 100 / 12
    const nPay = loanTerm * 12
    const mortgage = mRate === 0
      ? (nPay > 0 ? loan / nPay : 0)
      : loan * (mRate * Math.pow(1 + mRate, nPay)) / (Math.pow(1 + mRate, nPay) - 1)

    // Renter starts with the freed capital (what buyer ties up vs what renter commits)
    const initialFreedCapital = Math.max(0, downAmt + closing - deposit)

    const snaps: YearSnap[] = []
    let loanBal = loan
    let propVal = price
    let rentPool = initialFreedCapital
    let curRent = rent
    let totalRentPaid = 0
    let totalMortPaid = 0
    let totalMaintPaid = 0

    // Year 0: initial state
    snaps.push({ year: 0, buyNW: price - loan, rentNW: rentPool + deposit, propValue: price, loanBalance: loan, rentPool, totalRentPaid: 0, totalMortPaid: 0, totalMaintPaid: 0 })

    for (let y = 1; y <= 30; y++) {
      const monthlyMaint = propVal * maintPct / 100 / 12

      for (let m = 0; m < 12; m++) {
        // Buyer
        if (loanBal > 0) {
          const intPmt = loanBal * mRate
          const prinPmt = Math.min(mortgage - intPmt, loanBal)
          loanBal = Math.max(0, loanBal - prinPmt)
          totalMortPaid += mortgage
        } else {
          // Loan paid off - buyer saves the mortgage amount; model that as additional investment
          // (simplified: we track equity only)
        }
        totalMaintPaid += monthlyMaint

        // Renter
        totalRentPaid += curRent

        // Renter invests the difference if buying is more expensive
        const buyMonthly = mortgage + monthlyMaint
        const diff = buyMonthly - curRent
        if (diff > 0) rentPool += diff

        // Investment return on pool
        rentPool *= (1 + invReturn / 100 / 12)
      }

      // Annual updates
      propVal *= (1 + appre / 100)
      curRent *= (1 + rentGrowth / 100)

      snaps.push({
        year: y,
        buyNW: propVal - loanBal,
        rentNW: rentPool + deposit,
        propValue: propVal,
        loanBalance: loanBal,
        rentPool,
        totalRentPaid,
        totalMortPaid,
        totalMaintPaid,
      })
    }

    // Break-even: first year where buyNW > rentNW
    const breakEven = snaps.slice(1).find((s) => s.buyNW > s.rentNW)?.year ?? null

    return { snaps, mortgage, downAmt, loan, closing, deposit, initialFreedCapital, breakEven }
  }, [rent, depositMult, price, downPct, interestRate, loanTerm, rentGrowth, closingPct, maintPct, appre, invReturn])

  const snapAt = (y: number) => sim.snaps[Math.min(y, sim.snaps.length - 1)]
  const hSnap = snapAt(horizon)
  const buyWins = hSnap.buyNW >= hSnap.rentNW

  // ── Chart ──
  const labels = sim.snaps.slice(1).map((s) => String(s.year))
  const buyLine = sim.snaps.slice(1).map((s) => s.buyNW)
  const rentLine = sim.snaps.slice(1).map((s) => s.rentNW)

  const verticalLinePlugin = useMemo(() => ({
    id: 'breakEvenLine',
    afterDraw(chart: any) {
      if (!sim.breakEven || sim.breakEven < 1) return
      const ctx = chart.ctx
      const xAxis = chart.scales.x
      const yAxis = chart.scales.y
      if (!xAxis || !yAxis) return
      const xPos = xAxis.getPixelForValue(sim.breakEven - 1)
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(xPos, yAxis.top)
      ctx.lineTo(xPos, yAxis.bottom)
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#b86b3d'
      ctx.setLineDash([4, 4])
      ctx.stroke()
      ctx.restore()
    },
  }), [sim.breakEven])

  const chartData = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Kupovina',
        data: buyLine,
        borderColor: '#26384d',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        tension: 0.1,
      },
      {
        type: 'line' as const,
        label: 'Iznajmljivanje',
        data: rentLine,
        borderColor: '#4f7a5a',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        tension: 0.1,
      },
    ],
  }

  const chartOptions = createCartesianChartOptions({
    interactionMode: 'index',
    legend: false,
    xMaxTicks: 10,
    yTickCallback: (v) => fmtShort(Number(v)),
    tooltipCallbacks: {
      title: (items: any[]) => `Godina ${items[0]?.label}`,
      label: (ctx: any) => ` ${ctx.dataset.label}: ${fmtEur(ctx.raw)}`,
    },
  })

  const btnTermStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
    border: `1.5px solid ${active ? 'var(--brand-navy)' : 'var(--border-medium)'}`,
    background: active ? 'rgba(38,56,77,0.06)' : 'var(--surface-card)',
    color: active ? 'var(--brand-navy)' : 'var(--text-primary)',
    fontSize: '13px', fontWeight: active ? 600 : 400,
    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
  })

  const horizonTabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1, padding: '9px 0', border: 'none',
    background: active ? 'var(--surface-card)' : 'transparent',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px', fontWeight: active ? 600 : 500,
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
    boxShadow: active ? 'var(--shadow-sm)' : 'none',
  })

  return (
    <>
      <div className="calc-joined-card calc-joined-grid">

        {/* ── Levi panel: unosi ── */}
        <div className="calc-joined-inputs">
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Detalji poređenja
          </p>

          {/* Iznajmljivanje */}
          <span style={{ ...calcEyebrowStyle, margin: 0 }}>Iznajmljivanje</span>

          <div>
            <span style={microLabel}>Mesečna kirija</span>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
              <input type="text" inputMode="numeric" value={rentTxt}
                onChange={(e) => {
                  const raw = stripFmt(e.target.value)
                  setRentTxt(raw === '' ? '' : Number(raw).toLocaleString('sr-RS'))
                  if (raw !== '') { const v = Number(raw); if (v > 0) setRent(v) }
                }}
                onBlur={() => setRentTxt(fmtNum(rent))}
                style={{ ...inputBase, paddingLeft: '32px' }}
              />
            </div>
          </div>

          <div>
            <span style={microLabel}>Depozit</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {DEPOSIT_OPTS.map(({ label, mult }) => (
                <button key={mult} onClick={() => setDepositMult(mult)} style={btnTermStyle(depositMult === mult)}>
                  {label}
                </button>
              ))}
            </div>
            <p style={{ ...calcHelperTextStyle, margin: '6px 0 0' }}>
              Depozit: {fmtEur(rent * depositMult)}
            </p>
          </div>

          {/* Kupovina */}
          <span style={{ ...calcEyebrowStyle, margin: 0 }}>Kupovina</span>

          <div>
            <span style={microLabel}>Cena nekretnine</span>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
              <input type="text" inputMode="numeric" value={priceTxt}
                onChange={(e) => {
                  const raw = stripFmt(e.target.value)
                  setPriceTxt(raw === '' ? '' : Number(raw).toLocaleString('sr-RS'))
                  if (raw !== '') { const v = Number(raw); if (v > 0) setPrice(v) }
                }}
                onBlur={() => setPriceTxt(fmtNum(price))}
                style={{ ...inputBase, paddingLeft: '32px' }}
              />
            </div>
          </div>

          <div>
            <span style={microLabel}>Učešće</span>
            <div style={{ position: 'relative' }}>
              <input type="number" min={5} max={80} step={1} value={downPct}
                onChange={(e) => setDownPct(Math.min(80, Math.max(5, Number(e.target.value))))}
                style={{ ...inputBase, paddingRight: '36px' }}
              />
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
            </div>
            <p style={{ ...calcHelperTextStyle, margin: '6px 0 0' }}>
              Iznos učešća: {fmtEur(price * downPct / 100)}
            </p>
          </div>

          <div>
            <span style={microLabel}>Kamatna stopa</span>
            <div style={{ position: 'relative' }}>
              <input type="number" min={0} max={15} step={0.01} value={interestRate}
                onChange={(e) => setInterestRate(Math.min(15, Math.max(0, Number(e.target.value))))}
                style={{ ...inputBase, paddingRight: '36px' }}
              />
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
            </div>
          </div>

          <div>
            <span style={microLabel}>Rok kredita</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {TERMS.map((t) => (
                <button key={t} onClick={() => setLoanTerm(t)} style={btnTermStyle(loanTerm === t)}>
                  {t} god.
                </button>
              ))}
            </div>
          </div>

          {/* Pretpostavke (collapsible) */}
          <div>
            <button onClick={() => setShowAdv(!showAdv)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '13px', fontWeight: 600, color: 'var(--brand-navy)', fontFamily: 'inherit' }}>
              <span style={{ transform: showAdv ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s', display: 'inline-block', fontSize: '10px' }}>▶</span>
              Pretpostavke
            </button>

            {showAdv && (
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <SliderInput label="Godišnji rast kirije" value={rentGrowth} onChange={setRentGrowth} min={0} max={10} step={0.1} suffix="%" />
                <SliderInput label="Troškovi kupovine" value={closingPct} onChange={setClosingPct} min={0} max={10} step={0.1} suffix="%" helper="Porez, takse, agencija" />
                <SliderInput label="Godišnji trošak održavanja" value={maintPct} onChange={setMaintPct} min={0} max={3} step={0.1} suffix="%" helper="% od vrednosti nekretnine" />
                <SliderInput label="Rast vrednosti nekretnine" value={appre} onChange={setAppre} min={0} max={15} step={0.1} suffix="%" />
                <SliderInput label="Prinos alternativne investicije" value={invReturn} onChange={setInvReturn} min={0} max={15} step={0.1} suffix="%" helper="ETF fondovi: istorijski ~7% godišnje" />
              </div>
            )}
          </div>
        </div>

        {/* ── Desni panel: rezultati ── */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>

          {/* Rezultat traka */}
          <div className="calc-result-band">
            <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Preporuka za {horizon} godina</p>
            <p
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: 'clamp(26px, 3.5vw, 40px)',
                fontWeight: 400,
                color: 'var(--text-primary)',
                lineHeight: 1.1,
                margin: '8px 0 0',
              }}
            >
              {buyWins ? 'Kupovina je bolja opcija za tvoj slučaj' : 'Iznajmljivanje je bolja opcija za tvoj slučaj'}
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
              <BandStat label="Kupovina" vrednost={fmtEur(hSnap.buyNW)} dot="#26384d" />
              <BandStat label="Iznajmljivanje" vrednost={fmtEur(hSnap.rentNW)} dot="#4f7a5a" />
              <BandStat
                label="Razlika"
                vrednost={fmtEur(Math.abs(hSnap.buyNW - hSnap.rentNW))}
                boja={buyWins ? '#26384d' : '#4f7a5a'}
                dot={buyWins ? '#26384d' : '#4f7a5a'}
              />
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.55, margin: '12px 0 0' }}>
              {sim.breakEven
                ? `Kupovina prestaje biti skuplja od ${sim.breakEven}. godine`
                : 'Iznajmljivanje ostaje isplativije tokom celog modeliranog perioda'}
            </p>
          </div>

          {/* Belo telo: horizont, legenda, grafikon */}
          <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', gap: '4px', background: 'var(--surface-inset)', borderRadius: 'var(--radius-sm)', padding: '4px', marginBottom: '16px' }}>
              {([10, 20, 30] as const).map((h) => (
                <button key={h} style={horizonTabStyle(horizon === h)} onClick={() => setHorizon(h)}>
                  {h} godina
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Neto imovina kroz vreme</p>
              {sim.breakEven && (
                <span style={{ fontSize: '11px', color: 'var(--warning)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: 16, borderTop: '1.5px dashed #b86b3d', display: 'inline-block' }} />
                  Break-even: god. {sim.breakEven}
                </span>
              )}
            </div>

            <div className="chart-legend" aria-hidden="true">
              <span>
                <span className="legend-dot" style={{ background: '#26384d' }} />
                Kupovina
              </span>
              <span>
                <span className="legend-dot" style={{ background: '#4f7a5a' }} />
                Iznajmljivanje
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <div style={{ height: '260px', minWidth: '300px' }}>
                <Chart
                  type="line"
                  data={chartData as any}
                  options={chartOptions as any}
                  plugins={[verticalLinePlugin]}
                />
              </div>
            </div>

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

      {/* ── Breakdown tabela ── */}
      <div className="calc-table-wrap" style={{ marginTop: '16px' }}>
        <p style={{ ...calcEyebrowStyle, margin: 0, padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
          Breakdown za {horizon} godina
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table className="calc-table">
            <thead>
              <tr>
                <th style={{ padding: '10px 20px' }}></th>
                <th style={{ padding: '10px 20px', textAlign: 'right' as const, color: 'var(--success)' }}>Iznajmljivanje</th>
                <th style={{ padding: '10px 20px', textAlign: 'right' as const, color: 'var(--brand-navy)' }}>Kupovina</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  label: 'Inicijalni troškovi',
                  rent: fmtEur(sim.deposit),
                  buy: fmtEur(sim.downAmt + sim.closing),
                },
                {
                  label: 'Ukupno plaćeno',
                  rent: fmtEur(hSnap.totalRentPaid),
                  buy: fmtEur(hSnap.totalMortPaid + hSnap.totalMaintPaid),
                },
                {
                  label: 'Vrednost imovine pri izlazu',
                  rent: fmtEur(hSnap.rentPool + sim.deposit),
                  buy: fmtEur(hSnap.propValue),
                },
                {
                  label: 'Neto pozicija',
                  rent: fmtEur(hSnap.rentNW),
                  buy: fmtEur(hSnap.buyNW),
                  bold: true,
                },
              ].map((row, i) => (
                <tr key={i}>
                  <td style={{ padding: '12px 20px', color: 'var(--text-secondary)', fontWeight: row.bold ? 600 : 400 }}>{row.label}</td>
                  <td style={{ padding: '12px 20px', textAlign: 'right' as const, color: row.bold ? 'var(--success)' : 'var(--text-primary)', fontWeight: row.bold ? 600 : 400 }}>{row.rent}</td>
                  <td style={{ padding: '12px 20px', textAlign: 'right' as const, color: row.bold ? 'var(--brand-navy)' : 'var(--text-primary)', fontWeight: row.bold ? 600 : 400 }}>{row.buy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
