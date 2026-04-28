'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Tag } from '@/components/Tag'
import type { BlogPost } from '@/lib/blog'

type Tab = 'etf' | 'orocena-stednja' | 'bitcoin'

const TABS: { id: Tab; label: string; anchorId: string }[] = [
  { id: 'etf',             label: 'ETF',             anchorId: 'etf' },
  { id: 'orocena-stednja', label: 'Oročena štednja', anchorId: 'stednja-u-banci' },
  { id: 'bitcoin',         label: 'Bitcoin',          anchorId: 'bitcoin' },
]

type Metrika = { vrednost: string; label: string; boja?: string }

const METRICS: Record<Tab, Metrika[]> = {
  'etf': [
    { vrednost: '9% godišnje', label: 'Istorijski prinos VWCE ETF-a' },
    { vrednost: '3.700+',      label: 'Kompanija u jednom fondu' },
    { vrednost: '0,22%',       label: 'Godišnja naknada fonda' },
  ],
  'orocena-stednja': [
    { vrednost: '~3%',          label: 'Prosečna kamata u srpskim bankama' },
    { vrednost: '50.000 EUR',   label: 'Osigurani depozit po banci' },
    { vrednost: '100% sigurno', label: 'Zagarantovan prinos' },
  ],
  'bitcoin': [
    { vrednost: '76% CAGR',  label: 'Prosečan godišnji rast 2015-2025', boja: 'var(--orange)' },
    { vrednost: '−72%',      label: 'Najveći jednogodišnji pad',         boja: 'var(--orange)' },
    { vrednost: 'Visok rizik', label: 'Oscilacije i do ±90%',           boja: 'var(--orange)' },
  ],
}

interface Props {
  featuredPost: BlogPost | undefined
}

export default function HeroTabs({ featuredPost }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('etf')

  function handleTab(tab: Tab, anchorId: string) {
    setActiveTab(tab)
    // small delay so the re-render completes before scroll
    setTimeout(() => {
      document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  const metrics = METRICS[activeTab]

  return (
    <section style={{ background: 'var(--grey-dark)', padding: '56px 24px 52px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* H1 + opis */}
        <h1 style={{ color: '#ffffff', marginBottom: '16px' }}>Investiranje</h1>
        <p
          style={{
            fontSize: '17px',
            color: 'rgba(255,255,255,0.65)',
            lineHeight: 1.65,
            maxWidth: '520px',
            marginBottom: '40px',
          }}
        >
          Naučite kako da uložite i sačuvate vrednost svog novca: od oročene štednje do ETF fondova i bitcoina.
        </p>

        {/* Tab traka */}
        <div
          style={{
            display: 'flex',
            gap: '0',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
            marginBottom: '28px',
          }}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => handleTab(tab.id, tab.anchorId)}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  borderBottom: active ? '2px solid var(--blue-primary)' : '2px solid transparent',
                  marginBottom: '-1px',
                  background: 'transparent',
                  color: active ? '#ffffff' : 'rgba(255,255,255,0.5)',
                  fontSize: '14px',
                  fontWeight: active ? 600 : 400,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  transition: 'color 0.15s, border-color 0.15s',
                  letterSpacing: '0.01em',
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Metrik kartice */}
        <div
          key={activeTab}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '36px',
            animation: 'fadeIn 0.2s ease',
          }}
          className="hero-metrics-grid"
        >
          {metrics.map((m) => (
            <div
              key={m.label}
              style={{
                background: 'rgba(255,255,255,0.07)',
                borderRadius: 'var(--radius-sm)',
                padding: '20px 22px',
              }}
            >
              <p
                style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 'clamp(18px, 2.2vw, 24px)',
                  fontWeight: 400,
                  color: m.boja ?? '#ffffff',
                  lineHeight: 1.1,
                  marginBottom: '6px',
                }}
              >
                {m.vrednost}
              </p>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.45 }}>
                {m.label}
              </p>
            </div>
          ))}
        </div>

        {/* Featured CTA kartica */}
        {featuredPost && (
          <Link
            href={`/investiranje/${featuredPost.slug}/`}
            className="card-hover"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '24px',
              background: 'var(--white)',
              borderRadius: 'var(--radius)',
              padding: '24px 28px',
              textDecoration: 'none',
              maxWidth: '680px',
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: '10px' }}>
                <Tag tema={featuredPost.tag} />
              </div>
              <h3
                style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: '20px',
                  fontWeight: 400,
                  color: 'var(--text-primary)',
                  lineHeight: 1.35,
                  marginBottom: '8px',
                }}
              >
                {featuredPost.title}
              </h3>
              {featuredPost.opis && (
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {featuredPost.opis}
                </p>
              )}
            </div>
            <span style={{ fontSize: '22px', color: 'var(--blue-primary)', flexShrink: 0 }}>→</span>
          </Link>
        )}

      </div>
    </section>
  )
}
