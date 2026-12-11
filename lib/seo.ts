import type { Metadata } from 'next'

// Metapodaci za jednu stranicu: naslov, opis, canonical i Open Graph.
//
// Open Graph se mora postaviti na svakoj stranici: Next ne spaja openGraph
// iz layout-a sa naslovom stranice, pa bi bez ovoga svaki podeljeni link
// (Viber, WhatsApp, Facebook) izgledao kao početna strana.
// Sliku za deljenje daju opengraph-image fajlovi u app/ folderu.

interface SeoInput {
  title: string
  description: string
  path: string
  /** Naslov u kartici pregledača bez " | Finansije101" (npr. za početnu). */
  absoluteTitle?: boolean
  type?: 'website' | 'article'
  publishedTime?: string
}

export function seoMeta({
  title,
  description,
  path,
  absoluteTitle = false,
  type = 'website',
  publishedTime,
}: SeoInput): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: 'Finansije101',
      locale: 'sr_RS',
      url: path,
      title,
      description,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}
