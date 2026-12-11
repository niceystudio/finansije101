import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Kolika će biti tvoja penzija?'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Kolika će biti tvoja penzija?', rubrika: 'Besplatni kalkulator' })
}
