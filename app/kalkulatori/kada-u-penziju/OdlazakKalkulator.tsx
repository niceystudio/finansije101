'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import IzborPola from '@/components/calculators/IzborPola'
import {
  calcEyebrowStyle,
  calcHelperTextStyle,
  calcInputStyle,
  calcMicroLabelStyle,
  CalculatorBandStat,
  CalculatorCallout,
  CalculatorDisclaimer,
  CalculatorResultBand,
} from '@/components/calculators/CalculatorPrimitives'
import { useDanas } from '@/lib/danas'
import { godine, mesecaRec } from '@/lib/godine'
import type { Pol } from '@/lib/penzija/obracun'
import {
  danaUMesecu,
  izracunajOdlazak,
  pomeranjePosleNoveGodine,
  punihMeseci,
  uporedi,
  zapocetihMeseci,
  type Datum,
  type Opcija,
  type UlazOdlazak,
  type VrstaOdlaska,
} from '@/lib/penzija/odlazak'

const MESECI = [
  'januar', 'februar', 'mart', 'april', 'maj', 'jun',
  'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar',
]

const NAZIV: Record<VrstaOdlaska, string> = {
  starosna: 'Starosna penzija',
  prevremena: 'Prevremena penzija',
  staz45: 'Sa 45 godina staža',
}

function fmtDatum(x: Datum): string {
  return `${x.d}. ${x.m}. ${x.g}.`
}

/** "2 godine i 3 meseca" od broja meseci. */
function trajanje(meseci: number, padez: 'nom' | 'akuz' = 'nom'): string {
  const g = Math.floor(meseci / 12)
  const m = meseci % 12
  if (g === 0) return `${m} ${mesecaRec(m)}`
  if (m === 0) return godine(g, padez)
  return `${godine(g, padez)} i ${m} ${mesecaRec(m)}`
}

function fmtProcenat(udeo: number): string {
  return (udeo * 100).toLocaleString('sr-RS', { maximumFractionDigits: 2 }) + '%'
}

function niz(od: number, do_: number): number[] {
  return Array.from({ length: do_ - od + 1 }, (_, i) => od + i)
}

