'use client'

import { useState, useMemo, useId } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  CalculatorBandStat,
  CalculatorDisclaimer,
  CalculatorResultBand,
  calcInputStyle,
  calcMicroLabelStyle,
  calcTableCellStyle,
  calcTableHeaderStyle,
} from '@/components/calculators/CalculatorPrimitives'
import { chartPalette, createDoughnutChartOptions, type ChartTooltipContext } from '@/components/calculators/chartTheme'
import { useTema } from '@/lib/tema'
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

/**
 * Godina i mesec (0–11) rate sa indeksom i. Računa se aritmetički, bez Date.setMonth:
 * setMonth za 31. januar + 1 mesec daje 3. mart, pa bi se meseci ponavljali ili preskakali.
 * Prazan ili neispravan datum se tretira kao današnji.
 */
function mesecRate(dateStr: string, i: number): { godina: number; mesec: number } {
  const m = /^(\d{4})-(\d{2})/.exec(dateStr)
  const danas = new Date()
  const godina0 = m ? Number(m[1]) : danas.getFullYear()
  const mesec0 = m ? Number(m[2]) - 1 : danas.getMonth()
  const ukupno = godina0 * 12 + mesec0 + i
  return { godina: Math.floor(ukupno / 12), mesec: ukupno % 12 }
}

function monthLabel(dateStr: string, i: number): string {
  const { godina, mesec } = mesecRate(dateStr, i)
  return `${MESECI_KRATKO[mesec]} ${String(godina).slice(2)}.`
}

function lastPaymentLabel(dateStr: string, months: number): string {
  // Prva rata je mesec 0, pa je poslednja na indeksu months - 1.
  const { godina, mesec } = mesecRate(dateStr, Math.max(0, months - 1))
  return `${MESECI_PUNO[mesec]} ${godina}.`
}

/** Mesečna rata anuiteta. */
function anuitet(glavnica: number, godisnjaStopa: number, brojRata: number): number {
  const i = godisnjaStopa / 100 / 12
  if (brojRata <= 0) return 0
  if (i === 0) return glavnica / brojRata
  const c = Math.pow(1 + i, brojRata)
  return glavnica * (i * c) / (c - 1)
}

/**
 * Procena EKS: godišnja stopa pri kojoj je sadašnja vrednost svih rata (sa osiguranjem)
 * jednaka iznosu koji klijent stvarno dobije (kredit minus naknada za obradu).
 * Ne uključuje troškove koje kalkulator ne zna (procena, upis hipoteke, NKOSK).
 */
function procenaEks(glavnica: number, naknada: number, rata: number, brojRata: number): number | null {
  const isplaceno = glavnica - naknada
  if (glavnica <= 0 || isplaceno <= 0 || rata <= 0) return null
  const pv = (mes: number) => (mes === 0 ? rata * brojRata : rata * (1 - Math.pow(1 + mes, -brojRata)) / mes)
  let lo = 0
  let hi = 0.05
  if (pv(lo) < isplaceno) return 0
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2
    if (pv(mid) > isplaceno) lo = mid
    else hi = mid
  }
  return (Math.pow(1 + lo, 12) - 1) * 100
}


function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

// ── Shared styles ─────────────────────────────────────────────────────────────

const microLabel = calcMicroLabelStyle
const inputBase: React.CSSProperties = { ...calcInputStyle, boxSizing: 'border-box' as const }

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
    <div>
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

// ── Main component ────────────────────────────────────────────────────────────

