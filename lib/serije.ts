import type { BlogTema } from '@/lib/blog'

// Serije tekstova koji se čitaju redom. Članak koji je u seriji dobija čipove
// sa svim delovima na vrhu i "prethodni / sledeći" na kraju. Redosled u nizu
// je redosled čitanja. Novi deo serije: dodati ga ovde, na pravo mesto.

export interface DeoSerije {
  tema: BlogTema
  slug: string
  /** Kratak naziv za čip (2 do 4 reči). */
  kratko: string
}

export interface Serija {
  naziv: string
  opis?: string
  delovi: DeoSerije[]
}

export const SERIJE: Serija[] = [
  {
    naziv: 'Bitcoin od nule',
    opis: 'Bitcoin je veoma volatilan: cena može za nekoliko meseci da padne ili poraste i za više od polovine.',
    delovi: [
      { tema: 'investiranje', slug: 'sta-je-bitcoin', kratko: 'Šta je Bitcoin' },
      { tema: 'investiranje', slug: 'kako-kupiti-bitcoin', kratko: 'Kako ga kupiti' },
      { tema: 'investiranje', slug: 'da-li-je-kasno-bitcoin', kratko: 'Da li je kasno' },
    ],
  },
  {
    naziv: 'Fondovi i ETF',
    delovi: [
      { tema: 'investiranje', slug: 'sta-su-investicioni-fondovi', kratko: 'Šta su fondovi' },
      { tema: 'investiranje', slug: 'stednja-u-banci-vs-investicioni-fondovi', kratko: 'Štednja ili fond' },
      { tema: 'investiranje', slug: 'domaci-fondovi-vs-ibkr', kratko: 'Domaći fondovi ili IBKR' },
      { tema: 'investiranje', slug: 'sta-je-vwce', kratko: 'Šta je VWCE' },
    ],
  },
  {
    naziv: 'Oročena štednja: mesečni pregled',
    delovi: [
      { tema: 'investiranje', slug: 'orocena-stednja-srbija-mart-2026', kratko: 'Mart 2026.' },
      { tema: 'investiranje', slug: 'orocena-stednja-srbija-decembar-2026', kratko: 'Decembar 2026.' },
    ],
  },
  {
    naziv: 'Penzija',
    delovi: [
      { tema: 'inflacija', slug: 'kako-se-racuna-penzija-u-srbiji', kratko: 'Kako se računa' },
      { tema: 'inflacija', slug: 'koliko-novca-za-penziju', kratko: 'Koliko vam treba' },
      { tema: 'inflacija', slug: 'treci-stub', kratko: 'Treći stub' },
    ],
  },
]

export function serijaZa(tema: BlogTema, slug: string) {
  for (const serija of SERIJE) {
    const indeks = serija.delovi.findIndex((d) => d.tema === tema && d.slug === slug)
    if (indeks >= 0) return { serija, indeks }
  }
  return null
}
