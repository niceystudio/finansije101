import Link from 'next/link'
import InstagramLink from '@/components/InstagramLink'
import Wordmark from '@/components/Wordmark'

const kalkulatoriLinks = [
  { label: 'Kalkulator inflacije', href: '/kalkulatori/inflacija/' },
  { label: 'Kalkulator oročene štednje', href: '/kalkulatori/orocena-stednja/' },
  { label: 'Kalkulator penzije', href: '/kalkulatori/penzija/' },
  { label: 'Kada mogu u penziju', href: '/kalkulatori/kada-u-penziju/' },
  { label: 'Kalkulator stambenog kredita', href: '/kalkulatori/stambeni-kredit/' },
  { label: 'Iznajmljivanje vs kupovina', href: '/kalkulatori/iznajmljivanje-vs-kupovina/' },
  { label: 'Progresivno oporezivanje', href: '/kalkulatori/progresivno-oporezivanje/' },
]

const osajtLinks = [
  { label: 'Blog', href: '/blog/' },
  { label: 'Finansijska hronika', href: '/hronika/' },
]

const columnHeaderStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-muted-inverse)',
  marginBottom: '16px',
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p style={columnHeaderStyle}>{title}</p>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {links.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="footer-link" style={{ fontSize: '14px' }}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer style={{ background: 'var(--surface-inverse)' }}>
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '48px 24px 0',
        }}
      >
        {/* 3-kolone grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '40px',
            paddingBottom: '48px',
          }}
          className="footer-grid"
        >
          {/* Kolona 1: Logo + tagline */}
          <div>
            <Link
              href="/"
              style={{ textDecoration: 'none', display: 'inline-flex', marginBottom: '14px' }}
              aria-label="Finansije101 početna"
            >
              <Wordmark size={28} inverse />
            </Link>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-muted-inverse)',
                lineHeight: 1.6,
                maxWidth: '200px',
              }}
            >
              Finansijska pismenost za svakoga.
            </p>
            <InstagramLink className="footer-link footer-social" />
          </div>

          {/* Kolona 2: Kalkulatori */}
          <FooterColumn title="Kalkulatori" links={kalkulatoriLinks} />

          {/* Kolona 3: O sajtu */}
          <FooterColumn title="O sajtu" links={osajtLinks} />
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />

        {/* Donji red: copyright + disclaimer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 0',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <p style={{ fontSize: '13px', color: 'var(--text-muted-inverse)' }}>
            © {year} Finansije101
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted-inverse)', textAlign: 'right' }}>
            Sadržaj je edukativnog karaktera i ne predstavlja finansijski savet.
          </p>
        </div>
      </div>

    </footer>
  )
}
