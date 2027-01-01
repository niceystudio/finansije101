// Testovi za obračun kalkulatora penzije.
// Pokretanje: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { obracunaj, granicaMeseci, uslovPenzije, najranijiUzrast, netoOdBruto, procitajIznos, NAJNIZA_PENZIJA, type Ulaz } from '../lib/penzija/obracun.ts'
import { godine } from '../lib/godine.ts'

const osnovno: Ulaz = { starost: 35, penzijaUzrast: 65, staz: 15, plata: 100_000, rast: 5, inflacija: 4.4, godineUPenziji: 20 }

test('podrazumevani unos: 0,6071 × 45 × 1.800,27 = 49.184 RSD', () => {
  const r = obracunaj(osnovno)
  assert.equal(r.stazObracun, 45)
  assert.equal(Math.round(r.penzija), 49_184)
  assert.equal(Math.round(r.netoPlata), 73_837)
  assert.equal(Math.round(r.zamenskaStopa), 67)
})

test('realna penzija na dan odlaska jednaka je penziji u današnjem novcu', () => {
  const r = obracunaj(osnovno)
  assert.equal(Math.round(r.realne[0]), Math.round(r.penzija))
  assert.equal(Math.round(r.nominalnaNaOdlasku), Math.round(r.penzija * Math.pow(1.044, 30)))
  // Usklađivanje 5% > inflacija 4,4%: realna vrednost raste posle odlaska.
  assert.ok(r.realnaNaKraju > r.penzija)
  // Kad usklađivanje prati inflaciju, realna vrednost ostaje ista.
  const isto = obracunaj({ ...osnovno, rast: 4.4 })
  assert.equal(Math.round(isto.realnaNaKraju), Math.round(isto.penzija))
})

test('primer iz teksta: 200.000 bruto i 40 godina staža ≈ 87.400 RSD', () => {
  const r = obracunaj({ ...osnovno, starost: 45, staz: 20, plata: 200_000 })
  assert.equal(r.stazObracun, 40)
  assert.equal(Math.round(r.penzija / 100) * 100, 87_400)
})

test('najviša penzija: 3,8 × 45 × bod = 307.846', () => {
  const r = obracunaj({ ...osnovno, plata: 2_000_000 })
  assert.equal(Math.round(r.penzija), 307_846)
  assert.ok(r.iznadMaxKoeficijenta)
})

test('prevremena penzija: 60 godina i 40 staža, umanjenje 20,4%', () => {
  const u = uslovPenzije(60, 40)
  assert.equal(u.vrsta, 'prevremena')
  assert.equal(u.meseciRanije, 60)
  assert.ok(Math.abs(u.umanjenje - 0.204) < 1e-9)
  const r = obracunaj({ ...osnovno, starost: 50, penzijaUzrast: 60, staz: 30, plata: 164_714 })
  assert.equal(Math.round(r.poFormuli), 72_011)
  assert.equal(Math.round(r.penzija), 57_321)
})

test('prevremena sa 63 godine: 24 meseca × 0,34% = 8,16%', () => {
  const u = uslovPenzije(63, 41)
  assert.ok(Math.abs(u.umanjenje - 0.0816) < 1e-9)
})

test('45 godina staža: penzija bez obzira na godine i bez umanjenja', () => {
  assert.deepEqual(uslovPenzije(59, 45), { vrsta: 'staz45', umanjenje: 0, meseciRanije: 0 })
})

test('bez prava: pre 60 bez 45 staža, ili 65 sa manje od 15 staža', () => {
  assert.equal(uslovPenzije(55, 30).vrsta, 'nema')
  assert.equal(uslovPenzije(62, 39).vrsta, 'nema')
  assert.equal(uslovPenzije(65, 14).vrsta, 'nema')
  const r = obracunaj({ ...osnovno, starost: 40, penzijaUzrast: 55, staz: 10 })
  assert.equal(r.penzija, 0)
  assert.equal(najranijiUzrast(40, 10, 55), 65)
  // 20 god. staža sa 40: 40 staža dostiže sa 60.
  assert.equal(najranijiUzrast(40, 20, 55), 60)
})

test('najniža penzija i najniža osnovica', () => {
  const r = obracunaj({ ...osnovno, plata: 30_000 })
  assert.ok(r.naMinOsnovicu)
  assert.ok(r.primenjenaNajniza)
  assert.equal(r.penzija, NAJNIZA_PENZIJA)
  // 57.172 / 164.714 × 45 × 1.800,27 = 28.119, ispod najniže penzije.
  assert.equal(Math.round(r.poFormuli), 28_119)
})

test('neto i čitanje iznosa', () => {
  assert.equal(Math.round(netoOdBruto(164_714)), 119_201)
  assert.equal(procitajIznos('100.000'), 100_000)
  assert.equal(procitajIznos('12.345,67'), 12_345)
  assert.equal(procitajIznos(''), null)
})

test('žene: granica raste sa 64 (2026) na 65 (2032), umanjenje se računa do nje', () => {
  assert.equal(granicaMeseci('zena', 2026), 64 * 12)
  assert.equal(granicaMeseci('zena', 2027), 64 * 12 + 2)
  assert.equal(granicaMeseci('zena', 2031), 64 * 12 + 10)
  assert.equal(granicaMeseci('zena', 2032), 65 * 12)
  assert.equal(granicaMeseci('zena', 2040), 65 * 12)
  assert.equal(granicaMeseci('muskarac', 2026), 65 * 12)

  // 60 godina i 40 staža u 2026: 48 × 0,34% = 16,32%, a muškarcu 20,4%.
  const zena = obracunaj({ ...osnovno, pol: 'zena', godinaDanas: 2025, starost: 59, penzijaUzrast: 60, staz: 39 })
  assert.equal(zena.uslov.meseciRanije, 48)
  assert.ok(Math.abs(zena.uslov.umanjenje - 0.1632) < 1e-9)
  const muskarac = obracunaj({ ...osnovno, pol: 'muskarac', godinaDanas: 2025, starost: 59, penzijaUzrast: 60, staz: 39 })
  assert.ok(Math.abs(muskarac.uslov.umanjenje - 0.204) < 1e-9)

  // Sa 64 u 2026. ima pravo, a sa 64 u 2028. još nema (granica 64 i 4 meseca).
  assert.equal(najranijiUzrast(63, 20, 64, 'zena', 2025), 64)
  assert.equal(najranijiUzrast(62, 20, 64, 'zena', 2026), 65)
})

test('odlazak iste godine: bez dodatnog staža i bez inflacije do odlaska', () => {
  const r = obracunaj({ ...osnovno, pol: 'muskarac', godinaDanas: 2027, starost: 67, penzijaUzrast: 67, staz: 30 })
  assert.equal(r.uslov.vrsta, 'starosna')
  assert.equal(r.stazObracun, 30)
  assert.equal(r.nominalnaNaOdlasku, r.penzija)
  // Ženi sa tačno 64 u 2027. fali još dva meseca (granica 64 i 2).
  const zena = obracunaj({ ...osnovno, pol: 'zena', godinaDanas: 2027, starost: 64, penzijaUzrast: 64, staz: 30 })
  assert.equal(zena.uslov.vrsta, 'nema')
})

test('godine u instrumentalu', () => {
  assert.equal(godine(21, 'instr'), '21 godinom')
  assert.equal(godine(11, 'instr'), '11 godina')
  assert.equal(godine(64, 'instr'), '64 godine')
  assert.equal(godine(65, 'instr'), '65 godina')
})
