import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Kada mogu u penziju?'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Kada mogu u penziju?', rubrika: 'Besplatni kalkulator' })
}
