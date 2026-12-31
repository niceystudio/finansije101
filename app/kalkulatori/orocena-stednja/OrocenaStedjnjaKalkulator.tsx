'use client'

import { useId, useState, useMemo, useSyncExternalStore } from 'react'
import ponudeData from '@/data/banke-ponude.json'
import {
  danasBeograd,
  dostupne,
  obracunaj,
  ogranici,
  procitajIznos,
  type Ponuda,
  type Valuta,
} from '@/lib/orocena/obracun'
import {
  CalculatorBandStat,
  CalculatorCallout,
  CalculatorDisclaimer,
  CalculatorResultBand,
  calcInputStyle,
  calcMicroLabelStyle,
  getRangeStyle,
} from '@/components/calculators/CalculatorPrimitives'

const PONUDE = ponudeData.ponude as Ponuda[]

const PERIODI = [3, 6, 12, 25]

const CFG = {
  EUR: { min: 500,    max: 50_000,    step: 500,    default: 5_000   },
  RSD: { min: 50_000, max: 5_000_000, step: 50_000, default: 500_000 },
}

function fmtBroj(n: number): string {
  return Math.round(n).toLocaleString('sr-Latn-RS')
}

function fmtIznos(n: number, valuta: Valuta): string {
  if (valuta === 'EUR') {
    return '€' + n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return fmtBroj(n) + ' RSD'
}

function fmtEks(n: number): string {
  return n.toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'
}

/** Napomena uz banku kada je stvarni rok drugačiji od izabranog (npr. 24 umesto 25 meseci). */
function rokNapomena(meseci: number, period: number): string | null {
  return meseci !== period ? `rok ${meseci} meseca` : null
}

function granicaTekst(o: { minIznos?: number; maxIznos?: number }, valuta: Valuta): string {
  if (o.minIznos !== undefined && o.maxIznos !== undefined) {
    return `od ${fmtIznosKratko(o.minIznos, valuta)} do ${fmtIznosKratko(o.maxIznos, valuta)}`
  }
  if (o.minIznos !== undefined) return `od ${fmtIznosKratko(o.minIznos, valuta)}`
  if (o.maxIznos !== undefined) return `do ${fmtIznosKratko(o.maxIznos, valuta)}`
  return ''
}

function fmtIznosKratko(n: number, valuta: Valuta): string {
  return valuta === 'EUR' ? `€${fmtBroj(n)}` : `${fmtBroj(n)} RSD`
}

// Današnji datum se zna tek u pregledaču: na serveru (statički build) je null,
// pa se istekle ponude sklanjaju posle hidratacije, bez neslaganja HTML-a.
const bezPretplate = () => () => {}
function useDanas(): string | null {
  return useSyncExternalStore(bezPretplate, danasBeograd, () => null)
}

function NepotvrdjenoOznaka() {
  return (
    <span
      style={{
        display: 'inline-block',
        marginLeft: '6px',
        fontSize: '11px',
        fontWeight: 500,
        color: 'var(--text-muted)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '0 5px',
        lineHeight: 1.5,
        verticalAlign: 'middle',
        whiteSpace: 'nowrap',
      }}
    >
      nepotvrđeno
    </span>
  )
}

function periodLabel(p: number): string {
  const map: Record<number, string> = { 3: '3 mes.', 6: '6 mes.', 12: '12 mes.', 25: '25 mes.' }
  return map[p] ?? `${p} mes.`
}

const MESECI_PUNO = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar']

/** Datum ažuriranja se čita iz podataka, da se labela ne razilazi sa ponudama. */
function azuriranoIzPodataka(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return `${MESECI_PUNO[d.getMonth()]} ${d.getFullYear()}.`
}

/** Ponude banaka zastarevaju brzo: posle 90 dana korisnika treba upozoriti. */
function podaciZastareli(iso: string): boolean {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return false
  return Date.now() - d.getTime() > 90 * 24 * 60 * 60 * 1000
}

export default function OrocenaStedjnjaKalkulator() {
  const valutaId = useId()
  const iznosId = useId()
  const periodId = useId()
  const azuriranoLabel = azuriranoIzPodataka(ponudeData.lastUpdated)
  const zastarelo = podaciZastareli(ponudeData.lastUpdated)

  const [valuta, setValuta] = useState<Valuta>('EUR')
  const [iznos, setIznos] = useState(5_000)
  const [period, setPeriod] = useState(12)
  // Tekst u polju dok korisnik kuca; null kada polje nije u izmeni.
  // Iznos se svodi u opseg tek po izlasku iz polja, da bi moglo da se upiše npr. 8.000.
  const [iznosTekst, setIznosTekst] = useState<string | null>(null)
  const danas = useDanas()

  const cfg = CFG[valuta]

  const aktivniPeriodi = useMemo(
    () => PERIODI.filter((p) => dostupne(PONUDE, valuta, p, danas).length > 0),
    [valuta, danas]
  )

  // Ako izabrani period nema nijednu važeću ponudu (npr. posle isteka akcija), prikaži prvi koji ima.
  const efektivniPeriod = aktivniPeriodi.includes(period) ? period : (aktivniPeriodi[0] ?? period)

  const handleValutaChange = (v: Valuta) => {
    setValuta(v)
    setIznos(CFG[v].default)
    setIznosTekst(null)
    if (dostupne(PONUDE, v, efektivniPeriod, danas).length === 0) {
      const fallback = PERIODI.find((p) => dostupne(PONUDE, v, p, danas).length > 0)
      if (fallback) setPeriod(fallback)
    } else {
      setPeriod(efektivniPeriod)
    }
  }

  const potvrdiIznos = () => {
    if (iznosTekst === null) return
    const v = procitajIznos(iznosTekst)
    if (v !== null) setIznos(ogranici(v, cfg.min, cfg.max))
    setIznosTekst(null)
  }

  const { rezultati, vanIznosa } = useMemo(
    () => obracunaj(PONUDE, valuta, efektivniPeriod, iznos, danas),
    [valuta, efektivniPeriod, iznos, danas]
  )
  const imaNepotvrdjenih = rezultati.some((r) => !r.provereno)

  const top3 = rezultati.slice(0, 3)
  const best = rezultati[0]

  return (
    <>
      <div className="calc-joined-card calc-joined-grid">

        {/* ── Leva kolona: inputi ── */}
        <div className="calc-joined-inputs">
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Detalji štednje
          </p>

          {/* Valuta toggle */}
          <div>
            <span id={`${valutaId}-label`} style={calcMicroLabelStyle}>Valuta</span>
            <div className="calc-segmented" role="group" aria-labelledby={`${valutaId}-label`}>
              {(['EUR', 'RSD'] as Valuta[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleValutaChange(v)}
                  aria-pressed={valuta === v}
                  className={valuta === v ? 'is-active' : undefined}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Iznos */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
              <label htmlFor={iznosId} style={{ ...calcMicroLabelStyle, marginBottom: 0 }}>Iznos štednje</label>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {fmtIznos(iznos, valuta)}
              </span>
            </div>
            <input
              id={iznosId}
              type="range"
              min={cfg.min}
              max={cfg.max}
              step={cfg.step}
              value={iznos}
              onChange={(e) => {
                setIznos(Number(e.target.value))
                setIznosTekst(null)
              }}
              className="range-slider"
              style={{ ...getRangeStyle(iznos, cfg.min, cfg.max), width: '100%', marginBottom: '10px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
              <span>{valuta === 'EUR' ? `€${fmtBroj(cfg.min)}` : `${fmtBroj(cfg.min)} RSD`}</span>
              <span>{valuta === 'EUR' ? `€${fmtBroj(cfg.max)}` : `${fmtBroj(cfg.max)} RSD`}</span>
            </div>
            <div style={{ position: 'relative' }}>
              {valuta === 'EUR' && (
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                  €
                </span>
              )}
              <input
                aria-label={valuta === 'EUR' ? 'Iznos štednje u evrima' : 'Iznos štednje u dinarima'}
                type="text"
                inputMode="numeric"
                value={iznosTekst ?? fmtBroj(iznos)}
                onChange={(e) => {
                  const tekst = e.target.value
                  setIznosTekst(tekst)
                  // Rezultati se osvežavaju dok se kuca, ali samo za iznos u dozvoljenom opsegu.
                  const v = procitajIznos(tekst)
                  if (v !== null && v >= cfg.min && v <= cfg.max) setIznos(v)
                }}
                onBlur={potvrdiIznos}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') potvrdiIznos()
                }}
                style={{
                  ...calcInputStyle,
                  paddingLeft: valuta === 'EUR' ? '32px' : '14px',
                  paddingRight: valuta === 'RSD' ? '52px' : '14px',
                }}
              />
              {valuta === 'RSD' && (
                <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                  RSD
                </span>
              )}
            </div>
          </div>

          {/* Period */}
          <div>
            <span id={`${periodId}-label`} style={calcMicroLabelStyle}>Period oročenja</span>
            <div className="calc-chip-group" role="group" aria-labelledby={`${periodId}-label`}>
              {aktivniPeriodi.map((p) => {
                const aktivan = efektivniPeriod === p
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    aria-pressed={aktivan}
                    className={`calc-chip-btn${aktivan ? ' is-active' : ''}`}
                  >
                    {periodLabel(p)}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Desna kolona: rezultat ── */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <CalculatorResultBand
            eyebrow="Ukupna isplata"
            figure={best ? fmtIznos(best.ukupnaIsplata, valuta) : null}
            stats={
              best ? (
                <>
                  <CalculatorBandStat label="Najbolja ponuda" vrednost={best.banka} dot="var(--brand-navy)" />
                  <CalculatorBandStat label="Iznos štednje" vrednost={fmtIznos(iznos, valuta)} dot="var(--chart-contribution)" />
                  <CalculatorBandStat label="Profit" vrednost={fmtIznos(best.profit, valuta)} dot="var(--brand-navy)" />
                  <CalculatorBandStat label="EKS godišnje" vrednost={fmtEks(best.eks)} dot="var(--brand-navy)" />
                </>
              ) : null
            }
          />

          <div className="calc-result-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            {top3.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {top3.map((r, i) => (
                  <div
                    key={r.banka}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: '12px',
                      padding: i === 0 ? '0 0 12px' : '12px 0',
                      borderBottom: i < top3.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, lineHeight: 1.35 }}>
                        {r.banka}
                        {!r.provereno && <NepotvrdjenoOznaka />}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        EKS {fmtEks(r.eks)} godišnje
                        {rokNapomena(r.meseci, efektivniPeriod) && `, ${rokNapomena(r.meseci, efektivniPeriod)}`}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums', margin: 0 }}>
                        {fmtIznos(r.ukupnaIsplata, valuta)}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', margin: '2px 0 0' }}>
                        Profit: {fmtIznos(r.profit, valuta)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <CalculatorCallout style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                Nema ponuda za izabranu valutu, period i iznos.
              </CalculatorCallout>
            )}

            {vanIznosa.length > 0 && (
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '12px 0 0', lineHeight: 1.5 }}>
                Za ovaj iznos nisu prikazane:{' '}
                {vanIznosa.map((o) => `${o.banka} (${granicaTekst(o, valuta)})`).join(', ')}.
              </p>
            )}

            <CalculatorDisclaimer />
          </div>
        </div>
      </div>

      {/* ── Kompletna tabela: ispod kartice ── */}
      {rezultati.length > 0 && (
        <div className="calc-table-wrap" style={{ marginTop: '24px' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ ...calcMicroLabelStyle, marginBottom: 0 }}>Sve ponude</p>
            <span style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--blue-dark)',
              background: 'color-mix(in srgb, var(--brand-navy) 7%, transparent)',
              border: '1px solid color-mix(in srgb, var(--brand-navy) 35%, transparent)',
              borderRadius: '20px',
              padding: '3px 10px',
              letterSpacing: '0.03em',
            }}>
              Ažurirano: {azuriranoLabel}{zastarelo ? ' (proveriti aktuelne ponude kod banaka)' : ''}
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-light)' }}>
                  {['Banka', 'EKS', 'Profit', 'Mes. profit', 'Ukupna isplata'].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: '10px 16px',
                        textAlign: 'left',
                        fontSize: '11px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {col}
                      {col === 'EKS' && (
                        <span style={{ display: 'block', fontSize: '11px', fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'var(--text-muted)' }}>godišnje</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rezultati.map((r, i) => (
                  <tr
                    key={r.banka}
                    style={{ borderBottom: '1px solid color-mix(in srgb, var(--text-primary) 7%, transparent)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'color-mix(in srgb, var(--brand-navy) 4%, transparent)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                  >
                    <td style={{ padding: '13px 16px', color: 'var(--text-primary)' }}>
                      {r.banka}
                      {!r.provereno && <NepotvrdjenoOznaka />}
                      {rokNapomena(r.meseci, efektivniPeriod) && (
                        <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>
                          {rokNapomena(r.meseci, efektivniPeriod)}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '13px 16px', fontWeight: i === 0 ? 600 : 400, color: i === 0 ? 'var(--green)' : 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {fmtEks(r.eks)}
                    </td>
                    <td style={{ padding: '13px 16px', color: 'var(--green)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {fmtIznos(r.profit, valuta)}
                    </td>
                    <td style={{ padding: '13px 16px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {fmtIznos(r.mesecniProfit, valuta)}
                    </td>
                    <td style={{ padding: '13px 16px', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {fmtIznos(r.ukupnaIsplata, valuta)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer tabele */}
          <div style={{ padding: '10px 16px', borderTop: '1px solid color-mix(in srgb, var(--text-primary) 7%, transparent)', background: 'var(--bg-light)' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Rezultati su okvirna procena i ne predstavljaju finansijski savet. Ponude su indikativne. Prevremeni raskid oročenja rezultuje nultom kamatom. Kamata na dinarsku štednju ne oporezuje se, dok je porez od 15% na deviznu štednju već uračunat u EKS koji banke objavljuju.
              {imaNepotvrdjenih && ' Oznaka „nepotvrđeno“ znači da stopa nije potvrđena na sajtu banke, već je preuzeta iz agregatora ili procenjena iz nominalne stope.'}
            </p>
          </div>
        </div>
      )}
    </>
  )
}
