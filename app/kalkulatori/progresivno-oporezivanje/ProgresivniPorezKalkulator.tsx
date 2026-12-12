'use client'

import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { CalculatorDisclaimer } from '@/components/calculators/CalculatorPrimitives'
import { proveriRazrede } from '@/lib/porezi/aritmetika.ts'
import { obracunImovine, proveriNekretnine } from '@/lib/porezi/imovina.ts'
import { obracunNasledstva, proveriNasledstvo } from '@/lib/porezi/nasledstvo.ts'
import {
  PRIMERI,
  podrazumevanoStanje,
  procitajStanje,
  zapisiStanje,
  type Modul,
  type Stanje,
  type StanjeImovina,
  type StanjeNasledstvo,
  type StanjeZarada,
} from '@/lib/porezi/stanje.ts'
import { obracunUkupno } from '@/lib/porezi/ukupno.ts'
import { obracunZarade, proveriZaradu } from '@/lib/porezi/zarada.ts'
import ModulImovina from './ModulImovina'
import ModulNasledstvo from './ModulNasledstvo'
import ModulUkupno from './ModulUkupno'
import ModulZarada from './ModulZarada'
import { OznakaPretpostavka, bojaRazlike, fmtBroj, fmtIznos, fmtProcenat, fmtRazlika } from './polja'

const MODULI: { id: Modul; broj: number; kratko: string; naslov: string; opis: string }[] = [
  {
    id: 'zarada',
    broj: 1,
    kratko: 'Plata',
    naslov: 'Koliko bi se promenila moja plata?',
    opis: 'Unesite svoju mesečnu zaradu i pogledajte kako bi različiti modeli progresivnog oporezivanja mogli da utiču na vaše prihode.',
  },
  {
    id: 'imovina',
    broj: 2,
    kratko: 'Nekretnine',
    naslov: 'Koliki bi porez mogao da plaća vlasnik više nekretnina?',
    opis: 'Predlog predviđa da se porez obračunava progresivno na osnovu zbirne vrednosti svih nekretnina jednog vlasnika.',
  },
  {
    id: 'nasledstvo',
    broj: 3,
    kratko: 'Nasledstvo',
    naslov: 'Koliki bi porez mogao da se plati na nasledstvo?',
    opis: 'Predlog navodi veće stope za velika nasledstva, uz zaštitu supružnika, porodičnog doma i visok neoporezivi iznos po nasledniku.',
  },
  {
    id: 'ukupno',
    broj: 4,
    kratko: 'Ukupno',
    naslov: 'Kako bi poreska reforma uticala na moje ukupne finansije?',
    opis: 'Zbir rezultata iz prethodna tri modula: trenutni i hipotetički scenario, razlika u dinarima i procentima.',
  },
]

