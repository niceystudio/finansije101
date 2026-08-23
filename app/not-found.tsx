import Link from 'next/link'

export const metadata = {
  title: 'Stranica nije pronađena',
  description: 'Tražena stranica ne postoji ili je premeštena.',
  robots: { index: false, follow: true },
}

const preporuke = [
  { href: '/kalkulatori', label: 'Kalkulatori', opis: 'Inflacija, penzija, štednja, kredit i nekretnine.' },
  { href: '/blog', label: 'Blog', opis: 'Vodiči o investiranju, inflaciji i nekretninama.' },
  { href: '/investiranje', label: 'Investiranje', opis: 'Od oročene štednje do ETF fondova.' },
  { href: '/inflacija', label: 'Inflacija i penzije', opis: 'Kako inflacija jede vrednost novca.' },
]

export default function NotFound() {
  return (
    <main style={{ padding: '96px 24px 104px' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        <p className="micro-label" style={{ marginBottom: '14px' }}>
          Greška 404
        </p>
        <h1 style={{ marginBottom: '16px' }}>Ova stranica ne postoji</h1>
        <p
          style={{
            fontSize: '17px',
            color: 'var(--text-secondary)',
            lineHeight: 1.75,
            maxWidth: '560px',
            marginBottom: '36px',
          }}
        >
          Adresa je možda pogrešno ukucana ili je stranica premeštena. Ispod su najkorisniji
          delovi sajta.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '12px',
            marginBottom: '32px',
          }}
        >
          {preporuke.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="card card-interactive"
              style={{ padding: '20px', textDecoration: 'none', display: 'block' }}
            >
              <span
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-display)',
                  fontSize: '20px',
                  color: 'var(--text-primary)',
                  marginBottom: '6px',
                }}
              >
                {p.label}
              </span>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {p.opis}
              </span>
            </Link>
          ))}
        </div>

        <Link href="/" className="btn-primary" style={{ textDecoration: 'none' }}>
          Nazad na početnu
        </Link>
      </div>
    </main>
  )
}
