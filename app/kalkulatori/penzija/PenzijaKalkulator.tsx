'use client'

import { useId, useState, useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  CalculatorStatCard,
  calcFieldWrapStyle,
  calcHeroPanelStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  getRangeStyle,
} from '@/components/calculators/CalculatorPrimitives'
import { createCartesianChartOptions, CHART_LINE, type ChartTooltipContext } from '@/components/calculators/chartTheme'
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
import type { ChartData, ChartOptions } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, LineController, Tooltip, Legend)

// Prosek CELE 2025. godine (RZS, prosek 12 meseci = 151.093 RSD).
// NE koristiti decembarsku zaradu: decembar je zbog bonusa najviši mesec u godini
// (2025: 169.921) i precenjuje prosek za ~12,5%, čime se svima potceni lični koeficijent.
// PIO lični koeficijent se ionako računa prema GODIŠNJEM proseku, ne prema jednom mesecu.
const PROSECNA_BRUTO = 151_093
// Vrednost opšteg boda od januara 2026, posle usklađivanja od 12,2% u decembru 2025.
// Provera: 3,8 (maks. lični koeficijent) × 45 (maks. staž) × 1.674,67 = 286.368,57 RSD,
// što je tačno zakonski maksimum penzije.
const VREDNOST_BODA = 1_674.67
// Prosečna penzija, PIO fond, april 2026.
const PROSECNA_PENZIJA = 56_848
// Srednji kurs NBS na dan 21.08.2026. Statična vrednost: proveriti pri svakom izdanju.
const KURS_EUR = 117.37

// Neto zarada se ne dobija množenjem fiksnim faktorom: porez se plaća samo na
// deo iznad neoporezivog iznosa, pa odnos neto/bruto raste kako plata pada.
// Doprinosi na teret zaposlenog: PIO 14% + zdravstvo 5,15% + nezaposlenost 0,75%.
const DOPRINOSI_STOPA = 0.199
const POREZ_STOPA = 0.1
// Neoporezivi iznos zarade za 2026. (od 1.1.2026, prethodno 28.423).
const NEOPOREZIVI_IZNOS = 34_221

// Pojednostavljenje: ne modelira se minimalna osnovica doprinosa (51.297 RSD za 2026),
// koja utiče samo na zarade ispod tog nivoa.
function netoOdBruto(bruto: number): number {
  if (bruto <= 0) return 0
  const doprinosi = bruto * DOPRINOSI_STOPA
  const poreskaOsnovica = Math.max(0, bruto - NEOPOREZIVI_IZNOS)
  return Math.max(0, bruto - doprinosi - poreskaOsnovica * POREZ_STOPA)
}

function fmtRSD(n: number): string {
  return Math.round(n).toLocaleString('sr-RS') + ' RSD'
}

function fmtProcenat(n: number): string {
  return n.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'
}

function fmtShort(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace('.', ',') + 'M RSD'
  if (n >= 1_000) return Math.round(n / 1_000) + 'k RSD'
  return Math.round(n) + ' RSD'
}

const microLabel = calcMicroLabelStyle
const inputStyle: React.CSSProperties = { ...calcInputStyle, boxSizing: 'border-box' as const }
const fieldWrap: React.CSSProperties = calcFieldWrapStyle

const STEPS = ['Ti danas', 'Tvoja karijera', 'Projekcija', 'Rezultati']

