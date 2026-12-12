import Link from 'next/link'
import { optimizedSrc } from '@/lib/slike'
import { Tag, type TagTema } from '@/components/Tag'

export interface KalkulatorPreporuka {
  href: string
  naziv: string
  pitanje: string
}

export function KalkulatorCta({ k }: { k: KalkulatorPreporuka }) {
  return (
    <aside className="clanak-kalkulator" aria-label="Povezani kalkulator">
      <div>
        <p className="clanak-kalkulator-eyebrow">Izračunajte sami</p>
        <p className="clanak-kalkulator-pitanje">{k.pitanje}</p>
      </div>
      <Link href={k.href} className="btn-primary">
        {k.naziv}
      </Link>
    </aside>
  )
}

export interface PovezanTekst {
  href: string
  naslov: string
  tag?: TagTema
  slika?: string | null
  meta?: string
}

export function ProcitajteIOvo({ naslov = 'Pročitajte i ovo', stavke }: { naslov?: string; stavke: PovezanTekst[] }) {
  if (stavke.length === 0) return null
  return (
    <section className="clanak-povezano" aria-labelledby="procitajte-i-ovo">
      <h2 id="procitajte-i-ovo">{naslov}</h2>
      <div className="clanak-povezano-grid">
        {stavke.map((s) => (
          <Link key={s.href} href={s.href} className="card card-interactive clanak-povezano-kartica">
            {s.slika ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={optimizedSrc(s.slika)} alt="" loading="lazy" decoding="async" />
            ) : (
              <div className="clanak-povezano-prazno" aria-hidden="true" />
            )}
            <div className="clanak-povezano-tekst">
              <span className="clanak-povezano-meta">
                {s.tag ? <Tag tema={s.tag} /> : null}
                {s.meta ? <span>{s.meta}</span> : null}
              </span>
              <span className="clanak-povezano-naslov">{s.naslov}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function ClanakNapomena() {
  return <p className="clanak-napomena">Sadržaj je informativnog karaktera i ne predstavlja finansijski savet.</p>
}
