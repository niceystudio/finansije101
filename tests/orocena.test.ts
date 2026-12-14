// Testovi za obračun kalkulatora oročene štednje.
// Pokretanje: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { kamata, obracunaj, istekla, procitajIznos, ogranici, type Ponuda } from '../lib/orocena/obracun.ts'

const PONUDE: Ponuda[] = JSON.parse(readFileSync(new URL('../data/banke-ponude.json', import.meta.url), 'utf8')).ponude
const zaokr = (n: number) => Math.round(n * 100) / 100

test('kamata: 12 meseci je tačno iznos x EKS', () => {
  assert.equal(zaokr(kamata(5_000, 3.45, 12)), 172.5)
})

test('kamata: kraći i duži rokovi se ukamaćuju, ne dele linearno', () => {
  assert.equal(zaokr(kamata(5_000, 3.22, 6)), 79.86) // linearno bi bilo 80,50
  assert.equal(zaokr(kamata(500_000, 5.42, 3)), 6_641.5)
  assert.equal(Math.round(kamata(500_000, 5.0, 25)), 53_496)
})

test('rok 24 umesto 25 meseci se računa sa stvarnim rokom', () => {
  const { rezultati } = obracunaj(PONUDE, 'RSD', 25, 500_000, '2026-12-14')
  const uc = rezultati.find((r) => r.banka === 'UniCredit')!
  assert.equal(uc.meseci, 24)
  assert.equal(Math.round(uc.profit), Math.round(kamata(500_000, 3.49, 24)))
  assert.equal(Math.round(uc.mesecniProfit), Math.round(uc.profit / 24))
})

test('minimalni iznos: NLB EUR 6 meseci tek od 5.000 €', () => {
  const malo = obracunaj(PONUDE, 'EUR', 6, 2_000, '2026-12-14')
  assert.ok(!malo.rezultati.some((r) => r.banka === 'NLB'))
  assert.ok(malo.vanIznosa.some((o) => o.banka === 'NLB' && o.minIznos === 5_000))
  const dovoljno = obracunaj(PONUDE, 'EUR', 6, 5_000, '2026-12-14')
  assert.equal(dovoljno.rezultati[0].banka, 'NLB')
})

test('istekle akcije se ne prikazuju', () => {
  assert.equal(istekla({ vaziDo: '2026-12-11' }, '2026-12-11'), false)
  assert.equal(istekla({ vaziDo: '2026-12-11' }, '2026-12-12'), true)
  assert.equal(istekla({ vaziDo: '2026-12-11' }, null), false)
  const { rezultati } = obracunaj(PONUDE, 'RSD', 12, 500_000, '2026-12-14')
  assert.ok(!rezultati.some((r) => r.banka === 'Intesa'))
})

test('rang po zaradi, najbolja ponuda prva', () => {
  const { rezultati } = obracunaj(PONUDE, 'EUR', 12, 5_000, '2026-12-14')
  for (let i = 1; i < rezultati.length; i++) assert.ok(rezultati[i - 1].profit >= rezultati[i].profit)
  assert.equal(rezultati[0].banka, 'UniCredit')
})

test('unos iznosa: tačke kao hiljade, prazno je null, svođenje u opseg', () => {
  assert.equal(procitajIznos('8.000'), 8_000)
  assert.equal(procitajIznos('€ 12.500'), 12_500)
  assert.equal(procitajIznos('8.000,50'), 8_000)
  assert.equal(procitajIznos(''), null)
  assert.equal(ogranici(8, 500, 50_000), 500)
  assert.equal(ogranici(80_000, 500, 50_000), 50_000)
})
