import Link from 'next/link'

// Članak koji je deo serije dobija "prethodni / sledeći deo" na kraju.
// Podaci o serijama su u lib/serije.ts.

export interface DeoZaPrikaz {
  href: string
  kratko: string
  naslov: string
}

interface Props {
  naziv: string
  delovi: DeoZaPrikaz[]
  indeks: number
}

export function SerijaDalje({ naziv, delovi, indeks }: Props) {
  const prethodni = delovi[indeks - 1]
  const sledeci = delovi[indeks + 1]
  if (!prethodni && !sledeci) return null
  return (
    <nav className="serija-dalje" aria-label={`Ostali delovi serije ${naziv}`}>
      {prethodni ? (
        <Link href={prethodni.href} className="serija-dalje-link" rel="prev">
          <span className="serija-dalje-smer">← Prethodni deo</span>
          <span className="serija-dalje-naslov">{prethodni.naslov}</span>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
      {sledeci ? (
        <Link href={sledeci.href} className="serija-dalje-link serija-dalje-sledeci" rel="next">
          <span className="serija-dalje-smer">Sledeći deo →</span>
          <span className="serija-dalje-naslov">{sledeci.naslov}</span>
        </Link>
      ) : null}
    </nav>
  )
}
