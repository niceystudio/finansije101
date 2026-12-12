import { getBlogPosts } from '@/lib/blog'
import { BlogPostPage } from '@/components/BlogPostPage'
import { seoMeta } from '@/lib/seo'

export async function generateStaticParams() {
  return getBlogPosts('porezi').map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { getBlogPost } = await import('@/lib/blog')
  const post = getBlogPost('porezi', slug)
  if (!post) return {}
  return seoMeta({
    // Naslov iz SEO bloka je kraći od H1 i bolje staje u rezultate pretrage.
    title: post.seoNaslov ?? post.title,
    description: post.seoOpis ?? post.opis,
    path: `/porezi/${slug}`,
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
  return <BlogPostPage tema="porezi" slug={slug} />
}
