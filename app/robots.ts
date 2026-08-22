import type { MetadataRoute } from 'next'

const BASE_URL = 'https://finansije101.rs'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // ?tab= varijante /blog stranice su duplikati istog sadržaja
      disallow: '/blog?',
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
