'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'

import { IGRA, NAMIRNICE, PERIODI, SADA, SATNICA, type Godina, type Period } from '@/lib/cene/podaci'
import {
  broj, godinaZa, jePogodak, kolicinaZa, minutaRada, opsegKlizaca, procitajPeriod,
  promenaCene, promenaTekst, satnicaPuta, trajanje,
} from '@/lib/cene/obracun'
import { getRangeStyle } from '@/components/calculators/CalculatorPrimitives'

const PUTANJA = '/inflacija/cene-nekad-i-sad'
const DOGADJAJ = 'cene-period'
const danas = SADA as Godina

// Period živi u adresi (?pre=10), pa podeljeni link otvara isti prikaz.
function pretplati(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(DOGADJAJ, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(DOGADJAJ, onChange)
  }
}
const citajPeriod = () => procitajPeriod(new URLSearchParams(window.location.search).get('pre'))

function postaviPeriod(p: Period) {
  const url = new URL(window.location.href)
  url.searchParams.set('pre', String(p))
  history.replaceState(null, '', url)
  window.dispatchEvent(new Event(DOGADJAJ))
}

export default function CeneNekadSad() {
  const period = useSyncExternalStore(pretplati, citajPeriod, () => 15 as Period)
  const [prikaz, setPrikaz] = useState<'dinari' | 'minuti'>('minuti')
  const godina = godinaZa(period)

  return (
    <div className="cene">
      <div className="calc-segmented cene-period" role="group" aria-label="Sa kojom godinom porediš">
        {PERIODI.map((p) => (
          <button key={p} type="button" aria-pressed={p === period} onClick={() => postaviPeriod(p)}>
            Pre {p} godina
          </button>
        ))}
      </div>

      {/* key: promena perioda počinje igru iz početka */}
      <Igra key={period} period={period} />

      <section aria-labelledby="cene-poredjenje">
        <div className="cene-naslov">
          <h2 id="cene-poredjenje">Sve cene: {godina}. i danas</h2>
          <div className="calc-segmented" role="group" aria-label="Prikaz cena">
            <button type="button" aria-pressed={prikaz === 'minuti'} onClick={() => setPrikaz('minuti')}>
              U minutima rada
            </button>
            <button type="button" aria-pressed={prikaz === 'dinari'} onClick={() => setPrikaz('dinari')}>
              U dinarima
            </button>
          </div>
        </div>
        <p className="cene-opis">
          {prikaz === 'minuti'
            ? `Koliko se radi za minimalac da bi se kupila jedna namirnica. Minimalna satnica: ${broj(SATNICA[godina])} din ${godina}. i ${broj(SATNICA[danas])} din danas, ${broj(satnicaPuta(godina), 1)} puta više.`
            : `Prosečna maloprodajna cena u Srbiji, novembar ${godina}. i novembar ${SADA}.`}
        </p>
        <ul className="cene-kartice">
          {NAMIRNICE.map((x) => {
            const promena = promenaCene(x, godina)
            const razlika = minutaRada(x, godina) - minutaRada(x, danas)
            return (
              <li key={x.id} className="card cene-kartica">
                <h3>
                  {x.naziv} <span>1 {x.jedinica}</span>
                </h3>
                <dl>
                  <div>
                    <dt>{godina}.</dt>
                    <dd>{prikaz === 'minuti' ? trajanje(minutaRada(x, godina)) : `${broj(x.cene[godina])} din`}</dd>
                  </div>
                  <div className="cene-sada">
                    <dt>Danas</dt>
                    <dd>{prikaz === 'minuti' ? trajanje(minutaRada(x, danas)) : `${broj(x.cene[danas])} din`}</dd>
                  </div>
                </dl>
                {prikaz === 'minuti' ? (
                  <p className="cene-manje">{trajanje(razlika)} rada manje</p>
                ) : (
                  <p className={promena > 0 ? 'cene-vise' : 'cene-manje'}>{promenaTekst(promena)}</p>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <Hiljadarka godina={godina} period={period} />
    </div>
  )
}

function Igra({ period }: { period: Period }) {
  const godina = godinaZa(period)
  const [korak, setKorak] = useState(0)
  const [procene, setProcene] = useState<number[]>([])
  const [vrednost, setVrednost] = useState(Math.round(IGRA[0].cene[danas]))

  const kraj = korak >= IGRA.length
  const pogodaka = procene.filter((p, i) => jePogodak(p, IGRA[i].cene[godina])).length

  if (kraj) {
    return (
      <section className="calc-joined-card" aria-labelledby="igra-kraj">
        <div className="calc-result-band cene-kraj">
          <p className="micro-label">Tvoj rezultat</p>
          <h2 id="igra-kraj">
            Pogođeno {pogodaka} od {IGRA.length}
          </h2>
          <p>Računa se svaka procena koja je do 15% od prave cene.</p>
        </div>
        <div className="calc-result-body">
          <div className="cene-tabela" role="region" aria-label="Tvoje procene i prave cene" tabIndex={0}>
            <table className="calc-table">
              <thead>
                <tr>
                  <th scope="col">Namirnica</th>
                  <th scope="col">Tvoja procena</th>
                  <th scope="col">Prava cena {godina}.</th>
                </tr>
              </thead>
              <tbody>
                {IGRA.map((x, i) => (
                  <tr key={x.id}>
                    <td>{x.naziv}</td>
                    <td>
                      {broj(procene[i])} din {jePogodak(procene[i], x.cene[godina]) ? '✓' : ''}
                    </td>
                    <td>{broj(x.cene[godina])} din</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PodeliRezultat period={period} pogodaka={pogodaka} />
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setKorak(0)
              setProcene([])
              setVrednost(Math.round(IGRA[0].cene[danas]))
            }}
          >
            Igraj ponovo
          </button>
        </div>
      </section>
    )
  }

  const x = IGRA[korak]
  const prava = x.cene[godina]
  const otkriveno = procene.length > korak
  const { max, korak: korakKlizaca } = opsegKlizaca(x.cene[danas])

  const dalje = () => {
    const sledeci = korak + 1
    setKorak(sledeci)
    if (sledeci < IGRA.length) setVrednost(Math.round(IGRA[sledeci].cene[danas]))
  }

  return (
    <section className="calc-joined-card" aria-labelledby="igra-pitanje">
      <div className="calc-result-band">
        <p className="micro-label">
          Pogodi cenu, {korak + 1} od {IGRA.length}
        </p>
        <h2 id="igra-pitanje" className="cene-pitanje">
          Koliko je {godina}. koštao {x.zaKolicinu}?
        </h2>
        <p className="cene-danas">
          Danas košta <strong>{broj(x.cene[danas])} din</strong>.
        </p>
      </div>
      <div className="calc-result-body">
        <label htmlFor="igra-klizac" className="cene-procena">
          Tvoja procena: <strong>{broj(vrednost)} din</strong>
        </label>
        <input
          id="igra-klizac"
          type="range"
          className="range-slider"
          min={0}
          max={max}
          step={korakKlizaca}
          value={vrednost}
          disabled={otkriveno}
          aria-valuetext={`${broj(vrednost)} dinara`}
          onChange={(e) => setVrednost(Number(e.target.value))}
          style={getRangeStyle(vrednost, 0, max)}
        />
        <div aria-live="polite" className="cene-otkrivanje">
          {otkriveno && (
            <p>
              <strong>
                {jePogodak(vrednost, prava) ? 'Pogodak!' : vrednost > prava ? 'Bilo je jeftinije.' : 'Bilo je skuplje.'}
              </strong>{' '}
              Prava cena: {broj(prava)} din. Za minimalac se tada radilo {trajanje(minutaRada(x, godina))}, a danas{' '}
              {trajanje(minutaRada(x, danas))}.
            </p>
          )}
        </div>
        {otkriveno ? (
          <button key="dalje" type="button" className="btn-primary" onClick={dalje}>
            {korak + 1 < IGRA.length ? 'Sledeća namirnica' : 'Vidi rezultat'}
          </button>
        ) : (
          <button key="otkrij" type="button" className="btn-primary" onClick={() => setProcene([...procene, vrednost])}>
            Otkrij pravu cenu
          </button>
        )}
      </div>
    </section>
  )
}

function PodeliRezultat({ period, pogodaka }: { period: Period; pogodaka: number }) {
  const [poruka, setPoruka] = useState('')
  const slika = `${PUTANJA}/slika/${period}-${pogodaka}.png`
  const tekst = `Pogođeno ${pogodaka} od ${IGRA.length} cena iz ${godinaZa(period)}. Koliko ćeš ti?`
  const adresa = () => `${window.location.origin}${PUTANJA}?pre=${period}`
  const saLinkom = () => encodeURIComponent(`${tekst} ${adresa()}`)

  const kopiraj = async () => {
    try {
      await navigator.clipboard.writeText(adresa())
      setPoruka('Link je kopiran.')
    } catch {
      window.prompt('Kopiraj link:', adresa())
    }
  }

  // Telefon: meni za deljenje sa slikom. Ako pregledač to ne ume, deli se link.
  const podeli = async () => {
    try {
      if (!navigator.share) return await kopiraj()
      const blob = await (await fetch(slika)).blob()
      const files = [new File([blob], 'cene-nekad-i-sad.png', { type: 'image/png' })]
      const text = `${tekst} ${adresa()}`
      await navigator.share(navigator.canShare?.({ files }) ? { files, text } : { text })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setPoruka('Deljenje nije uspelo. Preuzmi sliku ili kopiraj link.')
    }
  }

  return (
    <>
      <div className="clanak-podeli">
        <button type="button" className="cene-podeli-glavno" onClick={podeli}>
          Podeli rezultat
        </button>
        <a href={slika} download={`cene-nekad-i-sad-${period}.png`}>
          Preuzmi sliku
        </a>
        <button type="button" onClick={() => window.open(`https://wa.me/?text=${saLinkom()}`, '_blank', 'noopener')}>
          WhatsApp
        </button>
        <button type="button" onClick={() => window.location.assign(`viber://forward?text=${saLinkom()}`)}>
          Viber
        </button>
        <button type="button" onClick={kopiraj}>
          Kopiraj link
        </button>
      </div>
      <p role="status" className="cene-status">
        {poruka}
      </p>
    </>
  )
}

function Hiljadarka({ godina, period }: { godina: Godina; period: Period }) {
  const stavke = ['mleko', 'hleb', 'junetina'].map((id) => NAMIRNICE.find((x) => x.id === id)!)
  return (
    <section aria-labelledby="hiljadarka" className="calc-panel cene-hiljadarka">
      <h2 id="hiljadarka">1.000 dinara iz slamarice</h2>
      <p className="cene-opis">
        Plata može da raste, ali novac koji stoji ne raste. Evo šta je ista novčanica kupovala pre {period} godina, a šta
        kupuje danas.
      </p>
      <dl>
        {stavke.map((x) => (
          <div key={x.id}>
            <dt>{x.naziv}</dt>
            <dd>
              {broj(kolicinaZa(1000, x, godina), 1)} {x.jedinica} <span aria-hidden="true">→</span>
              <span className="sr-only"> tada, a danas </span>{' '}
              <strong>
                {broj(kolicinaZa(1000, x, danas), 1)} {x.jedinica}
              </strong>
            </dd>
          </div>
        ))}
      </dl>
      <p className="cene-linkovi">
        <Link href="/kalkulatori/inflacija">Izračunaj koliko tvoj novac gubi</Link>
        <Link href="/inflacija/kako-zastititi-novac-od-inflacije">Kako zaštititi novac od inflacije</Link>
      </p>
    </section>
  )
}
