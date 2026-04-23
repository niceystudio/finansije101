'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const temeLinks = [
  { label: 'Investiranje', href: '/investiranje/' },
  { label: 'Inflacija i penzije', href: '/inflacija/' },
  { label: 'Nekretnine', href: '/nekretnine/' },
]

function DropdownItem({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        padding: '10px 16px',
        fontSize: '14px',
        fontWeight: 500,
        color: 'var(--text-primary)',
        borderLeft: '3px solid transparent',
        transition: 'border-color 0.2s, background 0.2s, transform 0.15s, color 0.2s',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.borderLeftColor = 'var(--blue-primary)'
        el.style.background = 'rgba(108,158,171,0.05)'
        el.style.transform = 'translateX(2px)'
        el.style.color = 'var(--blue-dark)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.borderLeftColor = 'transparent'
        el.style.background = 'transparent'
        el.style.transform = 'translateX(0)'
        el.style.color = 'var(--text-primary)'
      }}
    >
      {label}
    </Link>
  )
}

function ChevronDown({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M3 5L7 9L11 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileTemeOpen, setMobileTemeOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (prefix: string) =>
    prefix === '/' ? pathname === '/' : pathname === prefix || pathname.startsWith(prefix)

  const navLinkStyle = (active: boolean): React.CSSProperties => ({
    fontSize: '14px',
    fontWeight: 500,
    color: active ? 'var(--blue-dark)' : 'var(--text-primary)',
    transition: 'color 0.2s ease',
    padding: '4px 0',
    textDecoration: 'none',
  })

  const mobileNavLinkStyle = (active: boolean): React.CSSProperties => ({
    display: 'block',
    padding: '16px 24px',
    fontSize: '15px',
    fontWeight: 500,
    color: active ? 'var(--blue-dark)' : 'var(--text-primary)',
    borderBottom: '1px solid rgba(37,39,40,0.08)',
    textDecoration: 'none',
  })

  return (
    <header
      style={{
        background: 'var(--white)',
        borderBottom: '1px solid rgba(37,39,40,0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          height: '60px',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span
            style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: '22px',
              fontWeight: 400,
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
            }}
          >
            Finansije<span style={{ color: 'var(--blue-primary)' }}>101</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center" style={{ gap: '32px' }}>
          {/* Kalkulatori — plain link */}
          <Link
            href="/kalkulatori/"
            style={navLinkStyle(isActive('/kalkulatori/'))}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--blue-dark)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = isActive('/kalkulatori/')
                ? 'var(--blue-dark)'
                : 'var(--text-primary)')
            }
          >
            Kalkulatori
          </Link>

          {/* Teme — dropdown */}
          <div className="group relative">
            <button
              style={{
                ...navLinkStyle(
                  isActive('/investiranje/') || isActive('/inflacija/') || isActive('/nekretnine/')
                ),
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Teme
              <ChevronDown />
            </button>
            <div
              className="invisible opacity-0 group-hover:visible group-hover:opacity-100"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--white)',
                borderRadius: 'var(--radius)',
                boxShadow: 'var(--shadow-md)',
                minWidth: '200px',
                padding: '8px 0',
                transition: 'opacity 0.2s ease, visibility 0.2s ease',
                zIndex: 100,
                overflow: 'hidden',
              }}
            >
              <p
                style={{
                  padding: '8px 16px 4px',
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                Teme
              </p>
              {temeLinks.map((item) => (
                <DropdownItem key={item.href} href={item.href} label={item.label} />
              ))}
            </div>
          </div>

          {/* Blog */}
          <Link
            href="/blog/"
            style={navLinkStyle(isActive('/blog/'))}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--blue-dark)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = isActive('/blog/')
                ? 'var(--blue-dark)'
                : 'var(--text-primary)')
            }
          >
            Blog
          </Link>

          {/* Hronika */}
          <Link
            href="/hronika/"
            style={navLinkStyle(isActive('/hronika/'))}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--blue-dark)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = isActive('/hronika/')
                ? 'var(--blue-dark)'
                : 'var(--text-primary)')
            }
          >
            Hronika
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          className="flex md:hidden items-center justify-center"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Zatvori meni' : 'Otvori meni'}
          style={{
            width: '40px',
            height: '40px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          {mobileOpen ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 6H17M3 10H17M3 14H17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="md:hidden"
          style={{ background: 'var(--white)', borderTop: '1px solid rgba(37,39,40,0.08)' }}
        >
          {/* Kalkulatori — plain link */}
          <Link
            href="/kalkulatori/"
            onClick={() => setMobileOpen(false)}
            style={mobileNavLinkStyle(isActive('/kalkulatori/'))}
          >
            Kalkulatori
          </Link>

          {/* Teme — accordion */}
          <div style={{ borderBottom: '1px solid rgba(37,39,40,0.08)' }}>
            <button
              onClick={() => setMobileTemeOpen(!mobileTemeOpen)}
              style={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px',
                fontSize: '15px',
                fontWeight: 500,
                color: 'var(--text-primary)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Teme
              <span
                style={{
                  transform: mobileTemeOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  color: 'var(--text-muted)',
                }}
              >
                <ChevronDown />
              </span>
            </button>
            {mobileTemeOpen && (
              <div style={{ paddingBottom: '8px' }}>
                {temeLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    style={{
                      display: 'block',
                      padding: '10px 32px',
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      textDecoration: 'none',
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Blog & Hronika */}
          {[
            { label: 'Blog', href: '/blog/' },
            { label: 'Hronika', href: '/hronika/' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={mobileNavLinkStyle(isActive(item.href))}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
