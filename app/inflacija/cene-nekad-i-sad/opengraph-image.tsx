import { ogImage, ogSize, ogContentType } from '@/lib/og'

const NASLOV = 'Koliko je litar mleka koštao 2011? Pogodi cene nekad i sad'

export const alt = NASLOV
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: NASLOV, rubrika: 'Cene nekad i sad' })
}
