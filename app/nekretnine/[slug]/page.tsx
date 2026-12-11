import { getBlogPosts } from '@/lib/blog'
import { BlogPostPage } from '@/components/BlogPostPage'
import { seoMeta } from '@/lib/seo'

export async function generateStaticParams() {
  return getBlogPosts('nekretnine').map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { getBlogPost } = await import('@/lib/blog')
  const post = getBlogPost('nekretnine', slug)
  if (!post) return {}
  return seoMeta({
    title: post.title,
    description: post.opis,
    path: `/nekretnine/${slug}`,
    type: 'article',
    publishedTime: post.published,
    modifiedTime: post.modified,
  })
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return (
    <BlogPostPage
      tema="nekretnine"
      slug={slug}
    />
  )
}
