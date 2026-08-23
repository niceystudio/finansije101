'use client'

import { useId, useState } from 'react'

interface Props {
  tekst: string
}

/**
 * Tooltip mora biti dostupan i bez miša: trigger je fokusabilan, otvara se na
 * fokus i klik, a zatvara se Escape tasterom (WCAG 2.1.1 i 1.4.13).
 */
export function TooltipIcon({ tekst }: Props) {
  const [visible, setVisible] = useState(false)
  const tipId = useId()

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        role="button"
        tabIndex={0}
        aria-label="Dodatno objašnjenje"
        aria-expanded={visible}
        aria-describedby={visible ? tipId : undefined}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onClick={() => setVisible((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setVisible(false)
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setVisible((v) => !v)
          }
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.55)',
          background: 'rgba(255,255,255,0.12)',
          fontSize: '10px',
          fontWeight: 600,
          color: 'rgba(255,255,255,0.9)',
          cursor: 'help',
          userSelect: 'none',
        }}
      >
        ?
      </span>

      {visible && (
        <span
          id={tipId}
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#3c3e40',
            color: 'rgba(255,255,255,0.85)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-md)',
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
