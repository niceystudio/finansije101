import { getBlogPosts } from '@/lib/blog'
import { BlogPostPage } from '@/components/BlogPostPage'

export async function generateStaticParams() {
  return getBlogPosts('inflacija').map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { getBlogPost } = await import('@/lib/blog')
  const post = getBlogPost('inflacija', slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.opis,
    alternates: { canonical: `/inflacija/${slug}` },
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
      tema="inflacija"
      hubLabel="Inflacija i penzije"
      hubHref="/inflacija"
      slug={slug}
    />
  )
}
