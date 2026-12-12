/** Jednostavne linijske ikonice za profile građana (dekorativne, aria-hidden). */

export type IkonaIme = 'osoba' | 'grafik' | 'laptop' | 'aktovka' | 'zgrada' | 'porodica' | 'kuce' | 'kljuc' | 'kuca' | 'novcanik'

const PUTANJE: Record<IkonaIme, React.ReactNode> = {
  osoba: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </>
  ),
  grafik: (
    <>
      <path d="M4 20h16" />
      <path d="M6 16l4-4 3 3 6-7" />
      <path d="M15 8h4v4" />
    </>
  ),
  laptop: (
    <>
      <rect x="5" y="5" width="14" height="10" rx="1.5" />
      <path d="M3 19h18" />
      <path d="M10 9l-1.5 1.5L10 12M14 9l1.5 1.5L14 12" />
    </>
  ),
  aktovka: (
    <>
      <rect x="3.5" y="7.5" width="17" height="11.5" rx="2" />
      <path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5" />
      <path d="M3.5 12.5h17" />
    </>
  ),
  zgrada: (
    <>
      <path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5V20" />
      <path d="M15 10h3a1 1 0 0 1 1 1v9" />
      <path d="M3 20h18" />
      <path d="M8.5 8h3M8.5 11.5h3M8.5 15h3" />
    </>
  ),
  porodica: (
    <>
      <circle cx="8" cy="7.5" r="2.5" />
      <circle cx="16" cy="7.5" r="2.5" />
      <circle cx="12" cy="13" r="1.8" />
      <path d="M3.5 19c.4-3 2.2-5 4.5-5M20.5 19c-.4-3-2.2-5-4.5-5M9 20c.3-2 1.5-3.2 3-3.2s2.7 1.2 3 3.2" />
    </>
  ),
  kuce: (
    <>
      <path d="M2.5 20v-6.5L7 10l4.5 3.5V20" />
      <path d="M12.5 20v-8.5L17 8l4.5 3.5V20" />
      <path d="M1.5 20h21" />
    </>
  ),
  kuca: (
    <>
      <path d="M4 20v-8.5L12 5l8 6.5V20" />
      <path d="M10 20v-5h4v5" />
      <path d="M2.5 20h19" />
    </>
  ),
  kljuc: (
    <>
      <circle cx="8" cy="12" r="3.5" />
      <path d="M11.5 12H21M17.5 12v3M20 12v2.5" />
    </>
  ),
  novcanik: (
    <>
      <rect x="3.5" y="6" width="17" height="13" rx="2" />
      <path d="M16 12.5h4.5" />
      <path d="M6 6l9-2.5 1 2.5" />
    </>
  ),
}

export function Ikona({ ime, velicina = 28 }: { ime: IkonaIme; velicina?: number }) {
  return (
    <span className="pc-ikona" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width={velicina}
        height={velicina}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {PUTANJE[ime]}
      </svg>
    </span>
  )
}
