interface Props {
  label: string
  value: string
  unit?: string
  accent: string
  description: string
}

export function EditorialMetricBlock({ label, value, unit, accent, description }: Props) {
  return (
    <div className="metrik-item">
      <p className="micro-label" style={{ marginBottom: '20px' }}>
        {label}
      </p>
      <p
        style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: 'clamp(42px, 4vw, 66px)',
          fontWeight: 400,
          lineHeight: 0.95,
          color: accent,
          marginBottom: unit ? '6px' : '18px',
          letterSpacing: '-0.03em',
        }}
      >
        {value}
      </p>
      {unit ? (
        <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '18px' }}>
          {unit}
        </p>
      ) : null}
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 0 }}>
        {description}
      </p>
    </div>
  )
}
