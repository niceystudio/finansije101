// Tekstualni logo: oštar na svakoj veličini i sam prati svetli i tamni režim,
// za razliku od PNG logotipa sa bež pozadinom.
export default function Wordmark({ size = 26, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <span
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 600,
        fontSize: `${size}px`,
        lineHeight: 1,
        letterSpacing: '-0.02em',
        color: inverse ? 'var(--text-on-inverse)' : 'var(--text-primary)',
        whiteSpace: 'nowrap',
      }}
    >
      Finansije
      <span style={{ color: inverse ? 'var(--brand-gold-soft)' : 'var(--brand-gold)', fontWeight: 500 }}>101</span>
    </span>
  )
}
