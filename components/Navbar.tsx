'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import InstagramLink from '@/components/InstagramLink'
import ThemeToggle from '@/components/ThemeToggle'
import Wordmark from '@/components/Wordmark'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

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
        background: 'var(--surface-overlay)',
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        className="navbar-inner"
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          height: '68px',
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
          <Wordmark size={26} />
        </Link>

        <div className="navbar-actions">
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
        </nav>

        <div className="navbar-icons">
          <InstagramLink className="theme-toggle" />
          <ThemeToggle />
        </div>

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

          {/* Blog */}
          <Link
            href="/blog/"
            onClick={() => setMobileOpen(false)}
            style={mobileNavLinkStyle(isActive('/blog/'))}
          >
            Blog
          </Link>
        </div>
      )}
    </header>
  )
}
