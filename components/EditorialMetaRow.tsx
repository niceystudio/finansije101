import { Tag, type TagTema } from './Tag'

interface Props {
  tag?: TagTema
  meta: string
}

export function EditorialMetaRow({ tag, meta }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
      }}
    >
      {tag ? <Tag tema={tag} /> : null}
      <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{meta}</span>
    </div>
  )
}
