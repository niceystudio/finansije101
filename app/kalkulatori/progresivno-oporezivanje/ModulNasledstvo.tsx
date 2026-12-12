'use client'

import {
  calcEyebrowStyle,
  CalculatorBandStat,
  CalculatorResultBand,
} from '@/components/calculators/CalculatorPrimitives'
import { proveriRazrede } from '@/lib/porezi/aritmetika.ts'
import { VAZECE } from '@/lib/porezi/parametri.ts'
import type { StanjeNasledstvo } from '@/lib/porezi/stanje.ts'
import { proveriNasledstvo, type ObracunNasledstvo, type Srodstvo, type VrstaImovine } from '@/lib/porezi/nasledstvo.ts'
import {
  BrojPolje,
  Izbor,
  MobilnoSklopivo,
  Odeljak,
  OznakaPretpostavka,
  PoredjenjeTraka,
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

const VRSTE: { value: VrstaImovine; label: string }[] = [
  { value: 'stan_kuca', label: 'Stan ili kuća' },
  { value: 'zemljiste', label: 'Zemljište' },
  { value: 'novac', label: 'Novac i štednja' },
  { value: 'akcije', label: 'Akcije i udeli' },
  { value: 'vozilo', label: 'Vozilo' },
  { value: 'ostalo', label: 'Ostalo' },
]

const SRODSTVA: { value: Srodstvo; label: string }[] = [
  { value: 'potomak', label: 'Dete ili unuk (prvi nasledni red)' },
  { value: 'roditelj', label: 'Roditelj' },
  { value: 'drugi_red', label: 'Brat, sestra ili njihovi potomci (drugi red)' },
  { value: 'ostali', label: 'Dalji srodnik ili nije srodnik' },
]

export default function ModulNasledstvo({
  s,
  set,
  kursEur,
  valuta,
  setValuta,
  rez,
}: {
  s: StanjeNasledstvo
  set: (izmena: Partial<StanjeNasledstvo>) => void
  kursEur: number
  valuta: 'RSD' | 'EUR'
  setValuta: (v: 'RSD' | 'EUR') => void
  rez: ObracunNasledstvo
}) {
  const poruke = proveriNasledstvo({ ...s, kursEur })
  const greskeRazreda = proveriRazrede(s.razredi)
  const spremno = poruke.length === 0 && greskeRazreda.length === 0
  const korak = valuta === 'EUR' ? 100 : 1000
  const f = (p: number, k = korak) => fmtIznos(p, valuta, kursEur, k)
  const izuzetUPredlogu = s.supruznik || (s.danasOslobodjeniOstaju && (s.srodstvo === 'potomak' || s.srodstvo === 'roditelj'))

  return (
    <div className="calc-joined-card pp-modul-grid">
      <div className="calc-joined-inputs pp-osn">
        <Odeljak naslov="Nasledstvo">
          <div>
            <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '7px' }}>Valuta unosa</p>
            <Segment label="Valuta unosa" value={s.valuta} onChange={(v) => set({ valuta: v })} opcije={[{ value: 'EUR', label: 'EUR' }, { value: 'RSD', label: 'RSD' }]} />
          </div>
          <BrojPolje
            label="Vrednost nasledstva"
            value={s.vrednost}
            onChange={(v) => set({ vrednost: v })}
            min={0}
            max={1e12}
            sufiks={s.valuta}
            tooltip="Tržišna vrednost imovine izabrane vrste, za ceo predmet nasledstva (pre podele na naslednike)."
          />
          <Izbor
            label="Srodstvo naslednika sa ostaviocem"
            value={s.srodstvo}
            onChange={(v) => set({ srodstvo: v })}
            opcije={SRODSTVA}
            tooltip="Nasledni red određuje da li se danas plaća porez i po kojoj stopi. Obračun se prikazuje za jednog naslednika sa ovim srodstvom."
          />
          <BrojPolje
            label="Broj naslednika"
            value={s.brojNaslednika}
            onChange={(v) => set({ brojNaslednika: v })}
            min={1}
            max={20}
            pomoc="Pretpostavka: imovina se deli na jednake delove."
          />
        </Odeljak>
      </div>
      <div className="calc-joined-inputs pp-vise">
        <MobilnoSklopivo naslov="Više opcija i parametri simulacije">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Odeljak naslov="Detalji nasledstva">
              <Izbor label="Vrsta imovine" value={s.vrstaImovine} onChange={(v) => set({ vrstaImovine: v, ...(v !== 'stan_kuca' ? { porodicniDom: false } : {}) })} opcije={VRSTE} />
              <Prekidac
                label="Predmet nasledstva je porodični dom"
                checked={s.porodicniDom}
                onChange={(v) => set({ porodicniDom: v })}
                disabled={s.vrstaImovine !== 'stan_kuca'}
                tooltip="Program navodi da porodični dom ostaje izvan poreza. Ne definiše šta se tačno smatra porodičnim domom."
              />
              <BrojPolje
                label="Vrednost ostale nasleđene imovine"
                value={s.ostalaImovina}
                onChange={(v) => set({ ostalaImovina: v })}
                min={0}
                max={1e12}
                sufiks={s.valuta}
                pomoc="Novac, vozila, druge nekretnine i slično."
              />
              <Prekidac label="Naslednik je supružnik" checked={s.supruznik} onChange={(v) => set({ supruznik: v })} />
              {s.srodstvo === 'drugi_red' && !s.supruznik ? (
                <Prekidac
                  label="Naslednik je sa ostaviocem živeo najmanje godinu dana"
                  checked={s.ziveoSaOstaviocem}
                  onChange={(v) => set({ ziveoSaOstaviocem: v })}
                  tooltip="Danas je naslednik drugog reda oslobođen poreza za jedan stan ako je sa ostaviocem neprekidno živeo u zajedničkom domaćinstvu najmanje godinu dana."
                />
              ) : null}
            </Odeljak>
            <Odeljak naslov="Parametri simulacije" oznaka={<OznakaPretpostavka>Ilustrativno</OznakaPretpostavka>}>
              <BrojPolje
                label="Neoporezivi iznos po nasledniku"
                value={s.neoporeziviPoNaslednikuRsd}
                onChange={(v) => set({ neoporeziviPoNaslednikuRsd: v })}
                min={0}
                max={1e12}
                sufiks="RSD"
                pomoc={<>≈ {fmtBroj(Math.round(s.neoporeziviPoNaslednikuRsd / kursEur / 1000) * 1000)} EUR. Program kaže samo da je iznos „visok“.</>}
              />
              <details>
                <summary style={{ fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: 'var(--text-primary)' }}>
                  Napredna podešavanja: razredi i stope
                </summary>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '8px 0 12px', lineHeight: 1.5 }}>
                  Trenutno: {s.razredi.map((r, i) => `${r.do === null ? (i === 0 ? 'cela osnovica' : 'iznad') : `do ${fmtBroj(r.do)} RSD`} ${fmtBroj(r.stopa, 2)}%`).join(', ')}.
                </p>
                <RazrediEditor
                  naslov="Razredi na deo iznad neoporezivog iznosa"
                  razredi={s.razredi}
                  onChange={(r) => set({ razredi: r })}
                  korakGranice={50_000_000}
                />
              </details>
              <Prekidac
                label="Potomci i roditelji ostaju oslobođeni kao danas"
                checked={s.danasOslobodjeniOstaju}
                onChange={(v) => set({ danasOslobodjeniOstaju: v })}
                tooltip="Program ne kaže da li postojeća oslobođenja ostaju. Pominje samo supružnika, porodični dom i neoporezivi iznos po nasledniku. Uključite ovo ako želite da pretpostavite da i deca i roditelji ostaju oslobođeni."
              />
            </Odeljak>
          </div>
        </MobilnoSklopivo>
      </div>

      <div className="pp-rez" id="pp-rezultat-nasledstvo">
        {!spremno ? (
          <div className="calc-result-body">
            <Poruke poruke={[...poruke, ...greskeRazreda]} />
          </div>
        ) : (
          <>
            <CalculatorResultBand
              eyebrow="Hipotetički porez na nasledstvo (jedan naslednik)"
              figure={f(rez.predlog.porez)}
              figureSize="md"
              sub={`Jednokratno. Zaokruženo na ${valuta === 'EUR' ? '100 EUR' : '1.000 RSD'}.`}
              stats={
                <>
                  <CalculatorBandStat label="Porez danas" vrednost={f(rez.danas.porez)} dot="var(--chart-contribution)" />
                  <CalculatorBandStat label="Vrednost po nasledniku" vrednost={f(rez.poNaslednikuRsd)} />
                  <CalculatorBandStat label="Naslednik zadržava (hipotetički)" vrednost={f(rez.zadrzavaPredlog)} />
                  <CalculatorBandStat label="Razlika" vrednost={fmtRazlika(rez.razlika, valuta, kursEur, korak)} boja={bojaRazlike(rez.razlika)} />
                </>
              }
            />
            <div className="calc-result-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="calc-panel-soft" style={{ fontSize: '13px', lineHeight: 1.6, borderLeft: '3px solid var(--warning)' }}>
                <strong>Studentski predlog ne definiše konkretne neoporezive iznose ni poreske stope za nasledstvo.</strong> Brojke u hipotetičkom
                scenariju su ilustrativne pretpostavke koje možete menjati. Današnja zakonska oslobođenja nisu isto što i budući predlog.
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <p style={{ ...calcEyebrowStyle, marginBottom: 0 }}>Prikaz u valuti</p>
                <div style={{ width: '160px' }}>
                  <Segment label="Valuta prikaza" value={valuta} onChange={setValuta} opcije={[{ value: 'RSD', label: 'RSD' }, { value: 'EUR', label: 'EUR' }]} />
                </div>
              </div>

              <PoredjenjeTraka
                stavke={[
                  { label: 'Porez danas', vrednost: rez.danas.porez, prikaz: f(rez.danas.porez), boja: 'var(--chart-contribution)' },
                  { label: 'Hipotetički porez', vrednost: rez.predlog.porez, prikaz: f(rez.predlog.porez), boja: 'var(--brand-navy)' },
                ]}
              />

              <MobilnoSklopivo naslov="Detaljan obračun">
<div>
                <p style={{ ...calcEyebrowStyle, marginBottom: '10px' }}>Detaljan obračun za jednog naslednika</p>
                <TabelaPoredjenja
                  redovi={[
                    { label: 'Ukupna vrednost nasledstva', danas: f(rez.ukupnoRsd), predlog: f(rez.ukupnoRsd) },
                    { label: `Vrednost po nasledniku (1/${fmtBroj(s.brojNaslednika)})`, danas: f(rez.poNaslednikuRsd), predlog: f(rez.poNaslednikuRsd) },
                    {
                      label: 'Izuzet porodični dom',
                      danas: '',
                      predlog: rez.predlog.izuzetPorodicniDom > 0 ? `−${f(rez.predlog.izuzetPorodicniDom)}` : '0',
                      uvuceno: true,
                    },
                    {
                      label: 'Neoporezivi iznos po nasledniku',
                      danas: '',
                      predlog: izuzetUPredlogu ? 'oslobođen' : `−${f(rez.predlog.neoporezivi)}`,
                      uvuceno: true,
                    },
                    { label: 'Poreska osnovica', danas: f(rez.danas.osnovica), predlog: f(rez.predlog.osnovica) },
                    ...rez.predlog.poRazredima
                      .filter((r) => r.osnovica > 0)
                      .map((r, i) => ({
                        label: `Razred ${i + 1}: ${f(r.osnovica)} × ${fmtBroj(r.stopa, 2)}%`,
                        danas: i === 0 && rez.danas.stopa > 0 ? `${fmtBroj(rez.danas.stopa, 1)}%` : '',
                        predlog: f(r.porez, 1),
                        uvuceno: true,
                      })),
                    { label: 'Porez', danas: f(rez.danas.porez), predlog: f(rez.predlog.porez), istaknuto: true },
                    { label: 'Naslednik zadržava', danas: f(rez.zadrzavaDanas), predlog: f(rez.zadrzavaPredlog) },
                  ]}
                />
                <ul style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6, marginTop: '10px', paddingLeft: '18px', listStyle: 'disc' }}>
                  <li>Danas: {rez.danas.razlog}</li>
                  <li>Hipotetički: {rez.predlog.razlog}</li>
                  <li>
                    Današnje stope: drugi nasledni red {fmtBroj(VAZECE.nasledjeDrugiRed, 1)}%, ostali {fmtBroj(VAZECE.nasledjeOstali, 1)}%. Obračun ne
                    uključuje dugove ostavioca, troškove ostavinskog postupka ni poklone.
                  </li>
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
