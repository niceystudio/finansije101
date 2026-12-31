import { ogImage, ogSize, ogContentType } from '@/lib/og'

const NASLOV = 'Budžet Srbije: odakle dolazi novac i na šta odlazi'

export const alt = NASLOV
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: NASLOV, rubrika: 'Porezi i troškovi' })
}
