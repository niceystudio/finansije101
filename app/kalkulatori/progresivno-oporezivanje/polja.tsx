'use client'

import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { calcInputStyle, calcMicroLabelStyle } from '@/components/calculators/CalculatorPrimitives'
import { TooltipIcon } from '@/components/TooltipIcon'
import { proveriRazrede, uDinare, type Pare, type Razred } from '@/lib/porezi/aritmetika.ts'

// ── Formatiranje ──────────────────────────────────────────────────────────

/** Zaokružuje iznos u parama na korak u dinarima (npr. 100) i vraća dinare. */
export function zaokruzi(pare: Pare, korakRsd = 1): number {
  const rsd = uDinare(pare)
  return Math.round(rsd / korakRsd) * korakRsd
}

export function fmtBroj(n: number, decimale = 0): string {
  return n.toLocaleString('sr-RS', { minimumFractionDigits: 0, maximumFractionDigits: decimale })
}

/** Iznos u dinarima ili evrima, zaokružen na korak (podrazumevano ceo dinar, odnosno evro). */
export function fmtIznos(pare: Pare, valuta: 'RSD' | 'EUR' = 'RSD', kursEur = 1, korak = 1): string {
  if (valuta === 'EUR') {
    const eur = uDinare(pare) / kursEur
    return `${fmtBroj(Math.round(eur / korak) * korak)} EUR`
  }
  const v = zaokruzi(pare, korak)
  return `${fmtBroj(Object.is(v, -0) ? 0 : v)} RSD`
}

/** Razlika sa predznakom: minus znači manje poreza u hipotetičkom scenariju. */
export function fmtRazlika(pare: Pare, valuta: 'RSD' | 'EUR' = 'RSD', kursEur = 1, korak = 1): string {
  const osnova = fmtIznos(Math.abs(pare), valuta, kursEur, korak)
  const nula = valuta === 'EUR' ? Math.round(uDinare(Math.abs(pare)) / kursEur / korak) === 0 : zaokruzi(Math.abs(pare), korak) === 0
  if (nula) return osnova
  return `${pare < 0 ? '−' : '+'}${osnova}`
}

export function fmtProcenat(n: number | null, decimale = 1): string {
  if (n === null || !Number.isFinite(n)) return 'n/p'
  const znak = n > 0.05 ? '+' : n < -0.05 ? '−' : ''
  return `${znak}${fmtBroj(Math.abs(n), decimale)}%`
}

/** Boja razlike: manje poreza zeleno, više poreza crveno (diskretni tonovi). */
export function bojaRazlike(pare: Pare): string {
  if (pare < 0) return 'var(--success-text)'
  if (pare > 0) return 'var(--danger-text)'
  return 'var(--text-primary)'
}

function parsiraj(tekst: string): number {
  const cist = tekst.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.')
  if (cist === '' || cist === '-') return NaN
  return Number(cist)
}

// ── Polja ─────────────────────────────────────────────────────────────────

export function Labela({ htmlFor, children, tooltip }: { htmlFor?: string; children: ReactNode; tooltip?: string }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '7px' }}>
      <label htmlFor={htmlFor} style={{ ...calcMicroLabelStyle, marginBottom: 0 }}>
        {children}
      </label>
      {tooltip ? <TooltipIcon tekst={tooltip} on="light" label={`Objašnjenje: ${typeof children === 'string' ? children : 'pojam'}`} /> : null}
    </span>
  )
}

