import Link from 'next/link'
import { HronikaListItem } from '@/components/HronikaListItem'
import type { TagTema } from '@/components/Tag'

export interface HeroVestiStavka {
  key: string
  tag: TagTema
  naslov: string
  meta: string
  href: string
  thumbnail?: string | null
}

interface Props {
  naslov: string
  link: { href: string; label: string }
  stavke: HeroVestiStavka[]
}

// Kolona desno od grafikona na početnoj. Prima već pripremljene stavke, pa
// ista komponenta prikazuje i vesti iz Hronike i rezervne blog tekstove.
export function HeroVesti({ naslov, link, stavke }: Props) {
  return (
    <aside className="card hero-vesti" aria-labelledby="hero-vesti-naslov">
      <div className="hero-vesti__header">
        <p id="hero-vesti-naslov" className="micro-label" style={{ margin: 0 }}>
          {naslov}
        </p>
        <Link href={link.href}>{link.label}</Link>
      </div>
      {stavke.map((s, i) => (
        <HronikaListItem
          key={s.key}
          tag={s.tag}
          naslov={s.naslov}
          datum={s.meta}
          href={s.href}
          thumbnail={s.thumbnail}
          hasBorder={i < stavke.length - 1}
        />
      ))}
    </aside>
  )
}
