import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { broj } from '@/lib/cene/obracun'

// Slika za deljenje (Open Graph, 1200x630) sa naslovom stranice.
// Pravi se pri buildu, besplatno, bez spoljnog servisa.
//
// ImageResponse ne vidi CSS varijable iz globals.css, pa su ovde boje
// prepisane iz svetle teme (DESIGN.md): --surface-page, --text-primary,
// --text-muted, --brand-gold, --brand-navy, --surface-muted.
const BOJE = {
  pozadina: '#faf8f4',
  tekst: '#16191f',
  prigusen: 'rgba(22, 25, 31, 0.68)',
  zlatna: '#8c6a36',
  navy: '#1e4a78',
  linija: '#e8e2d6',
}

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

async function fonts() {
  const dir = join(process.cwd(), 'assets', 'og-fonts')
  const [serif, inter] = await Promise.all([
    readFile(join(dir, 'SourceSerif4-SemiBold.ttf')),
    readFile(join(dir, 'Inter-Medium.ttf')),
  ])
  return [
    { name: 'Source Serif 4', data: serif, style: 'normal' as const, weight: 600 as const },
    { name: 'Inter', data: inter, style: 'normal' as const, weight: 500 as const },
  ]
}

function velicinaNaslova(naslov: string): number {
  if (naslov.length > 90) return 52
  if (naslov.length > 60) return 60
  if (naslov.length > 35) return 70
  return 84
}

export async function ogImage({ naslov, rubrika }: { naslov: string; rubrika?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: BOJE.pozadina,
          padding: '64px 72px',
          borderTop: `14px solid ${BOJE.navy}`,
          fontFamily: 'Inter',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rubrika && (
            <div
              style={{
                fontSize: 26,
                color: BOJE.zlatna,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                marginBottom: 28,
              }}
            >
              {rubrika}
            </div>
          )}
          <div
            style={{
              fontFamily: 'Source Serif 4',
              fontSize: velicinaNaslova(naslov),
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              color: BOJE.tekst,
              maxWidth: 1040,
            }}
          >
            {naslov}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: `2px solid ${BOJE.linija}`,
            paddingTop: 28,
          }}
        >
          <div style={{ display: 'flex', fontFamily: 'Source Serif 4', fontSize: 40, color: BOJE.tekst }}>
            Finansije<span style={{ color: BOJE.zlatna }}>101</span>
          </div>
          <div style={{ fontSize: 26, color: BOJE.prigusen }}>finansije101.rs</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() }
  )
}

/** Uspravna slika (4:5) sa rezultatom igre pogađanja cena. */
export async function ogIzazov({
  godina,
  pogodaka,
  stavke,
}: {
  godina: number
  pogodaka: number
  stavke: { naziv: string; jedinica: string; danas: number }[]
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: BOJE.pozadina,
          padding: '72px 76px 64px',
          borderTop: `18px solid ${BOJE.navy}`,
          fontFamily: 'Inter',
          color: BOJE.tekst,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 32, color: BOJE.zlatna, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Cene nekad i sad
          </div>
          <div style={{ display: 'flex', fontFamily: 'Source Serif 4', fontSize: 104, lineHeight: 1.05, letterSpacing: '-0.02em', marginTop: 28 }}>
            {`Pogođeno ${pogodaka} od ${stavke.length}`}
          </div>
          <div style={{ display: 'flex', fontSize: 42, lineHeight: 1.35, color: BOJE.prigusen, marginTop: 24 }}>
            {`Znaš li koliko je ovo koštalo ${godina}. godine?`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 30, color: BOJE.prigusen, paddingBottom: 16 }}>
            <div style={{ display: 'flex', flex: 1 }}>Prosečna cena</div>
            <div style={{ display: 'flex', width: 210, justifyContent: 'flex-end' }}>danas</div>
            <div style={{ display: 'flex', width: 150, justifyContent: 'flex-end' }}>{`${godina}.`}</div>
          </div>
          {stavke.map((s) => (
            <div
              key={s.naziv}
              style={{ display: 'flex', alignItems: 'center', borderTop: `2px solid ${BOJE.linija}`, padding: '24px 0', fontSize: 38 }}
            >
              <div style={{ display: 'flex', flex: 1 }}>{`${s.naziv}, 1 ${s.jedinica}`}</div>
              <div style={{ display: 'flex', width: 210, justifyContent: 'flex-end' }}>{`${broj(s.danas)} din`}</div>
              <div style={{ display: 'flex', width: 150, justifyContent: 'flex-end', fontFamily: 'Source Serif 4', fontSize: 52, lineHeight: 1, color: BOJE.navy }}>
                ?
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `2px solid ${BOJE.linija}`, paddingTop: 32 }}>
          <div style={{ display: 'flex', fontFamily: 'Source Serif 4', fontSize: 48 }}>
            Finansije<span style={{ color: BOJE.zlatna }}>101</span>
          </div>
          <div style={{ fontSize: 32, color: BOJE.prigusen }}>finansije101.rs</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1350, fonts: await fonts() }
  )
}
