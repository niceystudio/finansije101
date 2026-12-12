'use client'

/**
 * Interaktivni prikaz poreskih razreda: kako se jedna bruto zarada deli na
 * neoporezivi deo i razrede, koliko poreza nosi svaki deo i šta se menja sa
 * drugim modelom stopa. Razredi su hipotetički (program ih ne navodi).
 */
import { useId, useState } from 'react'
import { progresivniPorez, primeniBp, uBp, uPare, type Razred } from '@/lib/porezi/aritmetika.ts'
import { MODELI_ZARADA, PRETPOSTAVKE, VAZECE } from '@/lib/porezi/parametri.ts'
import { BOJE_RAZREDA, fmtBroj, fmtPct, fmtRazlika, fmtRsd } from './zajednicko'

const DANAS = 'danas'

const MODELI: { id: string; naziv: string; opis: string; razredi: Razred[]; hipoteticki: boolean }[] = [
  {
    id: DANAS,
    naziv: 'Današnji sistem',
    opis: `Jedna stopa od ${VAZECE.porezNaZaradeStopa}% i neoporezivi iznos od ${fmtBroj(VAZECE.neoporeziviIznos2026)} RSD (važeći zakon, 2026).`,
    razredi: [{ do: null, stopa: VAZECE.porezNaZaradeStopa }],
    hipoteticki: false,
  },
  ...MODELI_ZARADA.map((m) => ({ ...m, hipoteticki: true })),
]

function opisRazreda(r: { od: number; do: number | null }): string {
  const od = Math.round(r.od / 100)
  if (r.do === null) return od === 0 ? 'cela osnovica' : `iznad ${fmtBroj(od)}`
  const doo = Math.round(r.do / 100)
  return od === 0 ? `do ${fmtBroj(doo)}` : `${fmtBroj(od)} do ${fmtBroj(doo)}`
}

