/**
 * Chart.js crta na <canvas> i ne razume CSS promenljive: vrednost poput
 * 'var(--chart-axis)' se tiho renderuje kao crna boja. Zato boje za grafikone
 * držimo kao literale, po jednu paletu za svetli i tamni režim. Vrednosti
 * moraju pratiti tokene iz app/globals.css (:root i :root[data-theme="dark"]).
 * Komponenta bira paletu preko useTema() iz lib/tema.ts.
 */
import type { Tema } from '@/lib/tema'

export interface ChartPalette {
  axis: string
  grid: string
  line: string
  lineFill: string
  inflation: string
  contribution: string
  growth: string
  negative: string
  tooltipBg: string
  tooltipTitle: string
  tooltipBody: string
}

const PALETTES: Record<Tema, ChartPalette> = {
  light: {
    axis: 'rgba(22, 25, 31, 0.66)',      /* --chart-axis */
    grid: 'rgba(22, 25, 31, 0.08)',      /* --chart-grid */
    line: '#1e4a78',                     /* --brand-navy */
    lineFill: 'rgba(30, 74, 120, 0.85)',
    inflation: '#b8642f',                /* --chart-inflation */
    contribution: '#c7b08a',             /* --chart-contribution */
    growth: '#1c7350',                   /* --chart-growth */
    negative: '#b03f2b',                 /* --chart-negative */
    tooltipBg: '#1e232b',                /* --tooltip-bg */
    tooltipTitle: '#e8dccf',
    tooltipBody: 'rgba(255, 255, 255, 0.85)',
  },
  dark: {
    axis: 'rgba(236, 238, 241, 0.66)',
    grid: 'rgba(236, 238, 241, 0.08)',
    line: '#8db5e6',
    lineFill: 'rgba(141, 181, 230, 0.85)',
    inflation: '#e8a06f',
    contribution: '#c9a86e',
    growth: '#5cc593',
    negative: '#f28b76',
    tooltipBg: '#262c35',
    tooltipTitle: '#e8dccf',
    tooltipBody: 'rgba(255, 255, 255, 0.85)',
  },
}

export function chartPalette(tema: Tema = 'light'): ChartPalette {
  return PALETTES[tema]
}

/** Ime učitanog fonta (next/font ga preimenuje), uz bezbedan fallback na serveru. */
export function chartFontFamily(): string {
  if (typeof document === 'undefined') return 'system-ui, sans-serif'
  return getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif'
}

// Stari nazivi (svetla tema), za kod koji još ne prosleđuje temu.
export const CHART_AXIS = PALETTES.light.axis
export const CHART_GRID = PALETTES.light.grid
export const CHART_LINE = PALETTES.light.line
export const CHART_INFLATION = PALETTES.light.inflation
export const CHART_CONTRIBUTION = PALETTES.light.contribution

/** Minimalni oblik Chart.js tooltip konteksta koji koriste naši callback-ovi. */
export interface ChartTooltipContext {
  dataset: { label?: string }
  raw: unknown
  label?: string
  parsed?: { x: number; y: number }
}

export function createCartesianChartOptions({
  stacked = false,
  legend = true,
  xMaxTicks = 8,
  yMaxTicks = 5,
  interactionMode,
  tooltipCallbacks,
  yTickCallback,
  tema = 'light',
}: {
  tema?: Tema
  stacked?: boolean
  legend?: boolean
  xMaxTicks?: number
  yMaxTicks?: number
  interactionMode?: 'index' | 'nearest' | 'dataset' | 'point' | 'x' | 'y'
  tooltipCallbacks?: Record<string, unknown>
  yTickCallback?: (value: unknown) => string
} = {}) {
  const p = chartPalette(tema)
  const family = chartFontFamily()
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400, easing: 'easeOutQuart' as const },
    ...(interactionMode ? { interaction: { mode: interactionMode, intersect: false } } : {}),
    plugins: {
      legend: legend
        ? {
            position: 'bottom' as const,
            labels: {
              font: { family, size: 12 },
              color: p.axis,
              boxWidth: 20,
              padding: 16,
            },
          }
        : { display: false },
      tooltip: {
        backgroundColor: p.tooltipBg,
        titleColor: p.tooltipTitle,
        bodyColor: p.tooltipBody,
        padding: 12,
        cornerRadius: 8,
        callbacks: tooltipCallbacks ?? {},
      },
    },
    scales: {
      x: {
        stacked,
        grid: { display: false },
        border: { display: false },
        ticks: {
          maxTicksLimit: xMaxTicks,
          color: p.axis,
          font: { size: 11, family },
        },
      },
      y: {
        stacked,
        grid: { color: p.grid },
        border: { display: false },
        ticks: {
          maxTicksLimit: yMaxTicks,
          color: p.axis,
          font: { size: 11, family },
          ...(yTickCallback ? { callback: yTickCallback } : {}),
        },
      },
    },
  }
}

export function createDoughnutChartOptions({
  cutout = '68%',
  tooltipCallbacks,
  tema = 'light',
}: {
  tema?: Tema
  cutout?: string
  tooltipCallbacks?: Record<string, unknown>
} = {}) {
  const p = chartPalette(tema)
  const family = chartFontFamily()
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout,
    animation: { duration: 400, easing: 'easeOutQuart' as const },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          font: { family, size: 12 },
          color: p.axis,
          boxWidth: 14,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: p.tooltipBg,
        titleColor: p.tooltipTitle,
        bodyColor: p.tooltipBody,
        padding: 10,
        cornerRadius: 8,
        callbacks: tooltipCallbacks ?? {},
      },
    },
  }
}
