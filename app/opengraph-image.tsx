import { ogImage, ogSize, ogContentType } from '@/lib/og'

// Podrazumevana slika za deljenje: važi za svaku stranicu koja nema svoju.
export const alt = 'Finansije101: finansijska pismenost za svakoga'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({
    naslov: 'Kalkulatori, vodiči i vesti o novcu za Srbiju',
    rubrika: 'Finansijska pismenost za svakoga',
  })
}
