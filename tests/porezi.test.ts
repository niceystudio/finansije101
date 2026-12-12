// Testovi za obračune kalkulatora progresivnog oporezivanja.
// Pokretanje: npm test (Node test runner, bez dodatnih paketa).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { primeniBp, progresivniPorez, proveriRazrede, uPare, srazmerno } from '../lib/porezi/aritmetika.ts'
import { VAZECE } from '../lib/porezi/parametri.ts'
import { godisnjiPorez, obracunZarade, type UlazZarada } from '../lib/porezi/zarada.ts'
import { obracunImovine, proveriNekretnine, type Nekretnina, type ParametriImovina } from '../lib/porezi/imovina.ts'
import { obracunNasledstva, type UlazNasledstvo } from '../lib/porezi/nasledstvo.ts'
import { obracunUkupno } from '../lib/porezi/ukupno.ts'
import { podrazumevanoStanje, procitajStanje, zapisiStanje, PRIMERI } from '../lib/porezi/stanje.ts'

test('aritmetika: tačno množenje stopom bez grešaka decimalnih brojeva', () => {
  // 0,1 + 0,2 problem: 10% od 0,30 RSD mora biti tačno 3 pare.
  assert.equal(primeniBp(30, 1000), 3)
  // Zaokruživanje pola na gore: 15% od 7.084,90 RSD = 1.062,735 → 1.062,74
  assert.equal(primeniBp(uPare(7_084.9), 1500), 106_274)
  // Veliki iznosi bez gubitka preciznosti (10 milijardi RSD, 2%).
  assert.equal(primeniBp(uPare(10_000_000_000), 200), uPare(200_000_000))
  assert.equal(srazmerno(100, 1, 3), 33)
  assert.equal(srazmerno(200, 1, 3), 67)
})

test('progresivni porez: svaki deo osnovice svojom stopom', () => {
  // Najviše stope iz čl. 11 za osnovicu od 30 miliona:
  // 10M × 0,4% + 15M × 0,6% + 5M × 1% = 40.000 + 90.000 + 50.000
  const r = progresivniPorez(uPare(30_000_000), VAZECE.imovinaRazredi)
  assert.equal(r.ukupno, uPare(180_000))
  assert.equal(r.poRazredima.length, 4)
  assert.equal(r.poRazredima.filter((x) => x.osnovica > 0).length, 3)
  // Osnovica nula daje nula.
  assert.equal(progresivniPorez(0, VAZECE.imovinaRazredi).ukupno, 0)
})

test('provera razreda prijavljuje neispravne granice i stope', () => {
  assert.deepEqual(proveriRazrede([{ do: 100, stopa: 10 }, { do: null, stopa: 20 }]), [])
  assert.ok(proveriRazrede([{ do: 100, stopa: 10 }, { do: 50, stopa: 20 }, { do: null, stopa: 5 }]).length > 0)
  assert.ok(proveriRazrede([{ do: null, stopa: 120 }]).length > 0)
  assert.ok(proveriRazrede([{ do: 100, stopa: 10 }]).length > 0)
  assert.ok(proveriRazrede([]).length > 0)
})

const osnovniUlazZarada: UlazZarada = {
  bruto: 164_746,
  prosecnaBruto: 164_746,
  brojIsplata: 12,
  dodatniGodisnji: 0,
  drugiClanBruto: 0,
  neoporeziviDanas: 34_221,
  neoporeziviPredlogPct: 35,
  razredi: [
    { do: 100_000, stopa: 10 },
    { do: 200_000, stopa: 15 },
    { do: null, stopa: 20 },
  ],
  mladjiOd40: false,
  izdrzavani: 0,
}

test('zarada: trenutni scenario po važećem zakonu (10% iznad neoporezivog)', () => {
  const r = obracunZarade(osnovniUlazZarada)
  const o = r.osobe[0]
  // (164.746 − 34.221) × 10% = 13.052,50
  assert.equal(o.danas.osnovica, uPare(130_525))
  assert.equal(o.danas.porezMesecno, uPare(13_052.5))
  // Prosečna zarada ne prelazi prag za godišnji porez.
  assert.equal(o.danas.godisnji.porez, 0)
  assert.equal(r.porezGodisnjeDanas, uPare(13_052.5 * 12))
})

