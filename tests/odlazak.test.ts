// Testovi za kalkulator "Kada mogu u penziju".
// Pokretanje: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  dodajMesece, izracunajOdlazak, pomeranjePosleNoveGodine, punihMeseci, zapocetihMeseci,
  type Datum, type UlazOdlazak,
} from '../lib/penzija/odlazak.ts'

const D = (d: number, m: number, g: number): Datum => ({ d, m, g })
const danas = D(30, 12, 2026)
const zena = (rodjen: Datum, godinaStaza: number, radi = true): UlazOdlazak =>
  ({ pol: 'zena', rodjen, stazMeseci: godinaStaza * 12, radi, danas })
const muskarac = (rodjen: Datum, godinaStaza: number, radi = true): UlazOdlazak =>
  ({ ...zena(rodjen, godinaStaza, radi), pol: 'muskarac' })

test('datumi: kraj meseca i brojanje meseci', () => {
  assert.deepEqual(dodajMesece(D(31, 1, 2027), 1), D(28, 2, 2027))
  assert.deepEqual(dodajMesece(D(31, 12, 2026), 12), D(31, 12, 2027))
  assert.equal(punihMeseci(D(15, 1, 2027), D(14, 3, 2027)), 1)
  assert.equal(zapocetihMeseci(D(15, 1, 2027), D(14, 3, 2027)), 2)
  assert.equal(zapocetihMeseci(D(15, 1, 2027), D(15, 3, 2027)), 2)
  assert.equal(zapocetihMeseci(D(15, 3, 2027), D(15, 1, 2027)), 0)
})

test('muškarac: 65 godina i 15 godina staža', () => {
  const r = izracunajOdlazak(muskarac(D(10, 5, 1970), 20))
  assert.deepEqual(r.starosna?.datum, D(10, 5, 2035))
  assert.equal(r.starosna?.uzrastMeseci, 65 * 12)
  assert.equal(r.prevremena, null)
  assert.equal(r.najranija?.vrsta, 'starosna')
})

test('žene: granica se pomera dok se čeka', () => {
  const slucajevi: [Datum, Datum][] = [
    [D(31, 12, 1962), D(31, 12, 2026)],
    [D(1, 1, 1963), D(1, 3, 2027)],
    [D(31, 10, 1963), D(31, 12, 2027)],
    [D(1, 11, 1963), D(1, 3, 2028)],
    [D(10, 5, 1965), D(10, 11, 2029)],
    // Primer iz teksta: 64 i 8 meseci puni u januaru 2031, kad je granica već 64 i 10.
    [D(10, 5, 1966), D(10, 3, 2031)],
    [D(28, 2, 1967), D(28, 12, 2031)],
    [D(1, 3, 1967), D(1, 3, 2032)],
    [D(20, 8, 1980), D(20, 8, 2045)],
  ]
  for (const [rodjena, ocekivano] of slucajevi) {
    assert.deepEqual(izracunajOdlazak(zena(rodjena, 20)).starosna?.datum, ocekivano)
  }
})

test('tabela sa stranice: rasponi datuma rođenja po godini odlaska', () => {
  const rasponi: [Datum, Datum, number][] = [
    [D(1, 1, 1963), D(31, 10, 1963), 2027],
    [D(1, 11, 1963), D(31, 8, 1964), 2028],
    [D(1, 9, 1964), D(30, 6, 1965), 2029],
    [D(1, 7, 1965), D(30, 4, 1966), 2030],
    [D(1, 5, 1966), D(28, 2, 1967), 2031],
    [D(1, 3, 1967), D(31, 12, 1967), 2032],
  ]
  for (const [od, do_, godina] of rasponi) {
    assert.equal(izracunajOdlazak(zena(od, 20)).starosna?.datum.g, godina)
    assert.equal(izracunajOdlazak(zena(do_, 20)).starosna?.datum.g, godina)
  }
})

test('prevremena: 60 godina i 40 staža, umanjenje do granice za tu godinu', () => {
  const m = izracunajOdlazak({ ...muskarac(D(10, 6, 1967), 41) })
  assert.deepEqual(m.prevremena?.datum, D(10, 6, 2027))
  assert.equal(m.prevremena?.meseciRanije, 60)
  assert.ok(Math.abs(m.prevremena!.umanjenje - 0.204) < 1e-9)

  const z = izracunajOdlazak(zena(D(10, 6, 1967), 41))
  assert.equal(z.prevremena?.meseciRanije, 50) // 64 godine i 2 meseca u 2027.
  assert.ok(Math.abs(z.prevremena!.umanjenje - 0.17) < 1e-9)
  // 45 godina staža (30. 12. 2030) stiže pre 65. rođendana.
  assert.equal(z.bezUmanjenja?.vrsta, 'staz45')
  assert.deepEqual(z.bezUmanjenja?.datum, D(30, 12, 2030))
})

test('podrazumevani primer: žena, 10. 5. 1965, 38 godina staža', () => {
  const r = izracunajOdlazak(zena(D(10, 5, 1965), 38))
  assert.deepEqual(r.najranija?.datum, D(30, 12, 2028))
  // Granica u 2028: 64 i 4 meseca = 10. 9. 2029, osam punih meseci i 11 dana.
  assert.equal(r.prevremena?.meseciRanije, 9)
  assert.deepEqual(r.bezUmanjenja?.datum, D(10, 11, 2029))
})

test('45 godina staža: bez obzira na godine i bez umanjenja', () => {
  const r = izracunajOdlazak(muskarac(D(1, 3, 1967), 45))
  assert.equal(r.najranija?.vrsta, 'staz45')
  assert.deepEqual(r.najranija?.datum, danas)
  assert.equal(r.najranija?.umanjenje, 0)
})

test('uslov već ispunjen: datum je danas', () => {
  const r = izracunajOdlazak(muskarac(D(1, 1, 1960), 30))
  assert.deepEqual(r.najranija?.datum, danas)
})

test('ko više ne radi: staž ne raste', () => {
  const malo = izracunajOdlazak(zena(D(10, 5, 1970), 12, false))
  assert.equal(malo.najranija, null)
  assert.equal(malo.nedostajeStaza, 36)
  const dosta = izracunajOdlazak(zena(D(10, 5, 1970), 16, false))
  assert.deepEqual(dosta.najranija?.datum, D(10, 5, 2035))
  assert.equal(dosta.staz45, null)
  assert.equal(dosta.najranija?.stazMeseci, 16 * 12)
})

test('staž od 15 godina stiže posle starosne granice', () => {
  const r = izracunajOdlazak(muskarac(D(1, 1, 1962), 10))
  assert.deepEqual(r.starosna?.datum, D(30, 12, 2031))
})

test('zahtev do 31. decembra: žena koja uslov stekne krajem godine', () => {
  const u = zena(D(20, 12, 1962), 30)
  assert.deepEqual(pomeranjePosleNoveGodine(u, D(20, 12, 2026)), D(20, 2, 2027))
  assert.equal(pomeranjePosleNoveGodine(zena(D(10, 5, 1962), 30), D(10, 5, 2026)), null)
  assert.equal(pomeranjePosleNoveGodine(muskarac(D(20, 12, 1961), 30), D(20, 12, 2026)), null)
})
