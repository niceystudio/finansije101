import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Oročena štednja: poređenje svih banaka'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Oročena štednja: poređenje svih banaka', rubrika: 'Besplatni kalkulator' })
}
