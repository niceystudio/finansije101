import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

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
