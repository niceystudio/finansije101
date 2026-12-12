import Link from 'next/link'
import { Tag, type TagTema } from '@/components/Tag'

interface Props {
  putanja: { label: string; href: string }[]
  tag?: TagTema
  meta: string[]
  naslov: string
  podnaslov?: string | null
}

export function ClanakZaglavlje({ putanja, tag, meta, naslov, podnaslov }: Props) {
  return (
    <header className="clanak-zaglavlje">
      <nav aria-label="Putanja" className="clanak-putanja">
        <ol>
          {putanja.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>{p.label}</Link>
            </li>
          ))}
        </ol>
      </nav>
      <h1 tabIndex={-1}>{naslov}</h1>
      {podnaslov ? <p className="clanak-podnaslov">{podnaslov}</p> : null}
      <div className="clanak-meta">
        {tag ? <Tag tema={tag} /> : null}
        {meta.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </header>
  )
}
