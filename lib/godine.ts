export type Padez = 'nom' | 'akuz' | 'instr'

/**
 * Pravilan oblik reči "godina" uz broj.
 * Nominativ: 1, 21, 31 godina; 2–4, 22–24 godine; 5–20, 25–30 godina.
 * Akuzativ ("za ... "): 1, 21, 31 godinu; 2–4, 22–24 godine; ostalo godina.
 * Instrumental ("sa ..."): 1, 21, 31 godinom; ostalo kao nominativ.
 * Brojevi 11–14 uvek idu sa "godina".
 */
export function godinaRec(n: number, padez: Padez = 'nom'): string {
  const n10 = Math.abs(n) % 10
  const n100 = Math.abs(n) % 100
  if (n100 >= 11 && n100 <= 14) return 'godina'
  if (n10 === 1) return padez === 'akuz' ? 'godinu' : padez === 'instr' ? 'godinom' : 'godina'
  if (n10 >= 2 && n10 <= 4) return 'godine'
  return 'godina'
}

export function godine(n: number, padez: Padez = 'nom'): string {
  return `${n} ${godinaRec(n, padez)}`
}

/** Pravilan oblik reči "mesec" uz broj: 1, 21 mesec; 2–4, 22–24 meseca; ostalo meseci. */
export function mesecaRec(n: number): string {
  const n10 = Math.abs(n) % 10
  const n100 = Math.abs(n) % 100
  if (n10 === 1 && n100 !== 11) return 'mesec'
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'meseca'
  return 'meseci'
}
