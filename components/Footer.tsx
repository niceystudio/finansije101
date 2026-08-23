import Link from 'next/link'
import Image from 'next/image'

const kalkulatoriLinks = [
  { label: 'Kalkulator inflacije', href: '/kalkulatori/inflacija/' },
  { label: 'Kalkulator oročene štednje', href: '/kalkulatori/orocena-stednja/' },
  { label: 'Kalkulator penzije', href: '/kalkulatori/penzija/' },
  { label: 'Kalkulator stambenog kredita', href: '/kalkulatori/stambeni-kredit/' },
  { label: 'Iznajmljivanje vs kupovina', href: '/kalkulatori/iznajmljivanje-vs-kupovina/' },
]

const temeLinks = [
  { label: 'Investiranje', href: '/investiranje/' },
  { label: 'Inflacija i penzije', href: '/inflacija/' },
  { label: 'Nekretnine', href: '/nekretnine/' },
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
    <footer style={{ background: 'var(--grey-dark)' }}>
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '48px 24px 0',
        }}
      >
        {/* 4-kolone grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '40px',
            paddingBottom: '48px',
          }}
          className="footer-grid"
        >
          {/* Kolona 1: Logo + tagline */}
          <div>
            <Link
              href="/"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                padding: '10px 14px',
                background: 'rgba(251,248,243,0.96)',
                border: '1px solid rgba(184,150,98,0.22)',
                borderRadius: '14px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
                marginBottom: '14px',
              }}
              aria-label="Finansije101 početna"
            >
              <Image
                src="/logo.png"
                alt="Finansije101"
                width={993}
                height={288}
                style={{
                  width: 'auto',
                  height: '42px',
                  display: 'block',
                }}
              />
            </Link>
            <p
              style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.65)',
                lineHeight: 1.6,
                maxWidth: '200px',
              }}
            >
              Finansijska pismenost za svakoga.
            </p>
          </div>

          {/* Kolona 2: Kalkulatori */}
          <FooterColumn title="Kalkulatori" links={kalkulatoriLinks} />

          {/* Kolona 3: Teme */}
          <FooterColumn title="Teme" links={temeLinks} />

          {/* Kolona 4: O sajtu */}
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
