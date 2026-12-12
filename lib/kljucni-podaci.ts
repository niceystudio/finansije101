// "Ključni podaci": kratka kartica sa brojevima koje čitalac najčešće traži,
// iznad teksta. Vrednosti moraju da se slažu sa tekstom članka; kad se tekst
// ažurira, ažurirati i ovde. Ključ je "tema/slug".

export interface KljucniPodatak {
  oznaka: string
  vrednost: string
}

export interface KljucniPodaci {
  stavke: KljucniPodatak[]
  napomena?: string
}

const PODACI: Record<string, KljucniPodaci> = {
  'investiranje/sta-je-vwce': {
    stavke: [
      { oznaka: 'Pun naziv', vrednost: 'Vanguard FTSE All-World UCITS ETF (Acc)' },
      { oznaka: 'Vrsta', vrednost: 'ETF koji prati globalni indeks akcija' },
      { oznaka: 'Godišnja naknada (TER)', vrednost: '0,22%' },
      { oznaka: 'Dividende', vrednost: 'Reinvestiraju se u fond' },
      { oznaka: 'Kompanija u fondu', vrednost: 'Oko 3.700' },
      { oznaka: 'Zemalja', vrednost: 'Više od 50' },
    ],
  },
  'investiranje/orocena-stednja-srbija-decembar-2026': {
    stavke: [
      { oznaka: 'Najviši EKS, evri, 12 meseci', vrednost: '3,45% (UniCredit)' },
      { oznaka: 'Najviši EKS, dinari, 6 meseci', vrednost: '6,09% (Addiko)' },
      { oznaka: 'Najviši EKS, dinari, 12 meseci', vrednost: '5,50% (NLB, AIK)' },
      { oznaka: 'Inflacija u Srbiji, oktobar 2026.', vrednost: '4,4%' },
    ],
    napomena: 'Veliki deo ponuda je promotivan i važi najkasnije do 31. decembra 2026.',
  },
}

export function kljucniPodaciZa(tema: string, slug: string): KljucniPodaci | null {
  return PODACI[`${tema}/${slug}`] ?? null
}
