export type TagTema =
  | 'Investiranje'
  | 'ETF'
  | 'Inflacija'
  | 'Nekretnine'
  | 'Penzija'
  | 'Berza'
  | 'Ekonomija'
  | 'Bitcoin'

export const tagStil: Record<TagTema, { bg: string; color: string }> = {
  Investiranje: { bg: 'var(--info-soft)', color: 'var(--info-text)' },
  ETF: { bg: 'var(--info-soft)', color: 'var(--info-text)' },
  Inflacija: { bg: 'var(--warning-soft)', color: 'var(--warning-text)' },
  Nekretnine: { bg: 'rgba(184,150,98,0.18)', color: 'var(--gold-text)' },
  Penzija: { bg: 'var(--success-soft)', color: 'var(--success-text)' },
  Berza: { bg: 'var(--info-soft)', color: 'var(--info-text)' },
  Ekonomija: { bg: 'rgba(35,35,35,0.06)', color: 'var(--text-secondary)' },
  Bitcoin: { bg: 'var(--warning-soft)', color: 'var(--warning-text)' },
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
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        background: s.bg,
        color: s.color,
      }}
    >
      {tema}
    </span>
  )
}
