'use client'

import { postaviIzborTeme, useIzborTeme, type IzborTeme } from '@/lib/tema'

// Prekidač sa tri stanja: svetla, tamna i "kao sistem". Svaki dodir prelazi
// na sledeće stanje; ikonica pokazuje trenutno.

const REDOSLED: IzborTeme[] = ['light', 'dark', 'system']

const NAZIV: Record<IzborTeme, string> = {
  light: 'svetla',
  dark: 'tamna',
  system: 'kao na uređaju',
}

function Ikonica({ izbor }: { izbor: IzborTeme }) {
  const zajedno = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  if (izbor === 'light') {
    return (
      <svg {...zajedno}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    )
  }
  if (izbor === 'dark') {
    return (
      <svg {...zajedno}>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    )
  }
  return (
    <svg {...zajedno}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  )
}

export default function ThemeToggle() {
  const izbor = useIzborTeme()
  const sledeci = REDOSLED[(REDOSLED.indexOf(izbor) + 1) % REDOSLED.length]
  const oznaka = `Tema: ${NAZIV[izbor]}. Promeni na: ${NAZIV[sledeci]}`

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => postaviIzborTeme(sledeci)}
      aria-label={oznaka}
      title={oznaka}
    >
      <Ikonica izbor={izbor} />
    </button>
  )
}
