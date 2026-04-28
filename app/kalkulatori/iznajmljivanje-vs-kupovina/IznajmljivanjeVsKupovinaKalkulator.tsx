'use client'

import { useState, useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  LineController,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, LineController, Tooltip, Legend)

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

const microLabel: React.CSSProperties = {
  fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em',
  textTransform: 'uppercase' as const, color: 'var(--text-muted)',
  display: 'block', marginBottom: '6px',
}

const inputBase: React.CSSProperties = {
  width: '100%', padding: '11px 14px',
  border: '1.5px solid rgba(37,39,40,0.15)', borderRadius: 'var(--radius-sm)',
  background: 'var(--bg-light)', fontSize: '15px', color: 'var(--text-primary)',
  fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' as const,
  transition: 'border-color 0.2s',
}

const fieldWrap: React.CSSProperties = { marginBottom: '18px' }

const sectionLabel: React.CSSProperties = {
  fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em',
  textTransform: 'uppercase' as const, color: 'var(--blue-dark)',
  display: 'block', marginBottom: '14px', paddingBottom: '8px',
  borderBottom: '1.5px solid rgba(74,122,137,0.2)',
}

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
    <div style={fieldWrap}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
        <span style={{ ...microLabel, marginBottom: 0 }}>{label}</span>
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {value.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{suffix}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: 'var(--blue-primary)', marginBottom: '4px' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
        <span>{min}{suffix}</span><span>{max}{suffix}</span>
      </div>
      {helper && <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{helper}</p>}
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
      ctx.strokeStyle = '#C0622A'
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
        borderColor: '#6C9EAB',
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
        borderColor: '#3A7D5C',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        tension: 0.1,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400, easing: 'easeOutQuart' as const },
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { font: { family: 'DM Sans, sans-serif', size: 12 }, color: 'rgba(37,39,40,0.6)', boxWidth: 20, padding: 16 },
      },
      tooltip: {
        backgroundColor: '#252728',
        titleColor: '#E8DCCF',
        bodyColor: 'rgba(255,255,255,0.85)',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          title: (items: any[]) => `Godina ${items[0]?.label}`,
          label: (ctx: any) => ` ${ctx.dataset.label}: ${fmtEur(ctx.raw)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { maxTicksLimit: 10, color: 'rgba(37,39,40,0.45)', font: { size: 11, family: 'DM Sans, sans-serif' } },
      },
      y: {
        grid: { color: 'rgba(37,39,40,0.06)' },
        border: { display: false },
        ticks: { maxTicksLimit: 5, color: 'rgba(37,39,40,0.45)', font: { size: 11, family: 'DM Sans, sans-serif' }, callback: (v: any) => fmtShort(v) },
      },
    },
  }

  const btnTermStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
    border: `1.5px solid ${active ? 'var(--blue-primary)' : 'rgba(37,39,40,0.15)'}`,
    background: active ? 'rgba(108,158,171,0.08)' : 'var(--white)',
    color: active ? 'var(--blue-dark)' : 'var(--text-primary)',
    fontSize: '13px', fontWeight: active ? 600 : 400,
    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
  })

  const horizonTabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1, padding: '10px 0', border: 'none',
    background: active ? 'var(--white)' : 'transparent',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px', fontWeight: active ? 600 : 500,
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
    boxShadow: active ? 'var(--shadow-sm)' : 'none',
  })

  return (
    <div className="kalkulator-full-grid">

      {/* ── Levi panel ── */}
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', padding: '24px' }}>

        {/* Iznajmljivanje */}
        <span style={sectionLabel}>Iznajmljivanje</span>

        <div style={fieldWrap}>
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

        <div style={fieldWrap}>
          <span style={microLabel}>Depozit</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {DEPOSIT_OPTS.map(({ label, mult }) => (
              <button key={mult} onClick={() => setDepositMult(mult)} style={btnTermStyle(depositMult === mult)}>
                {label}
              </button>
            ))}
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
            Depozit: {fmtEur(rent * depositMult)}
          </p>
        </div>

        {/* Kupovina */}
        <span style={{ ...sectionLabel, marginTop: '8px' }}>Kupovina</span>

        <div style={fieldWrap}>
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

        <div style={fieldWrap}>
          <span style={microLabel}>Učešće</span>
          <div style={{ position: 'relative' }}>
            <input type="number" min={5} max={80} step={1} value={downPct}
              onChange={(e) => setDownPct(Math.min(80, Math.max(5, Number(e.target.value))))}
              style={{ ...inputBase, paddingRight: '36px' }}
            />
            <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Iznos učešća: {fmtEur(price * downPct / 100)}
          </p>
        </div>

        <div style={fieldWrap}>
          <span style={microLabel}>Kamatna stopa</span>
          <div style={{ position: 'relative' }}>
            <input type="number" min={0} max={15} step={0.01} value={interestRate}
              onChange={(e) => setInterestRate(Math.min(15, Math.max(0, Number(e.target.value))))}
              style={{ ...inputBase, paddingRight: '36px' }}
            />
            <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
          </div>
        </div>

        <div style={fieldWrap}>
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
        <div style={{ marginTop: '4px' }}>
          <button onClick={() => setShowAdv(!showAdv)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '13px', fontWeight: 600, color: 'var(--blue-dark)', fontFamily: 'inherit' }}>
            <span style={{ transform: showAdv ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s', display: 'inline-block', fontSize: '10px' }}>▶</span>
            Pretpostavke
          </button>

          {showAdv && (
            <div style={{ marginTop: '16px' }}>
              <SliderInput label="Godišnji rast kirije" value={rentGrowth} onChange={setRentGrowth} min={0} max={10} step={0.1} suffix="%" />
              <SliderInput label="Troškovi kupovine" value={closingPct} onChange={setClosingPct} min={0} max={10} step={0.1} suffix="%" helper="Porez, takse, agencija" />
              <SliderInput label="Godišnji trošak održavanja" value={maintPct} onChange={setMaintPct} min={0} max={3} step={0.1} suffix="%" helper="% od vrednosti nekretnine" />
              <SliderInput label="Rast vrednosti nekretnine" value={appre} onChange={setAppre} min={0} max={15} step={0.1} suffix="%" />
              <SliderInput label="Prinos alternativne investicije" value={invReturn} onChange={setInvReturn} min={0} max={15} step={0.1} suffix="%" helper="ETF fondovi: istorijski ~7% godišnje" />
            </div>
          )}
        </div>
      </div>

      {/* ── Desni panel ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Preporuka kartica */}
        <div style={{
          background: buyWins ? 'var(--blue-primary)' : 'var(--beige-light)',
          borderRadius: 'var(--radius)',
          padding: '24px 28px',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: buyWins ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', marginBottom: '8px' }}>
            Preporuka za {horizon} godina
          </p>
          <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: '22px', fontWeight: 400, color: buyWins ? 'var(--white)' : 'var(--grey-dark)', lineHeight: 1.3, marginBottom: '10px' }}>
            {buyWins ? 'Kupovina je bolja opcija za tvoj slučaj' : 'Iznajmljivanje je bolja opcija za tvoj slučaj'}
          </p>
          {sim.breakEven ? (
            <p style={{ fontSize: '13px', color: buyWins ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)' }}>
              Kupovina prestaje biti skuplja od {sim.breakEven}. godine
            </p>
          ) : (
            <p style={{ fontSize: '13px', color: buyWins ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)' }}>
              Iznajmljivanje ostaje isplativije tokom celog modeliranog perioda
            </p>
          )}
        </div>

        {/* Horizont tabovi */}
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          <div style={{ padding: '8px', background: 'var(--bg-light)', display: 'flex', gap: '4px', borderBottom: '1px solid rgba(37,39,40,0.08)' }}>
            {([10, 20, 30] as const).map((h) => (
              <button key={h} style={horizonTabStyle(horizon === h)} onClick={() => setHorizon(h)}>
                {h} godina
              </button>
            ))}
          </div>

          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '14px 16px' }}>
                <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '6px' }}>Kupovina</p>
                <p style={{ fontSize: '18px', fontWeight: 600, color: 'var(--blue-dark)' }}>{fmtEur(hSnap.buyNW)}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>neto imovina</p>
              </div>
              <div style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '14px 16px' }}>
                <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '6px' }}>Iznajmljivanje</p>
                <p style={{ fontSize: '18px', fontWeight: 600, color: 'var(--green)' }}>{fmtEur(hSnap.rentNW)}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>neto imovina</p>
              </div>
              <div style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '14px 16px' }}>
                <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '6px' }}>Razlika</p>
                <p style={{ fontSize: '18px', fontWeight: 600, color: hSnap.buyNW >= hSnap.rentNW ? 'var(--blue-dark)' : 'var(--green)' }}>
                  {fmtEur(Math.abs(hSnap.buyNW - hSnap.rentNW))}
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {hSnap.buyNW >= hSnap.rentNW ? 'u korist kupovine' : 'u korist iznajmljivanja'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Neto imovina kroz vreme
            </p>
            {sim.breakEven && (
              <span style={{ fontSize: '11px', color: 'var(--orange)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: 16, borderTop: '1.5px dashed #C0622A', display: 'inline-block' }} />
                Break-even: god. {sim.breakEven}
              </span>
            )}
          </div>
          <div style={{ height: '260px' }}>
            <Chart
              type="line"
              data={chartData as any}
              options={chartOptions as any}
              plugins={[verticalLinePlugin]}
            />
          </div>
        </div>

        {/* Breakdown tabela */}
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '14px 20px', borderBottom: '1px solid rgba(37,39,40,0.08)' }}>
            Breakdown za {horizon} godina
          </p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-light)' }}>
                <th style={{ padding: '10px 20px', textAlign: 'left' as const, fontSize: '11px', fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: 'var(--text-muted)' }}></th>
                <th style={{ padding: '10px 20px', textAlign: 'right' as const, fontSize: '11px', fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: 'var(--green)' }}>Iznajmljivanje</th>
                <th style={{ padding: '10px 20px', textAlign: 'right' as const, fontSize: '11px', fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: 'var(--blue-dark)' }}>Kupovina</th>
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
                <tr key={i} style={{ borderBottom: '1px solid rgba(37,39,40,0.07)' }}>
                  <td style={{ padding: '12px 20px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: row.bold ? 600 : 400 }}>{row.label}</td>
                  <td style={{ padding: '12px 20px', textAlign: 'right' as const, color: row.bold ? 'var(--green)' : 'var(--text-primary)', fontWeight: row.bold ? 600 : 400 }}>{row.rent}</td>
                  <td style={{ padding: '12px 20px', textAlign: 'right' as const, color: row.bold ? 'var(--blue-dark)' : 'var(--text-primary)', fontWeight: row.bold ? 600 : 400 }}>{row.buy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Disclaimer */}
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Rezultati su procena zasnovana na pretpostavkama. Stvarni rezultati mogu se razlikovati.
        </p>
      </div>
    </div>
  )
}
