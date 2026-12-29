import { ogIzazov } from '@/lib/og'
import { IGRA, PERIODI } from '@/lib/cene/podaci'
import { godinaZa } from '@/lib/cene/obracun'

// Slika rezultata igre (1080x1350) za Instagram, Viber i WhatsApp.
// Ima ih samo 18 (3 perioda x 0-5 pogodaka), pa se sve prave pri buildu.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return PERIODI.flatMap((p) =>
    Array.from({ length: IGRA.length + 1 }, (_, i) => ({ varijanta: `${p}-${i}.png` }))
  )
}

export async function GET(_: Request, { params }: { params: Promise<{ varijanta: string }> }) {
  const [p, pogodaka] = (await params).varijanta.replace('.png', '').split('-').map(Number)
  return ogIzazov({
    godina: godinaZa(p as (typeof PERIODI)[number]),
    pogodaka,
    // Stare cene se namerno ne prikazuju: slika je izazov onome ko je dobije.
    stavke: IGRA.map((x) => ({ naziv: x.naziv, jedinica: x.jedinica, danas: x.cene[2026] })),
  })
}
