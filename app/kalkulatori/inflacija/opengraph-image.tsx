import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Koliko će tvoj novac vredeti za 10 godina?'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Koliko će tvoj novac vredeti za 10 godina?', rubrika: 'Besplatni kalkulator' })
}