function NumberInput({
  label, value, onChange, min, max, suffix,
}: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string
}) {
  const id = useId()
  return (
    <div style={fieldWrap}>
      <label htmlFor={id} style={microLabel}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          id={id}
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
  const id = useId()
  return (
    <div style={fieldWrap}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
        <label htmlFor={id} style={{ ...microLabel, marginBottom: 0 }}>{label}</label>
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {value.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{suffix}
        </span>
      </div>
      <input
        id={id}
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-slider"
        style={{ ...getRangeStyle(value, min, max), width: '100%', marginBottom: '6px' }}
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
    <CalculatorStatCard label={label} value={value} color={color} background={bg} valueSize="20px" />
  )
}

export default function PenzijaKalkulator() {
  const [step, setStep] = useState(0)
  const plataId = useId()

  const [starost, setStarost] = useState(35)
  const [penzijaUzrast, setPenzijaUzrast] = useState(65)

  const [staz, setStaz] = useState(15)
  const [plata, setPlata] = useState(100_000)
  const [plataTekst, setPlataTekst] = useState('100.000')

  const [rast, setRast] = useState(3)
  const [inflacija, setInflacija] = useState(4.4)

  const uzrastError = penzijaUzrast <= starost

  const calc = useMemo(() => {
    const godineDoMirovine = Math.max(0, penzijaUzrast - starost)
    const stazPriPenzionisanju = Math.min(staz + godineDoMirovine, 45)
    // Član 78 Zakona o PIO: lični koeficijent u obračunu penzije najviše 3,8.
    const licniBod = Math.min(plata / PROSECNA_BRUTO, 3.8)
    const ukupniBodovi = licniBod * stazPriPenzionisanju
    const penzijaDanas = ukupniBodovi * VREDNOST_BODA
    const nominalna = penzijaDanas * Math.pow(1 + rast / 100, godineDoMirovine)
    const realna = nominalna / Math.pow(1 + inflacija / 100, godineDoMirovine)
    const netoPlata = netoOdBruto(plata)
    const zamenskaStopa = netoPlata > 0 ? (penzijaDanas / netoPlata) * 100 : 0

    const chartLabels = Array.from({ length: 21 }, (_, i) => `+${i}g`)
    const nominalneVrednosti = Array.from({ length: 21 }, (_, i) =>
      Math.round(penzijaDanas * Math.pow(1 + rast / 100, i))
    )
    const realneVrednosti = Array.from({ length: 21 }, (_, i) =>
      Math.round(nominalneVrednosti[i] / Math.pow(1 + inflacija / 100, i))
    )

    return { godineDoMirovine, stazPriPenzionisanju, licniBod, penzijaDanas, nominalna, realna, netoPlata, zamenskaStopa, chartLabels, nominalneVrednosti, realneVrednosti }
  }, [starost, penzijaUzrast, staz, plata, rast, inflacija])

  const zamenskaColor =
    calc.zamenskaStopa >= 50 ? 'var(--green)' :
    calc.zamenskaStopa >= 30 ? 'var(--orange)' : 'var(--red)'

  const zamenskaText =
    calc.zamenskaStopa >= 50
      ? 'Relativno dobra pozicija. Penzija pokriva više od polovine sadašnje neto zarade.'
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
        borderColor: CHART_LINE,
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

  const chartOptions = createCartesianChartOptions({
    yMaxTicks: 5,
    yTickCallback: (v) => fmtShort(Number(v)),
    tooltipCallbacks: {
      label: (ctx: ChartTooltipContext) => ` ${ctx.dataset.label}: ${Math.round(Number(ctx.raw)).toLocaleString("sr-RS")} RSD`,
    },
  })

  const panelBase: React.CSSProperties = { ...calcHeroPanelStyle, padding: '32px' }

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
            <NumberInput label="Trenutna starost" value={starost} onChange={setStarost} min={18} max={64} suffix="god." />
            <NumberInput label="Planirani odlazak u penziju" value={penzijaUzrast} onChange={setPenzijaUzrast} min={55} max={75} suffix="god." />
            <p role="alert" style={{ fontSize: '13px', color: 'var(--danger)', marginTop: '-12px', marginBottom: uzrastError ? '16px' : 0 }}>
              {uzrastError ? 'Uzrast za penziju mora biti veći od trenutnih godina.' : ''}
            </p>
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
              <label htmlFor={plataId} style={microLabel}>Prosečna mesečna bruto plata</label>
              <div style={{ position: 'relative' }}>
                <input
                  id={plataId}
                  aria-describedby={`${plataId}-hint`}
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
              <p id={`${plataId}-hint`} style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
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
              helper="Prosek inflacije u Srbiji 2015-2024: oko 4,4% godišnje"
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
          <div className="calc-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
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
              label="Zamenska stopa (neto)"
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
              <strong>Zamenska stopa {Math.round(calc.zamenskaStopa)}%:</strong> {zamenskaText}{' '}
              <span style={{ color: 'var(--text-secondary)' }}>
                Računato u odnosu na procenjenu neto platu od {fmtRSD(calc.netoPlata)} (bruto {fmtRSD(plata)}).
              </span>
            </p>
          </div>

          {/* Grafikon */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', padding: '24px', marginBottom: '16px' }}>
            <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Kretanje penzije kroz vreme
            </p>
            <div style={{ height: '240px' }}>
              <Chart type="line" data={chartData as ChartData<'line'>} options={chartOptions as ChartOptions<'line'>} />
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>
              Projekcija koristi rast penzija od {fmtProcenat(rast)} i inflaciju od {fmtProcenat(inflacija)}.
              Nominalna vrednost raste, ali realna kupovna moć opada.
            </p>
          </div>

          {/* Disclaimer + dugme */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '600px' }}>
              Rezultati su okvirna procena i ne predstavljaju finansijski savet. Ovo nije zvaničan obračun PIO fonda.
            </p>
            <button style={btnSecondary} onClick={() => setStep(0)}>Izmeni unos</button>
          </div>
        </div>
      )}
    </div>
  )
}