function Izbor({
  label, value, onChange, opcije,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  opcije: { value: number; label: string }[]
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ ...calcInputStyle, padding: '12px 8px 12px 10px', minHeight: '46px' }}
    >
      {opcije.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

export default function OdlazakKalkulator() {
  const danas = useDanas()
  const stazHintId = useId()
  const [pol, setPol] = useState<Pol>('zena')
  const [rodjen, setRodjen] = useState<Datum>({ d: 10, m: 5, g: 1965 })
  const [stazG, setStazG] = useState(38)
  const [stazM, setStazM] = useState(0)
  const [radi, setRadi] = useState(true)

  function promeniRodjen(deo: Partial<Datum>) {
    setRodjen((stari) => {
      const novi = { ...stari, ...deo }
      return { ...novi, d: Math.min(novi.d, danaUMesecu(novi.g, novi.m)) }
    })
  }

  const ulaz: UlazOdlazak = { pol, rodjen, stazMeseci: stazG * 12 + stazM, radi, danas }
  // Staž ne može biti duži od vremena proteklog od 15. rođendana.
  const stazError = ulaz.stazMeseci > Math.max(0, punihMeseci(rodjen, danas) - 15 * 12)
  const r = izracunajOdlazak(ulaz)
  const { najranija, bezUmanjenja, prevremena } = r
  const vecMoze = najranija !== null && uporedi(najranija.datum, danas) <= 0
  const doDatuma = najranija ? punihMeseci(danas, najranija.datum) : 0
  const pomeranje = r.starosna && bezUmanjenja?.vrsta === 'starosna'
    ? pomeranjePosleNoveGodine(ulaz, r.starosna.datum)
    : null

  // 45 godina staža ima smisla prikazati samo ako stiže pre starosne penzije.
  const staz45 = r.staz45 && (!r.starosna || uporedi(r.staz45.datum, r.starosna.datum) < 0) ? r.staz45 : null
  const redovi = [r.prevremena, r.starosna, staz45]
    .filter((o): o is Opcija => o !== null)
    .sort((a, b) => uporedi(a.datum, b.datum))

  let objasnjenje: React.ReactNode
  if (!najranija) {
    objasnjenje = <>Za starosnu penziju treba najmanje 15 godina staža, a staž se bez rada više ne povećava.</>
  } else if (najranija.vrsta === 'prevremena') {
    objasnjenje = (
      <>
        Prevremena penzija: tada imaš {trajanje(najranija.uzrastMeseci, 'akuz')} života i {trajanje(najranija.stazMeseci, 'akuz')} staža.
        {' '}
        <a href="#umanjenje">Šta znači umanjenje?</a>
      </>
    )
  } else if (najranija.vrsta === 'staz45') {
    objasnjenje = <>Sa 45 godina staža ideš u penziju bez obzira na godine i bez umanjenja.</>
  } else {
    objasnjenje = (
      <>Starosna penzija: tada imaš {trajanje(najranija.uzrastMeseci, 'akuz')} života i {trajanje(najranija.stazMeseci, 'akuz')} staža.</>
    )
  }

  return (
    <div className="calc-joined-card calc-joined-grid">
      <div className="calc-joined-inputs">
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Tvoji podaci</p>

        <IzborPola value={pol} onChange={setPol} />

        <div role="group" aria-label="Datum rođenja">
          <span style={calcMicroLabelStyle}>Datum rođenja</span>
          <div style={{ display: 'grid', gridTemplateColumns: '72px minmax(0, 1fr) 88px', gap: '8px' }}>
            <Izbor
              label="Dan rođenja" value={rodjen.d} onChange={(d) => promeniRodjen({ d })}
              opcije={niz(1, danaUMesecu(rodjen.g, rodjen.m)).map((n) => ({ value: n, label: `${n}.` }))}
            />
            <Izbor
              label="Mesec rođenja" value={rodjen.m} onChange={(m) => promeniRodjen({ m })}
              opcije={MESECI.map((ime, i) => ({ value: i + 1, label: ime }))}
            />
            <Izbor
              label="Godina rođenja" value={rodjen.g} onChange={(g) => promeniRodjen({ g })}
              opcije={niz(1950, 2008).reverse().map((n) => ({ value: n, label: `${n}.` }))}
            />
          </div>
        </div>

        <div role="group" aria-label="Dosadašnji staž" aria-describedby={stazHintId}>
          <span style={calcMicroLabelStyle}>Dosadašnji staž</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <Izbor
              label="Godine staža" value={stazG} onChange={setStazG}
              opcije={niz(0, 50).map((n) => ({ value: n, label: godine(n) }))}
            />
            <Izbor
              label="Meseci staža" value={stazM} onChange={setStazM}
              opcije={niz(0, 11).map((n) => ({ value: n, label: `${n} ${mesecaRec(n)}` }))}
            />
          </div>
          <p role="alert" style={{ fontSize: '13px', color: 'var(--danger-text)', marginTop: stazError ? '6px' : 0 }}>
            {stazError ? 'Staž je duži od vremena proteklog od 15. rođendana. Proveri unos.' : ''}
          </p>
          <p id={stazHintId} style={calcHelperTextStyle}>
            Staž osiguranja za koji su uplaćeni doprinosi. Dodatni staž za decu se ne računa u uslov.
          </p>
        </div>

        <div role="group" aria-label="Da li i dalje radiš?">
          <span style={calcMicroLabelStyle}>Da li i dalje radiš?</span>
          <div className="calc-segmented">
            <button type="button" aria-pressed={radi} onClick={() => setRadi(true)}>Da</button>
            <button type="button" aria-pressed={!radi} onClick={() => setRadi(false)}>Ne</button>
          </div>
          <p style={calcHelperTextStyle}>
            {radi ? 'Računamo da radiš bez prekida do penzije.' : 'Računamo da staž ostaje isti kao danas.'}
          </p>
        </div>
      </div>

      <div
        style={{ display: 'flex', flexDirection: 'column', minWidth: 0, opacity: stazError ? 0.4 : 1, transition: 'opacity 0.2s' }}
        aria-hidden={stazError || undefined}
        inert={stazError}
      >
        <div aria-live="polite">
          <CalculatorResultBand
            eyebrow="Najranije možeš u penziju"
            figure={!najranija ? 'Nema uslova' : vecMoze ? 'Već sada' : fmtDatum(najranija.datum)}
            sub={
              najranija && !vecMoze
                ? doDatuma >= 1 ? <>Za oko {trajanje(doDatuma, 'akuz')}</> : <>Za manje od mesec dana</>
                : undefined
            }
            stats={
              najranija ? (
                <>
                  <CalculatorBandStat
                    label={najranija.umanjenje > 0 ? 'Penzija manja za' : 'Umanjenje penzije'}
                    vrednost={najranija.umanjenje > 0 ? fmtProcenat(najranija.umanjenje) : 'Nema'}
                    opis={najranija.umanjenje > 0 ? 'doživotno, zbog ranijeg odlaska' : undefined}
                    boja={najranija.umanjenje > 0 ? 'var(--warning-text)' : 'var(--success-text)'}
                  />
                  {prevremena && bezUmanjenja && (
                    <CalculatorBandStat label="Puna penzija od" vrednost={fmtDatum(bezUmanjenja.datum)} opis="bez umanjenja" />
                  )}
                </>
              ) : (
                <CalculatorBandStat label="Nedostaje staža" vrednost={trajanje(r.nedostajeStaza)} boja="var(--danger-text)" />
              )
            }
            footnote={objasnjenje}
          />
        </div>

        <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {redovi.length > 0 && (
            <div>
              <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Tvoje mogućnosti</p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {redovi.map((o) => (
                  <li
                    key={o.vrsta}
                    style={{
                      display: 'flex', justifyContent: 'space-between', gap: '16px',
                      padding: '12px 0', borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {NAZIV[o.vrsta]}
                      <span style={{ display: 'block', fontSize: '12px', fontWeight: 400, color: 'var(--text-muted)', marginTop: '2px' }}>
                        uzrast {trajanje(o.uzrastMeseci)}, staž {trajanje(o.stazMeseci)}
                      </span>
                    </span>
                    <span className="tabular" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {uporedi(o.datum, danas) <= 0 ? 'već sada' : fmtDatum(o.datum)}
                      <span
                        style={{
                          display: 'block', fontSize: '12px', fontWeight: 400, marginTop: '2px',
                          color: o.umanjenje > 0 ? 'var(--warning-text)' : 'var(--success-text)',
                        }}
                      >
                        {o.umanjenje > 0 ? `manja za ${fmtProcenat(o.umanjenje)}` : 'bez umanjenja'}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {prevremena && bezUmanjenja && (
            <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>
              Ako sačekaš još oko {trajanje(zapocetihMeseci(prevremena.datum, bezUmanjenja.datum), 'akuz')}, dobijaš punu penziju,
              bez umanjenja{radi ? ', i skupljaš još staža' : ''}.
            </p>
          )}

          {pomeranje && r.starosna && (
            <CalculatorCallout tone="warning" style={{ fontSize: '13px' }}>
              Granica za žene raste 1. januara. Ako zahtev za starosnu penziju ne predaš do 31. 12. {r.starosna.datum.g}.,
              uslov po godinama ispunjavaš tek {fmtDatum(pomeranje)}
            </CalculatorCallout>
          )}

          {!radi && (
            <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>
              Ako ti se doprinosi ponovo uplaćuju, staž nastavlja da raste, pa datum može biti raniji.
            </p>
          )}

          <Link href="/kalkulatori/penzija/" style={{ fontSize: '14px', fontWeight: 600 }}>
            Izračunaj kolika će biti penzija →
          </Link>

          <CalculatorDisclaimer>
            Rezultati su okvirna procena i ne predstavljaju finansijski savet. Ovo nije zvaničan obračun PIO fonda.
            Računa se po uslovima koji važe danas, a započeti mesec ranijeg odlaska računa se kao ceo. Beneficirani
            staž, invalidska i porodična penzija imaju posebna pravila i nisu obuhvaćeni.
          </CalculatorDisclaimer>
        </div>
      </div>
    </div>
  )
}