export function BrojPolje({
  label,
  value,
  onChange,
  min = 0,
  max = 1e12,
  sufiks,
  decimale = 0,
  tooltip,
  pomoc,
  kompaktno,
  ariaLabel,
}: {
  label?: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  sufiks?: string
  decimale?: number
  tooltip?: string
  pomoc?: ReactNode
  kompaktno?: boolean
  ariaLabel?: string
}) {
  const id = useId()
  const [tekst, setTekst] = useState(fmtBroj(value, decimale))
  const [prethodna, setPrethodna] = useState(value)
  const [greska, setGreska] = useState<string | null>(null)
  const [fokus, setFokus] = useState(false)
  // Kad se vrednost promeni spolja (primer, reset), prikaz se osvežava.
  if (value !== prethodna) {
    setPrethodna(value)
    if (!fokus) setTekst(fmtBroj(value, decimale))
  }
  const opsegPoruka = `Unesite broj od ${fmtBroj(min, decimale)} do ${fmtBroj(max, decimale)}.`
  const stil: CSSProperties = kompaktno
    ? { ...calcInputStyle, padding: '8px 10px', fontSize: '14px', paddingRight: sufiks ? '46px' : '10px' }
    : { ...calcInputStyle, paddingRight: sufiks ? '56px' : '14px' }
  return (
    <div>
      {label ? <Labela htmlFor={id} tooltip={tooltip}>{label}</Labela> : null}
      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type="text"
          inputMode={decimale > 0 ? 'decimal' : 'numeric'}
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={greska ? true : undefined}
          aria-describedby={greska ? `${id}-greska` : pomoc ? `${id}-pomoc` : undefined}
          value={tekst}
          onFocus={() => setFokus(true)}
          onChange={(e) => {
            const t = e.target.value
            setTekst(t)
            const v = parsiraj(t)
            if (Number.isNaN(v)) {
              setGreska(t.trim() === '' ? 'Polje je prazno. ' + opsegPoruka : 'Unesite samo brojeve.')
              return
            }
            if (v < min || v > max) {
              setGreska(opsegPoruka)
              return
            }
            setGreska(null)
            const zaokruzeno = Math.round(v * 10 ** decimale) / 10 ** decimale
            setPrethodna(zaokruzeno)
            onChange(zaokruzeno)
          }}
          onBlur={() => {
            setFokus(false)
            setGreska(null)
            setTekst(fmtBroj(value, decimale))
          }}
          style={{ ...stil, borderColor: greska ? 'var(--danger)' : undefined }}
        />
        {sufiks ? (
          <span
            style={{
              position: 'absolute',
              right: kompaktno ? '10px' : '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '13px',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          >
            {sufiks}
          </span>
        ) : null}
      </div>
      {greska ? (
        <p id={`${id}-greska`} role="alert" style={{ fontSize: '12px', color: 'var(--danger-text)', marginTop: '6px' }}>
          {greska} Koristi se poslednja ispravna vrednost.
        </p>
      ) : pomoc ? (
        <p id={`${id}-pomoc`} style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
          {pomoc}
        </p>
      ) : null}
    </div>
  )
}

export function TekstPolje({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  const id = useId()
  return (
    <div>
      <Labela htmlFor={id}>{label}</Labela>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={80}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...calcInputStyle, fontWeight: 500 }}
      />
    </div>
  )
}

export function Prekidac({
  label,
  checked,
  onChange,
  tooltip,
  disabled,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  tooltip?: string
  disabled?: boolean
}) {
  const id = useId()
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', opacity: disabled ? 0.55 : 1 }}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: '18px', height: '18px', marginTop: '1px', accentColor: 'var(--brand-navy)', flexShrink: 0 }}
      />
      <label htmlFor={id} style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.4 }}>
        {label}
      </label>
      {tooltip ? <TooltipIcon tekst={tooltip} on="light" label={`Objašnjenje: ${label}`} /> : null}
    </span>
  )
}

