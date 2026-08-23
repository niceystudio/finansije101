'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

const temeLinks = [
  { label: 'Investiranje', href: '/investiranje/' },
  { label: 'Inflacija', href: '/inflacija/' },
  { label: 'Nekretnine', href: '/nekretnine/' },
]

function DropdownItem({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        padding: '12px 18px',
        fontSize: '14px',
        fontWeight: 500,
        color: 'var(--text-primary)',
        borderLeft: '3px solid transparent',
        transition: 'border-color var(--transition-base), background var(--transition-base), transform var(--transition-fast), color var(--transition-base)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.borderLeftColor = 'var(--brand-gold)'
        el.style.background = 'rgba(184,150,98,0.08)'
        el.style.transform = 'translateX(2px)'
        el.style.color = 'var(--brand-navy)'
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
  // Dropdown se otvarao samo na hover: tastatura i dodir nisu imali pristup.
  const [temeOpen, setTemeOpen] = useState(false)
  const temeRef = useRef<HTMLDivElement>(null)
  const temeMenuId = useId()
  const pathname = usePathname()

  // Zatvori meni kada fokus ili klik odu van njega.
  useEffect(() => {
    if (!temeOpen) return
    const close = (e: Event) => {
      if (!temeRef.current?.contains(e.target as Node)) setTemeOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTemeOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [temeOpen])

  const isActive = (prefix: string) => {
    // rute nemaju kosu crtu na kraju, pa je normalizujemo pre poređenja
    const p = prefix.replace(/\/+$/, '') || '/'
    return p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/')
  }

  const navLinkStyle = (active: boolean): React.CSSProperties => ({
    fontSize: '14px',
    fontWeight: 500,
    color: active ? 'var(--brand-navy)' : 'var(--text-primary)',
    transition: 'color var(--transition-base)',
    padding: '6px 0',
    textDecoration: 'none',
  })

  const mobileNavLinkStyle = (active: boolean): React.CSSProperties => ({
    display: 'block',
    padding: '18px 24px',
    fontSize: '15px',
    fontWeight: 500,
    color: active ? 'var(--brand-navy)' : 'var(--text-primary)',
    borderBottom: '1px solid var(--border-subtle)',
    textDecoration: 'none',
  })

  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape' && mobileOpen) setMobileOpen(false)
      }}
      style={{
        background: 'rgba(255,255,255,0.92)',
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          height: '68px',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
          }}
          aria-label="Finansije101 početna"
        >
          <Image
            src="/logo-transparent.png"
            alt="Finansije101"
            width={977}
            height={272}
            priority
            style={{
              width: 'auto',
              height: '44px',
              display: 'block',
            }}
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center" style={{ gap: '32px' }}>
          {/* Kalkulatori — plain link */}
          <Link
            href="/kalkulatori"
            style={navLinkStyle(isActive('/kalkulatori/'))}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--brand-navy)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = isActive('/kalkulatori/')
                ? 'var(--brand-navy)'
                : 'var(--text-primary)')
            }
          >
            Kalkulatori
          </Link>

          {/* Teme — dropdown */}
          <div
            className="group relative"
            ref={temeRef}
            onMouseEnter={() => setTemeOpen(true)}
            onMouseLeave={() => setTemeOpen(false)}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={temeOpen}
              aria-controls={temeMenuId}
              // Hover vec otvara meni, pa bi obican toggle na klik mishem odmah
              // zatvorio ono sto je hover otvorio. detail === 0 znaci aktivaciju
              // sa tastature (Enter/Space), gde hovera nema i toggle je ispravan.
              onClick={(e) => setTemeOpen((v) => (e.detail === 0 ? !v : true))}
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
              id={temeMenuId}
              hidden={!temeOpen}
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--surface-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-sm)',
                minWidth: '200px',
                padding: '8px 0',
                zIndex: 100,
                overflow: 'hidden',
              }}
            >
              <p
                style={{
                  padding: '8px 16px 4px',
                  fontSize: '12px',
                  fontWeight: 700,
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
            href="/blog"
            style={navLinkStyle(isActive('/blog/'))}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--brand-navy)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = isActive('/blog/')
                ? 'var(--brand-navy)'
                : 'var(--text-primary)')
            }
          >
            Blog
          </Link>

          {/* Hronika */}
          <Link
            href="/hronika"
            style={navLinkStyle(isActive('/hronika/'))}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--brand-navy)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = isActive('/hronika/')
                ? 'var(--brand-navy)'
                : 'var(--text-primary)')
            }
          >
            Hronika
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="flex md:hidden items-center justify-center"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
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
          style={{ background: 'var(--surface-card)', borderTop: '1px solid var(--border-subtle)' }}
        >
          {/* Kalkulatori — plain link */}
          <Link
            href="/kalkulatori"
            onClick={() => setMobileOpen(false)}
            style={mobileNavLinkStyle(isActive('/kalkulatori/'))}
          >
            Kalkulatori
          </Link>

          {/* Teme — accordion */}
          <div style={{ borderBottom: '1px solid var(--border-subtle)' }}>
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
