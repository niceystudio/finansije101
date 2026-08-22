import { getBlogPosts } from '@/lib/blog'
import { BlogPostPage } from '@/components/BlogPostPage'

export async function generateStaticParams() {
  return getBlogPosts('investiranje').map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { getBlogPost } = await import('@/lib/blog')
  const post = getBlogPost('investiranje', slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.opis,
    alternates: { canonical: `/investiranje/${slug}` },
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return (
    <BlogPostPage
      tema="investiranje"
      hubLabel="Investiranje"
      hubHref="/investiranje"
      slug={slug}
    />
  )
}
