import type { MetadataRoute } from 'next'
import { getBlogPosts, type BlogTema } from '@/lib/blog'
import { getVesti } from '@/lib/hronika'

const BASE_URL = 'https://finansije101.rs'

const TEME: BlogTema[] = ['investiranje', 'inflacija', 'nekretnine', 'porezi']

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '', priority: 1.0, changeFrequency: 'daily' },
  { path: '/blog', priority: 0.9, changeFrequency: 'daily' },
  { path: '/kalkulatori', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/kalkulatori/penzija', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/kada-u-penziju', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/inflacija', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/inflacija/cene-nekad-i-sad', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/porezi/budzet-srbije', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/orocena-stednja', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/investiranje', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/stambeni-kredit', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/iznajmljivanje-vs-kupovina', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/kalkulatori/progresivno-oporezivanje', priority: 0.7, changeFrequency: 'monthly' },
]

// lastModified stavljamo samo gde znamo pravi datum izmene (vesti, blog
// tekstovi iz data/blog-dates.json i stranice koje prikazuju vesti). Datum builda na svakoj stranici bi Google brzo naučio
// da ignoriše, pa je bolje izostaviti ga nego slati netačan.
export default function sitemap(): MetadataRoute.Sitemap {
  const vesti = getVesti()
  const poslednjaVest = vesti.length > 0 ? new Date(vesti[0].date) : undefined

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    ...(route.path === '' && poslednjaVest ? { lastModified: poslednjaVest } : {}),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  // /hronika ulazi u sitemap tek kada zaista ima vesti: prazan hub sa
  // priority 0.9 i changeFrequency daily samo troši crawl budget.
  if (vesti.length > 0) {
    staticEntries.push({
      url: `${BASE_URL}/hronika`,
      lastModified: poslednjaVest,
      changeFrequency: 'daily',
      priority: 0.9,
    })
  }

  const postEntries: MetadataRoute.Sitemap = TEME.flatMap((tema) =>
    getBlogPosts(tema).map((post) => ({
      url: `${BASE_URL}/${tema}/${post.slug}`,
      ...(post.modified ? { lastModified: new Date(post.modified) } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  )

  const vestEntries: MetadataRoute.Sitemap = vesti.map((vest) => ({
    url: `${BASE_URL}/hronika/${vest.slug}`,
    lastModified: new Date(vest.date),
    changeFrequency: 'yearly' as const,
    priority: 0.5,
  }))

  return [...staticEntries, ...postEntries, ...vestEntries]
}