export function Izbor<T extends string>({
  label,
  value,
  onChange,
  opcije,
  tooltip,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  opcije: { value: T; label: string }[]
  tooltip?: string
}) {
  const id = useId()
  return (
    <div>
      <Labela htmlFor={id} tooltip={tooltip}>{label}</Labela>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        style={{ ...calcInputStyle, fontWeight: 500, appearance: 'auto' }}
      >
        {opcije.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function Segment<T extends string>({
  label,
  value,
  onChange,
  opcije,
}: {
  label: string
  value: T | null
  onChange: (v: T) => void
  opcije: { value: T; label: string }[]
}) {
  return (
    <div role="group" aria-label={label} className="calc-segmented">
      {opcije.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} style={{ fontSize: '13px', padding: '0 8px' }}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Oznaka za vrednosti koje su pretpostavke, a ne podatak iz programa ili zakona. */
export function OznakaPretpostavka({ children = 'Pretpostavka' }: { children?: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'var(--warning-text)',
        background: 'var(--warning-soft)',
        border: '1px solid color-mix(in srgb, var(--warning) 25%, transparent)',
        borderRadius: 'var(--radius-pill)',
        padding: '2px 8px',
        verticalAlign: 'middle',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

export function OznakaIzvor({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'var(--info-text)',
        background: 'var(--info-soft)',
        border: '1px solid color-mix(in srgb, var(--info) 25%, transparent)',
        borderRadius: 'var(--radius-pill)',
        padding: '2px 8px',
        verticalAlign: 'middle',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

export function Odeljak({ naslov, oznaka, children }: { naslov: string; oznaka?: ReactNode; children: ReactNode }) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
      <legend
        style={{
          fontSize: '12px',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          padding: 0,
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        {naslov} {oznaka}
      </legend>
      {children}
    </fieldset>
  )
}

// ── Uređivanje poreskih razreda ───────────────────────────────────────────

export function RazrediEditor({
  razredi,
  onChange,
  naslov,
  korakGranice,
  maxRazreda = 6,
}: {
  razredi: Razred[]
  onChange: (r: Razred[]) => void
  naslov: string
  korakGranice: number
  maxRazreda?: number
}) {
  const greske = proveriRazrede(razredi)
  const promeni = (i: number, izmena: Partial<Razred>) =>
    onChange(razredi.map((r, j) => (j === i ? { ...r, ...izmena } : r)))
  const dodaj = () => {
    if (razredi.length >= maxRazreda) return
    const pretposlednja = razredi.length >= 2 ? razredi[razredi.length - 2].do ?? 0 : 0
    const poslednji = razredi[razredi.length - 1]
    const novi: Razred = { do: pretposlednja + korakGranice, stopa: poslednji.stopa }
    onChange([...razredi.slice(0, -1), novi, { ...poslednji, stopa: poslednji.stopa + 5 > 100 ? 100 : poslednji.stopa + 5 }])
  }
  const ukloni = (i: number) => {
    if (razredi.length <= 1) return
    const novi = razredi.filter((_, j) => j !== i)
    novi[novi.length - 1] = { ...novi[novi.length - 1], do: null }
    onChange(novi)
  }
  return (
    <div>
      <p style={{ ...calcMicroLabelStyle, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {naslov} <OznakaPretpostavka>Ilustrativno</OznakaPretpostavka>
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {razredi.map((r, i) => {
          const od = i === 0 ? 0 : razredi[i - 1].do ?? 0
          const poslednji = i === razredi.length - 1
          return (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr) auto',
                gap: '8px',
                alignItems: 'center',
                background: 'var(--surface-inset)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px',
              }}
            >
              {poslednji ? (
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '4px' }}>
                  {i === 0 ? 'Cela osnovica' : `Preko ${fmtBroj(od)} RSD`}
                </span>
              ) : (
                <BrojPolje
                  kompaktno
                  ariaLabel={`Gornja granica razreda ${i + 1}`}
                  value={r.do ?? 0}
                  onChange={(v) => promeni(i, { do: v })}
                  min={1}
                  max={1e12}
                  sufiks="RSD"
                />
              )}
              <BrojPolje
                kompaktno
                ariaLabel={`Stopa razreda ${i + 1}`}
                value={r.stopa}
                onChange={(v) => promeni(i, { stopa: v })}
                min={0}
                max={100}
                decimale={2}
                sufiks="%"
              />
              <button
                type="button"
                onClick={() => ukloni(i)}
                disabled={razredi.length <= 1}
                aria-label={`Ukloni razred ${i + 1}`}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-medium)',
                  background: 'var(--surface-card)',
                  color: 'var(--text-muted)',
                  cursor: razredi.length <= 1 ? 'not-allowed' : 'pointer',
                  opacity: razredi.length <= 1 ? 0.4 : 1,
                  fontSize: '16px',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
              {!poslednji ? (
                <span style={{ gridColumn: '1 / -1', fontSize: '11px', color: 'var(--text-muted)', paddingLeft: '4px' }}>
                  Razred {i + 1}: od {fmtBroj(od)} do navedene granice
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
      <button
        type="button"
        className="calc-chip-btn"
        onClick={dodaj}
        disabled={razredi.length >= maxRazreda}
        style={{ marginTop: '10px', minHeight: '34px', padding: '6px 14px', fontSize: '13px' }}
      >
        + Dodaj razred
      </button>
      {greske.length > 0 ? (
        <div role="alert" style={{ marginTop: '10px', fontSize: '12px', color: 'var(--danger-text)', lineHeight: 1.5 }}>
          {greske.map((g) => (
            <p key={g}>{g}</p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// ── Prikaz rezultata ──────────────────────────────────────────────────────

export function TabelaPoredjenja({
  redovi,
  naslov,
}: {
  naslov?: string
  redovi: { label: ReactNode; danas: ReactNode; predlog: ReactNode; istaknuto?: boolean; uvuceno?: boolean }[]
}) {
  return (
    <div className="calc-table-wrap" style={{ overflowX: 'auto', boxShadow: 'none' }}>
      <table className="calc-table pp-tabela" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        {naslov ? <caption style={{ textAlign: 'left', padding: '12px 14px 4px', fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{naslov}</caption> : null}
        <thead>
          <tr>
            <th scope="col" style={{ textAlign: 'left' }}>Stavka</th>
            <th scope="col" style={{ textAlign: 'right' }}>Danas</th>
            <th scope="col" style={{ textAlign: 'right' }}>Hipotetički</th>
          </tr>
        </thead>
        <tbody>
          {redovi.map((r, i) => (
            <tr key={i} className={r.istaknuto ? 'pp-istaknuto' : undefined} style={r.istaknuto ? { background: 'var(--surface-inset)' } : undefined}>
              <th
                scope="row"
                style={{
                  textAlign: 'left',
                  fontWeight: r.istaknuto ? 700 : 500,
                  paddingLeft: r.uvuceno ? '28px' : undefined,
                  color: r.uvuceno ? 'var(--text-secondary)' : 'var(--text-primary)',
                  whiteSpace: 'normal',
                }}
              >
                {r.label}
              </th>
              <td data-label="Danas" style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: r.istaknuto ? 700 : 500 }}>{r.danas}</td>
              <td data-label="Hipotetički" style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: r.istaknuto ? 700 : 500 }}>{r.predlog}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Jednostavno vodoravno poređenje dva iznosa (bez canvas-a, radi i u štampi). */
export function PoredjenjeTraka({
  stavke,
}: {
  stavke: { label: string; vrednost: Pare; prikaz: string; boja: string }[]
}) {
  const max = Math.max(1, ...stavke.map((s) => Math.abs(s.vrednost)))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {stavke.map((s) => (
        <div key={s.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px', gap: '12px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
            <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>{s.prikaz}</span>
          </div>
          <div style={{ height: '10px', background: 'var(--surface-inset)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }} aria-hidden="true">
            <div
              style={{
                width: `${(Math.abs(s.vrednost) / max) * 100}%`,
                minWidth: s.vrednost !== 0 ? '4px' : 0,
                height: '100%',
                background: s.boja,
                borderRadius: 'var(--radius-pill)',
                transition: 'width var(--transition-base)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function Poruke({ poruke, ton = 'warning' }: { poruke: string[]; ton?: 'warning' | 'danger' }) {
  if (poruke.length === 0) return null
  return (
    <div
      role="status"
      style={{
        borderRadius: 'var(--radius-md)',
        padding: '12px 16px',
        background: ton === 'danger' ? 'var(--danger-soft)' : 'var(--warning-soft)',
        border: `1px solid color-mix(in srgb, var(--${ton === 'danger' ? 'danger' : 'warning'}) 22%, transparent)`,
        fontSize: '13px',
        lineHeight: 1.55,
        color: 'var(--text-primary)',
      }}
    >
      {poruke.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  )
}

// ── Prikaz na telefonu ────────────────────────────────────────────────────

/**
 * Na desktopu uvek otvoreno (dugme se ne vidi). Ispod 860px sadržaj je
 * sklopljen iza dugmeta, da bi rezultat bio bliže vrhu. Radi samo kroz CSS
 * klase, pa server i pregledač iscrtavaju isto.
 */
export function MobilnoSklopivo({
  naslov,
  children,
  pocetnoOtvoreno = false,
}: {
  naslov: string
  children: ReactNode
  pocetnoOtvoreno?: boolean
}) {
  const [otvoreno, setOtvoreno] = useState(pocetnoOtvoreno)
  const id = useId()
  return (
    <>
      <button
        type="button"
        className="pp-mob-only pp-sklopi-dugme"
        aria-expanded={otvoreno}
        aria-controls={id}
        onClick={() => setOtvoreno(!otvoreno)}
      >
        <span>{naslov}</span>
        <span aria-hidden="true" style={{ transform: otvoreno ? 'rotate(180deg)' : 'none', transition: 'transform var(--transition-base)' }}>
          ▾
        </span>
      </button>
      <div id={id} className={`pp-sklopivo${otvoreno ? '' : ' pp-zatvoreno'}`}>
        {children}
      </div>
    </>
  )
}
