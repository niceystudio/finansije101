import { getBlogPost, getBlogPosts, TEMA_LABEL } from '@/lib/blog'
import { ogImage, ogSize, ogContentType } from '@/lib/og'

export const alt = 'Finansije101'
export const size = ogSize
export const contentType = ogContentType

export function generateStaticParams() {
  return getBlogPosts('investiranje').map((p) => ({ slug: p.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost('investiranje', slug)
  return ogImage({ naslov: post?.title ?? 'Finansije101', rubrika: TEMA_LABEL['investiranje'] })
}
