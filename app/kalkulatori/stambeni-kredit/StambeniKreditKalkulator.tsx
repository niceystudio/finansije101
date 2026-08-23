'use client'

import { useId, useState, useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  calcFieldWrapStyle,
  calcHeroPanelStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  calcTableCellStyle,
  calcTableHeaderStyle,
} from '@/components/calculators/CalculatorPrimitives'
import { createDoughnutChartOptions, type ChartTooltipContext } from '@/components/calculators/chartTheme'
import type { ChartData, ChartOptions } from 'chart.js'
import {
  Chart as ChartJS,
  ArcElement,
  DoughnutController,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(ArcElement, DoughnutController, Tooltip, Legend)

// ── Helpers ──────────────────────────────────────────────────────────────────

function fmtEur(n: number): string {
  return '€' + Math.round(n).toLocaleString('sr-RS')
}

function fmtNum(n: number): string {
  return Math.round(n).toLocaleString('sr-RS')
}

function fmtEur2(n: number): string {
  return '€' + n.toLocaleString('sr-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function stripFormat(s: string): string {
  return s.replace(/\./g, '').replace(/[^\d]/g, '')
}

const MESECI_KRATKO = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec']
const MESECI_PUNO = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar']

function monthLabel(dateStr: string, i: number): string {
  try {
    const d = new Date(dateStr)
    d.setMonth(d.getMonth() + i)
    return `${MESECI_KRATKO[d.getMonth()]} ${String(d.getFullYear()).slice(2)}.`
  } catch { return `M${i + 1}` }
}

function lastPaymentLabel(dateStr: string, months: number): string {
  try {
    const d = new Date(dateStr)
    // Prva rata je mesec 0, pa je poslednja na indeksu months - 1.
    d.setMonth(d.getMonth() + Math.max(0, months - 1))
    return `${MESECI_PUNO[d.getMonth()]} ${d.getFullYear()}.`
  } catch { return '' }
}


function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

// ── Shared styles ─────────────────────────────────────────────────────────────

const microLabel = calcMicroLabelStyle
const inputBase: React.CSSProperties = { ...calcInputStyle, boxSizing: 'border-box' as const }
const fieldWrap: React.CSSProperties = calcFieldWrapStyle

const TERMS = [10, 15, 20, 25, 30]
const ROWS = 12

// ── Formatted EUR input ───────────────────────────────────────────────────────

function EurField({
  label, tekst, onTekstChange, onValueChange, value,
}: {
  label: string
  tekst: string
  value: number
  onTekstChange: (t: string) => void
  onValueChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div style={fieldWrap}>
      <label htmlFor={id} style={microLabel}>{label}</label>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
        <input
          id={id}
          type="text" inputMode="numeric" value={tekst}
          onChange={(e) => {
            const raw = stripFormat(e.target.value)
            onTekstChange(raw === '' ? '' : Number(raw).toLocaleString('sr-RS'))
            if (raw !== '') { const v = Number(raw); if (!isNaN(v)) onValueChange(v) }
          }}
          onBlur={() => onTekstChange(fmtNum(value))}
          style={{ ...inputBase, paddingLeft: '32px' }}
        />
      </div>
    </div>
  )
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
      <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '8px' }}>{label}</p>
      <p style={{ fontSize: '18px', fontWeight: 600, color, lineHeight: 1.2 }}>{value}</p>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function StambeniKreditKalkulator() {
  const ucesceId = useId()
  const rateId = useId()
  const termId = useId()
  const dateId = useId()
  const feeId = useId()
  const insuranceId = useId()

  const [homePrice, setHomePrice] = useState(100_000)
  const [homePriceTxt, setHomePriceTxt] = useState('100.000')

  const [downAmt, setDownAmt] = useState(20_000)
  const [downAmtTxt, setDownAmtTxt] = useState('20.000')
  const [downPct, setDownPct] = useState(20)

  const [interestRate, setInterestRate] = useState(3.5)
  const [loanTerm, setLoanTerm] = useState(20)
  const [startDate, setStartDate] = useState<string>(todayISO)

  const [processingFee, setProcessingFee] = useState(0)
  const [insurance, setInsurance] = useState(0)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [activeTab, setActiveTab] = useState<'procena' | 'plan'>('procena')
  const [planView, setPlanView] = useState<'mesecno' | 'godisnje'>('mesecno')
  const [page, setPage] = useState(0)

  // ── Down payment sync ──
  function handleHomePriceChange(v: number) {
    setHomePrice(v)
    const newAmt = Math.round(v * downPct / 100)
    setDownAmt(newAmt)
    setDownAmtTxt(fmtNum(newAmt))
  }

  function handleDownAmtChange(v: number) {
    const clamped = Math.min(v, homePrice)
    setDownAmt(clamped)
    setDownPct(homePrice > 0 ? Math.round((clamped / homePrice) * 1000) / 10 : 0)
  }

  function handleDownPctChange(v: number) {
    const pct = Math.min(100, Math.max(0, v))
    setDownPct(pct)
    const newAmt = Math.round(homePrice * pct / 100)
    setDownAmt(newAmt)
    setDownAmtTxt(fmtNum(newAmt))
  }

  // ── Calculations ──
  const calc = useMemo(() => {
    const principal = Math.max(0, homePrice - downAmt)
    const monthlyRate = interestRate / 100 / 12
    const paymentCount = loanTerm * 12

    let monthlyPI: number
    if (monthlyRate === 0 || principal === 0) {
      monthlyPI = paymentCount > 0 ? principal / paymentCount : 0
    } else {
      const compound = Math.pow(1 + monthlyRate, paymentCount)
      monthlyPI = principal * (monthlyRate * compound) / (compound - 1)
    }

    const monthlyPayment = monthlyPI + insurance
    const totalPaid = monthlyPI * paymentCount + insurance * paymentCount + processingFee
    const totalInterest = Math.max(0, monthlyPI * paymentCount - principal)
    const lastPayment = lastPaymentLabel(startDate, paymentCount)

    // Monthly amortization
    const schedule: { period: string; year: number; payment: number; interest: number; principal: number; balance: number }[] = []
    let balance = principal
    const start = startDate ? new Date(startDate) : new Date()
    for (let i = 0; i < paymentCount; i++) {
      const intPmt = balance * monthlyRate
      const prinPmt = Math.min(monthlyPI - intPmt, balance)
      balance = Math.max(0, balance - prinPmt)
      const d = new Date(start)
      d.setMonth(d.getMonth() + i)
      schedule.push({ period: monthLabel(startDate, i), year: d.getFullYear(), payment: monthlyPI, interest: intPmt, principal: prinPmt, balance })
    }

    // Yearly aggregation: grupiše se po stvarnoj kalendarskoj godini rate,
    // pa prva i poslednja godina mogu imati manje od 12 rata.
    const yearly: { year: string; payment: number; interest: number; principal: number; balance: number }[] = []
    for (const row of schedule) {
      const last = yearly[yearly.length - 1]
      if (last && last.year === String(row.year)) {
        last.payment += row.payment
        last.interest += row.interest
        last.principal += row.principal
        last.balance = row.balance
      } else {
        yearly.push({
          year: String(row.year),
          payment: row.payment,
          interest: row.interest,
          principal: row.principal,
          balance: row.balance,
        })
      }
    }

    return { principal, monthlyPI, monthlyPayment, totalPaid, totalInterest, lastPayment, schedule, yearly, paymentCount }
  }, [homePrice, downAmt, interestRate, loanTerm, insurance, processingFee, startDate])

  // ── Donut chart ──
  const donutData = {
    labels: ['Glavnica', 'Kamata'],
    datasets: [{
      data: [calc.principal, calc.totalInterest],
      backgroundColor: ['rgba(214,195,170,0.85)', 'rgba(108,158,171,0.85)'],
      borderWidth: 0,
      hoverOffset: 6,
    }],
  }

  const donutOptions = createDoughnutChartOptions({
    cutout: '68%',
    tooltipCallbacks: { label: (ctx: ChartTooltipContext) => ` ${ctx.label}: ${fmtEur(Number(ctx.raw))}` },
  })

  const interestSharePct = calc.totalPaid > 0
    ? Math.round((calc.totalInterest / (calc.monthlyPI * calc.paymentCount || 1)) * 100)
    : 0

  const totalPages = Math.ceil(calc.schedule.length / ROWS)
  const visibleRows = calc.schedule.slice(page * ROWS, (page + 1) * ROWS)

  const thStyle: React.CSSProperties = calcTableHeaderStyle
  const tdStyle: React.CSSProperties = calcTableCellStyle

  const tabBtn = (active: boolean): React.CSSProperties => ({
    padding: '9px 20px',
    background: active ? 'var(--white)' : 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    fontWeight: active ? 600 : 500,
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.15s',
    boxShadow: active ? 'var(--shadow-sm)' : 'none',
  })

  return (
    <div className="kalkulator-full-grid">

      {/* ── Levi panel: inputi ── */}
      <div style={{ ...calcHeroPanelStyle, padding: '24px' }}>

        {/* Cena nekretnine */}
        <EurField
          label="Cena nekretnine"
          tekst={homePriceTxt}
          value={homePrice}
          onTekstChange={setHomePriceTxt}
          onValueChange={handleHomePriceChange}
        />

        {/* Učešće */}
        <div style={fieldWrap}>
          <span id={`${ucesceId}-label`} style={microLabel}>Učešće</span>
          <div role="group" aria-labelledby={`${ucesceId}-label`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
              <input
                type="text" inputMode="numeric" value={downAmtTxt}
                aria-label="Učešće u evrima"
                onChange={(e) => {
                  const raw = stripFormat(e.target.value)
                  setDownAmtTxt(raw === '' ? '' : Number(raw).toLocaleString('sr-RS'))
                  if (raw !== '') { const v = Number(raw); if (!isNaN(v)) handleDownAmtChange(v) }
                }}
                onBlur={() => setDownAmtTxt(fmtNum(downAmt))}
                style={{ ...inputBase, paddingLeft: '32px' }}
              />
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type="number" min={0} max={100} step={0.1} value={downPct}
                aria-label="Učešće u procentima"
                onChange={(e) => handleDownPctChange(Number(e.target.value))}
                style={{ ...inputBase, paddingRight: '36px' }}
              />
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
            </div>
          </div>
        </div>

        {/* Kamatna stopa */}
        <div style={fieldWrap}>
          <label htmlFor={rateId} style={microLabel}>Kamatna stopa (godišnja)</label>
          <div style={{ position: 'relative' }}>
            <input
              id={rateId}
              type="number" min={0} max={20} step={0.01} value={interestRate}
              onChange={(e) => setInterestRate(Math.min(20, Math.max(0, Number(e.target.value))))}
              style={{ ...inputBase, paddingRight: '36px' }}
            />
            <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
          </div>
        </div>

        {/* Rok otplate */}
        <div style={fieldWrap}>
          <span id={`${termId}-label`} style={microLabel}>Rok otplate</span>
          <div role="group" aria-labelledby={`${termId}-label`} style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {TERMS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={loanTerm === t}
                onClick={() => setLoanTerm(t)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1.5px solid ${loanTerm === t ? 'var(--blue-primary)' : 'rgba(37,39,40,0.15)'}`,
                  background: loanTerm === t ? 'rgba(108,158,171,0.08)' : 'var(--white)',
                  color: loanTerm === t ? 'var(--blue-dark)' : 'var(--text-primary)',
                  fontSize: '13px', fontWeight: loanTerm === t ? 600 : 400,
                  cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                }}
              >
                {t} god.
              </button>
            ))}
          </div>
        </div>

        {/* Datum prve rate */}
        <div style={fieldWrap}>
          <label htmlFor={dateId} style={microLabel}>Datum prve rate</label>
          <input
            id={dateId}
            type="date" value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={inputBase}
          />
        </div>

        {/* Napredne opcije */}
        <div>
          <button
            type="button"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced(!showAdvanced)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              fontSize: '13px', fontWeight: 600, color: 'var(--blue-dark)', fontFamily: 'inherit',
            }}
          >
            <span style={{ transform: showAdvanced ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s', display: 'inline-block', fontSize: '10px' }}>▶</span>
            Napredne opcije
          </button>

          {showAdvanced && (
            <div style={{ marginTop: '16px' }}>
              <div style={fieldWrap}>
                <label htmlFor={feeId} style={microLabel}>Naknada za obradu kredita</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
                  <input
                    id={feeId}
                    type="number" min={0} value={processingFee}
                    onChange={(e) => setProcessingFee(Math.max(0, Number(e.target.value)))}
                    style={{ ...inputBase, paddingLeft: '32px' }}
                  />
                </div>
              </div>
              <div style={{ ...fieldWrap, marginBottom: 0 }}>
                <label htmlFor={insuranceId} style={microLabel}>Osiguranje mesečno</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
                  <input
                    id={insuranceId}
                    type="number" min={0} value={insurance}
                    onChange={(e) => setInsurance(Math.max(0, Number(e.target.value)))}
                    style={{ ...inputBase, paddingLeft: '32px' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Desni panel: rezultati ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Hero */}
        <div style={{ ...calcHeroPanelStyle, padding: '28px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Mesečna rata
          </p>
          <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 400, color: 'var(--grey-dark)', lineHeight: 1, marginBottom: '6px' }}>
            {fmtEur2(calc.monthlyPayment)}
          </p>
          {insurance > 0 && (
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              od čega {fmtEur2(insurance)} osiguranje
            </p>
          )}
        </div>

        {/* 4 stat kartice */}
        <div className="calc-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          <StatCard label="Iznos kredita" value={fmtEur(calc.principal)} color="var(--blue-dark)" />
          <StatCard label="Ukupna kamata" value={fmtEur(calc.totalInterest)} color="var(--orange)" />
          <StatCard label="Ukupno plaćeno" value={fmtEur(calc.totalPaid)} color="var(--text-primary)" />
          <StatCard label="Poslednja rata" value={calc.lastPayment} color="var(--text-muted)" />
        </div>

        {/* Tabovi */}
        <div style={{ ...calcHeroPanelStyle, overflow: 'hidden', padding: 0 }}>
          {/* Tab bar */}
          <div style={{ padding: '8px', background: 'var(--bg-light)', display: 'flex', gap: '4px', borderBottom: '1px solid rgba(37,39,40,0.08)' }}>
            <button type="button" aria-pressed={activeTab === 'procena'} style={tabBtn(activeTab === 'procena')} onClick={() => setActiveTab('procena')}>Procena kredita</button>
            <button type="button" aria-pressed={activeTab === 'plan'} style={tabBtn(activeTab === 'plan')} onClick={() => { setActiveTab('plan'); setPage(0) }}>Plan otplate</button>
          </div>

          {/* Tab: Procena kredita */}
          {activeTab === 'procena' && (
            <div style={{ padding: '24px' }}>
              <div style={{ height: '220px' }}>
                <Chart type="doughnut" data={donutData as ChartData<'doughnut'>} options={donutOptions as ChartOptions<'doughnut'>} />
              </div>
              <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)', marginTop: '16px' }}>
                Kamata čini <strong style={{ color: 'var(--text-primary)' }}>{interestSharePct}%</strong> ukupno otplaćenog iznosa kredita
              </p>
              {processingFee > 0 && (
                <div style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--beige-light)', borderRadius: 'var(--radius-sm)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Naknada za obradu kredita: <strong>{fmtEur(processingFee)}</strong> (jednokratno, uračunata u ukupno plaćeno, ali ne i u mesečnu ratu)
                </div>
              )}
            </div>
          )}

          {/* Tab: Plan otplate */}
          {activeTab === 'plan' && (
            <div style={{ padding: '16px 0' }}>
              {/* Toggle mesečno/godišnje */}
              <div style={{ padding: '0 16px 12px', display: 'flex', gap: '4px' }}>
                {(['mesecno', 'godisnje'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={planView === v}
                    onClick={() => { setPlanView(v); setPage(0) }}
                    style={{
                      padding: '7px 16px',
                      border: `1.5px solid ${planView === v ? 'var(--blue-primary)' : 'rgba(37,39,40,0.15)'}`,
                      borderRadius: 'var(--radius-sm)',
                      background: planView === v ? 'rgba(108,158,171,0.08)' : 'transparent',
                      color: planView === v ? 'var(--blue-dark)' : 'var(--text-primary)',
                      fontSize: '13px', fontWeight: planView === v ? 600 : 400,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                  >
                    {v === 'mesecno' ? 'Mesečno' : 'Godišnje'}
                  </button>
                ))}
              </div>

              {/* Tabela */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr>
                      {planView === 'mesecno'
                        ? ['Period', 'Rata', 'Kamata', 'Glavnica', 'Ostatak duga'].map((h) => (
                          <th key={h} style={thStyle}>{h}</th>
                        ))
                        : ['Godina', 'Ukupno plaćeno', 'Kamata', 'Glavnica', 'Ostatak duga'].map((h) => (
                          <th key={h} style={thStyle}>{h}</th>
                        ))
                      }
                    </tr>
                  </thead>
                  <tbody>
                    {planView === 'mesecno'
                      ? visibleRows.map((row, idx) => {
                          const globalIdx = page * ROWS + idx
                          const isFirst = globalIdx === 0
                          return (
                            <tr key={globalIdx}
                              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(108,158,171,0.04)' }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                            >
                              <td style={tdStyle}>{row.period}</td>
                              <td style={tdStyle}>{fmtEur2(row.payment)}</td>
                              <td style={{ ...tdStyle, color: isFirst ? 'var(--orange)' : 'var(--text-secondary)', fontWeight: isFirst ? 600 : 400 }}>{fmtEur2(row.interest)}</td>
                              <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{fmtEur2(row.principal)}</td>
                              <td style={tdStyle}>{fmtEur2(row.balance)}</td>
                            </tr>
                          )
                        })
                      : calc.yearly.map((row, idx) => (
                          <tr key={idx}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(108,158,171,0.04)' }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                          >
                            <td style={tdStyle}>{row.year}</td>
                            <td style={tdStyle}>{fmtEur2(row.payment)}</td>
                            <td style={{ ...tdStyle, color: idx === 0 ? 'var(--orange)' : 'var(--text-secondary)', fontWeight: idx === 0 ? 600 : 400 }}>{fmtEur2(row.interest)}</td>
                            <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{fmtEur2(row.principal)}</td>
                            <td style={tdStyle}>{fmtEur2(row.balance)}</td>
                          </tr>
                        ))
                    }
                  </tbody>
                </table>
              </div>

              {/* Paginator (samo za mesečni prikaz) */}
              {planView === 'mesecno' && totalPages > 1 && (
                <div style={{ padding: '12px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {page * ROWS + 1}–{Math.min((page + 1) * ROWS, calc.schedule.length)} od {calc.schedule.length}
                  </span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      onClick={() => setPage(Math.max(0, page - 1))}
                      disabled={page === 0}
                      style={{ padding: '6px 12px', border: '1.5px solid rgba(37,39,40,0.15)', borderRadius: 'var(--radius-sm)', background: 'transparent', fontSize: '13px', cursor: page === 0 ? 'default' : 'pointer', color: page === 0 ? 'var(--text-muted)' : 'var(--text-primary)', fontFamily: 'inherit' }}
                    >← Preth.</button>
                    <button
                      onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                      disabled={page === totalPages - 1}
                      style={{ padding: '6px 12px', border: '1.5px solid rgba(37,39,40,0.15)', borderRadius: 'var(--radius-sm)', background: 'transparent', fontSize: '13px', cursor: page === totalPages - 1 ? 'default' : 'pointer', color: page === totalPages - 1 ? 'var(--text-muted)' : 'var(--text-primary)', fontFamily: 'inherit' }}
                    >Sled. →</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Rezultati su okvirna procena i ne predstavljaju finansijski savet. Kalkulator koristi fiksnu nominalnu stopu i ne uključuje sve bankarske troškove.
        </p>
      </div>
    </div>
  )
}
