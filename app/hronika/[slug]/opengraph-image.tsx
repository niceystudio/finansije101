import { getVest, getVesti } from '@/lib/hronika'
import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Finansijska hronika'
export const size = ogSize
export const contentType = ogContentType

export function generateStaticParams() {
  return getVesti().map((v) => ({ slug: v.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const vest = getVest(slug)
  return ogImage({ naslov: vest?.title ?? 'Finansijska hronika', rubrika: 'Finansijska hronika' })
}
