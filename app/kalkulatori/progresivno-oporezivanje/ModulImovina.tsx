'use client'

import { useState } from 'react'
import {
  calcEyebrowStyle,
  CalculatorBandStat,
  CalculatorResultBand,
} from '@/components/calculators/CalculatorPrimitives'
import { proveriRazrede, uPare } from '@/lib/porezi/aritmetika.ts'
import { VAZECE } from '@/lib/porezi/parametri.ts'
import { novaNekretnina, type StanjeImovina } from '@/lib/porezi/stanje.ts'
import { proveriNekretnine, type Nekretnina, type ObracunImovina } from '@/lib/porezi/imovina.ts'
import {
  BrojPolje,
  MobilnoSklopivo,
  Odeljak,
  OznakaIzvor,
  OznakaPretpostavka,
  PoredjenjeTraka,
  Poruke,
  Prekidac,
  RazrediEditor,
  Segment,
  TabelaPoredjenja,
  TekstPolje,
  bojaRazlike,
  fmtBroj,
  fmtIznos,
  fmtRazlika,
} from './polja'

const KORAK = 100

function KarticaNekretnine({
  n,
  redniBroj,
  izmeni,
  ukloni,
  mozeUkloniti,
  pocetnoOtvorena,
  kursEur,
}: {
  n: Nekretnina
  redniBroj: number
  izmeni: (izmena: Partial<Nekretnina>) => void
  ukloni: () => void
  mozeUkloniti: boolean
  pocetnoOtvorena: boolean
  kursEur: number
}) {
  // Na telefonu je kartica sklopljena u jedan red; na desktopu je forma uvek otvorena (CSS).
  const [otvorena, setOtvorena] = useState(pocetnoOtvorena)
  const ime = n.naziv.trim() || `Nekretnina ${redniBroj}`
  const oznake = [n.primarniDom ? 'živim tu' : null, n.izdaje ? 'izdaje se' : null, n.prazna ? `prazna ${n.mesecaPrazna} mes.` : null].filter(Boolean)
  return (
    <div
      style={{
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        background: 'var(--surface-inset)',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <div className="pp-mob-only" style={{ justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ime}</p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {[n.opstina.trim() || 'opština nije uneta', `${fmtBroj(n.vrednostEur)} EUR`, n.udeo < 100 ? `udeo ${fmtBroj(n.udeo, 2)}%` : null, ...oznake].filter(Boolean).join(' · ')}
          </p>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>≈ {fmtBroj(Math.round((n.vrednostEur * kursEur) / 100_000) / 10, 1)} mil. RSD</p>
        </div>
        <button
          type="button"
          className="calc-chip-btn"
          aria-expanded={otvorena}
          onClick={() => setOtvorena(!otvorena)}
          style={{ minHeight: '34px', padding: '6px 12px', fontSize: '13px', flexShrink: 0 }}
        >
          {otvorena ? 'Zatvori' : 'Izmeni'}
        </button>
      </div>
      <div className={`pp-sklopivo${otvorena ? '' : ' pp-zatvoreno'}`} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {n.naziv.trim() || `Nekretnina ${redniBroj}`}
        </p>
        <button
          type="button"
          onClick={ukloni}
          disabled={!mozeUkloniti}
          style={{
            fontSize: '13px',
            color: 'var(--danger-text)',
            background: 'none',
            border: 'none',
            cursor: mozeUkloniti ? 'pointer' : 'not-allowed',
            opacity: mozeUkloniti ? 1 : 0.4,
            padding: '4px 0',
            textDecoration: 'underline',
          }}
        >
          Ukloni
        </button>
      </div>
      <TekstPolje label="Naziv nekretnine" value={n.naziv} onChange={(v) => izmeni({ naziv: v })} placeholder="npr. Stan na Vračaru" />
      <TekstPolje label="Grad / opština" value={n.opstina} onChange={(v) => izmeni({ opstina: v })} placeholder="npr. Beograd" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
        <BrojPolje label="Površina" value={n.povrsina} onChange={(v) => izmeni({ povrsina: v })} min={0} max={100_000} decimale={1} sufiks="m²" />
        <BrojPolje label="Udeo vlasništva" value={n.udeo} onChange={(v) => izmeni({ udeo: v })} min={1} max={100} decimale={2} sufiks="%" />
      </div>
      <BrojPolje
        label="Procenjena tržišna vrednost"
        value={n.vrednostEur}
        onChange={(v) => izmeni({ vrednostEur: v })}
        min={0}
        max={1e10}
        sufiks="EUR"
        tooltip="Cena po kojoj bi nekretnina mogla da se proda. Ona nije isto što i poreska osnovica: osnovicu utvrđuje opština na osnovu prosečne cene kvadrata u zoni i površine, uz moguće umanjenje za starost objekta."
      />
      <BrojPolje
        label="Poreska osnovica iz rešenja (opciono)"
        value={n.osnovicaIzResenja}
        onChange={(v) => izmeni({ osnovicaIzResenja: v })}
        min={0}
        max={1e12}
        sufiks="RSD"
        tooltip="Ako imate rešenje o porezu na imovinu, upišite osnovicu za celu nekretninu. Tada se koristi ona umesto procene iz tržišne vrednosti."
        pomoc="Ostavite 0 ako nemate rešenje."
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <Prekidac
          label="Ovo je primarni dom (u njemu živim)"
          checked={n.primarniDom}
          onChange={(v) => izmeni({ primarniDom: v, ...(v ? { prazna: false, izdaje: false } : {}) })}
          tooltip="Za stan ili kuću u kojoj vlasnik stanuje porez se danas umanjuje za 50%, a najviše 20.000 RSD godišnje."
        />
        <Prekidac label="Nekretnina se izdaje" checked={n.izdaje} onChange={(v) => izmeni({ izdaje: v, ...(v ? { prazna: false, primarniDom: false } : {}) })} />
        <Prekidac label="Nekretnina je prazna" checked={n.prazna} onChange={(v) => izmeni({ prazna: v, ...(v ? { izdaje: false, primarniDom: false } : { mesecaPrazna: 0 }) })} />
        {n.prazna ? (
          <BrojPolje
            label="Koliko dugo je prazna"
            value={n.mesecaPrazna}
            onChange={(v) => izmeni({ mesecaPrazna: v })}
            min={0}
            max={600}
            sufiks="mes."
            pomoc={n.mesecaPrazna > 12 ? 'Duže od 12 meseci: ulazi u hipotetički dodatni namet.' : 'Dodatni namet bi se odnosio samo na stanove prazne duže od 12 meseci.'}
          />
        ) : null}
      </div>
      </div>
    </div>
  )
}

export default function ModulImovina({
  s,
  set,
  kursEur,
  setKurs,
  valuta,
  setValuta,
  rez,
}: {
  s: StanjeImovina
  set: (izmena: Partial<StanjeImovina>) => void
  kursEur: number
  setKurs: (v: number) => void
  valuta: 'RSD' | 'EUR'
  setValuta: (v: 'RSD' | 'EUR') => void
  rez: ObracunImovina
}) {
  const poruke = proveriNekretnine(s.nekretnine)
  const greskeRazreda = [
    ...proveriRazrede(s.razrediDanas).map((g) => `Stope danas: ${g}`),
    ...(s.sopstveneStope ? proveriRazrede(s.razrediPredlog).map((g) => `Hipotetičke stope: ${g}`) : []),
  ]
  const spremno = poruke.length === 0 && greskeRazreda.length === 0
  const izmeniNekretninu = (id: string, izmena: Partial<Nekretnina>) => {
    const nove = s.nekretnine.map((n) => {
      if (n.id === id) return { ...n, ...izmena }
      // Samo jedna nekretnina može biti primarni dom.
      if (izmena.primarniDom) return { ...n, primarniDom: false }
      return n
    })
    set({ nekretnine: nove })
  }
  const f = (pare: number, korak = KORAK) => fmtIznos(pare, valuta, kursEur, valuta === 'EUR' ? 1 : korak)
  const fr = (pare: number) => fmtRazlika(pare, valuta, kursEur, valuta === 'EUR' ? 1 : KORAK)
  const [noveIds, setNoveIds] = useState<string[]>([])
  const imaPraznih = s.nekretnine.some((n) => n.prazna && n.mesecaPrazna > 12)

  return (
    <div className="calc-joined-card pp-modul-grid">
      <div className="calc-joined-inputs pp-osn">
        <Odeljak naslov={`Nekretnine (${s.nekretnine.length})`}>
          {s.nekretnine.map((n, i) => (
            <KarticaNekretnine
              key={n.id}
              n={n}
              redniBroj={i + 1}
              izmeni={(iz) => izmeniNekretninu(n.id, iz)}
              ukloni={() => set({ nekretnine: s.nekretnine.filter((x) => x.id !== n.id) })}
              mozeUkloniti={s.nekretnine.length > 1}
              pocetnoOtvorena={noveIds.includes(n.id)}
              kursEur={kursEur}
            />
          ))}
          <button
            type="button"
            className="calc-chip-btn"
            onClick={() => {
              const nova = novaNekretnina({ naziv: '', udeo: 100 })
              setNoveIds((ids) => [...ids, nova.id])
              set({ nekretnine: [...s.nekretnine, nova] })
            }}
          >
            + Dodaj nekretninu
          </button>
        </Odeljak>
      </div>
      <div className="calc-joined-inputs pp-vise">
        <MobilnoSklopivo naslov="Parametri simulacije (kurs, osnovica, stope)">
            <Odeljak naslov="Parametri simulacije">
              <BrojPolje
                label="Kurs evra"
                value={kursEur}
                onChange={setKurs}
                min={1}
                max={1000}
                decimale={4}
                sufiks="RSD"
                pomoc="Srednji kurs NBS 4.12.2026: 117,65 RSD. Koristi se i u modulu Nasledstvo."
              />
              <details>
                <summary style={{ fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: 'var(--text-primary)' }}>
                  Napredna podešavanja: osnovica, stope i namet na prazne stanove
                </summary>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '8px 0 12px', lineHeight: 1.5 }}>
                  Trenutno: osnovica {fmtBroj(s.odnosOsnovicePct, 1)}% tržišne vrednosti, danas {s.nacinDanas === 'opstina' ? 'zbir po opštini' : 'svaka nekretnina posebno'}, u predlogu {s.sopstveneStope ? 'sopstvene stope' : 'iste stope kao danas na zbir svih nekretnina'}, dodatni namet na prazne {fmtBroj(s.dodatniPorezPrazniPct, 2)}% (ilustrativno).
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <BrojPolje
                    label="Poreska osnovica kao % tržišne vrednosti"
                    value={s.odnosOsnovicePct}
                    onChange={(v) => set({ odnosOsnovicePct: v })}
                    min={1}
                    max={100}
                    decimale={1}
                    sufiks="%"
                    tooltip="Pretpostavka za nekretnine bez rešenja. Zakonska osnovica je obično niža od tržišne vrednosti jer se računa po prosečnoj ceni kvadrata u zoni i može se umanjiti za amortizaciju do 40%."
                    pomoc={<><OznakaPretpostavka /> Koristi se samo kada nije upisana osnovica iz rešenja.</>}
                  />
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '7px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      Kako se skala primenjuje danas <OznakaPretpostavka />
                    </p>
                    <Segment
                      label="Kako se skala primenjuje danas"
                      value={s.nacinDanas}
                      onChange={(v) => set({ nacinDanas: v })}
                      opcije={[
                        { value: 'opstina', label: 'Zbir po opštini' },
                        { value: 'pojedinacno', label: 'Svaka posebno' },
                      ]}
                    />
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
                      Danas svaka opština obračunava porez samo za nekretnine na svojoj teritoriji. Program predlaže zbir svih nekretnina vlasnika.
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '7px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      Stope danas (zakonski maksimum) <OznakaIzvor>Zakon</OznakaIzvor>
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', lineHeight: 1.5 }}>
                      Opština određuje stopu do ovog maksimuma. Ako znate stope svoje opštine, upišite ih.
                    </p>
                    <RazrediEditor naslov="Stope za trenutni scenario" razredi={s.razrediDanas} onChange={(r) => set({ razrediDanas: r })} korakGranice={10_000_000} />
                  </div>
                  <Prekidac
                    label="Zadaj sopstvene hipotetičke stope"
                    checked={s.sopstveneStope}
                    onChange={(v) => set({ sopstveneStope: v, ...(v ? { razrediPredlog: s.razrediDanas.map((r) => ({ ...r })) } : {}) })}
                    tooltip="Program kaže da se porez na imovinu menja zbirnim obračunom, a ne promenom stopa. Zato su podrazumevano iste stope kao danas."
                  />
                  {s.sopstveneStope ? (
                    <RazrediEditor naslov="Hipotetičke stope na zbirnu osnovicu" razredi={s.razrediPredlog} onChange={(r) => set({ razrediPredlog: r })} korakGranice={10_000_000} />
                  ) : (
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                      Hipotetički scenario koristi iste stope kao danas, ali na zbir svih nekretnina.
                    </p>
                  )}
                  <BrojPolje
                    label="Dodatni namet na prazne stanove"
                    value={s.dodatniPorezPrazniPct}
                    onChange={(v) => set({ dodatniPorezPrazniPct: v })}
                    min={0}
                    max={10}
                    decimale={2}
                    sufiks="%"
                    tooltip="Program kaže da gradovi mogu da uvedu dodatni namet na stanove prazne duže od 12 meseci, ali ne navodi iznos. Ovde je to godišnji procenat poreske osnovice."
                    pomoc={<><OznakaPretpostavka>Ilustrativno</OznakaPretpostavka> Godišnje, na osnovicu praznog stana.</>}
                  />
                </div>
              </details>
            </Odeljak>
        </MobilnoSklopivo>
      </div>

      <div className="pp-rez" id="pp-rezultat-imovina">
        {!spremno ? (
          <div className="calc-result-body">
            <Poruke poruke={[...poruke, ...greskeRazreda]} />
          </div>
        ) : (
          <>
            <CalculatorResultBand
              eyebrow="Razlika u godišnjem porezu na imovinu"
              figure={<span style={{ color: bojaRazlike(rez.razlika) }}>≈ {fr(rez.razlika)}</span>}
              figureSize="md"
              sub={valuta === 'RSD' ? 'Godišnje, zaokruženo na 100 RSD. Plus znači više poreza u hipotetičkom scenariju.' : `Godišnje, po kursu ${fmtBroj(kursEur, 4)} RSD.`}
              stats={
                <>
                  <CalculatorBandStat label="Procena danas" vrednost={f(rez.porezDanas)} dot="var(--chart-contribution)" />
                  <CalculatorBandStat label="Hipotetički progresivni" vrednost={f(rez.porezPredlogOsnovni)} dot="var(--brand-navy)" />
                  <CalculatorBandStat
                    label="Dodatni namet, prazni stanovi"
                    vrednost={f(rez.dodatniPrazni)}
                    dot="var(--chart-inflation)"
                    opis={imaPraznih ? 'Ilustrativna stopa.' : 'Nema stanova praznih duže od 12 meseci.'}
                  />
                </>
              }
            />
            <div className="calc-result-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Prikaz u valuti</p>
                <div style={{ width: '160px' }}>
                  <Segment label="Valuta prikaza" value={valuta} onChange={setValuta} opcije={[{ value: 'RSD', label: 'RSD' }, { value: 'EUR', label: 'EUR' }]} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                {[
                  { l: 'Ukupna tržišna vrednost', v: fmtIznos(uPare(rez.ukupnoTrzisnaEur * kursEur), valuta, kursEur, valuta === 'EUR' ? 1000 : 10_000) },
                  { l: 'Vaš udeo (tržišno)', v: fmtIznos(rez.ukupnoTrzisnaUdeoRsd, valuta, kursEur, valuta === 'EUR' ? 1000 : 10_000) },
                  { l: 'Broj nekretnina', v: fmtBroj(rez.brojNekretnina) },
                  { l: 'Ukupna površina', v: `${fmtBroj(rez.ukupnaPovrsina, 1)} m²` },
                  { l: 'Broj opština', v: fmtBroj(rez.brojOpstina) },
                ].map((x) => (
                  <div key={x.l} style={{ background: 'var(--surface-inset)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>{x.l}</p>
                    <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{x.v}</p>
                  </div>
                ))}
              </div>

              <PoredjenjeTraka
                stavke={[
                  { label: 'Danas', vrednost: rez.porezDanas, prikaz: f(rez.porezDanas), boja: 'var(--chart-contribution)' },
                  { label: 'Hipotetički (zbirno)', vrednost: rez.porezPredlogOsnovni, prikaz: f(rez.porezPredlogOsnovni), boja: 'var(--brand-navy)' },
                  { label: 'Hipotetički + prazni stanovi', vrednost: rez.porezPredlog, prikaz: f(rez.porezPredlog), boja: 'var(--chart-inflation)' },
                ]}
              />

              <MobilnoSklopivo naslov="Detaljan obračun po nekretnini i opštini">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
<div>
                <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Detaljan obračun po nekretnini</p>
                <TabelaPoredjenja
                  redovi={[
                    ...rez.stavke.flatMap((st, i) => [
                      {
                        label: (
                          <>
                            {st.naziv.trim() || `Nekretnina ${i + 1}`}
                            <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>
                              {st.opstina || 'bez opštine'} · osnovica {f(st.osnovica, 1000)}
                              {st.osnovicaIzResenja ? ' (iz rešenja)' : ` (${fmtBroj(s.odnosOsnovicePct, 1)}% tržišne vrednosti udela)`}
                            </span>
                          </>
                        ),
                        danas: f(st.porezDanas, 1),
                        predlog: f(st.porezPredlog, 1),
                      },
                      ...(st.dodatniPrazna > 0
                        ? [{ label: 'Dodatni namet (prazan duže od 12 meseci)', danas: '', predlog: f(st.dodatniPrazna, 1), uvuceno: true }]
                        : []),
                    ]),
                    { label: 'Ukupno godišnje', danas: f(rez.porezDanas, 1), predlog: f(rez.porezPredlog, 1), istaknuto: true },
                  ]}
                />
              </div>

              <div>
                <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Vrednost i porez po opštinama</p>
                <div className="calc-table-wrap" style={{ overflowX: 'auto', boxShadow: 'none' }}>
                  <table className="calc-table pp-tabela" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr>
                        <th scope="col" style={{ textAlign: 'left' }}>Opština</th>
                        <th scope="col" style={{ textAlign: 'right' }}>Tržišna vrednost udela</th>
                        <th scope="col" style={{ textAlign: 'right' }}>Osnovica</th>
                        <th scope="col" style={{ textAlign: 'right' }}>Porez danas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rez.poOpstinama.map((o) => (
                        <tr key={o.opstina}>
                          <th scope="row" style={{ textAlign: 'left', fontWeight: 500 }}>{o.opstina}</th>
                          <td data-label="Tržišno (udeo)" style={{ textAlign: 'right' }}>{f(o.trzisnaUdeoRsd, 1000)}</td>
                          <td data-label="Osnovica" style={{ textAlign: 'right' }}>{f(o.osnovica, 1000)}</td>
                          <td data-label="Porez danas" style={{ textAlign: 'right' }}>{f(o.porezDanas, 1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
                </div>
              </MobilnoSklopivo>

              <MobilnoSklopivo naslov="Zašto tržišna vrednost nije poreska osnovica">
<div className="calc-panel-soft" style={{ fontSize: '13px', lineHeight: 1.6 }}>
                <p style={{ fontWeight: 700, marginBottom: '6px' }}>Tržišna vrednost nije poreska osnovica</p>
                <p>
                  Porez na imovinu se ne računa od cene po kojoj biste prodali stan. Osnovicu utvrđuje opština: površina puta prosečna cena kvadrata
                  u zoni iz prethodne godine, uz moguće umanjenje za starost objekta (do 1% godišnje, najviše 40%). Zato kalkulator koristi osnovicu iz
                  rešenja kada je imate, a inače pretpostavku od {fmtBroj(s.odnosOsnovicePct, 1)}% tržišne vrednosti. Stope su zakonski maksimum
                  (0,4% do 10 miliona, 0,6% do 25 miliona, 1% do 50 miliona i 2% iznad), a stvarne stope vaše opštine mogu biti niže.
                  Umanjenje za primarni dom ({VAZECE.umanjenjeZaStanovanjePct}%, najviše {fmtBroj(VAZECE.umanjenjeZaStanovanjeNajvise)} RSD)
                  primenjeno je u oba scenarija, jer program ne kaže da se ukida.
                </p>
              </div>
              </MobilnoSklopivo>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
