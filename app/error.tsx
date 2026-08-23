'use client'

import Link from 'next/link'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '80px 24px',
      }}
    >
      <p className="micro-label" style={{ marginBottom: '12px' }}>Greška</p>
      <h1 style={{ marginBottom: '12px' }}>Nešto je pošlo naopako</h1>
      <p style={{ maxWidth: '440px', fontSize: '16px', lineHeight: 1.65, marginBottom: '28px' }}>
        Došlo je do neočekivane greške. Pokušaj ponovo, a ako se greška ponavlja, vrati se na početnu stranicu.
      </p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className="btn-primary" onClick={() => reset()}>
          Pokušaj ponovo
        </button>
        <Link href="/" className="btn-secondary">
          Idi na početnu
        </Link>
      </div>
    </main>
  )
}
