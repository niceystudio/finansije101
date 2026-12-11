'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { bodyFontFamily, cssVar, useTema } from '@/lib/tema'

// Besplatni TradingView "Symbol Overview" widget. Podaci i grafikon dolaze od
// TradingView-a, pa nam ne treba API ključ ni plaćeni izvor. Widget poredi
// najviše dva simbola, zato "Uporedi" nudi jedan drugi simbol.

interface Aktiva {
  id: string
  naziv: string
  simbol: string
  valuta: 'USD' | 'EUR'
}

const AKTIVE: Aktiva[] = [
  { id: 'sp500', naziv: 'S&P 500', simbol: 'FOREXCOM:SPXUSD', valuta: 'USD' },
  { id: 'nasdaq', naziv: 'Nasdaq 100', simbol: 'FOREXCOM:NSXUSD', valuta: 'USD' },
  { id: 'vwce', naziv: 'VWCE', simbol: 'XETR:VWCE', valuta: 'EUR' },
  { id: 'bitcoin', naziv: 'Bitcoin', simbol: 'BITSTAMP:BTCUSD', valuta: 'USD' },
  { id: 'zlato', naziv: 'Zlato', simbol: 'OANDA:XAUUSD', valuta: 'USD' },
]

const WIDGET_SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js'

// Widget radi u iframe-u i ne vidi naše CSS varijable, pa im čitamo vrednosti
// (cssVar) u trenutku crtanja i prosleđujemo ih kao konkretne boje. Kad se
// promeni svetli/tamni režim, widget se crta ponovo sa novim bojama.

export function TrzisteGrafikon() {
  const [glavnaId, setGlavnaId] = useState('sp500')
  const [uporediId, setUporediId] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const selectId = useId()
  const tema = useTema()

  const glavna = AKTIVE.find((a) => a.id === glavnaId) ?? AKTIVE[0]
  const uporedi = AKTIVE.find((a) => a.id === uporediId && a.id !== glavnaId) ?? null
  const prikazanBitcoin = glavna.id === 'bitcoin' || uporedi?.id === 'bitcoin'
  const razliciteValute = uporedi !== null && uporedi.valuta !== glavna.valuta

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const config: Record<string, unknown> = {
      symbols: [[glavna.naziv, `${glavna.simbol}|1D`]],
      chartOnly: false,
      width: '100%',
      height: '100%',
      autosize: true,
      locale: 'en',
      colorTheme: tema,
      isTransparent: false,
      backgroundColor: cssVar('--surface-card'),
      gridLineColor: cssVar('--border-subtle'),
      widgetFontColor: cssVar('--text-primary'),
      fontFamily: bodyFontFamily(),
      fontSize: '11',
      headerFontSize: 'medium',
      showVolume: false,
      showMA: false,
      hideDateRanges: false,
      hideMarketStatus: true,
      hideSymbolLogo: true,
      scalePosition: 'right',
      scaleMode: uporedi ? 'Percentage' : 'Normal',
      noTimeScale: false,
      valuesTracking: '1',
      changeMode: 'price-and-percent',
      chartType: 'area',
      lineType: 0,
      lineWidth: 2,
      lineColor: cssVar('--chart-line-primary'),
      topColor: cssVar('--chart-area-top'),
      bottomColor: cssVar('--chart-area-bottom'),
      dateRanges: ['1d|1', '1m|30', '12m|1D', '60m|1W', 'all|1M'],
    }

    if (uporedi) {
      config.compareSymbol = {
        symbol: uporedi.simbol,
        lineColor: cssVar('--chart-line-compare'),
        lineWidth: 2,
        showLabels: true,
      }
    }

    container.innerHTML = ''
    const widget = document.createElement('div')
    widget.className = 'tradingview-widget-container__widget'
    widget.style.height = '100%'
    container.appendChild(widget)

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = WIDGET_SRC
    script.async = true
    script.innerHTML = JSON.stringify(config)
    container.appendChild(script)

    return () => {
      container.innerHTML = ''
    }
  }, [glavna, uporedi, tema])

  return (
    <div className="card trziste-grafikon">
      <div className="trziste-kontrole">
        <div className="calc-chip-group trziste-aktive" role="group" aria-label="Izaberite tržište">
          {AKTIVE.map((a) => (
            <button
              key={a.id}
              type="button"
              className="calc-chip-btn"
              aria-pressed={a.id === glavna.id}
              onClick={() => {
                setGlavnaId(a.id)
                if (a.id === uporediId) setUporediId('')
              }}
            >
              {a.naziv}
            </button>
          ))}
        </div>

        <div className="trziste-uporedi">
          <label htmlFor={selectId} className="micro-label">
            Uporedi sa
          </label>
          <select id={selectId} value={uporedi?.id ?? ''} onChange={(e) => setUporediId(e.target.value)}>
            <option value="">Bez poređenja</option>
            {AKTIVE.filter((a) => a.id !== glavna.id).map((a) => (
              <option key={a.id} value={a.id}>
                {a.naziv}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TradingView skripta upisuje settings.height ("100%") kao inline visinu
          kontejnera i tako pregazi CSS. Zato fiksnu visinu drži spoljni div, a
          kontejner widgeta samo popunjava 100% od nje. */}
      <div className="trziste-widget">
        <div
          className="tradingview-widget-container"
          ref={containerRef}
          style={{ height: '100%', width: '100%' }}
        />
      </div>

      <div className="trziste-napomene">
        {uporedi ? (
          <p>
            Obe linije kreću od 0% na početku izabranog perioda, pa se vidi koja je više porasla.
            {razliciteValute ? ' VWCE se trguje u evrima, ostala tržišta u dolarima.' : ''}
          </p>
        ) : null}
        {prikazanBitcoin ? (
          <p>
            <strong>Bitcoin je izuzetno volatilan:</strong> cena može da padne 50% i više za nekoliko
            meseci.
          </p>
        ) : null}
        <p>
          S&amp;P 500 i Nasdaq 100 prikazani su preko CFD-a koji prate indeks. Prošli prinosi ne garantuju
          buduće. Grafikon:{' '}
          <a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank">
            TradingView
          </a>
        </p>
      </div>
    </div>
  )
}
