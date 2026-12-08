/**
 * Chart.js crta na <canvas> i ne razume CSS promenljive: vrednost poput
 * 'var(--chart-axis)' se tiho renderuje kao crna boja. Zato boje za grafikone
 * držimo kao literale. Vrednosti moraju pratiti tokene iz app/globals.css.
 */
export const CHART_AXIS = 'rgba(35, 35, 35, 0.66)'   /* --chart-axis */
export const CHART_GRID = 'rgba(35, 35, 35, 0.08)'   /* --chart-grid */
export const CHART_LINE = '#26384d'                  /* --brand-navy */
export const CHART_INFLATION = '#b86b3d'             /* --chart-inflation */
export const CHART_CONTRIBUTION = '#c7b08a'          /* --chart-contribution */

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
}: {
  stacked?: boolean
  legend?: boolean
  xMaxTicks?: number
  yMaxTicks?: number
  interactionMode?: 'index' | 'nearest' | 'dataset' | 'point' | 'x' | 'y'
  tooltipCallbacks?: Record<string, unknown>
  yTickCallback?: (value: unknown) => string
} = {}) {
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
              font: { family: 'DM Sans, sans-serif', size: 12 },
              color: CHART_AXIS,
              boxWidth: 20,
              padding: 16,
            },
          }
        : { display: false },
      tooltip: {
        backgroundColor: '#252728',
        titleColor: '#E8DCCF',
        bodyColor: 'rgba(255,255,255,0.85)',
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
          color: CHART_AXIS,
          font: { size: 11, family: 'DM Sans, sans-serif' },
        },
      },
      y: {
        stacked,
        grid: { color: CHART_GRID },
        border: { display: false },
        ticks: {
          maxTicksLimit: yMaxTicks,
          color: CHART_AXIS,
          font: { size: 11, family: 'DM Sans, sans-serif' },
          ...(yTickCallback ? { callback: yTickCallback } : {}),
        },
      },
    },
  }
}

export function createDoughnutChartOptions({
  cutout = '68%',
  tooltipCallbacks,
}: {
  cutout?: string
  tooltipCallbacks?: Record<string, unknown>
} = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout,
    animation: { duration: 400, easing: 'easeOutQuart' as const },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          font: { family: 'DM Sans, sans-serif', size: 12 },
          color: CHART_AXIS,
          boxWidth: 14,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: '#252728',
        titleColor: '#E8DCCF',
        bodyColor: 'rgba(255,255,255,0.85)',
        padding: 10,
        cornerRadius: 8,
        callbacks: tooltipCallbacks ?? {},
      },
    },
  }
}
