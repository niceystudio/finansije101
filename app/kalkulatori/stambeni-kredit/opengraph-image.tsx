import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Stambeni kredit: mesečna rata, kamata i plan otplate'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Stambeni kredit: mesečna rata, kamata i plan otplate', rubrika: 'Besplatni kalkulator' })
}