test('zarada: hipotetički scenario sa 35% proseka i tri razreda', () => {
  const r = obracunZarade(osnovniUlazZarada)
  const o = r.osobe[0]
  // 35% od 164.746 = 57.661,10
  assert.equal(o.predlog.neoporezivi, uPare(57_661.1))
  // Osnovica 107.084,90: 100.000 × 10% + 7.084,90 × 15% = 11.062,74
  assert.equal(o.predlog.osnovica, uPare(107_084.9))
  assert.equal(o.predlog.porezMesecno, uPare(11_062.74))
  assert.equal(r.razlikaMesecno, uPare(11_062.74 - 13_052.5))
  assert.equal(r.razlikaGodisnje, r.razlikaMesecno * 12)
})

test('zarada: samo viši neoporezivi deo uz istu stopu od 10%', () => {
  const r = obracunZarade({ ...osnovniUlazZarada, razredi: [{ do: null, stopa: 10 }] })
  // Ušteda = (57.661,10 − 34.221) × 10% = 2.344,01 mesečno
  assert.equal(r.razlikaMesecno, -uPare(2_344.01))
})

test('zarada: drugi član domaćinstva se sabira', () => {
  const jedan = obracunZarade(osnovniUlazZarada)
  const dva = obracunZarade({ ...osnovniUlazZarada, drugiClanBruto: 164_746 })
  assert.equal(dva.osobe.length, 2)
  assert.equal(dva.porezMesecnoDanas, jedan.porezMesecnoDanas * 2)
})

test('zarada: zarada ispod neoporezivog iznosa nema porez', () => {
  const r = obracunZarade({ ...osnovniUlazZarada, bruto: 30_000 })
  assert.equal(r.porezMesecnoDanas, 0)
  assert.equal(r.porezMesecnoPredlog, 0)
})

test('godišnji porez na dohodak: prag, lični odbici, umanjenje za mlađe od 40', () => {
  const prosecna = uPare(150_000) // godišnji prosek 1,8M, prag 5,4M
  const osnovno = godisnjiPorez({ dohodak: uPare(10_400_000), prosecnaMesecna: prosecna, mladjiOd40: false, izdrzavani: 0 })
  assert.equal(osnovno.prag, uPare(5_400_000))
  // 5,0M − odbitak 720.000 (40% od 1,8M) = 4,28M × 10%
  assert.equal(osnovno.licniOdbici, uPare(720_000))
  assert.equal(osnovno.porez, uPare(428_000))
  const saDecom = godisnjiPorez({ dohodak: uPare(10_400_000), prosecnaMesecna: prosecna, mladjiOd40: false, izdrzavani: 2 })
  assert.equal(saDecom.porez, uPare(374_000))
  const mladi = godisnjiPorez({ dohodak: uPare(10_400_000), prosecnaMesecna: prosecna, mladjiOd40: true, izdrzavani: 0 })
  assert.equal(mladi.porez, 0)
  const ispodPraga = godisnjiPorez({ dohodak: uPare(5_000_000), prosecnaMesecna: prosecna, mladjiOd40: false, izdrzavani: 0 })
  assert.equal(ispodPraga.porez, 0)
})

test('godišnji porez: odbici najviše 50% osnove i viša stopa od 15%', () => {
  const prosecna = uPare(150_000)
  // Osnova 0,6M: odbitak bi bio 720.000, ali najviše 50% = 300.000.
  const malo = godisnjiPorez({ dohodak: uPare(6_000_000), prosecnaMesecna: prosecna, mladjiOd40: false, izdrzavani: 0 })
  assert.equal(malo.licniOdbici, uPare(300_000))
  assert.equal(malo.porez, uPare(30_000))
  // Oporezivo 20M: 10,8M × 10% + 9,2M × 15% = 1.080.000 + 1.380.000
  const mnogo = godisnjiPorez({ dohodak: uPare(26_120_000), prosecnaMesecna: prosecna, mladjiOd40: false, izdrzavani: 0 })
  assert.equal(mnogo.oporezivo, uPare(20_000_000))
  assert.equal(mnogo.porez, uPare(2_460_000))
})

test('zarada: ukidanje godišnjeg poreza se vidi kod visokih zarada', () => {
  const r = obracunZarade({ ...osnovniUlazZarada, bruto: 800_000 })
  assert.ok(r.godisnjiPorezDanas > 0)
  assert.equal(r.osobe[0].predlog.porezGodisnje, r.osobe[0].predlog.porezMesecno * 12)
})

function nekretnina(n: Partial<Nekretnina>): Nekretnina {
  return {
    id: Math.random().toString(36),
    naziv: 'Stan',
    opstina: 'Beograd',
    povrsina: 50,
    vrednostEur: 0,
    primarniDom: false,
    izdaje: false,
    prazna: false,
    mesecaPrazna: 0,
    udeo: 100,
    osnovicaIzResenja: 0,
    ...n,
  }
}

