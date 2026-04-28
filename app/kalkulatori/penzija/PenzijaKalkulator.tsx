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

const PROSECNA_BRUTO = 169_921
const VREDNOST_BODA = 1_674.67
const NETO_FAKTOR = 0.65
const PROSECNA_PENZIJA = 42_000
const KURS_EUR = 117
const CHART_RAST = 3
const CHART_INFLACIJA = 5.3

function fmtRSD(n: number): string {
  return Math.round(n).toLocaleString('sr-RS') + ' RSD'
}

function fmtShort(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace('.', ',') + 'M RSD'
  if (n >= 1_000) return Math.round(n / 1_000) + 'k RSD'
  return Math.round(n) + ' RSD'
}

const microLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase' as const,
  color: 'var(--text-muted)',
  display: 'block',
  marginBottom: '6px',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  border: '1.5px solid rgba(37,39,40,0.15)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--bg-light)',
  fontSize: '15px',
  color: 'var(--text-primary)',
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box' as const,
  transition: 'border-color 0.2s, box-shadow 0.2s',
}

const fieldWrap: React.CSSProperties = { marginBottom: '20px' }

const STEPS = ['Ti danas', 'Tvoja karijera', 'Projekcija', 'Rezultati']

function NumberInput({
  label, value, onChange, min, max, suffix,
}: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string
}) {
  return (
    <div style={fieldWrap}>
      <span style={microLabel}>{label}</span>
      <div style={{ position: 'relative' }}>
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const v = Number(e.target.value)
            if (!isNaN(v)) onChange(Math.min(Math.max(v, min), max))
          }}
          style={{ ...inputStyle, paddingRight: suffix ? '52px' : '14px' }}
        />
        {suffix && (
          <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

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
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {value.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{suffix}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: 'var(--blue-primary)', marginBottom: '6px' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
        <span>{min}{suffix}</span>
        <span>{max}{suffix}</span>
      </div>
      {helper && <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>{helper}</p>}
    </div>
  )
}

function StatKartica({
  label, value, color, bg,
}: {
  label: string; value: string; color: string; bg?: string
}) {
  return (
    <div style={{ background: bg ?? 'var(--bg-light)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
      <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '8px' }}>{label}</p>
      <p style={{ fontSize: '20px', fontWeight: 600, color, lineHeight: 1.2 }}>{value}</p>
    </div>
  )
}

export default function PenzijaKalkulator() {
  const [step, setStep] = useState(0)

  const [starost, setSstarost] = useState(35)
  const [penzijaUzrast, setPenzijaUzrast] = useState(65)

  const [staz, setStaz] = useState(15)
  const [plata, setPlata] = useState(100_000)
  const [plataTekst, setPlataTekst] = useState('100.000')

  const [rast, setRast] = useState(3)
  const [inflacija, setInflacija] = useState(5.3)

  const uzrastError = penzijaUzrast <= starost

  const calc = useMemo(() => {
    const godineDoMirovine = Math.max(0, penzijaUzrast - starost)
    const stazPriPenzionisanju = Math.min(staz + godineDoMirovine, 45)
    const licniBod = Math.min(plata / PROSECNA_BRUTO, 3.5)
    const ukupniBodovi = licniBod * stazPriPenzionisanju
    const penzijaDanas = ukupniBodovi * VREDNOST_BODA
    const nominalna = penzijaDanas * Math.pow(1 + rast / 100, godineDoMirovine)
    const realna = nominalna / Math.pow(1 + inflacija / 100, godineDoMirovine)
    const netoPlata = plata * NETO_FAKTOR
    const zamenskaStopa = netoPlata > 0 ? (penzijaDanas / netoPlata) * 100 : 0

    const chartLabels = Array.from({ length: 21 }, (_, i) => `+${i}g`)
    const nominalneVrednosti = Array.from({ length: 21 }, (_, i) =>
      Math.round(penzijaDanas * Math.pow(1 + CHART_RAST / 100, i))
    )
    const realneVrednosti = Array.from({ length: 21 }, (_, i) =>
      Math.round(nominalneVrednosti[i] / Math.pow(1 + CHART_INFLACIJA / 100, i))
    )

    return { godineDoMirovine, stazPriPenzionisanju, licniBod, penzijaDanas, nominalna, realna, zamenskaStopa, chartLabels, nominalneVrednosti, realneVrednosti }
  }, [starost, penzijaUzrast, staz, plata, rast, inflacija])

  const zamenskaColor =
    calc.zamenskaStopa >= 50 ? 'var(--green)' :
    calc.zamenskaStopa >= 30 ? 'var(--orange)' : 'var(--red)'

  const zamenskaText =
    calc.zamenskaStopa >= 50
      ? 'Relativno dobra pozicija. Penzija pokriva više od polovine sadašnje zarade.'
      : calc.zamenskaStopa >= 30
      ? 'Srednja zona. Razmislite o dodatnoj privatnoj štednji.'
      : 'Niska zamenska stopa. Bez dodatne štednje ili investiranja, standard života će značajno pasti.'

  const zamenskaBg =
    calc.zamenskaStopa >= 50 ? 'var(--green-light)' :
    calc.zamenskaStopa >= 30 ? 'var(--orange-light)' : 'rgba(176,58,46,0.07)'

  const chartData = {
    labels: calc.chartLabels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Nominalna penzija',
        data: calc.nominalneVrednosti,
        borderColor: 'var(--blue-primary)',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        tension: 0.1,
      },
      {
        type: 'line' as const,
        label: 'Realna penzija',
        data: calc.realneVrednosti,
        borderColor: '#C0622A',
        borderDash: [5, 3],
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        tension: 0.1,
      },
      {
        type: 'line' as const,
        label: 'Prosek Srbije',
        data: Array(21).fill(PROSECNA_PENZIJA),
        borderColor: '#D6C3AA',
        borderDash: [3, 3],
        borderWidth: 1.5,
        pointRadius: 0,
        fill: false,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400, easing: 'easeOutQuart' as const },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          font: { family: 'DM Sans, sans-serif', size: 12 },
          color: 'rgba(37,39,40,0.6)',
          boxWidth: 24,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: '#252728',
        titleColor: '#E8DCCF',
        bodyColor: 'rgba(255,255,255,0.85)',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => ` ${ctx.dataset.label}: ${Math.round(ctx.raw).toLocaleString('sr-RS')} RSD`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: 'rgba(37,39,40,0.45)', font: { size: 11, family: 'DM Sans, sans-serif' } },
      },
      y: {
        grid: { color: 'rgba(37,39,40,0.06)' },
        border: { display: false },
        ticks: {
          maxTicksLimit: 5,
          color: 'rgba(37,39,40,0.45)',
          font: { size: 11, family: 'DM Sans, sans-serif' },
          callback: (v: any) => fmtShort(v),
        },
      },
    },
  }

  const panelBase: React.CSSProperties = {
    background: 'var(--white)',
    borderRadius: 'var(--radius)',
    boxShadow: 'var(--shadow-sm)',
    padding: '32px',
  }

  const btnPrimary: React.CSSProperties = {
    padding: '12px 28px',
    background: 'var(--blue-primary)',
    color: 'var(--white)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '14px',
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'background 0.2s, transform 0.15s',
  }

  const btnSecondary: React.CSSProperties = {
    padding: '11px 24px',
    background: 'transparent',
    color: 'var(--text-primary)',
    border: '1.5px solid rgba(37,39,40,0.2)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '14px',
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
  }

  return (
    <div>
      {/* Progress bar */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {STEPS.map((label, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <div style={{
                  width: 32, height: 32,
                  borderRadius: '50%',
                  background: i < step ? 'var(--green)' : i === step ? 'var(--blue-primary)' : 'rgba(37,39,40,0.12)',
                  color: i <= step ? 'white' : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '13px', fontWeight: 600,
                  transition: 'background 0.2s',
                }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 500, color: i === step ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: '2px', background: i < step ? 'var(--green)' : 'rgba(37,39,40,0.10)', margin: '0 8px', marginBottom: '22px', transition: 'background 0.2s' }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Korak 1 ── */}
      {step === 0 && (
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <div style={panelBase}>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '22px', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '24px' }}>
              Ti danas
            </h2>
            <NumberInput label="Trenutna starost" value={starost} onChange={setSstarost} min={18} max={64} suffix="god." />
            <NumberInput label="Planirani odlazak u penziju" value={penzijaUzrast} onChange={setPenzijaUzrast} min={55} max={75} suffix="god." />
            {uzrastError && (
              <p style={{ fontSize: '13px', color: 'var(--red)', marginTop: '-12px', marginBottom: '16px' }}>
                Uzrast za penziju mora biti veći od trenutnih godina.
              </p>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button style={btnPrimary} disabled={uzrastError} onClick={() => setStep(1)}>
                Sledeće →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Korak 2 ── */}
      {step === 1 && (
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <div style={panelBase}>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '22px', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '24px' }}>
              Tvoja karijera
            </h2>
            <NumberInput label="Ukupni penzijski staž" value={staz} onChange={setStaz} min={1} max={45} suffix="god." />
            <div style={fieldWrap}>
              <span style={microLabel}>Prosečna mesečna bruto plata</span>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  value={plataTekst}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\./g, '').replace(/[^\d]/g, '')
                    setPlataTekst(raw === '' ? '' : Number(raw).toLocaleString('sr-RS'))
                    if (raw !== '') {
                      const v = Number(raw)
                      if (!isNaN(v) && v > 0) setPlata(v)
                    }
                  }}
                  onBlur={() => setPlataTekst(plata.toLocaleString('sr-RS'))}
                  style={{ ...inputStyle, paddingRight: '52px' }}
                />
                <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                  RSD
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Prosek Srbije: {PROSECNA_BRUTO.toLocaleString('sr-RS')} RSD
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
              <button style={btnSecondary} onClick={() => setStep(0)}>← Nazad</button>
              <button style={btnPrimary} onClick={() => setStep(2)}>Sledeće →</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Korak 3 ── */}
      {step === 2 && (
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <div style={panelBase}>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: '22px', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '8px' }}>
              Projekcija
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.5 }}>
              Ovi parametri utiču samo na projekciju u budućnosti, ne na osnovni obračun.
            </p>
            <SliderInput
              label="Godišnji rast penzija"
              value={rast} onChange={setRast}
              min={0} max={10} step={0.1} suffix="%"
              helper="Istorijski prosek usklađivanja penzija u Srbiji: oko 5–8% godišnje"
            />
            <SliderInput
              label="Prosečna inflacija"
              value={inflacija} onChange={setInflacija}
              min={0} max={15} step={0.1} suffix="%"
              helper="Prosek inflacije u Srbiji 2015-2024: oko 5,3% godišnje"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
              <button style={btnSecondary} onClick={() => setStep(1)}>← Nazad</button>
              <button style={btnPrimary} onClick={() => setStep(3)}>Vidi rezultate →</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Korak 4: Rezultati ── */}
      {step === 3 && (
        <div>
          {/* Hero */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', padding: '32px', marginBottom: '16px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Očekivana penzija
            </p>
            <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 400, color: 'var(--grey-dark)', lineHeight: 1, marginBottom: '8px' }}>
              {fmtRSD(calc.penzijaDanas)}
            </p>
            <p style={{ fontSize: '15px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              ≈ €{Math.round(calc.penzijaDanas / KURS_EUR).toLocaleString('sr-RS')}
            </p>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Procena po PIO formuli za {calc.stazPriPenzionisanju} godina staža i platu {fmtRSD(plata)}
            </p>
          </div>

          {/* 4 stat kartice */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
            <StatKartica
              label={`Nominalna za ${calc.godineDoMirovine}g.`}
              value={fmtRSD(calc.nominalna)}
              color="var(--text-primary)"
            />
            <StatKartica
              label="Realna vrednost danas"
              value={fmtRSD(calc.realna)}
              color="var(--orange)"
              bg="var(--orange-light)"
            />
            <StatKartica
              label="Zamenska stopa"
              value={`${Math.round(calc.zamenskaStopa)}%`}
              color={zamenskaColor}
              bg={zamenskaBg}
            />
            <StatKartica
              label="Staž pri penziji"
              value={`${calc.stazPriPenzionisanju} god.`}
              color="var(--blue-dark)"
            />
          </div>

          {/* Interpretacija zamenske stope */}
          <div style={{ background: zamenskaBg, borderRadius: 'var(--radius-sm)', padding: '14px 18px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '18px', lineHeight: 1.3 }}>
              {calc.zamenskaStopa >= 50 ? '✓' : calc.zamenskaStopa >= 30 ? '⚠' : '↓'}
            </span>
            <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              <strong>Zamenska stopa {Math.round(calc.zamenskaStopa)}%:</strong> {zamenskaText}
            </p>
          </div>

          {/* Grafikon */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', padding: '24px', marginBottom: '16px' }}>
            <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Kretanje penzije kroz vreme
            </p>
            <div style={{ height: '240px' }}>
              <Chart type="line" data={chartData as any} options={chartOptions as any} />
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>
              Nominalna vrednost raste, ali realna kupovna moć opada zbog inflacije od 5,3%.
            </p>
          </div>

          {/* Disclaimer + dugme */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '600px' }}>
              Rezultati su okvirna procena i ne predstavljaju zvanični obračun PIO fonda.
            </p>
            <button style={btnSecondary} onClick={() => setStep(0)}>Izmeni unos</button>
          </div>
        </div>
      )}
    </div>
  )
}
