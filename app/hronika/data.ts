import type { TagTema } from '@/components/Tag'

export interface HronikaMember {
  tag: TagTema
  naslov: string
  opis: string
  datum: string
  href: string
}

export const hronika: HronikaMember[] = [
  // Dodaj vesti ovde. Prva vest postaje featured na homepage-u.
  // {
  //   tag: 'Ekonomija',
  //   naslov: 'Naslov vesti',
  //   opis: 'Kratki opis koji se prikazuje na featured kartici.',
  //   datum: '23. apr 2026.',
  //   href: '/hronika/slug-vesti/',
  // },
]
