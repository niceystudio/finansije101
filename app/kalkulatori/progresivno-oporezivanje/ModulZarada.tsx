'use client'

import { useMemo } from 'react'
import { Chart } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  LineController,
  Tooltip,
} from 'chart.js'
import {
  calcEyebrowStyle,
  CalculatorBandStat,
  CalculatorResultBand,
} from '@/components/calculators/CalculatorPrimitives'
import { chartPalette, createCartesianChartOptions, type ChartTooltipContext } from '@/components/calculators/chartTheme'
import { useTema } from '@/lib/tema'
import { proveriRazrede, uDinare } from '@/lib/porezi/aritmetika.ts'
import { MODELI_ZARADA, VAZECE } from '@/lib/porezi/parametri.ts'
import type { StanjeZarada } from '@/lib/porezi/stanje.ts'
import { krivaPoreza, proveriZaradu, type ObracunZarada, type ObracunOsobe } from '@/lib/porezi/zarada.ts'
import {
  BrojPolje,
  MobilnoSklopivo,
  Odeljak,
  OznakaIzvor,
  OznakaPretpostavka,
  Poruke,
  Prekidac,
  RazrediEditor,
  Segment,
  TabelaPoredjenja,
  bojaRazlike,
  fmtBroj,
  fmtIznos,
  fmtRazlika,
} from './polja'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, LineController, Tooltip)

const KORAK = 100

function TabelaOsobe({ o, naslov, brojIsplata }: { o: ObracunOsobe; naslov?: string; brojIsplata: number }) {
  const razredi = o.predlog.poRazredima.filter((r) => r.osnovica > 0)
  return (
    <TabelaPoredjenja
      naslov={naslov}
      redovi={[
        { label: 'Mesečna bruto 1 zarada', danas: fmtIznos(o.bruto), predlog: fmtIznos(o.bruto) },
        { label: 'Neoporezivi deo', danas: fmtIznos(o.danas.neoporezivi), predlog: fmtIznos(o.predlog.neoporezivi) },
        { label: 'Poreska osnovica', danas: fmtIznos(o.danas.osnovica), predlog: fmtIznos(o.predlog.osnovica) },
        ...razredi.map((r, i) => ({
          label: `Razred ${i + 1}: ${fmtIznos(r.osnovica)} × ${fmtBroj(r.stopa, 2)}%`,
          danas: i === 0 ? `${VAZECE.porezNaZaradeStopa}% na celu osnovicu` : '',
          predlog: fmtIznos(r.porez),
          uvuceno: true,
        })),
        { label: 'Porez na zaradu, mesečno', danas: fmtIznos(o.danas.porezMesecno), predlog: fmtIznos(o.predlog.porezMesecno), istaknuto: true },
        {
          label: `Porez na zaradu, ${brojIsplata} isplata`,
          danas: fmtIznos(o.danas.porezMesecno * brojIsplata),
          predlog: fmtIznos(o.predlog.porezMesecno * brojIsplata),
        },
        {
          label: 'Godišnji porez na dohodak građana',
          danas: fmtIznos(o.danas.godisnji.porez),
          predlog: 'ukinut',
        },
        { label: 'Ukupno porez godišnje', danas: fmtIznos(o.danas.porezGodisnje), predlog: fmtIznos(o.predlog.porezGodisnje), istaknuto: true },
        {
          label: 'Doprinosi zaposlenog, mesečno (informativno)',
          danas: fmtIznos(o.doprinosi),
          predlog: fmtIznos(o.doprinosi),
        },
        { label: 'Neto zarada, mesečno (informativno)', danas: fmtIznos(o.danas.netoMesecno), predlog: fmtIznos(o.predlog.netoMesecno) },
      ]}
    />
  )
}

