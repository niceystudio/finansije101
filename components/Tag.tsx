export type TagTema =
  | 'Investiranje'
  | 'Inflacija'
  | 'Nekretnine'
  | 'Penzija'
  | 'Berza'
  | 'Ekonomija'
  | 'Bitcoin'

export const tagStil: Record<TagTema, { bg: string; color: string }> = {
  Investiranje: { bg: 'rgba(108,158,171,0.15)', color: 'var(--blue-dark)' },
  Inflacija:    { bg: 'var(--orange-light)',     color: 'var(--orange)' },
  Nekretnine:   { bg: 'var(--beige-light)',      color: '#7A5C3A' },
  Penzija:      { bg: 'var(--green-light)',      color: 'var(--green)' },
  Berza:        { bg: 'rgba(108,158,171,0.15)',  color: 'var(--blue-dark)' },
  Ekonomija:    { bg: 'rgba(37,39,40,0.06)',     color: 'var(--text-muted)' },
  Bitcoin:      { bg: 'var(--orange-light)',      color: 'var(--orange)' },
}

export function Tag({ tema }: { tema: TagTema }) {
  const s = tagStil[tema]
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 600,
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        background: s.bg,
        color: s.color,
      }}
    >
      {tema}
    </span>
  )
}
