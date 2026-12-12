import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Kalkulator progresivnog oporezivanja'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return ogImage({ naslov: 'Kalkulator progresivnog oporezivanja', rubrika: 'Simulacija predloga' })
}
