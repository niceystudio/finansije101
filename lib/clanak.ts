// Zajednička obrada sadržaja za stranice članaka (blog i Hronika): naslov i
// uvod se izvlače iz markdown-a da bi se prikazali u zaglavlju, a renderovani
// HTML dobija id-jeve na H2 (za sadržaj teksta), pitanja na klik i omotače
// za sekcije Ukratko, Izvori i Povezano.

export interface TocStavka {
  id: string
  naslov: string
}

export interface Uvod {
  naslov: string | null
  /** Citati sa vrha teksta (> ...): prvi je podnaslov, ostali idu u "Ukratko". */
  istaknuto: string[]
  /** Markdown bez naslova, uvodnih citata i razdelnika oko njih. */
  telo: string
}

/** Izvlači H1 i citate sa samog vrha teksta (pre prve slike ili pasusa). */
export function izdvojiUvod(markdown: string): Uvod {
  const linije = markdown.split('\n')
  let i = 0
  let naslov: string | null = null
  const istaknuto: string[] = []

  const preskociPrazno = () => {
    while (i < linije.length && (linije[i].trim() === '' || /^-{3,}\s*$/.test(linije[i].trim()))) i++
  }

  preskociPrazno()
  const h1 = linije[i]?.match(/^#\s+(.+?)\s*$/)
  if (h1) {
    naslov = h1[1]
    i++
  }
  preskociPrazno()
  while (i < linije.length && /^>\s+\S/.test(linije[i])) {
    istaknuto.push(linije[i].replace(/^>\s+/, '').trim())
    i++
    while (i < linije.length && linije[i].trim() === '') i++
  }
  // razdelnik posle uvodnih citata više nije potreban
  if (istaknuto.length > 0) preskociPrazno()

  return { naslov, istaknuto, telo: linije.slice(i).join('\n') }
}

/** Markdown inline (podebljano, linkovi) u čist tekst, za podnaslov i karticu. */
export function inlineTekst(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+:\s+/g, ': ')
    .trim()
}

function slugify(tekst: string): string {
  return tekst
    .toLocaleLowerCase('sr')
    .replace(/<[^>]+>/g, '')
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function bezTagova(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_m, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d: string) => String.fromCodePoint(Number(d)))
    .trim()
}

/** Dodaje id svakom H2 i vraća listu za sadržaj teksta. */
export function dodajIdNaslovima(html: string): { html: string; toc: TocStavka[] } {
  const toc: TocStavka[] = []
  const zauzeti = new Set<string>()
  const novi = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, sadrzaj: string) => {
    const naslov = bezTagova(sadrzaj)
    let id = slugify(naslov) || 'sekcija'
    let n = 2
    while (zauzeti.has(id)) id = `${slugify(naslov)}-${n++}`
    zauzeti.add(id)
    toc.push({ id, naslov })
    return `<h2 id="${id}">${sadrzaj}</h2>`
  })
  return { html: novi, toc }
}

/**
 * Sekcija "Česta pitanja": pitanje je podebljan pasus (**Pitanje?**) ili H3,
 * a odgovor je sve do sledećeg pitanja. Pretvara se u <details>, pa radi bez
 * JavaScript-a, tastaturom i na dodir.
 */
export function pitanjaNaKlik(html: string): string {
  return html.replace(
    /(<h2[^>]*>\s*Česta pitanja[\s\S]*?<\/h2>)([\s\S]*?)(?=<h2|<hr|$)/,
    (_m, naslov: string, telo: string) => {
      // Pitanje je sam u pasusu (<p><strong>P?</strong></p>) ili mu odgovor
      // počinje u istom pasusu, u sledećem redu (<p><strong>P?</strong>\nOdgovor</p>).
      const delovi = telo.split(/(?=<p><strong>[^<]*\?<\/strong>|<h3>)/)
      const stavke = delovi
        .map((deo) => {
          const h3 = deo.match(/^<h3>([\s\S]*?)<\/h3>([\s\S]*)$/)
          const p = deo.match(/^<p><strong>([^<]*\?)<\/strong>(<\/p>)?([\s\S]*)$/)
          if (!h3 && !p) return deo
          const pitanje = h3 ? h3[1] : p![1]
          const odgovor = h3 ? h3[2].trim() : p![2] ? p![3].trim() : `<p>${p![3].replace(/^\s*(<br\s*\/?>)?\s*/, '')}`.trim()
          return `<details class="faq-item"><summary>${pitanje}</summary><div class="faq-odgovor">${odgovor}</div></details>\n`
        })
        .join('')
      return `${naslov}<div class="faq-lista">${stavke}</div>`
    }
  )
}

/** Omotava sekciju koja počinje datim H2 do sledećeg H2 u <section class>. */
export function omotajSekciju(html: string, naslov: RegExp, klasa: string): string {
  const re = new RegExp(`(<h2[^>]*>\\s*(?:${naslov.source})\\s*</h2>)([\\s\\S]*?)(?=<h2|$)`)
  return html.replace(re, (_m, h2: string, telo: string) => `<section class="${klasa}">${h2}${telo}</section>`)
}
