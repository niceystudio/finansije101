import { getBlogPosts, TEMA_LABEL, type BlogPost, type BlogTema } from '@/lib/blog'
import { getVesti } from '@/lib/hronika'

// /llms.txt (llmstxt.org): kratak opis sajta u Markdown-u za AI alate
// (ChatGPT, Claude, Perplexity...), sa linkovima ka najvažnijim stranicama.
// Pravi se pri buildu iz istih podataka kao sitemap, pa je uvek ažuran.
export const dynamic = 'force-static'

const BASE_URL = 'https://finansije101.rs'
const TEME: BlogTema[] = ['investiranje', 'inflacija', 'nekretnine', 'porezi']
const BROJ_VESTI = 20

const KALKULATORI = [
  { path: '/kalkulatori/orocena-stednja', name: 'Kalkulator oročene štednje', opis: 'poređenje ponuda banaka u Srbiji za RSD i EUR štednju, profit i ukupna isplata' },
  { path: '/kalkulatori/stambeni-kredit', name: 'Kalkulator stambenog kredita', opis: 'mesečna rata, ukupna kamata i plan otplate' },
  { path: '/kalkulatori/penzija', name: 'Kalkulator penzije', opis: 'procena penzije po pravilima PIO sistema u Srbiji' },
  { path: '/kalkulatori/kada-u-penziju', name: 'Kada mogu u penziju', opis: 'najraniji datum odlaska u penziju u Srbiji prema polu, datumu rođenja i stažu, uz umanjenje za prevremenu penziju' },
  { path: '/kalkulatori/inflacija', name: 'Kalkulator inflacije', opis: 'koliko kupovne moći novac gubi tokom godina' },
  { path: '/inflacija/cene-nekad-i-sad', name: 'Cene nekad i sad', opis: 'cene 10 osnovnih namirnica u Srbiji 2011, 2016, 2021. i 2026, u dinarima i u minutima rada za minimalac' },
  { path: '/porezi/budzet-srbije', name: 'Budžet Srbije', opis: 'prihodi i rashodi cele države u 2025. godini na grafikonu i u tabeli: porezi, doprinosi, penzije, plate, ulaganja i manjak' },
  { path: '/kalkulatori/investiranje', name: 'Investicioni kalkulator', opis: 'rast ulaganja uz složenu kamatu, poređenje štednje, S&P 500, globalnog ETF-a i bitcoina' },
  { path: '/kalkulatori/iznajmljivanje-vs-kupovina', name: 'Iznajmljivanje ili kupovina stana', opis: 'poređenje troškova i tačka preokreta' },
  { path: '/kalkulatori/progresivno-oporezivanje', name: 'Kalkulator progresivnog oporezivanja', opis: 'informativna simulacija predloga poreske reforme Studentske liste (porez na zaradu, nekretnine, nasledstvo); predlog nije usvojen' },
]

function link(name: string, path: string, opis?: string) {
  return `- [${name}](${BASE_URL}${path})${opis ? `: ${opis}` : ''}`
}

function postLine(post: BlogPost) {
  return link(post.title, `/${post.tema}/${post.slug}`, post.opis.replace(/\*\*/g, '') || undefined)
}

export function GET() {
  const lines: string[] = [
    '# Finansije101',
    '',
    '> Finansije101 je besplatan sajt o ličnim finansijama za Srbiju: kalkulatori, vodiči i kratke vesti o štednji, investiranju, inflaciji, penzijama i nekretninama. Sadržaj je na srpskom (latinica), iznosi su u dinarima (RSD) i evrima.',
    '',
    'Sadržaj je edukativan i ne predstavlja finansijski savet. Rezultati kalkulatora su okvirna procena.',
    '',
    '## Kalkulatori',
    '',
    link('Svi kalkulatori', '/kalkulatori'),
    ...KALKULATORI.map((k) => link(k.name, k.path, k.opis)),
  ]

  for (const tema of TEME) {
    const posts = getBlogPosts(tema)
    if (posts.length === 0) continue
    lines.push('', `## ${TEMA_LABEL[tema]}`, '')
    const bitcoin = posts.filter((p) => p.subtema === 'Bitcoin')
    lines.push(...posts.filter((p) => p.subtema !== 'Bitcoin').map(postLine))
    if (bitcoin.length > 0) {
      lines.push(
        '',
        '### Bitcoin',
        '',
        'Napomena: bitcoin je veoma volatilna imovina; cena može za kratko vreme da padne za više od polovine.',
        '',
        ...bitcoin.map(postLine)
      )
    }
  }

  const vesti = getVesti().slice(0, BROJ_VESTI)
  if (vesti.length > 0) {
    lines.push(
      '',
      '## Hronika (finansijske vesti)',
      '',
      link('Sve vesti', '/hronika', 'kratke vesti o kamatama, inflaciji, kursevima i tržištu'),
      ...vesti.map((v) => link(`${v.title} (${v.date})`, `/hronika/${v.slug}`))
    )
  }

  lines.push('', '## Optional', '', link('Blog: svi tekstovi', '/blog'), `- [Sitemap](${BASE_URL}/sitemap.xml)`, '')

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
