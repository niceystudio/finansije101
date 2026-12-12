import type { KljucniPodaci as Podaci } from '@/lib/kljucni-podaci'

export function KljucniPodaci({ podaci }: { podaci: Podaci }) {
  return (
    <section className="kljucni-podaci" aria-labelledby="kljucni-podaci">
      <h2 id="kljucni-podaci">Ključni podaci</h2>
      <dl>
        {podaci.stavke.map((s) => (
          <div key={s.oznaka}>
            <dt>{s.oznaka}</dt>
            <dd>{s.vrednost}</dd>
          </div>
        ))}
      </dl>
      {podaci.napomena ? <p className="kljucni-podaci-napomena">{podaci.napomena}</p> : null}
    </section>
  )
}
