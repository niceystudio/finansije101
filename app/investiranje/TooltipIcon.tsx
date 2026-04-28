'use client'

import { useState } from 'react'

interface Props {
  tekst: string
}

export function TooltipIcon({ tekst }: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {/* ? kružić */}
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.4)',
          background: 'rgba(255,255,255,0.1)',
          fontSize: '10px',
          fontWeight: 600,
          color: 'rgba(255,255,255,0.7)',
          cursor: 'default',
          userSelect: 'none',
        }}
      >
        ?
      </span>

      {/* Tooltip box — renderuje se samo dok je hover aktivan */}
      {visible && (
        <span
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#3c3e40',
            color: 'rgba(255,255,255,0.85)',
            padding: '12px 16px',
            borderRadius: '8px',
            boxShadow: '0 8px 32px rgba(37,39,40,0.32)',
            maxWidth: '240px',
            width: 'max-content',
            fontSize: '12px',
            lineHeight: 1.55,
            fontWeight: 400,
            pointerEvents: 'none',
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
