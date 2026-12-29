'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'

import { IGRA, NAMIRNICE, PERIODI, SADA, SATNICA, type Godina, type Period } from '@/lib/cene/podaci'
import {
  broj, godinaZa, jePogodak, kolicinaZa, minutaRada, opsegKlizaca, procitajPeriod,
  promenaCene, promenaTekst, trajanje,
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
        <h2 id="cene-poredjenje">Koliko je šta poskupelo od {godina}.</h2>
        <p className="cene-opis">
          Prosečna maloprodajna cena u Srbiji, novembar {godina}. i novembar {SADA}. Ispod cene je koliko se za namirnicu
          radi za minimalac: satnica je tada bila {broj(SATNICA[godina])} din, a danas je {broj(SATNICA[danas])} din.
        </p>
        <ul className="cene-kartice">
          {NAMIRNICE.map((x) => {
            const promena = promenaCene(x, godina)
            return (
              <li key={x.id} className="card cene-kartica">
                <div className="cene-vrh">
                  <h3>
                    {x.naziv} <span>1 {x.jedinica}</span>
                  </h3>
                  <p className={promena > 0 ? 'cene-vise' : 'cene-manje'}>{promenaTekst(promena)}</p>
                </div>
                <dl>
                  <div>
                    <dt>{godina}.</dt>
                    <dd>{broj(x.cene[godina])} din</dd>
                  </div>
                  <div className="cene-sada">
                    <dt>Danas</dt>
                    <dd>{broj(x.cene[danas])} din</dd>
                  </div>
                </dl>
                <p className="cene-rad">
                  Za minimalac: {trajanje(minutaRada(x, godina))} <span aria-hidden="true">→</span>
                  <span className="sr-only"> tada, a danas </span> {trajanje(minutaRada(x, danas))} rada
                </p>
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

  const naKorak = (k: number) => {
    setKorak(k)
    if (k < IGRA.length) setVrednost(Math.round(IGRA[k].cene[danas]))
  }

  return (
    <div className="cene-igra">
      {korak < IGRA.length ? (
        <Pitanje
          godina={godina}
          korak={korak}
          vrednost={vrednost}
          otkriveno={procene.length > korak}
          onVrednost={setVrednost}
          onOtkrij={() => setProcene([...procene, vrednost])}
          onDalje={() => naKorak(korak + 1)}
        />
      ) : (
        <Kraj
          period={period}
          pogodaka={brojPogodaka(procene, godina)}
          onPonovo={() => {
            setProcene([])
            naKorak(0)
          }}
        />
      )}
      <Rezultati godina={godina} procene={procene} />
    </div>
  )
}

function brojPogodaka(procene: number[], godina: Godina): number {
  return procene.filter((p, i) => jePogodak(p, IGRA[i].cene[godina])).length
}

function Pitanje({
  godina, korak, vrednost, otkriveno, onVrednost, onOtkrij, onDalje,
}: {
  godina: Godina
  korak: number
  vrednost: number
  otkriveno: boolean
  onVrednost: (v: number) => void
  onOtkrij: () => void
  onDalje: () => void
}) {
  const x = IGRA[korak]
  const prava = x.cene[godina]
  const { max, korak: korakKlizaca } = opsegKlizaca(x.cene[danas])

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
          onChange={(e) => onVrednost(Number(e.target.value))}
          style={getRangeStyle(vrednost, 0, max)}
        />
        <div aria-live="polite" className="cene-otkrivanje">
          {otkriveno && (
            <>
              <p>
                <strong>
                  {jePogodak(vrednost, prava) ? 'Pogodak!' : vrednost > prava ? 'Bilo je jeftinije.' : 'Bilo je skuplje.'}
                </strong>{' '}
                Prava cena: <strong>{broj(prava)} din</strong>, do danas{' '}
                <strong>{promenaTekst(promenaCene(x, godina))}</strong>.
              </p>
              <p className="cene-sitno">
                Za minimalac: {trajanje(minutaRada(x, godina))} rada tada, {trajanje(minutaRada(x, danas))} danas.
              </p>
            </>
          )}
        </div>
        {otkriveno ? (
          <button key="dalje" type="button" className="btn-primary" onClick={onDalje}>
            {korak + 1 < IGRA.length ? 'Sledeća namirnica' : 'Vidi rezultat'}
          </button>
        ) : (
          <button key="otkrij" type="button" className="btn-primary" onClick={onOtkrij}>
            Otkrij pravu cenu
          </button>
        )}
      </div>
    </section>
  )
}

function Kraj({ period, pogodaka, onPonovo }: { period: Period; pogodaka: number; onPonovo: () => void }) {
  return (
    <section className="calc-joined-card" aria-labelledby="igra-kraj">
      <div className="calc-result-band cene-kraj">
        <p className="micro-label">Kraj igre</p>
        <h2 id="igra-kraj">
          Pogođeno {pogodaka} od {IGRA.length}
        </h2>
        <p>Pošalji izazov dalje: slika ne otkriva stare cene.</p>
      </div>
      <div className="calc-result-body">
        <PodeliRezultat period={period} pogodaka={pogodaka} />
        <button type="button" className="btn-secondary" onClick={onPonovo}>
          Igraj ponovo
        </button>
      </div>
    </section>
  )
}

/** Tabela pored pitanja: popunjava se posle svake procene. */
function Rezultati({ godina, procene }: { godina: Godina; procene: number[] }) {
  return (
    <section className="calc-panel cene-rezultati" aria-labelledby="igra-rezultati">
      <div className="cene-vrh">
        <h2 id="igra-rezultati">Tvoji rezultati</h2>
        <p>
          {brojPogodaka(procene, godina)} / {IGRA.length}
        </p>
      </div>
      <div className="cene-tabela" role="region" aria-label="Tvoje procene i prave cene" tabIndex={0}>
        <table className="calc-table">
          <thead>
            <tr>
              <th scope="col">Namirnica</th>
              <th scope="col">Tvoja procena</th>
              <th scope="col">Cena {godina}.</th>
              <th scope="col">Do danas</th>
            </tr>
          </thead>
          <tbody>
            {IGRA.map((x, i) => {
              const procena = procene[i]
              if (procena === undefined) {
                return (
                  <tr key={x.id} className="cene-ceka">
                    <td>{x.naziv}</td>
                    <td>?</td>
                    <td>?</td>
                    <td>?</td>
                  </tr>
                )
              }
              const promena = promenaCene(x, godina)
              return (
                <tr key={x.id}>
                  <td>{x.naziv}</td>
                  <td>
                    {broj(procena)} din{' '}
                    {jePogodak(procena, x.cene[godina]) && (
                      <span className="cene-manje" role="img" aria-label="pogodak">
                        ✓
                      </span>
                    )}
                  </td>
                  <td>{broj(x.cene[godina])} din</td>
                  <td className={promena > 0 ? 'cene-vise' : 'cene-manje'}>{promenaTekst(promena)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="cene-sitno">Pogodak je procena do 15% od prave cene.</p>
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
