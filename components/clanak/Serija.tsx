import Link from 'next/link'

// Članak koji je deo serije: čipovi sa svim delovima iznad teksta i
// "prethodni / sledeći" na kraju. Podaci o serijama su u lib/serije.ts.

export interface DeoZaPrikaz {
  href: string
  kratko: string
  naslov: string
}

interface Props {
  naziv: string
  opis?: string
  delovi: DeoZaPrikaz[]
  indeks: number
}

export function SerijaCipovi({ naziv, opis, delovi, indeks }: Props) {
  return (
    <nav className="serija" aria-label={`Serija: ${naziv}`}>
      <p className="serija-naslov">
        Serija <span>{naziv}</span>
        <span className="serija-brojac">
          {' '}
          · deo {indeks + 1} od {delovi.length}
        </span>
      </p>
      <ol className="serija-cipovi">
        {delovi.map((d, i) => (
          <li key={d.href}>
            {i === indeks ? (
              <span className="serija-cip" aria-current="page">
                <span className="serija-cip-broj" aria-hidden="true">{i + 1}</span>
                {d.kratko}
              </span>
            ) : (
              <Link className="serija-cip" href={d.href} title={d.naslov}>
                <span className="serija-cip-broj" aria-hidden="true">{i + 1}</span>
                {d.kratko}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {opis ? <p className="serija-opis">{opis}</p> : null}
    </nav>
  )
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
