/**
 * Modul 4: zbirna slika. Porez na zaradu i na imovinu su godišnji, porez na
 * nasledstvo je jednokratan, pa se prikazuje odvojeno i ne ulazi u godišnju razliku.
 */
import type { Pare } from './aritmetika.ts'

export interface StavkaUkupno {
  kljuc: 'zarada' | 'imovina' | 'nasledstvo'
  naziv: string
  danas: Pare
  predlog: Pare
  razlika: Pare
  /** Razlika u procentima u odnosu na trenutni scenario; null ako je danas 0. */
  razlikaPct: number | null
  jednokratno: boolean
}

export interface ObracunUkupno {
  stavke: StavkaUkupno[]
  godisnjeDanas: Pare
  godisnjePredlog: Pare
  godisnjaRazlika: Pare
  godisnjaRazlikaPct: number | null
}

export function procenatRazlike(danas: Pare, predlog: Pare): number | null {
  if (danas === 0) return null
  return ((predlog - danas) / danas) * 100
}

export function obracunUkupno(ulaz: {
  zarada: { danas: Pare; predlog: Pare } | null
  imovina: { danas: Pare; predlog: Pare } | null
  nasledstvo: { danas: Pare; predlog: Pare } | null
}): ObracunUkupno {
  const stavke: StavkaUkupno[] = []
  const dodaj = (kljuc: StavkaUkupno['kljuc'], naziv: string, v: { danas: Pare; predlog: Pare } | null, jednokratno: boolean) => {
    if (!v) return
    stavke.push({
      kljuc,
      naziv,
      danas: v.danas,
      predlog: v.predlog,
      razlika: v.predlog - v.danas,
      razlikaPct: procenatRazlike(v.danas, v.predlog),
      jednokratno,
    })
  }
  dodaj('zarada', 'Porez na zaradu (godišnje)', ulaz.zarada, false)
  dodaj('imovina', 'Porez na imovinu (godišnje)', ulaz.imovina, false)
  dodaj('nasledstvo', 'Porez na nasledstvo (jednokratno)', ulaz.nasledstvo, true)
  const godisnje = stavke.filter((s) => !s.jednokratno)
  const godisnjeDanas = godisnje.reduce((s, x) => s + x.danas, 0)
  const godisnjePredlog = godisnje.reduce((s, x) => s + x.predlog, 0)
  return {
    stavke,
    godisnjeDanas,
    godisnjePredlog,
    godisnjaRazlika: godisnjePredlog - godisnjeDanas,
    godisnjaRazlikaPct: procenatRazlike(godisnjeDanas, godisnjePredlog),
  }
}