export default function RazrediGrafikon() {
  const id = useId()
  const [bruto, setBruto] = useState(300_000)
  const [modelId, setModelId] = useState('umerena')
  const model = MODELI.find((m) => m.id === modelId) ?? MODELI[0]

  const brutoP = uPare(bruto)
  const prosecna = uPare(VAZECE.prosecnaBrutoZarada)
  const neoDanas = uPare(VAZECE.neoporeziviIznos2026)
  const neoPredlog = primeniBp(prosecna, uBp(PRETPOSTAVKE.neoporeziviPredlogPct))

  // Današnji sistem za poređenje
  const porezDanas = primeniBp(Math.max(0, brutoP - neoDanas), uBp(VAZECE.porezNaZaradeStopa))

  const neo = model.hipoteticki ? neoPredlog : neoDanas
  const neoUBrutu = Math.min(neo, brutoP)
  const osnovica = Math.max(0, brutoP - neo)
  const obracun = progresivniPorez(osnovica, model.razredi)
  const delovi = obracun.poRazredima.filter((r) => r.osnovica > 0)
  const efektivna = brutoP > 0 ? (obracun.ukupno / brutoP) * 100 : 0
  const marginalna = delovi.length > 0 ? delovi[delovi.length - 1].stopa : 0
  const razlika = obracun.ukupno - porezDanas

  const procenat = (x: number) => (brutoP > 0 ? (x / brutoP) * 100 : 0)

  return (
    <figure className="pc-blok pc-razredi" aria-labelledby={`${id}-naslov`}>
      <div className="pc-blok-zaglavlje">
        <p className="pc-eyebrow">Interaktivni prikaz</p>
        <p id={`${id}-naslov`} className="pc-blok-naslov">
          Kako se zarada deli po razredima
        </p>
      </div>

      <div className="pc-kontrole">
        <label className="pc-polje" htmlFor={`${id}-bruto`}>
          <span className="pc-polje-labela">Bruto zarada mesečno</span>
          <span className="pc-polje-vrednost">{fmtBroj(bruto)} RSD</span>
          <input
            id={`${id}-bruto`}
            type="range"
            min={40_000}
            max={1_000_000}
            step={5_000}
            value={bruto}
            onChange={(e) => setBruto(Number(e.target.value))}
            aria-valuetext={`${fmtBroj(bruto)} dinara`}
          />
        </label>

        <fieldset className="pc-segment">
          <legend className="pc-polje-labela">Model</legend>
          <div className="pc-segment-dugmad">
            {MODELI.map((m) => (
              <button
                key={m.id}
                type="button"
                className="pc-segment-dugme"
                aria-pressed={m.id === modelId}
                onClick={() => setModelId(m.id)}
              >
                {m.naziv}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="pc-model-opis">
        {model.hipoteticki && <span className="pc-oznaka pc-oznaka--hipo">Hipotetički razredi</span>}
        {!model.hipoteticki && <span className="pc-oznaka pc-oznaka--zakon">Važeći zakon</span>} {model.opis}
        {model.hipoteticki && ` Neoporezivi deo ${PRETPOSTAVKE.neoporeziviPredlogPct}% proseka (iz programa).`}
      </p>

      <div className="pc-traka" role="img" aria-label={`Bruto ${fmtBroj(bruto)} RSD: neoporezivo ${fmtRsd(neoUBrutu)}, ${delovi.map((d) => `${fmtRsd(d.osnovica)} po stopi ${fmtBroj(d.stopa)}%`).join(', ')}.`}>
        {neoUBrutu > 0 && (
          <span className="pc-traka-deo pc-traka-deo--neo" style={{ width: `${procenat(neoUBrutu)}%` }} />
        )}
        {delovi.map((d) => {
          const indeks = obracun.poRazredima.indexOf(d)
          return (
            <span
              key={indeks}
              className="pc-traka-deo"
              style={{ width: `${procenat(d.osnovica)}%`, background: BOJE_RAZREDA[indeks % BOJE_RAZREDA.length] }}
            />
          )
        })}
      </div>

      <div className="table-scroll" role="region" aria-label="Porez po razredima" tabIndex={0}>
        <table className="pc-tabela">
          <thead>
            <tr>
              <th scope="col">Deo zarade</th>
              <th scope="col">Iznos</th>
              <th scope="col">Stopa</th>
              <th scope="col">Porez</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <span className="pc-kvadrat pc-kvadrat--neo" aria-hidden="true" />
                Neoporezivi deo
              </th>
              <td>{fmtRsd(neoUBrutu)}</td>
              <td>0%</td>
              <td>0 RSD</td>
            </tr>
            {obracun.poRazredima.map((r, i) => (
              <tr key={i} className={r.osnovica === 0 ? 'pc-prazan' : undefined}>
                <th scope="row">
                  <span className="pc-kvadrat" style={{ background: BOJE_RAZREDA[i % BOJE_RAZREDA.length] }} aria-hidden="true" />
                  Razred {opisRazreda(r)}
                </th>
                <td>{fmtRsd(r.osnovica)}</td>
                <td>{fmtBroj(r.stopa)}%</td>
                <td>{fmtRsd(r.porez)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Ukupno porez mesečno</th>
              <td />
              <td />
              <td>{fmtRsd(obracun.ukupno)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <dl className="pc-statistike">
        <div>
          <dt>Efektivna stopa</dt>
          <dd>{fmtPct(efektivna)}</dd>
        </div>
        <div>
          <dt>Marginalna stopa</dt>
          <dd>{fmtBroj(marginalna)}%</dd>
        </div>
        <div>
          <dt>Razlika u odnosu na danas</dt>
          <dd style={{ color: razlika < 0 ? 'var(--success-text)' : razlika > 0 ? 'var(--danger-text)' : undefined }}>
            {model.hipoteticki ? `${fmtRazlika(razlika)} mesečno` : 'Ovo je današnji sistem'}
          </dd>
        </div>
      </dl>

      <figcaption className="pc-napomena">
        Granice razreda važe za mesečnu poresku osnovicu (bruto minus neoporezivi deo). Stope i granice u
        hipotetičkim modelima su izmišljene za ilustraciju i nisu predlog Studentske liste. Doprinosi i godišnji
        porez nisu uračunati.
      </figcaption>
    </figure>
  )
}