const parametriImovine: ParametriImovina = {
  kursEur: 100,
  odnosOsnovicePct: 100,
  razrediDanas: VAZECE.imovinaRazredi,
  razrediPredlog: VAZECE.imovinaRazredi,
  dodatniPorezPrazniPct: 0.5,
  nacinDanas: 'opstina',
}

test('imovina: zbirni obračun svih nekretnina povećava porez vlasniku više stanova', () => {
  // Dva stana po 8M RSD u različitim opštinama.
  const stanovi = [
    nekretnina({ opstina: 'Beograd', vrednostEur: 80_000 }),
    nekretnina({ opstina: 'Novi Sad', vrednostEur: 80_000 }),
  ]
  const r = obracunImovine(stanovi, parametriImovine)
  // Danas: svaka opština posebno, 8M × 0,4% = 32.000 + 32.000
  assert.equal(r.porezDanas, uPare(64_000))
  // Predlog: 16M zbirno = 40.000 + 6M × 0,6% = 76.000
  assert.equal(r.porezPredlog, uPare(76_000))
  assert.equal(r.razlika, uPare(12_000))
  assert.equal(r.brojOpstina, 2)
})

test('imovina: u istoj opštini se nekretnine već danas sabiraju', () => {
  const stanovi = [nekretnina({ vrednostEur: 80_000 }), nekretnina({ opstina: ' beograd ', vrednostEur: 80_000 })]
  const r = obracunImovine(stanovi, parametriImovine)
  assert.equal(r.brojOpstina, 1)
  assert.equal(r.porezDanas, uPare(76_000))
  assert.equal(r.razlika, 0)
  const pojedinacno = obracunImovine(stanovi, { ...parametriImovine, nacinDanas: 'pojedinacno' })
  assert.equal(pojedinacno.porezDanas, uPare(64_000))
})

test('imovina: umanjenje za stan u kome vlasnik živi (50%, najviše 20.000)', () => {
  const r = obracunImovine([nekretnina({ vrednostEur: 80_000, primarniDom: true })], parametriImovine)
  assert.equal(r.porezDanas, uPare(16_000))
  const skup = obracunImovine([nekretnina({ vrednostEur: 200_000, primarniDom: true })], parametriImovine)
  // 20M: 40.000 + 10M × 0,6% = 100.000; umanjenje najviše 20.000
  assert.equal(skup.porezDanas, uPare(80_000))
})

test('imovina: udeo, odnos osnovice i osnovica iz rešenja', () => {
  const pola = obracunImovine([nekretnina({ vrednostEur: 80_000, udeo: 50 })], { ...parametriImovine, odnosOsnovicePct: 80 })
  // 8M × 50% × 80% = 3,2M × 0,4%
  assert.equal(pola.ukupnoOsnovica, uPare(3_200_000))
  assert.equal(pola.porezDanas, uPare(12_800))
  const resenje = obracunImovine([nekretnina({ vrednostEur: 80_000, osnovicaIzResenja: 5_000_000 })], parametriImovine)
  assert.equal(resenje.ukupnoOsnovica, uPare(5_000_000))
  assert.equal(resenje.stavke[0].osnovicaIzResenja, true)
})

test('imovina: dodatni namet samo za stanove prazne duže od 12 meseci', () => {
  const r = obracunImovine(
    [
      nekretnina({ opstina: 'A', vrednostEur: 100_000, prazna: true, mesecaPrazna: 18 }),
      nekretnina({ opstina: 'B', vrednostEur: 100_000, prazna: true, mesecaPrazna: 12 }),
    ],
    parametriImovine,
  )
  assert.equal(r.dodatniPrazni, uPare(50_000))
  assert.equal(r.porezPredlog, r.porezPredlogOsnovni + uPare(50_000))
})

test('imovina: provera unosa', () => {
  assert.ok(proveriNekretnine([]).length > 0)
  assert.ok(
    proveriNekretnine([
      nekretnina({ vrednostEur: 1, primarniDom: true }),
      nekretnina({ vrednostEur: 1, primarniDom: true }),
    ]).some((p) => p.includes('primarni dom')),
  )
  assert.deepEqual(proveriNekretnine([nekretnina({ vrednostEur: 1 })]), [])
})

const osnovniUlazNasledstvo: UlazNasledstvo = {
  vrednost: 40_000_000,
  ostalaImovina: 0,
  valuta: 'RSD',
  kursEur: 117.65,
  vrstaImovine: 'stan_kuca',
  brojNaslednika: 1,
  srodstvo: 'potomak',
  supruznik: false,
  porodicniDom: false,
  ziveoSaOstaviocem: false,
  neoporeziviPoNaslednikuRsd: 30_000_000,
  razredi: [
    { do: 50_000_000, stopa: 5 },
    { do: null, stopa: 10 },
  ],
  danasOslobodjeniOstaju: false,
}

