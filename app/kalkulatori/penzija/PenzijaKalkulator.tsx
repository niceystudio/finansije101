'use client'

import { useState, useMemo, useId } from 'react'
import { useCalculatorTracking } from '@/components/calculators/useCalculatorTracking'
import { Chart } from 'react-chartjs-2'
import {
  calcEyebrowStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  getRangeStyle,
  CalculatorBandStat,
  CalculatorResultBand,
  CalculatorDisclaimer,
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
} from 'chart.js'
import type { ChartData, ChartOptions } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, LineController, Tooltip)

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

function NumberInput({
  label, value, onChange, min, max, suffix,
}: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string
}) {
  const id = useId()
  return (
    <div>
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
    <div>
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

export default function PenzijaKalkulator() {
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

  useCalculatorTracking('penzija', {
    starost,
    penzija_uzrast: penzijaUzrast,
    staz,
    plata,
    penzija_danas: Math.round(calc.penzijaDanas),
    zamenska_stopa: Math.round(calc.zamenskaStopa),
  })

  const zamenskaColor =
    calc.zamenskaStopa >= 50 ? 'var(--success-text)' :
    calc.zamenskaStopa >= 30 ? 'var(--warning-text)' : 'var(--danger-text)'

  const zamenskaText =
    calc.zamenskaStopa >= 50
      ? 'Relativno dobra pozicija. Penzija pokriva više od polovine sadašnje neto zarade.'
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
      label: (ctx: ChartTooltipContext) => ` ${ctx.dataset.label}: ${Math.round(Number(ctx.raw)).toLocaleString("sr-RS")} RSD`,
    },
  })

  return (
    <div className="calc-joined-card calc-joined-grid">
      <div className="calc-joined-inputs">
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          Tvoji podaci
        </p>

        <NumberInput label="Trenutna starost" value={starost} onChange={setStarost} min={18} max={64} suffix="god." />

        <div>
          <NumberInput label="Planirani odlazak u penziju" value={penzijaUzrast} onChange={setPenzijaUzrast} min={55} max={75} suffix="god." />
          <p role="alert" style={{ fontSize: '13px', color: 'var(--danger)', marginTop: uzrastError ? '6px' : 0 }}>
            {uzrastError ? 'Uzrast za penziju mora biti veći od trenutnih godina.' : ''}
          </p>
        </div>

        <NumberInput label="Ukupni penzijski staž" value={staz} onChange={setStaz} min={1} max={45} suffix="god." />

        <div>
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
          helper="Prosek inflacije u Srbiji 2015-2024: oko 4,4% godišnje"
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <CalculatorResultBand
          eyebrow="Očekivana penzija"
          figure={fmtRSD(calc.penzijaDanas)}
          sub={<>≈ €{Math.round(calc.penzijaDanas / KURS_EUR).toLocaleString('sr-RS')}</>}
          stats={
            <>
              <CalculatorBandStat
                label={`Nominalna za ${calc.godineDoMirovine}g.`}
                vrednost={fmtRSD(calc.nominalna)}
                dot="var(--brand-navy)"
              />
              <CalculatorBandStat
                label="Realna vrednost danas"
                vrednost={fmtRSD(calc.realna)}
                boja="var(--warning-text)"
                dot="var(--chart-inflation)"
              />
              <CalculatorBandStat
                label="Zamenska stopa (neto)"
                vrednost={`${Math.round(calc.zamenskaStopa)}%`}
                boja={zamenskaColor}
                dot="var(--chart-contribution)"
              />
            </>
          }
          footnote={<>Procena po PIO formuli za {calc.stazPriPenzionisanju} godina staža i platu {fmtRSD(plata)}</>}
        />

        <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.55, margin: '0 0 16px' }}>
            <strong style={{ color: zamenskaColor, fontWeight: 600 }}>
              Zamenska stopa {Math.round(calc.zamenskaStopa)}%:
            </strong>{' '}
            {zamenskaText}{' '}
            <span style={{ color: 'var(--text-secondary)' }}>
              Računato u odnosu na procenjenu neto platu od {fmtRSD(calc.netoPlata)} (bruto {fmtRSD(plata)}).
            </span>
          </p>

          <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Kretanje penzije kroz vreme</p>

          <div className="chart-legend" aria-hidden="true">
            <span>
              <span className="legend-dot" style={{ background: 'var(--brand-navy)' }} />
              Nominalna penzija
            </span>
            <span>
              <span className="legend-dot legend-dot--line" />
              Realna penzija
            </span>
            <span>
              <span className="legend-dot" style={{ background: 'var(--chart-contribution)' }} />
              Prosek Srbije
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <div style={{ height: '240px', minWidth: '300px' }}>
              <Chart type="line" data={chartData as ChartData<'line'>} options={chartOptions as ChartOptions<'line'>} />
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
            Projekcija koristi rast penzija od {fmtProcenat(rast)} i inflaciju od {fmtProcenat(inflacija)}.
            Nominalna vrednost raste, ali realna kupovna moć opada.
          </p>

          <CalculatorDisclaimer>
            Rezultati su okvirna procena i ne predstavljaju finansijski savet. Ovo nije zvaničan
            obračun PIO fonda.
          </CalculatorDisclaimer>
        </div>
      </div>
    </div>
  )
}