export default function ProgresivniPorezKalkulator() {
  const [stanje, setStanje] = useState<Stanje>(podrazumevanoStanje)
  const [modul, setModul] = useState<Modul>('zarada')
  const [valuta, setValuta] = useState<'RSD' | 'EUR'>('RSD')
  const [poruka, setPoruka] = useState<string | null>(null)
  const [aktivniPrimer, setAktivniPrimer] = useState<string | null>(null)

  // Stanje iz linka (#s=...) učitava se posle prvog iscrtavanja, jer server ne vidi heš.
  useEffect(() => {
    const m = window.location.hash.match(/s=([A-Za-z0-9_-]+)/)
    if (!m) return
    const procitano = procitajStanje(m[1])
    if (procitano) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- jednokratno čitanje iz URL-a
      setStanje(procitano)
      setPoruka('Učitane su vrednosti iz sačuvanog linka.')
    }
  }, [])

  const setZarada = (izmena: Partial<StanjeZarada>) => {
    setAktivniPrimer(null)
    setStanje((s) => ({ ...s, zarada: { ...s.zarada, ...izmena } }))
  }
  const setImovina = (izmena: Partial<StanjeImovina>) => {
    setAktivniPrimer(null)
    setStanje((s) => ({ ...s, imovina: { ...s.imovina, ...izmena } }))
  }
  const setNasledstvo = (izmena: Partial<StanjeNasledstvo>) => {
    setAktivniPrimer(null)
    setStanje((s) => ({ ...s, nasledstvo: { ...s.nasledstvo, ...izmena } }))
  }

  const z = stanje.zarada
  const im = stanje.imovina
  const na = stanje.nasledstvo

  const rezZarada = useMemo(() => obracunZarade(z), [z])
  const rezImovina = useMemo(
    () =>
      obracunImovine(im.nekretnine, {
        kursEur: stanje.kursEur,
        odnosOsnovicePct: im.odnosOsnovicePct,
        razrediDanas: im.razrediDanas,
        razrediPredlog: im.sopstveneStope ? im.razrediPredlog : im.razrediDanas,
        dodatniPorezPrazniPct: im.dodatniPorezPrazniPct,
        nacinDanas: im.nacinDanas,
      }),
    [im, stanje.kursEur],
  )
  const rezNasledstvo = useMemo(() => obracunNasledstva({ ...na, kursEur: stanje.kursEur }), [na, stanje.kursEur])

  const zaradaOk = proveriZaradu(z).length === 0 && proveriRazrede(z.razredi).length === 0
  const imovinaOk =
    proveriNekretnine(im.nekretnine).length === 0 &&
    proveriRazrede(im.razrediDanas).length === 0 &&
    (!im.sopstveneStope || proveriRazrede(im.razrediPredlog).length === 0)
  const nasledstvoOk = proveriNasledstvo({ ...na, kursEur: stanje.kursEur }).length === 0 && proveriRazrede(na.razredi).length === 0

  const rezUkupno = useMemo(
    () =>
      obracunUkupno({
        zarada: zaradaOk ? { danas: rezZarada.porezGodisnjeDanas, predlog: rezZarada.porezGodisnjePredlog } : null,
        imovina: imovinaOk ? { danas: rezImovina.porezDanas, predlog: rezImovina.porezPredlog } : null,
        nasledstvo: nasledstvoOk ? { danas: rezNasledstvo.danas.porez, predlog: rezNasledstvo.predlog.porez } : null,
      }),
    [zaradaOk, imovinaOk, nasledstvoOk, rezZarada, rezImovina, rezNasledstvo],
  )
  const nedostaje = [
    ...(zaradaOk ? [] : ['Modul Plata nije uključen: proverite unete podatke.']),
    ...(imovinaOk ? [] : ['Modul Nekretnine nije uključen: proverite unete podatke.']),
    ...(nasledstvoOk ? [] : ['Modul Nasledstvo nije uključen: proverite unete podatke.']),
  ]

  // Promena modula: ako je korisnik skrolovao ispod početka modula (zalepljene
  // kartice na telefonu), vrati ga na vrh novog modula.
  const promeniModul = (m: Modul) => {
    setModul(m)
    const el = document.getElementById('pp-moduli')
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
  }

  const traka = (() => {
    if (modul === 'zarada')
      return zaradaOk
        ? { label: 'Razlika u porezu, mesečno', vrednost: `≈ ${fmtRazlika(rezZarada.razlikaMesecno, 'RSD', 1, 100)}`, iznos: rezZarada.razlikaMesecno }
        : null
    if (modul === 'imovina')
      return imovinaOk
        ? { label: 'Razlika u porezu na imovinu, godišnje', vrednost: `≈ ${fmtRazlika(rezImovina.razlika, 'RSD', 1, 100)}`, iznos: rezImovina.razlika }
        : null
    if (modul === 'nasledstvo')
      return nasledstvoOk
        ? { label: 'Hipotetički porez (danas ' + fmtIznos(rezNasledstvo.danas.porez, 'RSD', 1, 1000) + ')', vrednost: fmtIznos(rezNasledstvo.predlog.porez, 'RSD', 1, 1000), iznos: rezNasledstvo.razlika }
        : null
    return rezUkupno.stavke.some((x) => !x.jednokratno)
      ? { label: 'Ukupna godišnja razlika', vrednost: `≈ ${fmtRazlika(rezUkupno.godisnjaRazlika, 'RSD', 1, 100)}`, iznos: rezUkupno.godisnjaRazlika }
      : null
  })()

  const ucitajPrimer = (id: string) => {
    const p = PRIMERI.find((x) => x.id === id)
    if (!p) return
    setStanje((s) => p.primeni(s))
    promeniModul(p.modul)
    setAktivniPrimer(id)
    setPoruka(`Učitan ilustrativni primer: ${p.naziv}.`)
  }

  const resetuj = () => {
    setStanje(podrazumevanoStanje())
    setAktivniPrimer(null)
    setValuta('RSD')
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setPoruka('Sve vrednosti su vraćene na početne.')
  }

  const kopirajLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#s=${zapisiStanje(stanje)}`
    history.replaceState(null, '', url)
    try {
      await navigator.clipboard.writeText(url)
      setPoruka('Link sa vašim vrednostima je kopiran. Podaci su samo u linku, ne čuvamo ih na serveru.')
    } catch {
      setPoruka('Link je u adresnoj traci pregledača: sačuvajte ga ili kopirajte odatle.')
    }
  }

  const stampaj = () => window.print()

  const akcije = (
    <>
      <button type="button" className="calc-chip-btn" onClick={stampaj}>Štampaj / sačuvaj PDF</button>
      <button type="button" className="calc-chip-btn" onClick={kopirajLink}>Kopiraj link sa rezultatima</button>
      <button type="button" className="calc-chip-btn" onClick={resetuj}>Resetuj sve</button>
    </>
  )

  const naTastaturu = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const sledeci = MODULI[(i + (e.key === 'ArrowRight' ? 1 : MODULI.length - 1)) % MODULI.length]
    promeniModul(sledeci.id)
    document.getElementById(`pp-tab-${sledeci.id}`)?.focus()
  }

  const aktivni = MODULI.find((m) => m.id === modul)!

  return (
    <div className="pp-kalkulator">
      {/* Ilustrativni primeri */}
      <div className="pp-ne-stampaj pp-primeri" style={{ marginBottom: '24px' }}>
        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          Učitajte primer jednim klikom <OznakaPretpostavka>Ilustrativne vrednosti</OznakaPretpostavka>
        </p>
        <div className="calc-chip-group">
          {PRIMERI.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`calc-chip-btn${modul !== 'ukupno' && p.modul !== modul ? ' pp-primer-van-modula' : ''}`}
              aria-pressed={aktivniPrimer === p.id}
              onClick={() => ucitajPrimer(p.id)}
              title={p.opis}
              style={{ minHeight: '36px', padding: '7px 14px', fontSize: '13px' }}
            >
              {p.naziv}
            </button>
          ))}
        </div>
        {aktivniPrimer ? (
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
            {PRIMERI.find((p) => p.id === aktivniPrimer)?.opis} Vrednosti su izmišljene radi ilustracije.
          </p>
        ) : null}
      </div>

      {/* Moduli */}
      <div id="pp-moduli" className="pp-ne-stampaj pp-tabovi-traka" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div role="tablist" aria-label="Moduli kalkulatora" className="calc-segmented pp-tabovi" style={{ flex: '1 1 420px', maxWidth: '640px' }}>
          {MODULI.map((m, i) => (
            <button
              key={m.id}
              id={`pp-tab-${m.id}`}
              type="button"
              role="tab"
              aria-selected={modul === m.id}
              aria-controls={`pp-panel-${m.id}`}
              tabIndex={modul === m.id ? 0 : -1}
              className={modul === m.id ? 'is-active' : undefined}
              onClick={() => promeniModul(m.id)}
              onKeyDown={(e) => naTastaturu(e, i)}
            >
              <span className="pp-tab-broj">{m.broj}. </span>
              {m.kratko}
            </button>
          ))}
        </div>
        <button type="button" className="calc-chip-btn pp-desk-only" onClick={resetuj} style={{ minHeight: '38px', padding: '7px 14px', fontSize: '13px' }}>
          Resetuj sve
        </button>
      </div>

      <p role="status" aria-live="polite" className="pp-ne-stampaj" style={{ fontSize: '13px', color: 'var(--info-text)', minHeight: poruka ? undefined : 0, marginBottom: poruka ? '16px' : 0 }}>
        {poruka}
      </p>

      <div id={`pp-panel-${aktivni.id}`} role="tabpanel" aria-labelledby={`pp-tab-${aktivni.id}`} className="pp-ne-stampaj">
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
          {aktivni.naslov}
        </h2>
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '720px', marginBottom: '20px' }}>{aktivni.opis}</p>

        {modul === 'zarada' ? <ModulZarada s={z} set={setZarada} rez={rezZarada} /> : null}
        {modul === 'imovina' ? (
          <ModulImovina
            s={im}
            set={setImovina}
            kursEur={stanje.kursEur}
            setKurs={(v) => setStanje((s) => ({ ...s, kursEur: v }))}
            valuta={valuta}
            setValuta={setValuta}
            rez={rezImovina}
          />
        ) : null}
        {modul === 'nasledstvo' ? (
          <ModulNasledstvo s={na} set={setNasledstvo} kursEur={stanje.kursEur} valuta={valuta} setValuta={setValuta} rez={rezNasledstvo} />
        ) : null}
        {modul === 'ukupno' ? <ModulUkupno rez={rezUkupno} nedostaje={nedostaje} akcije={akcije} /> : null}

        {modul !== 'ukupno' ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
            <button type="button" className="calc-chip-btn" onClick={() => promeniModul(MODULI[MODULI.findIndex((m) => m.id === modul) + 1].id)}>
              Sledeći modul: {MODULI[MODULI.findIndex((m) => m.id === modul) + 1].kratko} →
            </button>
            <button type="button" className="calc-chip-btn" onClick={stampaj}>Štampaj / sačuvaj PDF</button>
            <button type="button" className="calc-chip-btn" onClick={kopirajLink}>Kopiraj link sa rezultatima</button>
            <button type="button" className="calc-chip-btn" onClick={resetuj}>Resetuj sve</button>
          </div>
        ) : null}
      </div>

      {/* Traka sa rezultatom na dnu ekrana, samo na telefonu */}
      <div className="pp-mob-traka pp-ne-stampaj" aria-live="polite">
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, lineHeight: 1.3 }}>{traka ? traka.label : 'Proverite unete podatke'}</p>
          <p style={{ fontSize: '18px', fontWeight: 700, lineHeight: 1.25, color: traka ? bojaRazlike(traka.iznos) : 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
            {traka ? traka.vrednost : 'Nema rezultata'}
          </p>
        </div>
        <button
          type="button"
          className="calc-chip-btn"
          onClick={() => document.getElementById(`pp-rezultat-${modul}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          style={{ minHeight: '36px', padding: '6px 12px', fontSize: '13px', flexShrink: 0 }}
        >
          Detalji ↓
        </button>
      </div>

      {/* Sažetak za štampu: vidi se samo pri štampanju */}
      <div className="pp-samo-stampa">
        <h2>Sažetak simulacije</h2>
        <p>Štampano sa finansije101.rs/kalkulatori/progresivno-oporezivanje. Hipotetički scenario je simulacija predloga koji nije usvojen.</p>
        <table>
          <thead>
            <tr>
              <th>Porez</th>
              <th>Danas</th>
              <th>Hipotetički</th>
              <th>Razlika</th>
              <th>%</th>
            </tr>
          </thead>
          <tbody>
            {rezUkupno.stavke.map((s) => (
              <tr key={s.kljuc}>
                <td>{s.naziv}</td>
                <td>{fmtIznos(s.danas, 'RSD', 1, 100)}</td>
                <td>{fmtIznos(s.predlog, 'RSD', 1, 100)}</td>
                <td>{fmtRazlika(s.razlika, 'RSD', 1, 100)}</td>
                <td>{fmtProcenat(s.razlikaPct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Pretpostavke</h3>
        <ul>
          <li>
            Plata: bruto {fmtIznos(z.bruto * 100)}{z.drugiClanBruto > 0 ? ` i ${fmtIznos(z.drugiClanBruto * 100)}` : ''}, prosek {fmtIznos(z.prosecnaBruto * 100)},{' '}
            {z.brojIsplata} isplata, neoporezivo danas {fmtIznos(z.neoporeziviDanas * 100)}, u predlogu {fmtBroj(z.neoporeziviPredlogPct, 1)}% proseka. Ilustrativni razredi:{' '}
            {z.razredi.map((r) => `${r.do === null ? 'ostatak' : `do ${fmtIznos(r.do * 100)}`} ${r.stopa}%`).join(', ')}.
          </li>
          <li>
            Nekretnine: {im.nekretnine.length}, osnovica {fmtBroj(im.odnosOsnovicePct, 1)}% tržišne vrednosti gde nema rešenja, kurs {fmtBroj(stanje.kursEur, 4)} RSD/EUR, dodatni namet na prazne{' '}
            {fmtBroj(im.dodatniPorezPrazniPct, 2)}% (ilustrativno), {im.sopstveneStope ? 'sopstvene hipotetičke stope' : 'iste stope kao danas, zbirno'}.
          </li>
          <li>
            Nasledstvo: {fmtBroj(na.vrednost + na.ostalaImovina)} {na.valuta}, {na.brojNaslednika} naslednik(a), neoporezivo {fmtIznos(na.neoporeziviPoNaslednikuRsd * 100)} po nasledniku
            (ilustrativno), razredi {na.razredi.map((r) => `${r.do === null ? 'ostatak' : `do ${fmtIznos(r.do * 100)}`} ${r.stopa}%`).join(', ')}.
          </li>
        </ul>
      </div>

      <div style={{ marginTop: '24px' }}>
        <CalculatorDisclaimer>
          Rezultati su okvirna procena i ne predstavljaju finansijski savet. Hipotetički scenario je informativna simulacija predloga Studentske
          liste, koji je za sada samo predlog: nije usvojen niti je postao zakon. Stope i pragovi označeni kao pretpostavke nisu deo predloga.
          Važeće vrednosti su proverene 12. decembra 2026. Za tačan obračun obratite se Poreskoj upravi ili poreskom savetniku.
        </CalculatorDisclaimer>
      </div>
    </div>
  )
}
