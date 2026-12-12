'use client'

/**
 * Hipotetičko poređenje dva vlasnika sa istom ukupnom vrednošću imovine.
 * Namerno bez poreskog iznosa za predlog: program ne definiše pravila za
 * izdate stanove i stan u kome se živi u zbirnom obračunu.
 */
import { useId, useState } from 'react'
import { VAZECE } from '@/lib/porezi/parametri.ts'
import { fmtBroj } from './zajednicko'
import { Ikona } from './ikone'

interface Stan {
  vrednostEur: number
  namena: string
  oznaka: 'zivi' | 'izdaje' | 'nepoznato'
}

interface Vlasnik {
  id: 'A' | 'B'
  naziv: string
  opis: string
  stanovi: Stan[]
  pitanja: string[]
}

const VLASNICI: Vlasnik[] = [
  {
    id: 'A',
    naziv: 'Vlasnik A',
    opis: 'Jedan stan vredan 300.000 EUR, u kome živi.',
    stanovi: [{ vrednostEur: 300_000, namena: 'Živi u njemu', oznaka: 'zivi' }],
    pitanja: [
      'Danas ima umanjenje od 50% poreza (najviše 20.000 RSD) jer stanuje u stanu. Da li bi to ostalo u zbirnom obračunu?',
      'Ima samo jednu nekretninu, pa mu sabiranje po opštinama ili za celu Srbiju ništa ne menja.',
      'Nema prihod od imovine: porez plaća iz zarade ili drugih prihoda.',
    ],
  },
  {
    id: 'B',
    naziv: 'Vlasnik B',
    opis: 'Tri stana ukupne vrednosti 300.000 EUR, od kojih dva izdaje.',
    stanovi: [
      { vrednostEur: 100_000, namena: 'Izdaje', oznaka: 'izdaje' },
      { vrednostEur: 100_000, namena: 'Izdaje', oznaka: 'izdaje' },
      { vrednostEur: 100_000, namena: 'Korišćenje nije navedeno', oznaka: 'nepoznato' },
    ],
    pitanja: [
      'Ako su sva tri stana u istoj opštini, njihove osnovice se sabiraju već danas. Ako su u različitim opštinama, zbirni obračun bi ga pomerio u više razrede.',
      'Za dva izdata stana već plaća porez na prihod od izdavanja (20%, uz normirane troškove). Program ne kaže da li bi se izdati stanovi drugačije tretirali u porezu na imovinu.',
      'Ako treći stan stoji prazan duže od 12 meseci, grad bi mogao da uvede dodatni namet. Visina nameta nije poznata.',
      'Ako živi u trećem stanu, pitanje je da li bi umanjenje za stan u kome se stanuje važilo i u zbirnom obračunu.',
    ],
  },
]

const ZBIR_RSD = 300_000 * VAZECE.kursEur

export default function NekretnineAB() {
  const id = useId()
  const [izbor, setIzbor] = useState<'A' | 'B'>('A')
  const v = VLASNICI.find((x) => x.id === izbor) ?? VLASNICI[0]

  return (
    <figure className="pc-blok pc-ab" aria-labelledby={`${id}-naslov`}>
      <div className="pc-blok-zaglavlje">
        <p className="pc-eyebrow">
          Interaktivno poređenje <span className="pc-oznaka pc-oznaka--hipo">Hipotetički primer</span>
        </p>
        <p id={`${id}-naslov`} className="pc-blok-naslov">
          Ista vrednost, različita struktura imovine
        </p>
      </div>

      <div className="pc-segment-dugmad pc-ab-prekidac" role="group" aria-label="Izaberite vlasnika">
        {VLASNICI.map((x) => (
          <button
            key={x.id}
            type="button"
            className="pc-segment-dugme"
            aria-pressed={x.id === izbor}
            aria-controls={`${id}-prikaz`}
            onClick={() => setIzbor(x.id)}
          >
            {x.naziv}
          </button>
        ))}
      </div>

      <div id={`${id}-prikaz`} className="pc-ab-prikaz" aria-live="polite">
        <p className="pc-ab-opis">
          <strong>{v.naziv}:</strong> {v.opis}
        </p>

        <div className="pc-ab-stanovi" role="list" aria-label="Nekretnine">
          {v.stanovi.map((s, i) => (
            <div
              key={i}
              role="listitem"
              className={`pc-ab-stan pc-ab-stan--${s.oznaka}`}
              style={{ flexGrow: s.vrednostEur }}
            >
              <Ikona ime="kuca" velicina={26} />
              <span className="pc-ab-stan-vrednost">{fmtBroj(s.vrednostEur)} EUR</span>
              <span className="pc-ab-stan-namena">{s.namena}</span>
            </div>
          ))}
        </div>

        <h4 className="pc-ab-podnaslov">Šta je važno za poreski model</h4>
        <ul className="pc-ab-pitanja">
          {v.pitanja.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>

      <div className="table-scroll" role="region" aria-label="Poređenje vlasnika A i B" tabIndex={0}>
        <table className="pc-tabela pc-ab-tabela">
          <thead>
            <tr>
              <th scope="col" />
              <th scope="col">Vlasnik A</th>
              <th scope="col">Vlasnik B</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Ukupna tržišna vrednost</th>
              <td>300.000 EUR</td>
              <td>300.000 EUR</td>
            </tr>
            <tr>
              <th scope="row">Broj stanova</th>
              <td>1</td>
              <td>3</td>
            </tr>
            <tr>
              <th scope="row">Prihod od izdavanja</th>
              <td>Nema</td>
              <td>Dva stana</td>
            </tr>
            <tr>
              <th scope="row">Razred skale ako se gleda samo zbir</th>
              <td colSpan={2}>Isti za oba vlasnika</td>
            </tr>
            <tr>
              <th scope="row">Porez po predlogu</th>
              <td colSpan={2}>Ne može da se izračuna: program ne definiše pravila za izdate stanove i stan u kome se živi</td>
            </tr>
          </tbody>
        </table>
      </div>

      <figcaption className="pc-napomena">
        Tržišna vrednost od 300.000 EUR je oko {fmtBroj(Math.round(ZBIR_RSD / 1_000_000 * 10) / 10, 1)} miliona RSD
        (kurs {fmtBroj(VAZECE.kursEur, 2)}). Poreska osnovica je obično niža od tržišne vrednosti, jer je određuje opština
        prema zoni i površini. Zato primer ne prikazuje iznos poreza.
      </figcaption>
    </figure>
  )
}
