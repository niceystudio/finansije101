import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Koliko može da poraste tvoje ulaganje?'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Koliko može da poraste tvoje ulaganje?', rubrika: 'Besplatni kalkulator' })
}
