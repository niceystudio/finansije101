'use client'

import { useState, useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  calcEyebrowStyle,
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

const microLabel = calcMicroLabelStyle
const inputStyle: React.CSSProperties = { ...calcInputStyle, boxSizing: 'border-box' as const }

function NumberInput({
  label, value, onChange, min, max, suffix,
}: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string
}) {
  return (
    <div>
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
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
        <span style={{ ...microLabel, marginBottom: 0 }}>{label}</span>
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {value.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{suffix}
        </span>
      </div>
      <input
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

export default function PenzijaKalkulator() {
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

  const chartData = {
    labels: calc.chartLabels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Nominalna penzija',
        data: calc.nominalneVrednosti,
        borderColor: '#26384d',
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
        borderColor: '#b86b3d',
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
        borderColor: '#c7b08a',
        borderDash: [3, 3],
        borderWidth: 1.5,
        pointRadius: 0,
        fill: false,
      },
    ],
  }

  const chartOptions = createCartesianChartOptions({
    legend: false,
    yMaxTicks: 5,
    yTickCallback: (v) => fmtShort(Number(v)),
    tooltipCallbacks: {
      label: (ctx: any) => ` ${ctx.dataset.label}: ${Math.round(ctx.raw).toLocaleString('sr-RS')} RSD`,
    },
  })

  return (
    <div className="calc-joined-card calc-joined-grid">
      <div className="calc-joined-inputs">
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          Tvoji podaci
        </p>

        <NumberInput label="Trenutna starost" value={starost} onChange={setSstarost} min={18} max={64} suffix="god." />

        <div>
          <NumberInput label="Planirani odlazak u penziju" value={penzijaUzrast} onChange={setPenzijaUzrast} min={55} max={75} suffix="god." />
          {uzrastError && (
            <p style={{ fontSize: '13px', color: 'var(--red)', marginTop: '6px' }}>
              Uzrast za penziju mora biti veći od trenutnih godina.
            </p>
          )}
        </div>

        <NumberInput label="Ukupni penzijski staž" value={staz} onChange={setStaz} min={1} max={45} suffix="god." />

        <div>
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

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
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
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="calc-result-band">
          <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Očekivana penzija</p>
          <p
            style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 'clamp(34px, 4.5vw, 52px)',
              fontWeight: 400,
              color: 'var(--text-primary)',
              lineHeight: 1.05,
              margin: '8px 0 0',
            }}
          >
            {fmtRSD(calc.penzijaDanas)}
          </p>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '6px 0 0' }}>
            ≈ €{Math.round(calc.penzijaDanas / KURS_EUR).toLocaleString('sr-RS')}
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
            <BandStat
              label={`Nominalna za ${calc.godineDoMirovine}g.`}
              vrednost={fmtRSD(calc.nominalna)}
              dot="#26384d"
            />
            <BandStat
              label="Realna vrednost danas"
              vrednost={fmtRSD(calc.realna)}
              boja="var(--warning)"
              dot="#b86b3d"
            />
            <BandStat
              label="Zamenska stopa"
              vrednost={`${Math.round(calc.zamenskaStopa)}%`}
              boja={zamenskaColor}
              dot="#c7b08a"
            />
          </div>

          <p
            style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              lineHeight: 1.55,
              margin: '12px 0 0',
            }}
          >
            Procena po PIO formuli za {calc.stazPriPenzionisanju} godina staža i platu {fmtRSD(plata)}
          </p>
        </div>

        <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.55, margin: '0 0 16px' }}>
            <strong style={{ color: zamenskaColor, fontWeight: 600 }}>
              Zamenska stopa {Math.round(calc.zamenskaStopa)}%:
            </strong>{' '}
            {zamenskaText}
          </p>

          <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Kretanje penzije kroz vreme</p>

          <div className="chart-legend" aria-hidden="true">
            <span>
              <span className="legend-dot" style={{ background: '#26384d' }} />
              Nominalna penzija
            </span>
            <span>
              <span className="legend-dot legend-dot--line" />
              Realna penzija
            </span>
            <span>
              <span className="legend-dot" style={{ background: '#c7b08a' }} />
              Prosek Srbije
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <div style={{ height: '240px', minWidth: '300px' }}>
              <Chart type="line" data={chartData as any} options={chartOptions as any} />
            </div>
          </div>

          <p
            style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              marginTop: '10px',
              lineHeight: 1.55,
            }}
          >
            Nominalna vrednost raste, ali realna kupovna moć opada zbog inflacije od 5,3%.
          </p>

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
  )
}
