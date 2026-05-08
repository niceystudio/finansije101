interface Props {
  text?: string
}

export function EditorialDisclaimer({
  text = 'Sadržaj je informativnog karaktera i ne predstavlja finansijski savet.',
}: Props) {
  return (
    <div
      style={{
        maxWidth: '760px',
        margin: '48px auto 0',
        padding: '16px 20px',
        background: 'var(--surface-inset)',
        borderLeft: '3px solid var(--brand-gold)',
        borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
        fontSize: '13px',
        color: 'var(--text-muted)',
        lineHeight: 1.7,
      }}
    >
      {text}
    </div>
  )
}
