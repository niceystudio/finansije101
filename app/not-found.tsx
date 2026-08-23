import Link from 'next/link'

export const metadata = {
  title: 'Stranica nije pronađena | Finansije101',
}

export default function NotFound() {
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
      <p className="micro-label" style={{ marginBottom: '12px' }}>Greška 404</p>
      <h1 style={{ marginBottom: '12px' }}>Stranica nije pronađena</h1>
      <p style={{ maxWidth: '440px', fontSize: '16px', lineHeight: 1.65, marginBottom: '28px' }}>
        Stranica koju tražiš ne postoji ili je premeštena na novu adresu.
      </p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/" className="btn-primary">
          Idi na početnu
        </Link>
        <Link href="/kalkulatori" className="btn-secondary">
          Pogledaj kalkulatore
        </Link>
      </div>
    </main>
  )
}
