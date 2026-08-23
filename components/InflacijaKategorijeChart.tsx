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

const BG_COLORS = VALUES.map((v) =>
  v > AVG ? 'rgba(184,107,61,0.9)' : 'rgba(38,56,77,0.85)'
)

export default function InflacijaKategorijeChart() {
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
        backgroundColor: '#ffffff',
        titleColor: '#252728',
        bodyColor: 'rgba(37,39,40,0.7)',
        borderColor: 'rgba(37,39,40,0.12)',
        borderWidth: 1,
        padding: 12,
        bodyFont: { family: 'DM Sans, sans-serif' },
        titleFont: { family: 'DM Sans, sans-serif' },
        callbacks: {
          label: (ctx: { parsed: { x: number } }) =>
            ` +${ctx.parsed.x.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(37,39,40,0.06)' },
        border: { display: false },
        ticks: {
          color: 'rgba(37,39,40,0.6)',
          font: { size: 12, family: 'DM Sans, sans-serif' },
          callback: (v: string | number) => `+${v}%`,
        },
      },
      y: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#252728',
          font: { size: 12, family: 'DM Sans, sans-serif' },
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
          <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(38,56,77,0.85)', display: 'inline-block', flexShrink: 0 }} />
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
