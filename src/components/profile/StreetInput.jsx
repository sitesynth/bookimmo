// Address field with street suggestions; the house number is typed after picking a street.
import React, { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../../lib/api.js'
import { ui } from './ui.jsx'

export default function StreetInput({ label, value, onChange, city, country }) {
  const [open, setOpen] = useState(false)
  const [streets, setStreets] = useState([])
  const [at, setAt] = useState(0)
  const input = useRef(null)

  // suggestions follow the street name only, not the house number typed after it
  const term = value.replace(/\s+\d+\s*[a-zA-Z]?$/, '').trim()

  useEffect(() => {
    if (!open || term.length < 3) { setStreets([]); return undefined }
    let alive = true
    const timer = setTimeout(() => {
      apiRequest(`/api/streets?q=${encodeURIComponent(term)}&city=${encodeURIComponent(city || '')}&country=${country || 'DE'}`)
        .then((data) => { if (alive) { setStreets(data.streets || []); setAt(0) } })
        .catch(() => {})
    }, 300)
    return () => { alive = false; clearTimeout(timer) }
  }, [open, term, city, country])

  // nothing left to suggest once a full street name is followed by a house number
  const done = streets.some((item) => item.street === term) && (value !== term || streets.length === 1)
  const shown = open && streets.length > 0 && !done
  const pick = (item) => { onChange(`${item.street} `); setOpen(false); input.current?.focus() }
  const keys = (event) => {
    if (!shown) return
    if (event.key === 'Escape') setOpen(false)
    if (event.key === 'ArrowDown') { event.preventDefault(); setAt((n) => Math.min(n + 1, streets.length - 1)) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setAt((n) => Math.max(n - 1, 0)) }
    if (event.key === 'Enter') { event.preventDefault(); pick(streets[at]) }
  }

  return (
    <div style={{ position: 'relative' }}>
      <input ref={input} className="pk-input" role="combobox" aria-expanded={shown} aria-label={label} autoComplete="off" value={value}
        onChange={(event) => { onChange(event.target.value); setOpen(true) }} onBlur={() => setOpen(false)} onKeyDown={keys} />
      {shown ? (
        <div role="listbox" aria-label={label} style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 6px)', left: 0, right: 0, padding: 6, maxHeight: 280, overflowY: 'auto', background: '#fff', border: `1px solid ${ui.line}`, borderRadius: 8, boxShadow: '0 18px 48px rgba(25,26,32,0.16)' }}>
          {streets.map((item, index) => (
            // mousedown keeps the focus in the field, so the list is still there when the click lands
            <button key={`${item.street}-${item.hint}`} type="button" role="option" aria-selected={index === at} onMouseDown={(event) => event.preventDefault()} onClick={() => pick(item)} onPointerEnter={() => setAt(index)}
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 10, padding: 10, border: 0, borderRadius: ui.radius, background: index === at ? ui.cream : 'transparent', fontFamily: ui.font, fontSize: 14, color: ui.ink, textAlign: 'left', cursor: 'pointer' }}>
              <span>{item.street}</span>
              <span style={{ fontSize: 12, color: ui.muted }}>{item.hint}</span>
            </button>
          ))}
          <p style={{ margin: 0, padding: '6px 10px 2px', fontSize: 11, color: ui.muted }}>© OpenStreetMap</p>
        </div>
      ) : null}
    </div>
  )
}
