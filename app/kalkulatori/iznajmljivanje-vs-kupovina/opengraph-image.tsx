import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Iznajmljivanje ili kupovina stana: šta se više isplati?'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Iznajmljivanje ili kupovina stana: šta se više isplati?', rubrika: 'Besplatni kalkulator' })
}
