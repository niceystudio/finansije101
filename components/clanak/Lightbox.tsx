'use client'

import { useEffect, useRef, useState } from 'react'

// Uvećavanje slika iz teksta: dodir ili klik na sliku (ili Enter/razmak kad je
// fokusirana) otvara je preko celog ekrana. Esc, dugme ili klik pored slike
// zatvara. Slike koje su već link ka nečemu drugom se ne diraju.

interface Slika {
  src: string
  alt: string
}

export function Lightbox() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [stanje, setStanje] = useState<{ slike: Slika[]; i: number } | null>(null)
  const poreklo = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const elementi = Array.from(
      document.querySelectorAll<HTMLImageElement>('[data-clanak-telo] .prose img'),
    ).filter((img) => !img.closest('a'))

    const ociste: Array<() => void> = []
    elementi.forEach((img, i) => {
      img.classList.add('uvecljiva')
      img.tabIndex = 0
      img.setAttribute('role', 'button')
      img.setAttribute('aria-label', `Uvećaj sliku${img.alt ? `: ${img.alt}` : ''}`)
      img.setAttribute('aria-haspopup', 'dialog')
      const otvori = () => {
        poreklo.current = img
        setStanje({ slike: elementi.map((el) => ({ src: el.currentSrc || el.src, alt: el.alt })), i })
      }
      const tastatura = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          otvori()
        }
      }
      img.addEventListener('click', otvori)
      img.addEventListener('keydown', tastatura)
      ociste.push(() => {
        img.removeEventListener('click', otvori)
        img.removeEventListener('keydown', tastatura)
      })
    })
    return () => ociste.forEach((f) => f())
  }, [])

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (stanje && !d.open) d.showModal()
    if (!stanje && d.open) d.close()
  }, [stanje])

  const ukupno = stanje?.slike.length ?? 0
  const pomeri = (korak: number) =>
    setStanje((s) => (s ? { ...s, i: (s.i + korak + s.slike.length) % s.slike.length } : s))
  const zatvori = () => setStanje(null)

  const slika = stanje ? stanje.slike[stanje.i] : null

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label="Uvećana slika"
      onClose={() => {
        setStanje(null)
        poreklo.current?.focus()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('lightbox-okvir')) {
          zatvori()
        }
      }}
      onKeyDown={(e) => {
        if (ukupno < 2) return
        if (e.key === 'ArrowRight') pomeri(1)
        if (e.key === 'ArrowLeft') pomeri(-1)
      }}
    >
      {slika ? (
        <div className="lightbox-okvir">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slika.src} alt={slika.alt} />
            {slika.alt ? <figcaption>{slika.alt}</figcaption> : null}
          </figure>
          <button type="button" className="lightbox-dugme lightbox-zatvori" onClick={zatvori} aria-label="Zatvori" autoFocus>
            ✕
          </button>
          {ukupno > 1 ? (
            <>
              <button type="button" className="lightbox-dugme lightbox-prethodna" onClick={() => pomeri(-1)} aria-label="Prethodna slika">
                ‹
              </button>
              <button type="button" className="lightbox-dugme lightbox-sledeca" onClick={() => pomeri(1)} aria-label="Sledeća slika">
                ›
              </button>
              <p className="lightbox-brojac" aria-live="polite">
                {stanje!.i + 1} / {ukupno}
              </p>
            </>
          ) : null}
        </div>
      ) : null}
    </dialog>
  )
}
