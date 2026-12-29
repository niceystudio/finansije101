// Testovi za stranicu "Cene nekad i sad".
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { IGRA, NAMIRNICE } from '../lib/cene/podaci.ts'
import {
  broj, jePogodak, kolicinaZa, minutaRada, opsegKlizaca, procitajPeriod, promenaCene, promenaTekst, trajanje,
} from '../lib/cene/obracun.ts'

const nadji = (id: string) => NAMIRNICE.find((x) => x.id === id)!

test('minuti rada za minimalac', () => {
  assert.deepEqual([2011, 2016, 2021, 2026].map((g) => minutaRada(nadji('mleko'), g as 2011)), [37, 44, 31, 24])
  assert.equal(minutaRada(nadji('junetina'), 2011), 284)
  assert.equal(minutaRada(nadji('junetina'), 2026), 202)
})

test('tvrdnja sa stranice: minimalac danas kupuje više svake namirnice', () => {
  for (const x of NAMIRNICE) {
    for (const g of [2011, 2016, 2021] as const) {
      assert.ok(minutaRada(x, 2026) < minutaRada(x, g), `${x.id} ${g}`)
    }
  }
})

test('promena cene: rast, pad i ista cena', () => {
  assert.equal(promenaCene(nadji('mleko'), 2011), 133)
  assert.equal(promenaCene(nadji('secer'), 2011), -6)
  assert.equal(promenaTekst(promenaCene(nadji('ulje'), 2021)), 'ista cena')
  assert.equal(kolicinaZa(1000, nadji('mleko'), 2011).toFixed(1), '15.7')
})

test('igra: prava cena je uvek na klizaču i pogodak ima granicu 15%', () => {
  for (const x of IGRA) {
    const { max } = opsegKlizaca(x.cene[2026])
    for (const g of [2011, 2016, 2021] as const) assert.ok(x.cene[g] < max)
  }
  assert.ok(jePogodak(115, 100))
  assert.ok(jePogodak(85, 100))
  assert.ok(!jePogodak(116, 100))
})

test('parametar iz linka i zapis brojeva', () => {
  assert.equal(procitajPeriod('10'), 10)
  assert.equal(procitajPeriod('7'), 15)
  assert.equal(procitajPeriod(null), 15)
  assert.equal(broj(1247.01), '1.247')
  assert.equal(broj(15.75, 1), '15,8')
  assert.equal(trajanje(202), '3 h 22 min')
  assert.equal(trajanje(60), '1 h')
})
