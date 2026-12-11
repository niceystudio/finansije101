'use client'

import { useState, useMemo, useId } from 'react'
import { Chart } from 'react-chartjs-2'
import { godine } from '@/lib/godine'
import {
  calcEyebrowStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  getRangeStyle,
  CalculatorBandStat,
  CalculatorResultBand,
  CalculatorDisclaimer,
} from '@/components/calculators/CalculatorPrimitives'
import { chartPalette, createCartesianChartOptions, type ChartTooltipContext } from '@/components/calculators/chartTheme'
import { useTema } from '@/lib/tema'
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

// Prosečna bruto zarada TEKUĆE godine (RZS, januar–septembar 2026 = 164.714 RSD).
// Korisnik unosi današnju platu, pa se deli prosekom iste godine (tako radi i PIO).
// NE koristiti decembarsku zaradu: decembar je zbog bonusa najviši mesec u godini
// i precenjuje prosek, čime se svima potceni lični koeficijent.
// Ažurirati kad RZS objavi prosek za celu godinu (februar/mart).
const PROSECNA_BRUTO = 164_714
// Vrednost opšteg boda od 1.12.2026, posle usklađivanja od 7,5% (prethodno 1.674,67).
// Provera: 3,8 (maks. lični koeficijent) × 45 (maks. staž) × 1.800,27 = 307.846 RSD,
// što je zakonski maksimum penzije. PIO usklađuje bod svakog decembra.
const VREDNOST_BODA = 1_800.27
// Prosečna penzija, PIO fond, posle usklađivanja od decembra 2026.
const PROSECNA_PENZIJA = 61_101
// Srednji kurs NBS na dan 4.12.2026. Statična vrednost: proveriti pri svakom izdanju.
const KURS_EUR = 117.65
// Minimalni staž za starosnu penziju.
const MIN_STAZ = 15
// Koliko godina posle odlaska u penziju prikazuje grafikon.
const GODINE_U_PENZIJI = 20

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
  // Tekst se čuva odvojeno da bi korisnik mogao slobodno da obriše i otkuca broj.
  // Vrednost se ograničava na min/max tek kad polje izgubi fokus.
  const [tekst, setTekst] = useState(String(value))
  const [prethodna, setPrethodna] = useState(value)
  if (value !== prethodna) {
    setPrethodna(value)
    setTekst(String(value))
  }
  return (
    <div>
      <label htmlFor={id} style={microLabel}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={tekst}
          onChange={(e) => {
            setTekst(e.target.value)
            const v = Number(e.target.value)
            if (e.target.value !== '' && !isNaN(v) && v >= min && v <= max) onChange(v)
          }}
          onBlur={() => {
            const v = Number(tekst)
            const ok = tekst === '' || isNaN(v) ? value : Math.min(Math.max(Math.round(v), min), max)
            onChange(ok)
            setTekst(String(ok))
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
  const tema = useTema()
  const pal = chartPalette(tema)
  const plataId = useId()
  const [starost, setStarost] = useState(35)
  const [penzijaUzrast, setPenzijaUzrast] = useState(65)

  const [staz, setStaz] = useState(15)
  const [plata, setPlata] = useState(100_000)
  const [plataTekst, setPlataTekst] = useState('100.000')

  const [rast, setRast] = useState(5)
  const [inflacija, setInflacija] = useState(4.4)

  const uzrastError = penzijaUzrast <= starost
  // Staž ne može biti duži od godina provedenih u radu (najranije od 15. godine).
  const stazError = staz > Math.max(0, starost - 15)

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

    // Grafikon prati penziju od odlaska u penziju narednih 20 godina.
    // Realna vrednost je u današnjim cenama, a prosečna penzija raste istom stopom usklađivanja.
    const n = GODINE_U_PENZIJI + 1
    const chartLabels = Array.from({ length: n }, (_, i) => `${penzijaUzrast + i}`)
    const nominalneVrednosti = Array.from({ length: n }, (_, i) =>
      Math.round(nominalna * Math.pow(1 + rast / 100, i))
    )
    const realneVrednosti = Array.from({ length: n }, (_, i) =>
      Math.round(nominalneVrednosti[i] / Math.pow(1 + inflacija / 100, godineDoMirovine + i))
    )
    const prosekVrednosti = Array.from({ length: n }, (_, i) =>
      Math.round(PROSECNA_PENZIJA * Math.pow(1 + rast / 100, godineDoMirovine + i))
    )

    return { godineDoMirovine, stazPriPenzionisanju, licniBod, penzijaDanas, nominalna, realna, netoPlata, zamenskaStopa, chartLabels, nominalneVrednosti, realneVrednosti, prosekVrednosti }
  }, [starost, penzijaUzrast, staz, plata, rast, inflacija])

  const realnoOpada = rast < inflacija
  const realnoRaste = rast > inflacija

  const zamenskaColor =
    calc.zamenskaStopa >= 50 ? 'var(--success-text)' :
    calc.zamenskaStopa >= 30 ? 'var(--warning-text)' : 'var(--danger-text)'

  const zamenskaText =
    calc.zamenskaStopa >= 50
      ? 'Relativno dobra pozicija. Penzija pokriva više od polovine sadašnje neto zarade.'
      : calc.zamenskaStopa >= 30
      ? 'Srednja zona. Razmisli o dodatnoj privatnoj štednji.'
      : 'Niska zamenska stopa. Bez dodatne štednje ili investiranja, standard života će značajno pasti.'

  const chartData = {
    labels: calc.chartLabels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Nominalna penzija',
        data: calc.nominalneVrednosti,
        borderColor: pal.line,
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
        borderColor: pal.inflation,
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
        data: calc.prosekVrednosti,
        borderColor: pal.contribution,
        borderDash: [3, 3],
        borderWidth: 1.5,
        pointRadius: 0,
        fill: false,
      },
    ],
  }

  const chartOptions = createCartesianChartOptions({
    tema,
    legend: false,
    yMaxTicks: 5,
    yTickCallback: (v) => fmtShort(Number(v)),
    tooltipCallbacks: {
      title: (items: ChartTooltipContext[]) => `Sa ${items[0]?.label} godina`,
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

        <div>
          <NumberInput label="Dosadašnji penzijski staž" value={staz} onChange={setStaz} min={0} max={45} suffix="god." />
          <p role="alert" style={{ fontSize: '13px', color: 'var(--danger)', marginTop: stazError ? '6px' : 0 }}>
            {stazError ? 'Staž je duži od godina rada od 15. godine. Proveri unos.' : ''}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            Do penzije dodajemo još {calc.godineDoMirovine} god. staža (ukupno najviše 45).
          </p>
        </div>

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
          helper="Penzije se usklađuju svakog decembra (2026: 7,5%). Dugoročno prate inflaciju i deo rasta zarada."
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
                label={`Nominalna za ${godine(calc.godineDoMirovine, 'akuz')}`}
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
          footnote={
            calc.stazPriPenzionisanju < MIN_STAZ
              ? <>Za starosnu penziju potrebno je najmanje {MIN_STAZ} godina staža, a ovde ih je {calc.stazPriPenzionisanju}.</>
              : <>Procena po PIO formuli za {godine(calc.stazPriPenzionisanju)} staža i platu {fmtRSD(plata)}</>
          }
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

          <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Penzija posle odlaska u penziju</p>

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
            Grafikon prikazuje penziju od {penzijaUzrast}. do {penzijaUzrast + GODINE_U_PENZIJI}. godine života,
            uz usklađivanje penzija od {fmtProcenat(rast)} i inflaciju od {fmtProcenat(inflacija)} godišnje.
            Realna penzija je izražena u današnjim cenama.{' '}
            {realnoOpada
              ? 'Pošto usklađivanje zaostaje za inflacijom, realna kupovna moć penzije opada.'
              : realnoRaste
              ? 'Pošto je usklađivanje iznad inflacije, realna kupovna moć penzije raste.'
              : 'Usklađivanje prati inflaciju, pa realna kupovna moć ostaje ista.'}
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
