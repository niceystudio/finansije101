'use client'

import { Chart } from 'react-chartjs-2'
import type { ChartData, ChartOptions } from 'chart.js'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Tooltip,
} from 'chart.js'

import { chartFontFamily, chartPalette } from '@/components/calculators/chartTheme'
import { useTema } from '@/lib/tema'

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController, Tooltip)

const LABELS = [
  'Kafa, čaj i kakao',
  'Voće',
  'Bezalkoholna pića',
  'Električna energija',
  'Medicinske usluge',
  'Lekovi',
  'Daljinsko grejanje',
  'Hrana (prosek)',
  'Prosečna inflacija',
]

const VALUES = [23.6, 18.7, 10.2, 9.6, 9.3, 6.0, 5.7, 2.7, 3.8]
const AVG = 3.8

export default function InflacijaKategorijeChart() {
  const tema = useTema()
  const pal = chartPalette(tema)
  const family = chartFontFamily()
  const BG_COLORS = VALUES.map((v) => (v > AVG ? pal.inflation : pal.lineFill))
  const data = {
    labels: LABELS,
    datasets: [
      {
        label: 'Rast cena (%)',
        data: VALUES,
        backgroundColor: BG_COLORS,
        borderWidth: 0,
        borderRadius: 4,
      },
    ],
  }

  const options = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: pal.tooltipBg,
        titleColor: pal.tooltipTitle,
        bodyColor: pal.tooltipBody,
        padding: 12,
        bodyFont: { family },
        titleFont: { family },
        callbacks: {
          label: (ctx: { parsed: { x: number } }) =>
            ` +${ctx.parsed.x.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: pal.grid },
        border: { display: false },
        ticks: {
          color: pal.axis,
          font: { size: 12, family },
          callback: (v: string | number) => `+${v}%`,
        },
      },
      y: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: pal.axis,
          font: { size: 12, family },
          autoSkip: false,
        },
      },
    },
    layout: { padding: { right: 16 } },
    animation: { duration: 400, easing: 'easeOutQuart' as const },
  }

  return (
    <div style={{ padding: '1.5rem 0 1rem' }}>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '1rem' }}>
        Rast cena po kategorijama, Srbija 2025. (međugodišnje, %)
      </p>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--brand-navy)', display: 'inline-block', flexShrink: 0 }} />
          Prosečna inflacija 2025: 3,8%
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--chart-inflation)', display: 'inline-block', flexShrink: 0 }} />
          Kategorije iznad proseka
        </span>
      </div>

      <div style={{ position: 'relative', width: '100%', height: '420px' }}>
        <Chart type="bar" data={data as ChartData<'bar'>} options={options as ChartOptions<'bar'>} />
      </div>

      <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '10px' }}>
        Izvor: Republički zavod za statistiku Srbije (RZS), januar 2026.
      </p>
    </div>
  )
}
