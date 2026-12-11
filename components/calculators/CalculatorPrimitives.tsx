import type { CSSProperties, ReactNode } from 'react'

type Tone = 'default' | 'info' | 'success' | 'warning' | 'danger'

export const calcMicroLabelStyle: CSSProperties = {
  fontSize: '13px',
  fontWeight: 600,
  color: 'var(--text-primary)',
  display: 'block',
  marginBottom: '7px',
}

export const calcEyebrowStyle: CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  display: 'block',
  marginBottom: '8px',
}

export const calcHelperTextStyle: CSSProperties = {
  fontSize: '12px',
  lineHeight: 1.5,
  color: 'var(--text-muted)',
  marginTop: '6px',
}

export const calcInputStyle: CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  border: '1px solid var(--border-medium)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--surface-card)',
  fontSize: '15px',
  fontWeight: 600,
  color: 'var(--text-primary)',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  transition: 'border-color var(--transition-base), box-shadow var(--transition-base), background var(--transition-base)',
}

export const calcCompactInputStyle: CSSProperties = {
  ...calcInputStyle,
  padding: '6px 28px 6px 10px',
  fontSize: '14px',
  fontWeight: 700,
  textAlign: 'right',
}

export const calcFieldWrapStyle: CSSProperties = {
  marginBottom: '20px',
}

export const calcPanelStyle: CSSProperties = {
  background: 'var(--surface-card)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-md)',
  boxShadow: 'var(--shadow-xs)',
  padding: '24px',
}

export const calcHeroPanelStyle: CSSProperties = {
  ...calcPanelStyle,
  padding: '28px',
}

export const calcSoftPanelStyle: CSSProperties = {
  background: 'var(--surface-soft)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  padding: '14px 16px',
}

const calloutTones: Record<Tone, CSSProperties> = {
  default: {
    background: 'var(--surface-inset)',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-primary)',
  },
  info: {
    background: 'var(--info-soft)',
    border: '1px solid color-mix(in srgb, var(--info) 20%, transparent)',
    color: 'var(--text-primary)',
  },
  success: {
    background: 'var(--success-soft)',
    border: '1px solid color-mix(in srgb, var(--success) 22%, transparent)',
    color: 'var(--text-primary)',
  },
  warning: {
    background: 'var(--warning-soft)',
    border: '1px solid color-mix(in srgb, var(--warning) 22%, transparent)',
    color: 'var(--text-primary)',
  },
  danger: {
    background: 'var(--danger-soft)',
    border: '1px solid color-mix(in srgb, var(--danger) 22%, transparent)',
    color: 'var(--text-primary)',
  },
}

export const calcTableHeaderStyle: CSSProperties = {
  padding: '10px 14px',
  textAlign: 'left',
  fontSize: '11px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: 'var(--text-muted)',
  whiteSpace: 'nowrap',
  background: 'var(--surface-inset)',
}

export const calcTableCellStyle: CSSProperties = {
  padding: '11px 14px',
  fontSize: '13px',
  color: 'var(--text-primary)',
  whiteSpace: 'nowrap',
  borderBottom: '1px solid var(--border-subtle)',
}

export function getRangeStyle(value: number, min: number, max: number): CSSProperties {
  const progress = max === min ? 0 : ((value - min) / (max - min)) * 100
  return { ['--range-progress' as string]: `${Math.max(0, Math.min(100, progress))}%` }
}

export function CalculatorPanel({
  children,
  style,
}: {
  children: ReactNode
  style?: CSSProperties
}) {
  return <div style={{ ...calcPanelStyle, ...style }}>{children}</div>
}

export function CalculatorSectionLabel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <span style={{ ...calcMicroLabelStyle, ...style }}>{children}</span>
}

export function CalculatorStatCard({
  label,
  value,
  note,
  color,
  background,
  valueSize,
}: {
  label: ReactNode
  value: ReactNode
  note?: ReactNode
  color?: string
  background?: string
  valueSize?: string
}) {
  return (
    <div
      style={{
        background: background ?? 'var(--surface-inset)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
        padding: '16px',
      }}
    >
      <p
        style={{
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          marginBottom: '8px',
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: valueSize ?? 'clamp(20px, 2.5vw, 28px)',
          fontWeight: 600,
          color: color ?? 'var(--text-primary)',
          lineHeight: 1.08,
          marginBottom: note ? '6px' : 0,
        }}
      >
        {value}
      </p>
      {note ? <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.45 }}>{note}</p> : null}
    </div>
  )
}

export function CalculatorBandStat({
  label,
  vrednost,
  opis,
  boja,
  dot,
}: {
  label: ReactNode
  vrednost: ReactNode
  opis?: ReactNode
  boja?: string
  dot?: string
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
        {dot ? (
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
        ) : null}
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
      {opis ? (
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.45 }}>{opis}</span>
      ) : null}
    </div>
  )
}

export function CalculatorResultBand({
  eyebrow,
  figure,
  figureSize = 'lg',
  sub,
  stats,
  footnote,
}: {
  eyebrow: ReactNode
  figure: ReactNode
  figureSize?: 'lg' | 'md'
  sub?: ReactNode
  stats?: ReactNode
  footnote?: ReactNode
}) {
  return (
    <div className="calc-result-band">
      <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>{eyebrow}</p>
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: figureSize === 'lg' ? 'clamp(34px, 4.5vw, 52px)' : 'clamp(26px, 3.5vw, 40px)',
          fontWeight: 600,
          color: 'var(--text-primary)',
          lineHeight: figureSize === 'lg' ? 1.05 : 1.1,
          margin: '8px 0 0',
        }}
      >
        {figure}
      </p>
      {sub ? (
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, margin: '6px 0 0' }}>
          {sub}
        </p>
      ) : null}
      {stats ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px 36px',
            marginTop: '20px',
            paddingTop: '18px',
            borderTop: '1px solid var(--border-medium)',
          }}
        >
          {stats}
        </div>
      ) : null}
      {footnote ? (
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.55, margin: '12px 0 0' }}>
          {footnote}
        </p>
      ) : null}
    </div>
  )
}

export function CalculatorDisclaimer({ children }: { children?: ReactNode }) {
  return (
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
      {children ?? 'Rezultati su okvirna procena i ne predstavljaju finansijski savet.'}
    </p>
  )
}

export function CalculatorCallout({
  children,
  tone = 'default',
  style,
}: {
  children: ReactNode
  tone?: Tone
  style?: CSSProperties
}) {
  return (
    <div
      style={{
        borderRadius: 'var(--radius-md)',
        padding: '14px 16px',
        lineHeight: 1.55,
        ...calloutTones[tone],
        ...style,
      }}
    >
      {children}
    </div>
  )
}
