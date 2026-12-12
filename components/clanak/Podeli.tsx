'use client'

import { useState } from 'react'

// Deljenje bez skripti trećih strana: obični linkovi ka WhatsApp-u, Viber-u
// i LinkedIn-u, plus kopiranje linka.

export function Podeli({ url, naslov }: { url: string; naslov: string }) {
  const [kopirano, setKopirano] = useState(false)
  const tekst = encodeURIComponent(`${naslov} ${url}`)
  const u = encodeURIComponent(url)

  const kopiraj = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setKopirano(true)
      setTimeout(() => setKopirano(false), 2000)
    } catch {
      window.prompt('Kopirajte link:', url)
    }
  }

  return (
    <div className="clanak-podeli">
      <span>Podelite:</span>
      <button type="button" onClick={kopiraj} aria-live="polite">
        {kopirano ? 'Link je kopiran' : 'Kopiraj link'}
      </button>
      <a href={`https://wa.me/?text=${tekst}`} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <a href={`viber://forward?text=${tekst}`}>Viber</a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
    </div>
  )
}
