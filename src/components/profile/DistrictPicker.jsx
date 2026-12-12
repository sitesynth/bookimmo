import React, { useEffect, useState } from 'react'
import { apiRequest } from '../../lib/api.js'
import { ui } from './ui.jsx'

// Stored as readable text: "Mitte (Berlin), Winterhude (Hamburg), Köln" (a bare city = anywhere in it).
const split = (value) => String(value || '').split(',').map((part) => part.trim()).filter(Boolean)

export default function DistrictPicker({ value, onChange, lang }) {
  const de = lang === 'de'
  const [cities, setCities] = useState(null)
  const [active, setActive] = useState('')
  const [term, setTerm] = useState('')
  const [all, setAll] = useState(false)
  const chosen = split(value)

  useEffect(() => {
    let alive = true
    apiRequest('/api/locations').then((data) => { if (alive) setCities(data.cities || []) }).catch(() => { if (alive) setCities([]) })
    return () => { alive = false }
  }, [])

  const city = cities?.find((item) => item.name === active) || cities?.[0]
  const toggle = (entry) => {
    let next = chosen.includes(entry) ? chosen.filter((item) => item !== entry) : [...chosen, entry]
    // "anywhere in the city" and single districts of it exclude each other
    if (!chosen.includes(entry) && city) {
      next = entry === city.name
        ? next.filter((item) => !item.endsWith(`(${city.name})`))
        : next.filter((item) => item !== city.name)
    }
    onChange(next.join(', '))
  }

  const found = (city?.districts || []).filter((item) => item.name.toLowerCase().includes(term.trim().toLowerCase()))
  const visible = all || term ? found : found.slice(0, 16)
  const marked = (name) => chosen.filter((item) => item === name || item.endsWith(`(${name})`)).length

  return (
    <div>
      {chosen.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
          {chosen.map((entry) => (
            <button key={entry} type="button" onClick={() => onChange(chosen.filter((item) => item !== entry).join(', '))} aria-label={`${entry} ${de ? 'entfernen' : 'remove'}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 10px 7px 12px', border: 0, borderRadius: ui.radius, background: ui.ink, fontSize: 12 }}>
              <span style={{ color: '#fff' }}>{entry}</span><span aria-hidden="true" style={{ color: ui.accent, fontSize: 15 }}>×</span>
            </button>
          ))}
        </div>
      ) : null}

      {cities === null ? <p style={{ fontSize: 13, color: ui.muted }}>…</p> : null}
      {cities && !cities.length ? (
        <input className="pk-input" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : null}

      {city ? (
        <>
          <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, borderBottom: `1px solid ${ui.line}` }}>
            {cities.map((item) => {
              const on = item.name === city.name
              return (
                <button key={item.name} type="button" role="tab" aria-selected={on} onClick={() => { setActive(item.name); setTerm(''); setAll(false) }}
                  style={{ border: 0, borderBottom: `3px solid ${on ? ui.accent : 'transparent'}`, background: 'transparent', padding: '10px 10px', fontSize: 14, fontWeight: on ? 600 : 400 }}>
                  {item.name}{marked(item.name) ? <span style={{ marginLeft: 6, padding: '1px 7px', borderRadius: 999, background: ui.accentSoft, color: ui.accentText, fontSize: 11 }}>{marked(item.name)}</span> : null}
                </button>
              )
            })}
          </div>
          <input className="pk-input" value={term} onChange={(e) => setTerm(e.target.value)} placeholder={de ? `Viertel in ${city.name} suchen` : `Search districts in ${city.name}`} style={{ margin: '12px 0' }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {!term ? <button type="button" className="pk-chip" aria-pressed={chosen.includes(city.name)} onClick={() => toggle(city.name)}>{de ? 'Ganze Stadt' : 'Anywhere in the city'}</button> : null}
            {visible.map((item) => {
              const entry = `${item.name} (${city.name})`
              return (
                <button key={item.name} type="button" className="pk-chip" aria-pressed={chosen.includes(entry)} onClick={() => toggle(entry)} title={de ? `${item.count} Wohnungen` : `${item.count} homes`}>
                  {item.name} <small>{item.count}</small>
                </button>
              )
            })}
            {!visible.length ? <p style={{ fontSize: 13, color: ui.muted }}>{de ? 'Nichts gefunden' : 'Nothing found'}</p> : null}
          </div>
          {!term && found.length > 16 ? (
            <button type="button" onClick={() => setAll(!all)} style={{ marginTop: 12, border: 0, background: 'transparent', padding: 0, fontSize: 13, textDecoration: 'underline' }}>
              {all ? (de ? 'Weniger anzeigen' : 'Show fewer') : (de ? `Alle ${found.length} Viertel` : `All ${found.length} districts`)}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
