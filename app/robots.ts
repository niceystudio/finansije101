import type { MetadataRoute } from 'next'

const BASE_URL = 'https://finansije101.rs'

// ?tab= varijante /blog stranice su duplikati istog sadržaja
const DISALLOW = '/blog?'

// AI pretraživači i asistenti: navodimo ih izričito da bi bilo jasno da su
// dobrodošli (ChatGPT, Claude, Perplexity, Google AI, Apple, Common Crawl).
// Bot koji ima svoju grupu ne čita grupu '*', pa i ovde ponavljamo disallow.
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      { userAgent: AI_BOTS, allow: '/', disallow: DISALLOW },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
