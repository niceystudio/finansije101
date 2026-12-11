/**
 * Strukturirani podaci (schema.org). Renderuje se kao običan <script> tag,
 * bez next/script, da bi bio prisutan u statičkom HTML-u koji vide crawleri.
 */

export const SITE_URL = 'https://finansije101.rs'
export const SITE_NAME = 'Finansije101'

type JsonLdValue = Record<string, unknown>

export function JsonLd({ data }: { data: JsonLdValue | JsonLdValue[] }) {
  const payload = Array.isArray(data) ? data : [data]
  return (
    <>
      {payload.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          // Sadržaj je naš, ne korisnički unos: nema rizika od injekcije.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  )
}

export function organizationSchema(): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      'Besplatni finansijski kalkulatori, vodiči i analize prilagođene Srbiji.',
  }
}

export function websiteSchema(): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'sr-Latn-RS',
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

export function articleSchema({
  title,
  description,
  path,
  image,
  readTime,
  datePublished,
  dateModified,
}: {
  title: string
  description: string
  path: string
  image?: string | null
  readTime?: number
  datePublished?: string | null
  dateModified?: string | null
}): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    inLanguage: 'sr-Latn-RS',
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${path}` },
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    ...(image ? { image: `${SITE_URL}${image}` } : {}),
    ...(readTime ? { timeRequired: `PT${readTime}M` } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified || datePublished ? { dateModified: dateModified || datePublished } : {}),
  }
}

// Vest iz Hronike: NewsArticle sa datumom objave, da je Google prepozna kao vest.
export function newsArticleSchema({
  title,
  description,
  path,
  datePublished,
  image,
}: {
  title: string
  description: string
  path: string
  datePublished: string
  image: string
}): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: title,
    description,
    inLanguage: 'sr-Latn-RS',
    datePublished,
    dateModified: datePublished,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${path}` },
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    image: `${SITE_URL}${image}`,
  }
}

export function faqSchema(items: { question: string; answer: string }[]): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

export function webApplicationSchema({
  name,
  description,
  path,
}: {
  name: string
  description: string
  path: string
}): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: `${SITE_URL}${path}`,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    inLanguage: 'sr-Latn-RS',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'RSD' },
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}
