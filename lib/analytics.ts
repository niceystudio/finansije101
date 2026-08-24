/**
 * Tanki omotač oko Umami tracker-a.
 *
 * Umami se učitava asinhrono i može da izostane (blokator reklama, self-hosted
 * instanca nedostupna, env varijable nisu podešene u lokalnom razvoju). Zbog toga
 * svaki poziv mora da bude bezbedan i tih: analitika nikada ne sme da obori stranicu.
 */

type EventData = Record<string, string | number | boolean>

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: EventData) => void
      identify?: (data: EventData) => void
    }
  }
}

/** Da li je Umami uopšte konfigurisan (obe env varijable postavljene). */
export const analitikaUkljucena =
  Boolean(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID) &&
  Boolean(process.env.NEXT_PUBLIC_UMAMI_SRC)

/**
 * Šalje custom događaj. Ime događaja je ograničeno na 50 karaktera u Umami-ju,
 * a vrednosti u `data` na 500, pa ih skraćujemo pre slanja.
 */
export function track(event: string, data?: EventData): void {
  if (typeof window === 'undefined') return

  const umami = window.umami
  if (!umami?.track) return

  try {
    umami.track(event.slice(0, 50), data ? sanitizuj(data) : undefined)
  } catch {
    // Namerno tiho: greška u analitici ne sme da prekine korisnički tok.
  }
}

function sanitizuj(data: EventData): EventData {
  const out: EventData = {}
  for (const [key, value] of Object.entries(data)) {
    out[key.slice(0, 50)] = typeof value === 'string' ? value.slice(0, 500) : value
  }
  return out
}