export default function ModulZarada({
  s,
  set,
  rez,
}: {
  s: StanjeZarada
  set: (izmena: Partial<StanjeZarada>) => void
  rez: ObracunZarada
}) {
  const tema = useTema()
  const pal = chartPalette(tema)
  const poruke = proveriZaradu(s)
  const greskeRazreda = proveriRazrede(s.razredi)
  const spremno = poruke.length === 0 && greskeRazreda.length === 0
  const izabraniModel = MODELI_ZARADA.find((m) => JSON.stringify(m.razredi) === JSON.stringify(s.razredi))?.id ?? null

  const neoDanasIzbor =
    s.neoporeziviDanas === VAZECE.neoporeziviIznos2026
      ? '2026'
      : s.neoporeziviDanas === VAZECE.neoporeziviIznos2027
        ? '2027'
        : s.neoporeziviDanas === Math.round((s.prosecnaBruto * VAZECE.neoporeziviProcenatPoPrograma) / 100)
          ? 'pct'
          : null

  const kriva = useMemo(() => {
    if (!spremno) return null
    const gornja = Math.max(500_000, Math.ceil((s.bruto * 1.5) / 50_000) * 50_000)
    const korak = gornja / 20
    const tacke = Array.from({ length: 21 }, (_, i) => Math.round(i * korak))
    return krivaPoreza(s, tacke)
  }, [s, spremno])

  const chartData = kriva
    ? {
        labels: kriva.map((k) => `${fmtBroj(k.bruto / 1000)}k`),
        datasets: [
          {
            type: 'line' as const,
            label: 'Danas',
            data: kriva.map((k) => Math.round(uDinare(k.danas))),
            borderColor: pal.contribution,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0,
          },
          {
            type: 'line' as const,
            label: 'Hipotetički',
            data: kriva.map((k) => Math.round(uDinare(k.predlog))),
            borderColor: pal.line,
            borderWidth: 2,
            borderDash: [5, 3],
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0,
          },
        ],
      }
    : null

  const chartOptions = createCartesianChartOptions({
    tema,
    legend: false,
    interactionMode: 'index',
    yTickCallback: (v) => `${fmtBroj(Number(v) / 1000)}k`,
    tooltipCallbacks: {
      title: (items: ChartTooltipContext[]) => `Bruto ${items[0]?.label} RSD`,
      label: (ctx: ChartTooltipContext) => ` ${ctx.dataset.label}: ${fmtBroj(Number(ctx.raw))} RSD poreza`,
    },
  })

  const dvaClana = s.drugiClanBruto > 0

  return (
    <div className="calc-joined-card pp-modul-grid">
      <div className="calc-joined-inputs pp-osn">
        <Odeljak naslov="Vaši podaci">
          <BrojPolje
            label="Mesečna bruto 1 zarada"
            value={s.bruto}
            onChange={(v) => set({ bruto: v })}
            min={0}
            max={100_000_000}
            sufiks="RSD"
            tooltip="Bruto 1 je zarada pre odbijanja poreza i doprinosa na teret zaposlenog. Ne uključuje doprinose koje dodatno plaća poslodavac (to je bruto 2)."
          />
        </Odeljak>
      </div>
      <div className="calc-joined-inputs pp-vise">
        <MobilnoSklopivo naslov="Više opcija i parametri simulacije">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Odeljak naslov="Ostali podaci">
              <BrojPolje
                label="Prosečna mesečna bruto zarada u Srbiji"
                value={s.prosecnaBruto}
                onChange={(v) => set({ prosecnaBruto: v })}
                min={1}
                max={10_000_000}
                sufiks="RSD"
                pomoc={`RZS, septembar 2026: ${fmtBroj(VAZECE.prosecnaBrutoZarada)} RSD. Od proseka zavisi neoporezivi deo u predlogu i prag za godišnji porez.`}
              />
              <BrojPolje
                label="Broj mesečnih isplata godišnje"
                value={s.brojIsplata}
                onChange={(v) => set({ brojIsplata: v })}
                min={1}
                max={14}
              />
              <BrojPolje
                label="Dodatni prihodi od rada (opciono)"
                value={s.dodatniGodisnji}
                onChange={(v) => set({ dodatniGodisnji: v })}
                min={0}
                max={10_000_000_000}
                sufiks="RSD"
                tooltip="Godišnji iznos posle poreza i doprinosa, na primer od ugovora o delu ili autorskih honorara. Danas ulazi u godišnji porez na dohodak. U simulaciji se porez na te prihode na izvoru ne menja, jer program ne kaže kako bi se oporezivali."
                pomoc="Godišnje, posle poreza i doprinosa."
              />
              <Prekidac
                label="Dodaj drugog zaposlenog člana domaćinstva"
                checked={dvaClana}
                onChange={(v) => set({ drugiClanBruto: v ? 120_000 : 0 })}
              />
              {dvaClana ? (
                <BrojPolje
                  label="Bruto 1 zarada drugog člana"
                  value={s.drugiClanBruto}
                  onChange={(v) => set({ drugiClanBruto: v })}
                  min={1}
                  max={100_000_000}
                  sufiks="RSD"
                />
              ) : null}
            </Odeljak>

            <Odeljak naslov="Za godišnji porez (danas)">
              <Prekidac
                label="Mlađi sam od 40 godina"
                checked={s.mladjiOd40}
                onChange={(v) => set({ mladjiOd40: v })}
                tooltip="Obveznici mlađi od 40 godina danas dodatno umanjuju godišnji dohodak za iznos trostruke prosečne godišnje zarade, pa većina njih ne plaća godišnji porez."
              />
              <BrojPolje
                label="Broj izdržavanih članova porodice"
                value={s.izdrzavani}
                onChange={(v) => set({ izdrzavani: v })}
                min={0}
                max={10}
                tooltip="Za svakog izdržavanog člana godišnji dohodak se danas umanjuje za 15% prosečne godišnje zarade (lični odbitak)."
              />
            </Odeljak>

            <Odeljak naslov="Parametri simulacije">
              <div>
                <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '7px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  Neoporezivi deo danas <OznakaIzvor>Zakon</OznakaIzvor>
                </p>
                <Segment
                  label="Neoporezivi deo danas"
                  value={neoDanasIzbor}
                  onChange={(v) =>
                    set({
                      neoporeziviDanas:
                        v === '2026'
                          ? VAZECE.neoporeziviIznos2026
                          : v === '2027'
                            ? VAZECE.neoporeziviIznos2027
                            : Math.round((s.prosecnaBruto * VAZECE.neoporeziviProcenatPoPrograma) / 100),
                    })
                  }
                  opcije={[
                    { value: '2026', label: `2026: ${fmtBroj(VAZECE.neoporeziviIznos2026)}` },
                    { value: '2027', label: `2027: ${fmtBroj(VAZECE.neoporeziviIznos2027)}` },
                    { value: 'pct', label: '23% proseka' },
                  ]}
                />
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
                  Zakon propisuje fiksan iznos u dinarima. Program ga opisuje kao oko 23% prosečne zarade.
                </p>
              </div>
              <BrojPolje
                label="Neoporezivi deo u predlogu"
                value={s.neoporeziviPredlogPct}
                onChange={(v) => set({ neoporeziviPredlogPct: v })}
                min={0}
                max={100}
                decimale={1}
                sufiks="%"
                pomoc={<>Procenat prosečne zarade. Program navodi 35%, što je trenutno {fmtIznos(Math.round(s.prosecnaBruto * s.neoporeziviPredlogPct))} mesečno.</>}
              />
              <div>
                <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '7px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  Hipotetički model <OznakaPretpostavka />
                </p>
                <div className="calc-chip-group">
                  {MODELI_ZARADA.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="calc-chip-btn"
                      aria-pressed={izabraniModel === m.id}
                      onClick={() => set({ razredi: m.razredi.map((r) => ({ ...r })) })}
                      title={m.opis}
                      style={{ minHeight: '34px', padding: '6px 12px', fontSize: '13px' }}
                    >
                      {m.naziv}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
                  {MODELI_ZARADA.find((m) => m.id === izabraniModel)?.opis ?? 'Sopstveni razredi.'}
                </p>
              </div>
              <details>
                <summary style={{ fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: 'var(--text-primary)' }}>
                  Napredna podešavanja: sopstveni razredi i stope
                </summary>
                <div style={{ marginTop: '12px' }}>
                  <RazrediEditor
                    naslov="Razredi na mesečnu poresku osnovicu"
                    razredi={s.razredi}
                    onChange={(r) => set({ razredi: r })}
                    korakGranice={100_000}
                  />
                </div>
              </details>
            </Odeljak>
          </div>
        </MobilnoSklopivo>
      </div>

      <div className="pp-rez" id="pp-rezultat-zarada">
        {!spremno ? (
          <div className="calc-result-body">
            <Poruke poruke={[...poruke, ...(greskeRazreda.length ? ['Ispravite poreske razrede da biste videli hipotetički obračun.'] : [])]} />
          </div>
        ) : (
          <>
            <CalculatorResultBand
              eyebrow={dvaClana ? 'Razlika u porezu domaćinstva, mesečno' : 'Razlika u porezu na zaradu, mesečno'}
              figure={<span style={{ color: bojaRazlike(rez.razlikaMesecno) }}>≈ {fmtRazlika(rez.razlikaMesecno, 'RSD', 1, KORAK)}</span>}
              figureSize="md"
              sub="Minus znači manje poreza u hipotetičkom scenariju. Zaokruženo na 100 RSD."
              stats={
                <>
                  <CalculatorBandStat label="Porez danas, mesečno" vrednost={fmtIznos(rez.porezMesecnoDanas, 'RSD', 1, KORAK)} dot="var(--chart-contribution)" />
                  <CalculatorBandStat label="Hipotetički, mesečno" vrednost={fmtIznos(rez.porezMesecnoPredlog, 'RSD', 1, KORAK)} dot="var(--brand-navy)" />
                  <CalculatorBandStat
                    label="Procena godišnje razlike"
                    vrednost={fmtRazlika(rez.razlikaGodisnje, 'RSD', 1, KORAK)}
                    boja={bojaRazlike(rez.razlikaGodisnje)}
                    opis={rez.godisnjiPorezDanas > 0 ? 'Uključuje ukidanje godišnjeg poreza.' : undefined}
                  />
                </>
              }
            />
            <div className="calc-result-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <MobilnoSklopivo naslov="Detaljan obračun">
<div>
                <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Detaljan obračun</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {rez.osobe.map((o, i) => (
                    <TabelaOsobe
                      key={i}
                      o={o}
                      brojIsplata={s.brojIsplata}
                      naslov={dvaClana ? (i === 0 ? 'Prvi zaposleni' : 'Drugi zaposleni') : undefined}
                    />
                  ))}
                </div>
                {rez.osobe[0].danas.godisnji.dohodak > rez.osobe[0].danas.godisnji.prag ? (
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px', lineHeight: 1.55 }}>
                    Godišnji porez danas: dohodak {fmtIznos(rez.osobe[0].danas.godisnji.dohodak, 'RSD', 1, KORAK)} je iznad praga od{' '}
                    {fmtIznos(rez.osobe[0].danas.godisnji.prag, 'RSD', 1, KORAK)} (trostruka prosečna godišnja zarada).
                    {rez.osobe[0].danas.godisnji.umanjenjeMladi > 0 ? ' Umanjenje za mlađe od 40 godina je primenjeno.' : ''} Lični odbici:{' '}
                    {fmtIznos(rez.osobe[0].danas.godisnji.licniOdbici, 'RSD', 1, KORAK)}.
                  </p>
                ) : null}
              </div>
              </MobilnoSklopivo>

              {chartData ? (
                <div>
                  <p style={{ ...calcEyebrowStyle, marginBottom: '6px' }}>Mesečni porez na različitim nivoima zarade</p>
                  <div className="chart-legend" aria-hidden="true">
                    <span><span className="legend-dot" style={{ background: 'var(--chart-contribution)' }} />Danas</span>
                    <span><span className="legend-dot" style={{ background: 'var(--brand-navy)' }} />Hipotetički</span>
                  </div>
                  <div style={{ height: '240px' }}>
                    <Chart
                      type="line"
                      data={chartData}
                      options={chartOptions as never}
                      aria-label="Grafikon: mesečni porez na zaradu danas i u hipotetičkom scenariju za bruto zarade od nule do gornje granice prikaza"
                      role="img"
                    />
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Bez godišnjeg poreza na dohodak, samo porez na mesečnu zaradu.
                  </p>
                </div>
              ) : null}

              <MobilnoSklopivo naslov="Šta je uključeno u obračun, a šta nije">
<div className="calc-panel-soft" style={{ fontSize: '13px', lineHeight: 1.6 }}>
                <p style={{ fontWeight: 700, marginBottom: '6px' }}>Šta je uključeno u obračun</p>
                <ul style={{ paddingLeft: '18px', margin: 0, listStyle: 'disc' }}>
                  <li>Porez na zaradu (10% danas, hipotetički razredi u predlogu).</li>
                  <li>Godišnji porez na dohodak građana danas (pojednostavljeno, samo prihodi od rada).</li>
                </ul>
                <p style={{ fontWeight: 700, margin: '10px 0 6px' }}>Šta nije uključeno</p>
                <ul style={{ paddingLeft: '18px', margin: 0, listStyle: 'disc' }}>
                  <li>Doprinosi za PIO, zdravstvo i nezaposlenost: prikazani su samo informativno i isti su u oba scenarija.</li>
                  <li>Doprinosi poslodavca, olakšice za zapošljavanje, minimalna osnovica doprinosa i porez na druge prihode (kapital, izdavanje).</li>
                  <li>Paušalno oporezovani preduzetnici: njihov porez se ne računa po ovim pravilima.</li>
                </ul>
              </div>
              </MobilnoSklopivo>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