export default function StambeniKreditKalkulator() {
  const tema = useTema()
  const pal = chartPalette(tema)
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

  // Decembar 2026: ponude u evrima oko 4–5% nominalno, EKS oko 5,1–5,8%.
  const [interestRate, setInterestRate] = useState(5)
  const [loanTerm, setLoanTerm] = useState(20)
  const [startDate, setStartDate] = useState<string>(todayISO)

  const [processingFee, setProcessingFee] = useState(0)
  const [insurance, setInsurance] = useState(0)
  const [showAdvanced, setShowAdvanced] = useState(false)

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

    const monthlyPI = anuitet(principal, interestRate, paymentCount)
    // Većina kredita u evrima ima varijabilnu ili kombinovanu stopu: prikaz rate ako stopa poraste 2 p.p.
    const monthlyPIStres = anuitet(principal, interestRate + 2, paymentCount)

    const monthlyPayment = monthlyPI + insurance
    const totalPaid = monthlyPI * paymentCount + insurance * paymentCount + processingFee
    const totalInterest = Math.max(0, monthlyPI * paymentCount - principal)
    const lastPayment = lastPaymentLabel(startDate, paymentCount)
    const eks = procenaEks(principal, processingFee, monthlyPI + insurance, paymentCount)

    // Monthly amortization
    const schedule: { period: string; year: number; payment: number; interest: number; principal: number; balance: number }[] = []
    let balance = principal
    for (let i = 0; i < paymentCount; i++) {
      const intPmt = balance * monthlyRate
      const prinPmt = Math.min(monthlyPI - intPmt, balance)
      balance = Math.max(0, balance - prinPmt)
      schedule.push({ period: monthLabel(startDate, i), year: mesecRate(startDate, i).godina, payment: monthlyPI + insurance, interest: intPmt, principal: prinPmt, balance })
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

    return { principal, monthlyPI, monthlyPIStres, monthlyPayment, totalPaid, totalInterest, lastPayment, eks, schedule, yearly, paymentCount }
  }, [homePrice, downAmt, interestRate, loanTerm, insurance, processingFee, startDate])

  // ── Donut chart ──
  const donutData = {
    labels: ['Glavnica', 'Kamata'],
    datasets: [{
      data: [calc.principal, calc.totalInterest],
      backgroundColor: [pal.contribution, pal.lineFill],
      borderWidth: 0,
      hoverOffset: 6,
    }],
  }

  const donutOptions = createDoughnutChartOptions({
    tema,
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

  return (
    <>
      <div className="calc-joined-card calc-joined-grid">

        {/* ── Levi panel: inputi ── */}
        <div className="calc-joined-inputs">
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Detalji kredita
          </p>

          {/* Cena nekretnine */}
          <EurField
            label="Cena nekretnine"
            tekst={homePriceTxt}
            value={homePrice}
            onTekstChange={setHomePriceTxt}
            onValueChange={handleHomePriceChange}
          />

          {/* Učešće */}
          <div>
            <span id={`${ucesceId}-label`} style={microLabel}>Učešće</span>
            <div role="group" aria-labelledby={`${ucesceId}-label`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>€</span>
                <input
                  aria-label="Učešće u evrima"
                  type="text" inputMode="numeric" value={downAmtTxt}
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
                  aria-label="Učešće u procentima"
                  type="number" min={0} max={100} step={0.1} value={downPct}
                  onChange={(e) => handleDownPctChange(Number(e.target.value))}
                  style={{ ...inputBase, paddingRight: '36px' }}
                />
                <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>%</span>
              </div>
            </div>
          </div>

          {/* Kamatna stopa */}
          <div>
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
          <div>
            <span id={`${termId}-label`} style={microLabel}>Rok otplate</span>
            <div role="group" aria-labelledby={`${termId}-label`} style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {TERMS.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={loanTerm === t}
                  onClick={() => { setLoanTerm(t); setPage(0) }}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${loanTerm === t ? 'var(--blue-primary)' : 'color-mix(in srgb, var(--text-primary) 15%, transparent)'}`,
                    background: loanTerm === t ? 'color-mix(in srgb, var(--brand-navy) 6%, transparent)' : 'var(--white)',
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
          <div>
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
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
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
                <div>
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

        {/* ── Desna kolona: rezultati ── */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>

          {/* Traka sa glavnim rezultatom */}
          <CalculatorResultBand
            eyebrow="Mesečna rata"
            figure={fmtEur2(calc.monthlyPayment)}
            sub={insurance > 0 ? <>od čega {fmtEur2(insurance)} osiguranje</> : undefined}
            stats={
              <>
                <CalculatorBandStat label="Iznos kredita" vrednost={fmtEur(calc.principal)} dot="var(--chart-contribution)" />
                <CalculatorBandStat label="Ukupna kamata" vrednost={fmtEur(calc.totalInterest)} dot="var(--brand-navy)" />
                <CalculatorBandStat label="Ukupno plaćeno" vrednost={fmtEur(calc.totalPaid)} />
                <CalculatorBandStat label="Poslednja rata" vrednost={calc.lastPayment} />
                {calc.eks !== null && (
                  <CalculatorBandStat
                    label="EKS (procena)"
                    vrednost={`${calc.eks.toLocaleString('sr-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`}
                  />
                )}
              </>
            }
          />

          {/* Belo telo: struktura kredita */}
          <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '220px' }}>
              <Chart type="doughnut" data={donutData as ChartData<'doughnut'>} options={donutOptions as ChartOptions<'doughnut'>} />
            </div>
            <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)', marginTop: '16px' }}>
              Kamata čini <strong style={{ color: 'var(--text-primary)' }}>{interestSharePct}%</strong> ukupno otplaćenog iznosa kredita
            </p>
            <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
              Ako kamatna stopa poraste za 2 procentna poena, rata bi bila{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{fmtEur2(calc.monthlyPIStres + insurance)}</strong>
              {' '}(+{fmtEur2(calc.monthlyPIStres - calc.monthlyPI)}).
            </p>
            {processingFee > 0 && (
              <div style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--beige-light)', borderRadius: 'var(--radius-sm)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                Naknada za obradu kredita: <strong>{fmtEur(processingFee)}</strong> (jednokratno, uračunata u ukupno plaćeno, ali ne i u mesečnu ratu)
              </div>
            )}

            {/* Disclaimer */}
            <CalculatorDisclaimer>
              Rezultati su okvirna procena i ne predstavljaju finansijski savet. Kalkulator računa sa
              fiksnom nominalnom stopom tokom celog roka. Kod varijabilne i kombinovane stope rata se menja sa
              Euriborom. EKS je procena na osnovu naknade i osiguranja koje uneseš i ne uključuje sve
              bankarske troškove.
            </CalculatorDisclaimer>
          </div>
        </div>
      </div>

      {/* ── Plan otplate ── */}
      <div className="calc-table-wrap" style={{ marginTop: '16px' }}>
        <div style={{ padding: '20px 16px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Plan otplate
          </p>

          {/* Toggle mesečno/godišnje */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {(['mesecno', 'godisnje'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={planView === v}
                onClick={() => { setPlanView(v); setPage(0) }}
                style={{
                  padding: '7px 16px',
                  border: `1.5px solid ${planView === v ? 'var(--blue-primary)' : 'color-mix(in srgb, var(--text-primary) 15%, transparent)'}`,
                  borderRadius: 'var(--radius-sm)',
                  background: planView === v ? 'color-mix(in srgb, var(--brand-navy) 6%, transparent)' : 'transparent',
                  color: planView === v ? 'var(--blue-dark)' : 'var(--text-primary)',
                  fontSize: '13px', fontWeight: planView === v ? 600 : 400,
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                {v === 'mesecno' ? 'Mesečno' : 'Godišnje'}
              </button>
            ))}
          </div>
        </div>

        {/* Tabela */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr>
                {planView === 'mesecno'
                  ? ['Period', insurance > 0 ? 'Rata (sa osiguranjem)' : 'Rata', 'Kamata', 'Glavnica', 'Ostatak duga'].map((h) => (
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
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'color-mix(in srgb, var(--brand-navy) 4%, transparent)' }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                      >
                        <td style={tdStyle}>{row.period}</td>
                        <td style={tdStyle}>{fmtEur2(row.payment)}</td>
                        <td style={{ ...tdStyle, color: isFirst ? 'var(--warning-text)' : 'var(--text-secondary)', fontWeight: isFirst ? 600 : 400 }}>{fmtEur2(row.interest)}</td>
                        <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{fmtEur2(row.principal)}</td>
                        <td style={tdStyle}>{fmtEur2(row.balance)}</td>
                      </tr>
                    )
                  })
                : calc.yearly.map((row, idx) => (
                    <tr key={idx}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'color-mix(in srgb, var(--brand-navy) 4%, transparent)' }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                    >
                      <td style={tdStyle}>{row.year}</td>
                      <td style={tdStyle}>{fmtEur2(row.payment)}</td>
                      <td style={{ ...tdStyle, color: idx === 0 ? 'var(--warning-text)' : 'var(--text-secondary)', fontWeight: idx === 0 ? 600 : 400 }}>{fmtEur2(row.interest)}</td>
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
          <div style={{ padding: '12px 16px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {page * ROWS + 1}–{Math.min((page + 1) * ROWS, calc.schedule.length)} od {calc.schedule.length}
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                style={{ padding: '6px 12px', border: '1.5px solid color-mix(in srgb, var(--text-primary) 15%, transparent)', borderRadius: 'var(--radius-sm)', background: 'transparent', fontSize: '13px', cursor: page === 0 ? 'default' : 'pointer', color: page === 0 ? 'var(--text-muted)' : 'var(--text-primary)', fontFamily: 'inherit' }}
              >← Preth.</button>
              <button
                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                disabled={page === totalPages - 1}
                style={{ padding: '6px 12px', border: '1.5px solid color-mix(in srgb, var(--text-primary) 15%, transparent)', borderRadius: 'var(--radius-sm)', background: 'transparent', fontSize: '13px', cursor: page === totalPages - 1 ? 'default' : 'pointer', color: page === totalPages - 1 ? 'var(--text-muted)' : 'var(--text-primary)', fontFamily: 'inherit' }}
              >Sled. →</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
