// Prihodi i rashodi cele države (konsolidovani bilans opšte države), u milionima dinara.
// Izvor: Ministarstvo finansija, Bilten javnih finansija za decembar, tabela 2, kolona "General Government".
// Ažurira se jednom godišnje: dodati nov BilansGodine na početak niza BILANSI.
// Objašnjenja stavki prate metodološki deo biltena (poslednje strane).

export interface Stavka {
  id: string
  naziv: string
  opis: string
  iznos: number
  /** Manjak nije prihod, pa se crta šrafirano i nema udeo u prihodima. */
  manjak?: boolean
  delovi?: Stavka[]
}

export interface BilansGodine {
  godina: number
  izvor: string
  prihodi: Stavka[]
  rashodi: Stavka[]
  /** Deo socijalnih doprinosa koji ide u penzijski fond (kolona "Pension Insurance Fund"). */
  penzijskiDoprinosi: number
}

export const BILANSI: BilansGodine[] = [
  {
    godina: 2025,
    izvor: 'https://www.mfin.gov.rs/upload/media/1BENsW_69ce510fb6d95.pdf',
    penzijskiDoprinosi: 965047.7,
    prihodi: [
      {
        id: 'doprinosi',
        naziv: 'Socijalni doprinosi',
        opis: 'Doprinosi za penzijsko, zdravstveno i osiguranje za slučaj nezaposlenosti. Plaćaju se uz svaku platu.',
        iznos: 1388468.9,
      },
      {
        id: 'pdv',
        naziv: 'PDV',
        opis: 'Porez koji je već uračunat u cenu skoro svega što kupujete. Oko tri četvrtine se naplati pri uvozu robe.',
        iznos: 998202.3,
      },
      {
        id: 'dohodak',
        naziv: 'Porez na dohodak građana',
        opis: 'Od toga je 334 milijarde porez na zarade, a ostatak porez na druge prihode građana.',
        iznos: 443413.6,
      },
      {
        id: 'akcize',
        naziv: 'Akcize',
        opis: 'Poseban porez na određenu robu: naftni derivati donose 231 milijardu, duvan 156, a ostalo (na primer kafa i alkohol) 51.',
        iznos: 437931.0,
      },
      {
        id: 'dobit',
        naziv: 'Porez na dobit',
        opis: 'Porez koji firme plaćaju na ostvarenu dobit.',
        iznos: 293532.7,
      },
      {
        id: 'carine',
        naziv: 'Carine',
        opis: 'Dažbine na uvezenu robu, bez PDV-a koji se plaća pri uvozu.',
        iznos: 93693.4,
      },
      {
        id: 'imovina',
        naziv: 'Porez na imovinu',
        opis: 'Porez koji ide gradovima i opštinama.',
        iznos: 87759.7,
      },
      {
        id: 'drugi-porezi',
        naziv: 'Drugi porezi',
        opis: 'Manji porezi, na primer na upotrebu i držanje dobara.',
        iznos: 39745.4,
      },
      {
        id: 'ostali-prihodi',
        naziv: 'Ostali prihodi',
        opis: 'Naknade, takse, kazne, kamate i zakupnine (456 milijardi), i donacije (15 milijardi).',
        iznos: 455851.7 + 14816.6,
      },
      {
        id: 'manjak',
        naziv: 'Manjak',
        opis: 'Deficit: razlika između onoga što je država potrošila i onoga što je prihodovala. Pokriva se uglavnom zaduživanjem.',
        iznos: 252819.8,
        manjak: true,
      },
    ],
    rashodi: [
      {
        id: 'socijalna',
        naziv: 'Penzije i socijalna davanja',
        opis: 'Novac koji država isplaćuje direktno građanima.',
        iznos: 1386434.6,
        delovi: [
          { id: 'penzije', naziv: 'Penzije', opis: 'Najveća pojedinačna stavka u celoj potrošnji države.', iznos: 1044796.5 },
          {
            id: 'socijalna-pomoc',
            naziv: 'Socijalna pomoć',
            opis: 'Davanja iz budžeta republike i lokalnih budžeta, na primer za decu i porodicu.',
            iznos: 241759.2,
          },
          { id: 'ostala-davanja', naziv: 'Ostala davanja', opis: 'Ostale isplate građanima, najviše iz penzijskog fonda.', iznos: 58279.8 },
          { id: 'bolovanja', naziv: 'Bolovanja', opis: 'Naknade koje isplaćuje zdravstveni fond.', iznos: 31217.5 },
          { id: 'nezaposleni', naziv: 'Za nezaposlene', opis: 'Naknade koje isplaćuje Nacionalna služba za zapošljavanje.', iznos: 10381.6 },
        ],
      },
      {
        id: 'plate',
        naziv: 'Plate u javnom sektoru',
        opis: 'Zaposleni u školama, zdravstvu, policiji, vojsci, upravi i drugim ustanovama koje se finansiraju iz budžeta i fondova.',
        iznos: 1029819.2,
      },
      {
        id: 'roba',
        naziv: 'Roba i usluge',
        opis: 'Struja, telefoni, održavanje, materijal i ugovorene usluge. Od toga 283 milijarde troši zdravstveni fond.',
        iznos: 749738.0,
      },
      {
        id: 'kapitalna',
        naziv: 'Kapitalna ulaganja',
        opis: 'Izgradnja infrastrukture i zgrada, kupovina opreme i zemljišta.',
        iznos: 715380.2,
      },
      {
        id: 'subvencije',
        naziv: 'Subvencije',
        opis: 'Novac za privredu, uključujući javna preduzeća i poljoprivredna gazdinstva.',
        iznos: 260280.1,
      },
      {
        id: 'kamate',
        naziv: 'Kamate na javni dug',
        opis: 'Samo kamata. Vraćanje glavnice duga se ne računa u rashode, pa ga nema na grafikonu.',
        iznos: 188967.2,
      },
      {
        id: 'ostalo',
        naziv: 'Ostali tekući rashodi',
        opis: 'Dotacije nevladinim organizacijama, naknade štete, kazne po rešenju sudova i slično.',
        iznos: 127948.0,
      },
      {
        id: 'garancije',
        naziv: 'Garancije i pozajmice',
        opis: 'Tuđi dugovi za koje je država garantovala pa ih plaća (23 milijarde) i pozajmice koje je dala (24 milijarde).',
        iznos: 23258.5 + 24409.4,
      },
    ],
  },
]

export const POSLEDNJI = BILANSI[0]
