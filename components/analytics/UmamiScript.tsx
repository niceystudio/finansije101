import Script from 'next/script'

/**
 * Učitava Umami tracker skriptu.
 *
 * Renderuje se samo ako su obe env varijable podešene, tako da lokalni razvoj i
 * preview build-ovi bez konfiguracije ne šalju lažne posete u statistiku.
 *
 * Umami je bez kolačića i ne čuva lične podatke, pa nije potreban banner za pristanak.
 */
export default function UmamiScript() {
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID

  if (!src || !websiteId) return null

  return (
    <Script
      src={src}
      data-website-id={websiteId}
      strategy="afterInteractive"
      defer
    />
  )
}
