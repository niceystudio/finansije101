/**
 * Povezani tekstovi po sadržaju: TF-IDF kosinusna sličnost između tekstova
 * (naslov i opis nose veću težinu), uz mali bonus za istu oznaku ili temu.
 * Računa se pri buildu; tekstovi bez stvarne sličnosti se ne predlažu.
 * Tekst može ručno da navede povezane tekstove komentarom
 * <!-- POVEZANO: tema/slug, tema/slug --> ; oni idu prvi.
 */
import { getBlogPost, getBlogPosts, type BlogPost } from './blog'

const STOP = new Set(
  (
    'koji koja koje kojih kojim kako kada zato zbog samo vise više manje nego ovaj ovog ovom ovde ovaj ovih tako takođe ' +
    'tekst tekstu sajt svoje svoju svoj svih sve svaki svaka svako između posle preko oko pred prema kroz bilo nije nisu ' +
    'jeste bude budu biti bila bilo bili može mogu moglo mogao mogla treba trebalo dobro veliki velika veće veći godina godine ' +
    'godišnje mesečno mesec meseci srbiji srbija 2026 analiza vodič vodiča primer primera ukupno iznos iznosa procenat'
  ).split(/\s+/),
)

function koren(rec: string): string {
  // gruba normalizacija za srpski: mala slova, bez dijakritika, prvih 6 slova
  const r = rec
    .toLocaleLowerCase('sr')
    .replace(/[čć]/g, 'c')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .replace(/đ/g, 'dj')
  return r.slice(0, 6)
}

function reci(tekst: string): string[] {
  return (tekst.match(/[\p{L}]{4,}/gu) ?? [])
    .filter((w) => !STOP.has(w.toLocaleLowerCase('sr')))
    .map(koren)
}

function ocistiTelo(raw: string): string {
  return raw
    .replace(/\n## SEO blok[\s\S]*$/, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
}

type Vektor = Map<string, number>

let kes: { posts: BlogPost[]; vektori: Vektor[]; rucno: string[][] } | null = null

function rucnoPovezani(raw: string): string[] {
  const m = raw.match(/<!--\s*POVEZANO:\s*([\s\S]*?)-->/)
  return m ? m[1].split(',').map((x) => x.trim()).filter(Boolean) : []
}

function pripremi() {
  if (kes) return kes
  const posts = getBlogPosts()
  const sirovi = posts.map((p) => getBlogPost(p.tema, p.slug)?.rawContent ?? '')
  const rucno = sirovi.map(rucnoPovezani)
  const tf: Vektor[] = posts.map((p, k) => {
    const raw = sirovi[k]
    const v: Vektor = new Map()
    const dodaj = (lista: string[], tezina: number) => {
      for (const w of lista) v.set(w, (v.get(w) ?? 0) + tezina)
    }
    dodaj(reci(p.title), 6)
    dodaj(reci(p.opis), 3)
    dodaj(reci(ocistiTelo(raw)), 1)
    return v
  })
  const df = new Map<string, number>()
  for (const v of tf) for (const w of v.keys()) df.set(w, (df.get(w) ?? 0) + 1)
  const n = posts.length
  const vektori = tf.map((v) => {
    const out: Vektor = new Map()
    let norma = 0
    for (const [w, c] of v) {
      const x = (1 + Math.log(c)) * Math.log((n + 1) / (df.get(w)! + 0.5))
      if (x > 0) {
        out.set(w, x)
        norma += x * x
      }
    }
    norma = Math.sqrt(norma) || 1
    for (const [w, x] of out) out.set(w, x / norma)
    return out
  })
  kes = { posts, vektori, rucno }
  return kes
}

function kosinus(a: Vektor, b: Vektor): number {
  let s = 0
  const [manji, veci] = a.size < b.size ? [a, b] : [b, a]
  for (const [w, x] of manji) s += x * (veci.get(w) ?? 0)
  return s
}

/** Najsličniji tekstovi; prazna lista ako nijedan nije dovoljno sličan. */
export function povezaniPoSadrzaju(post: BlogPost, koliko = 3, prag = 0.12): { post: BlogPost; skor: number }[] {
  const { posts, vektori, rucno } = pripremi()
  const i = posts.findIndex((p) => p.tema === post.tema && p.slug === post.slug)
  if (i < 0) return []
  const izabrani = rucno[i]
    .map((kljuc) => posts.find((p) => `${p.tema}/${p.slug}` === kljuc))
    .filter((p): p is BlogPost => p !== undefined)
    .map((p) => ({ post: p, skor: 1 }))
  const poSlicnosti = posts
    .map((p, j) => {
      if (j === i) return null
      const bonus = (p.tag === post.tag ? 0.05 : 0) + (p.tema === post.tema ? 0.03 : 0)
      return { post: p, skor: kosinus(vektori[i], vektori[j]) + bonus }
    })
    .filter((x): x is { post: BlogPost; skor: number } => x !== null && x.skor >= prag)
    .sort((a, b) => b.skor - a.skor)
  const vidjeni = new Set(izabrani.map((x) => x.post))
  return [...izabrani, ...poSlicnosti.filter((x) => !vidjeni.has(x.post))].slice(0, koliko)
}
