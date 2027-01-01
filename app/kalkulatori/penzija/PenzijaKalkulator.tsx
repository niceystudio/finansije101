'use client'

import { useState, useMemo, useId } from 'react'
import Link from 'next/link'
import { Chart } from 'react-chartjs-2'
import IzborPola from '@/components/calculators/IzborPola'
import { useDanas } from '@/lib/danas'
import { godine, mesecaRec } from '@/lib/godine'
import {
  obracunaj,
  najranijiUzrast,
  procitajIznos,
  ogranici,
  PROSECNA_BRUTO,
  NAJNIZA_PENZIJA,
  MIN_OSNOVICA,
  MAX_KOEFICIJENT,
  MIN_STAZ,
  granicaMeseci,
  type Pol,
} from '@/lib/penzija/obracun'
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

// Srednji kurs NBS na dan 4.12.2026. Statična vrednost: proveriti pri svakom izdanju.
const KURS_EUR = 117.65
// Koliko godina posle odlaska u penziju prikazuje grafikon.
const GODINE_U_PENZIJI = 20
// Granice za ručni unos plate. Iznad 3,8 proseka plata više ne povećava penziju.
const PLATA_MIN = 10_000
const PLATA_MAX = 1_500_000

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
  label, value, onChange, min, max, suffix, describedBy,
}: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string
  describedBy?: string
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
  function potvrdi() {
    const v = Number(tekst)
    const ok = tekst === '' || isNaN(v) ? value : Math.min(Math.max(Math.round(v), min), max)
    onChange(ok)
    setTekst(String(ok))
  }
  return (
    <div>
      <label htmlFor={id} style={microLabel}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          aria-describedby={describedBy}
          min={min}
          max={max}
          value={tekst}
          onChange={(e) => {
            setTekst(e.target.value)
            const v = Number(e.target.value)
            if (e.target.value !== '' && Number.isInteger(v) && v >= min && v <= max) onChange(v)
          }}
          onBlur={potvrdi}
          onKeyDown={(e) => {
            if (e.key === 'Enter') potvrdi()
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
  const uzrastHintId = useId()
  const godinaDanas = useDanas().g
  const [pol, setPol] = useState<Pol>('zena')
  const [starost, setStarost] = useState(35)
  const [penzijaUzrast, setPenzijaUzrast] = useState(65)

  const [staz, setStaz] = useState(15)
  const [plata, setPlata] = useState(100_000)
  // Tekst plate dok se kuca; null znači da se prikazuje formatirana vrednost.
  // Ne formatira se pri svakom otkucaju da kursor ne bi skakao na kraj.
  const [plataTekst, setPlataTekst] = useState<string | null>(null)

  const [rast, setRast] = useState(5)
  const [inflacija, setInflacija] = useState(4.4)

  const uzrastError = penzijaUzrast < starost
  // Staž ne može biti duži od godina provedenih u radu (najranije od 15. godine).
  const stazError = staz > Math.max(0, starost - 15)
  const unosNeispravan = uzrastError || stazError

  const calc = useMemo(
    () => obracunaj({ pol, godinaDanas, starost, penzijaUzrast, staz, plata, rast, inflacija, godineUPenziji: GODINE_U_PENZIJI }),
    [pol, godinaDanas, starost, penzijaUzrast, staz, plata, rast, inflacija]
  )
  const imaPravo = calc.uslov.vrsta !== 'nema'
  const najranije = imaPravo ? null : najranijiUzrast(starost, staz, penzijaUzrast, pol, godinaDanas)
  // Starosna granica u godini planiranog odlaska, npr. "64 godine i 4 meseca".
  const granica = granicaMeseci(pol, godinaDanas + calc.godineDoPenzije)
  const granicaTekst = granica % 12 === 0
    ? godine(granica / 12)
    : `${godine(Math.floor(granica / 12))} i ${granica % 12} ${mesecaRec(granica % 12)}`
  // Granica pada između dva rođendana (npr. 64 i 2 meseca), a staža ima dovoljno.
  const granicaUTokuGodine =
    penzijaUzrast === Math.floor(granica / 12) && granica % 12 !== 0 && calc.stazUkupno >= MIN_STAZ

  function potvrdiPlatu() {
    if (plataTekst === null) return
    const v = procitajIznos(plataTekst)
    if (v !== null) setPlata(ogranici(v, PLATA_MIN, PLATA_MAX))
    setPlataTekst(null)
  }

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

  const chartLabels = calc.nominalne.map((_, i) => `${penzijaUzrast + i}`)
  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Nominalna penzija',
        data: calc.nominalne.map(Math.round),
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
        data: calc.realne.map(Math.round),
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
        data: calc.prosek.map(Math.round),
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

  const krajUzrast = penzijaUzrast + GODINE_U_PENZIJI

  let footnote: React.ReactNode
  if (!imaPravo) {
    footnote = (
      <>
        Sa {godine(penzijaUzrast, 'instr')} i {godine(calc.stazUkupno, 'instr')} staža ne ispunjavaš uslov za penziju.
        {granicaUTokuGodine && <> Granica je {granicaTekst}, a ovde se računa sa punim godinama.</>}
        {najranije !== null
          ? <> Ako radiš bez prekida, pravo stičeš sa {godine(najranije, 'instr')}.</>
          : <> Za starosnu penziju potrebno je {granicaTekst} i najmanje {MIN_STAZ} godina staža.</>}
      </>
    )
  } else if (calc.uslov.vrsta === 'prevremena') {
    footnote = (
      <>
        Prevremena penzija: odlazak {calc.uslov.meseciRanije} {mesecaRec(calc.uslov.meseciRanije)} pre starosne granice ({granicaTekst}) trajno
        umanjuje penziju za {fmtProcenat(calc.uslov.umanjenje * 100)} (bez umanjenja bi bila {fmtRSD(calc.poFormuli)}).
        {calc.primenjenaNajniza && <> Primenjen je najniži iznos penzije.</>}
      </>
    )
  } else if (calc.primenjenaNajniza) {
    footnote = (
      <>
        Po formuli bi penzija bila {fmtRSD(calc.poFormuli * (1 - calc.uslov.umanjenje))}, pa se isplaćuje
        najniži iznos penzije od {fmtRSD(NAJNIZA_PENZIJA)}.
      </>
    )
  } else {
    footnote = <>Procena po PIO formuli za {godine(calc.stazObracun)} staža i platu {fmtRSD(plata)}</>
  }

  return (
    <div className="calc-joined-card calc-joined-grid">
      <div className="calc-joined-inputs">
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          Tvoji podaci
        </p>

        <IzborPola value={pol} onChange={setPol} />

        <NumberInput label="Trenutna starost" value={starost} onChange={setStarost} min={18} max={75} suffix="god." />

        <div>
          <NumberInput
            label="Planirani odlazak u penziju"
            value={penzijaUzrast} onChange={setPenzijaUzrast}
            min={55} max={75} suffix="god."
            describedBy={uzrastHintId}
          />
          <p role="alert" style={{ fontSize: '13px', color: 'var(--danger)', marginTop: uzrastError ? '6px' : 0 }}>
            {uzrastError ? 'Uzrast za penziju ne može biti manji od trenutnih godina.' : ''}
          </p>
          <p id={uzrastHintId} style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
            Za odlazak te godine granica je {granicaTekst}, uz najmanje {MIN_STAZ} godina staža. Ranije
            (od 60 godina, uz 40 godina staža) penzija se trajno umanjuje.{' '}
            <Link href="/kalkulatori/kada-u-penziju/">Izračunaj tačan datum</Link>
          </p>
        </div>

        <div>
          <NumberInput label="Dosadašnji penzijski staž" value={staz} onChange={setStaz} min={0} max={45} suffix="god." />
          <p role="alert" style={{ fontSize: '13px', color: 'var(--danger)', marginTop: stazError ? '6px' : 0 }}>
            {stazError ? 'Staž je duži od godina rada od 15. godine. Proveri unos.' : ''}
          </p>
          {!uzrastError && (
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
              {calc.godineDoPenzije === 0
                ? 'Za odlazak ove godine računa se samo dosadašnji staž (u obračun ulazi najviše 45).'
                : `Do penzije dodajemo još ${calc.godineDoPenzije} god. staža, uz rad bez prekida (u obračun ulazi najviše 45).`}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={plataId} style={microLabel}>Prosečna mesečna bruto plata</label>
          <div style={{ position: 'relative' }}>
            <input
              id={plataId}
              aria-describedby={`${plataId}-hint`}
              type="text"
              inputMode="numeric"
              value={plataTekst ?? plata.toLocaleString('sr-RS')}
              onChange={(e) => {
                const tekst = e.target.value
                setPlataTekst(tekst)
                // Rezultat se osvežava dok se kuca, ali samo za platu u dozvoljenom opsegu.
                const v = procitajIznos(tekst)
                if (v !== null && v >= PLATA_MIN && v <= PLATA_MAX) setPlata(v)
              }}
              onBlur={potvrdiPlatu}
              onKeyDown={(e) => {
                if (e.key === 'Enter') potvrdiPlatu()
              }}
              style={{ ...inputStyle, paddingRight: '52px' }}
            />
            <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
              RSD
            </span>
          </div>
          <p id={`${plataId}-hint`} style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
            Prosek Srbije: {PROSECNA_BRUTO.toLocaleString('sr-RS')} RSD. Unos od {PLATA_MIN.toLocaleString('sr-RS')} do {PLATA_MAX.toLocaleString('sr-RS')} RSD.
            {calc.naMinOsnovicu && <> Doprinosi se plaćaju najmanje na {fmtRSD(MIN_OSNOVICA)}, pa se penzija računa od tog iznosa.</>}
            {calc.iznadMaxKoeficijenta && <> Plata iznad {fmtRSD(MAX_KOEFICIJENT * PROSECNA_BRUTO)} (3,8 proseka) ne povećava penziju.</>}
          </p>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
          Ovi parametri utiču samo na projekciju posle odlaska u penziju, ne na osnovni obračun.
        </p>

        <SliderInput
          label="Godišnje usklađivanje penzija"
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

      <div
        style={{ display: 'flex', flexDirection: 'column', opacity: unosNeispravan ? 0.4 : 1, transition: 'opacity 0.2s' }}
        aria-hidden={unosNeispravan || undefined}
      >
        <CalculatorResultBand
          eyebrow="Očekivana penzija, u današnjem novcu"
          figure={imaPravo ? fmtRSD(calc.penzija) : 'Nema uslova'}
          sub={imaPravo ? <>≈ €{Math.round(calc.penzija / KURS_EUR).toLocaleString('sr-RS')}</> : undefined}
          stats={
            imaPravo ? (
              <>
                <CalculatorBandStat
                  label={calc.godineDoPenzije === 0 ? 'Nominalno ove godine' : `Nominalno za ${godine(calc.godineDoPenzije, 'akuz')}`}
                  vrednost={fmtRSD(calc.nominalnaNaOdlasku)}
                  dot="var(--brand-navy)"
                />
                <CalculatorBandStat
                  label={`Realno sa ${krajUzrast} god.`}
                  vrednost={fmtRSD(calc.realnaNaKraju)}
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
            ) : undefined
          }
          footnote={footnote}
        />

        <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {!imaPravo && (
            <div style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.55, margin: '0 0 16px' }}>
              <p style={{ margin: '0 0 12px' }}>
                Pre starosne granice u penziju se može sa najmanje 60 godina i 40 godina staža (uz trajno
                umanjenje), ili sa 45 godina staža u bilo kojim godinama.
              </p>
              {najranije !== null && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setPenzijaUzrast(najranije)}
                >
                  Izračunaj za odlazak sa {godine(najranije, 'instr')}
                </button>
              )}
            </div>
          )}
          {imaPravo && (
            <>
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

              <div className="penzija-grafikon">
                <div>
                  <Chart type="line" data={chartData as ChartData<'line'>} options={chartOptions as ChartOptions<'line'>} />
                </div>
              </div>

              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  marginTop: '10px',
                  marginBottom: '16px',
                  lineHeight: 1.55,
                }}
              >
                Grafikon prikazuje penziju od {penzijaUzrast}. do {krajUzrast}. godine života. Do odlaska u penziju
                iznosi prate inflaciju od {fmtProcenat(inflacija)} godišnje, a posle toga penzija se usklađuje
                za {fmtProcenat(rast)} godišnje. Realna penzija je izražena u današnjim cenama.{' '}
                {realnoOpada
                  ? 'Pošto usklađivanje zaostaje za inflacijom, realna kupovna moć penzije opada.'
                  : realnoRaste
                  ? 'Pošto je usklađivanje iznad inflacije, realna kupovna moć penzije raste.'
                  : 'Usklađivanje prati inflaciju, pa realna kupovna moć ostaje ista.'}
              </p>
            </>
          )}

          <CalculatorDisclaimer>
            Rezultati su okvirna procena i ne predstavljaju finansijski savet. Ovo nije zvaničan
            obračun PIO fonda. Pretpostavka je da vrednost opšteg boda i najniža penzija do tvog
            odlaska u penziju prate inflaciju. Računa se sa punim godinama života.
          </CalculatorDisclaimer>
        </div>
      </div>
    </div>
  )
}