test('nasledstvo: važeći zakon po naslednim redovima', () => {
  assert.equal(obracunNasledstva(osnovniUlazNasledstvo).danas.porez, 0)
  assert.equal(obracunNasledstva({ ...osnovniUlazNasledstvo, srodstvo: 'drugi_red' }).danas.porez, uPare(600_000))
  assert.equal(obracunNasledstva({ ...osnovniUlazNasledstvo, srodstvo: 'ostali' }).danas.porez, uPare(1_000_000))
  // Drugi red, stan u kome je živeo sa ostaviocem: oslobođen.
  assert.equal(
    obracunNasledstva({ ...osnovniUlazNasledstvo, srodstvo: 'drugi_red', ziveoSaOstaviocem: true }).danas.porez,
    0,
  )
})

test('nasledstvo: hipotetički neoporezivi iznos i razredi', () => {
  const r = obracunNasledstva(osnovniUlazNasledstvo)
  // 40M − 30M = 10M × 5%
  assert.equal(r.predlog.osnovica, uPare(10_000_000))
  assert.equal(r.predlog.porez, uPare(500_000))
  assert.equal(r.zadrzavaPredlog, uPare(39_500_000))
  // Dva naslednika: po 20M, ispod praga.
  assert.equal(obracunNasledstva({ ...osnovniUlazNasledstvo, brojNaslednika: 2 }).predlog.porez, 0)
})

test('nasledstvo: supružnik i porodični dom su izvan poreza u predlogu', () => {
  assert.equal(obracunNasledstva({ ...osnovniUlazNasledstvo, supruznik: true }).predlog.porez, 0)
  const dom = obracunNasledstva({ ...osnovniUlazNasledstvo, porodicniDom: true, ostalaImovina: 35_000_000 })
  // Dom 40M izuzet, ostaje 35M − 30M = 5M × 5%
  assert.equal(dom.predlog.porez, uPare(250_000))
  const pretpostavka = obracunNasledstva({ ...osnovniUlazNasledstvo, danasOslobodjeniOstaju: true })
  assert.equal(pretpostavka.predlog.porez, 0)
})

test('nasledstvo: vrednost u evrima se preračunava po kursu', () => {
  const r = obracunNasledstva({ ...osnovniUlazNasledstvo, valuta: 'EUR', vrednost: 100_000, kursEur: 117.65 })
  assert.equal(r.ukupnoRsd, uPare(11_765_000))
})

test('ukupno: nasledstvo je jednokratno i ne ulazi u godišnju razliku', () => {
  const r = obracunUkupno({
    zarada: { danas: uPare(100_000), predlog: uPare(80_000) },
    imovina: { danas: uPare(10_000), predlog: uPare(15_000) },
    nasledstvo: { danas: 0, predlog: uPare(500_000) },
  })
  assert.equal(r.godisnjaRazlika, uPare(-15_000))
  assert.equal(r.stavke.find((s) => s.kljuc === 'nasledstvo')?.razlikaPct, null)
  assert.equal(Math.round((r.godisnjaRazlikaPct ?? 0) * 100) / 100, -13.64)
})

test('stanje: zapis u link i čitanje nazad', () => {
  const s = PRIMERI.find((p) => p.id === 'tri-stana')!.primeni(podrazumevanoStanje())
  const procitano = procitajStanje(zapisiStanje(s))
  assert.ok(procitano)
  assert.equal(procitano.imovina.nekretnine.length, 3)
  assert.equal(procitano.imovina.nekretnine[2].opstina, 'Novi Sad')
  assert.equal(procitano.zarada.bruto, s.zarada.bruto)
  assert.equal(procitajStanje('ovo-nije-ispravno'), null)
  // Neispravne vrednosti se zamenjuju podrazumevanim.
  const los = procitajStanje(Buffer.from(JSON.stringify({ zarada: { bruto: 'abc', brojIsplata: 99 } })).toString('base64url'))
  assert.equal(los?.zarada.bruto, podrazumevanoStanje().zarada.bruto)
  assert.equal(los?.zarada.brojIsplata, 14)
})

test('svi ilustrativni primeri daju ispravan obračun', () => {
  for (const p of PRIMERI) {
    const s = p.primeni(podrazumevanoStanje())
    assert.ok(proveriNekretnine(s.imovina.nekretnine).length === 0, p.id)
    const z = obracunZarade({ ...s.zarada })
    assert.ok(Number.isInteger(z.porezMesecnoDanas), p.id)
  }
})
