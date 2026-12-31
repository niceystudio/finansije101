// Testovi za stranicu "Budžet Srbije".
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { BILANSI, POSLEDNJI } from '../lib/budzet/podaci.ts'
import { milijarde, rasporedi, udeo, ukupnoPrihodi, ukupnoRashodi, zbir } from '../lib/budzet/obracun.ts'

// Bilten zaokružuje na 0,1 milion, pa zbir sme da odstupi za par miliona.
const blizu = (a: number, b: number) => assert.ok(Math.abs(a - b) < 2, `${a} != ${b}`)

test('prihodi i manjak daju rashode, a delovi svoju celinu', () => {
  for (const b of BILANSI) {
    blizu(zbir(b.prihodi), ukupnoRashodi(b))
    for (const s of b.rashodi) if (s.delovi) blizu(zbir(s.delovi), s.iznos)
    const ids = [...b.prihodi, ...b.rashodi, ...b.rashodi.flatMap((s) => s.delovi ?? [])].map((s) => s.id)
    assert.equal(new Set(ids).size, ids.length)
  }
})

test('zbirovi za 2025. odgovaraju biltenu', () => {
  const b = BILANSI.find((x) => x.godina === 2025)!
  blizu(ukupnoPrihodi(b), 4253415.3)
  blizu(ukupnoRashodi(b), 4506235.2)
})

test('zapis i raspored', () => {
  assert.equal(milijarde(4506235.2), '4.506')
  assert.equal(milijarde(39745.4), '40')
  assert.equal(udeo(1, 8), '12,5%')
  const [a, b] = rasporedi(POSLEDNJI.prihodi, 0.0001, 10, 5, 0)
  assert.equal(a.y, 5)
  assert.ok(Math.abs(b.y - a.y - a.h - 10) < 1e-9)
  assert.ok(Math.abs(b.yVeza - a.h) < 1e-9)
})
