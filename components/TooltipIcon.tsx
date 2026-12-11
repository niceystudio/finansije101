'use client'

import { useId, useState } from 'react'

interface Props {
  tekst: string
  /** 'dark' = ikonica za tamne povrsine (hero kartice), 'light' = manja ikonica za svetle povrsine (kalkulator preseti) */
  on?: 'dark' | 'light'
  /** Kada na stranici postoji vise tooltipova, aria-label mora da ih razlikuje. */
  label?: string
  /**
   * 'right' poravnava oblacic uz desnu ivicu ikonice. Potrebno je za ikonice
   * blizu desne ivice kartice, jer .calc-joined-card ima overflow: hidden pa bi
   * centriran oblacic bio odsecen.
   */
  align?: 'center' | 'right'
}

/**
 * Tooltip mora biti dostupan i bez miša: trigger je pravo <button>, otvara se na
 * fokus i klik, a zatvara se Escape tasterom (WCAG 2.1.1 i 1.4.13).
 */
export function TooltipIcon({ tekst, on = 'dark', label, align = 'center' }: Props) {
  const [visible, setVisible] = useState(false)
  const tooltipId = useId()
  const dark = on === 'dark'
  const circleSize = dark ? 16 : 13

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', flexShrink: 0, verticalAlign: 'middle' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <button
        type="button"
        aria-label={label ?? 'Više informacija'}
        aria-expanded={visible}
        aria-describedby={visible ? tooltipId : undefined}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onClick={() => setVisible(!visible)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setVisible(false)
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '24px',
          height: '24px',
          margin: `-${(24 - circleSize) / 2}px`,
          padding: 0,
          background: 'none',
          border: 'none',
          cursor: 'default',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: `${circleSize}px`,
            height: `${circleSize}px`,
            borderRadius: '50%',
            border: dark ? '1px solid rgba(255,255,255,0.4)' : '1px solid color-mix(in srgb, var(--text-primary) 30%, transparent)',
            background: dark ? 'rgba(255,255,255,0.1)' : 'transparent',
            fontSize: dark ? '10px' : '8px',
            fontWeight: dark ? 600 : 700,
            color: dark ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
            userSelect: 'none',
            lineHeight: 1,
          }}
        >
          ?
        </span>
      </button>

      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            ...(align === 'right'
              ? { right: 0 }
              : { left: '50%', transform: 'translateX(-50%)' }),
            background: 'var(--tooltip-bg)',
            color: 'var(--tooltip-body)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-lg)',
            maxWidth: '240px',
            width: 'max-content',
            fontSize: '12px',
            lineHeight: 1.55,
            fontWeight: 400,
            zIndex: 30,
            whiteSpace: 'normal',
            textAlign: 'left',
          }}
        >
          {tekst}
        </span>
      )}
    </span>
  )
}
