'use client'

import type { ReactNode } from 'react'
import { Chart } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, BarController, Tooltip } from 'chart.js'
import {
  calcEyebrowStyle,
  CalculatorBandStat,
  CalculatorResultBand,
} from '@/components/calculators/CalculatorPrimitives'
import { chartPalette, createCartesianChartOptions, type ChartTooltipContext } from '@/components/calculators/chartTheme'
import { useTema } from '@/lib/tema'
import { uDinare } from '@/lib/porezi/aritmetika.ts'
import type { ObracunUkupno } from '@/lib/porezi/ukupno.ts'
import { Poruke, bojaRazlike, fmtBroj, fmtIznos, fmtProcenat, fmtRazlika } from './polja'

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController, Tooltip)

const KORAK = 100

export default function ModulUkupno({
  rez,
  nedostaje,
  akcije,
}: {
  rez: ObracunUkupno
  nedostaje: string[]
  akcije: ReactNode
}) {
  const tema = useTema()
  const pal = chartPalette(tema)
  const godisnje = rez.stavke.filter((s) => !s.jednokratno)
  const nasledstvo = rez.stavke.find((s) => s.jednokratno)

  const chartData = {
    labels: rez.stavke.map((s) =>
      s.kljuc === 'zarada' ? 'Zarada (god.)' : s.kljuc === 'imovina' ? 'Imovina (god.)' : 'Nasledstvo (jednokratno)',
    ),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Danas',
        data: rez.stavke.map((s) => Math.round(uDinare(s.danas))),
        backgroundColor: pal.contribution,
        borderRadius: 4,
      },
      {
        type: 'bar' as const,
        label: 'Hipotetički',
        data: rez.stavke.map((s) => Math.round(uDinare(s.predlog))),
        backgroundColor: pal.line,
        borderRadius: 4,
      },
    ],
  }

  const chartOptions = createCartesianChartOptions({
    tema,
    legend: false,
    yTickCallback: (v) => (Number(v) >= 1_000_000 ? `${fmtBroj(Number(v) / 1_000_000, 1)}M` : `${fmtBroj(Number(v) / 1000)}k`),
    tooltipCallbacks: {
      label: (ctx: ChartTooltipContext) => ` ${ctx.dataset.label}: ${fmtBroj(Number(ctx.raw))} RSD`,
    },
  })

  return (
    <div className="calc-joined-card" id="pp-rezultat-ukupno">
      {godisnje.length > 0 ? (
        <CalculatorResultBand
          eyebrow="Ukupna godišnja razlika (zarada i imovina)"
          figure={<span style={{ color: bojaRazlike(rez.godisnjaRazlika) }}>≈ {fmtRazlika(rez.godisnjaRazlika, 'RSD', 1, KORAK)}</span>}
          figureSize="md"
          sub="Minus znači manje poreza u hipotetičkom scenariju. Nasledstvo je jednokratno i prikazano je odvojeno."
          stats={
            <>
              <CalculatorBandStat label="Godišnje danas" vrednost={fmtIznos(rez.godisnjeDanas, 'RSD', 1, KORAK)} dot="var(--chart-contribution)" />
              <CalculatorBandStat label="Godišnje hipotetički" vrednost={fmtIznos(rez.godisnjePredlog, 'RSD', 1, KORAK)} dot="var(--brand-navy)" />
              <CalculatorBandStat
                label="Razlika u procentima"
                vrednost={fmtProcenat(rez.godisnjaRazlikaPct)}
                boja={bojaRazlike(rez.godisnjaRazlika)}
              />
              {nasledstvo ? (
                <CalculatorBandStat
                  label="Nasledstvo, jednokratno"
                  vrednost={fmtRazlika(nasledstvo.razlika, 'RSD', 1, 1000)}
                  boja={bojaRazlike(nasledstvo.razlika)}
                />
              ) : null}
            </>
          }
        />
      ) : null}
      <div className="calc-result-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Poruke poruke={nedostaje} />
        {rez.stavke.length > 0 ? (
          <>
            <div>
              <p style={{ ...calcEyebrowStyle, marginBottom: '6px' }}>Trenutni i hipotetički scenario</p>
              <div className="chart-legend" aria-hidden="true">
                <span><span className="legend-dot" style={{ background: 'var(--chart-contribution)' }} />Danas</span>
                <span><span className="legend-dot" style={{ background: 'var(--brand-navy)' }} />Hipotetički</span>
              </div>
              <div style={{ height: '260px' }}>
                <Chart
                  type="bar"
                  data={chartData}
                  options={chartOptions as never}
                  role="img"
                  aria-label="Stubičasti grafikon: porez danas i u hipotetičkom scenariju za zaradu, imovinu i nasledstvo. Isti podaci su u tabeli ispod."
                />
              </div>
            </div>
            <div className="calc-table-wrap" style={{ overflowX: 'auto', boxShadow: 'none' }}>
              <table className="calc-table pp-tabela" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ textAlign: 'left' }}>Porez</th>
                    <th scope="col" style={{ textAlign: 'right' }}>Danas</th>
                    <th scope="col" style={{ textAlign: 'right' }}>Hipotetički</th>
                    <th scope="col" style={{ textAlign: 'right' }}>Razlika</th>
                    <th scope="col" style={{ textAlign: 'right' }}>%</th>
                  </tr>
                </thead>
                <tbody>
                  {rez.stavke.map((s) => (
                    <tr key={s.kljuc}>
                      <th scope="row" style={{ textAlign: 'left', fontWeight: 500, whiteSpace: 'normal' }}>{s.naziv}</th>
                      <td data-label="Danas" style={{ textAlign: 'right' }}>{fmtIznos(s.danas, 'RSD', 1, KORAK)}</td>
                      <td data-label="Hipotetički" style={{ textAlign: 'right' }}>{fmtIznos(s.predlog, 'RSD', 1, KORAK)}</td>
                      <td data-label="Razlika" style={{ textAlign: 'right', color: bojaRazlike(s.razlika), fontWeight: 600 }}>{fmtRazlika(s.razlika, 'RSD', 1, KORAK)}</td>
                      <td data-label="%" style={{ textAlign: 'right' }}>{s.razlikaPct === null ? (s.predlog > 0 ? 'novo' : '0%') : fmtProcenat(s.razlikaPct)}</td>
                    </tr>
                  ))}
                  {godisnje.length > 0 ? (
                    <tr style={{ background: 'var(--surface-inset)' }}>
                      <th scope="row" style={{ textAlign: 'left', fontWeight: 700 }}>Ukupno godišnje</th>
                      <td data-label="Danas" style={{ textAlign: 'right', fontWeight: 700 }}>{fmtIznos(rez.godisnjeDanas, 'RSD', 1, KORAK)}</td>
                      <td data-label="Hipotetički" style={{ textAlign: 'right', fontWeight: 700 }}>{fmtIznos(rez.godisnjePredlog, 'RSD', 1, KORAK)}</td>
                      <td data-label="Razlika" style={{ textAlign: 'right', fontWeight: 700, color: bojaRazlike(rez.godisnjaRazlika) }}>{fmtRazlika(rez.godisnjaRazlika, 'RSD', 1, KORAK)}</td>
                      <td data-label="%" style={{ textAlign: 'right', fontWeight: 700 }}>{fmtProcenat(rez.godisnjaRazlikaPct)}</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.55 }}>
              Procenat se računa u odnosu na porez danas. Gde je porez danas nula, procenat nije primenljiv. Iznosi su zaokruženi na 100 RSD.
            </p>
          </>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }} className="pp-ne-stampaj">
          {akcije}
        </div>
      </div>
    </div>
  )
}
