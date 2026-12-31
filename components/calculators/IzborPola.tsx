import { calcMicroLabelStyle } from '@/components/calculators/CalculatorPrimitives'
import type { Pol } from '@/lib/penzija/obracun'

const POLOVI: { value: Pol; label: string }[] = [
  { value: 'zena', label: 'Žena' },
  { value: 'muskarac', label: 'Muškarac' },
]

export default function IzborPola({ value, onChange }: { value: Pol; onChange: (p: Pol) => void }) {
  return (
    <div role="group" aria-label="Pol">
      <span style={calcMicroLabelStyle}>Pol</span>
      <div className="calc-segmented">
        {POLOVI.map((p) => (
          <button key={p.value} type="button" aria-pressed={value === p.value} onClick={() => onChange(p.value)}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
