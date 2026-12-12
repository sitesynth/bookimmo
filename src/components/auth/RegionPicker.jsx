// The areas an agent covers: picked from a list (districts and cities) or typed. Stored as readable text,
// "Berlin, Mitte (Berlin)", the same way the profile stores a member's districts.
import React, { useEffect, useState } from 'react'
import { apiRequest } from '../../lib/api.js'

const INK = 'rgb(25,26,32)'
const split = (value) => String(value || '').split(',').map((part) => part.trim()).filter(Boolean)
const same = (a, b) => a.toLowerCase() === b.toLowerCase()

export default function RegionPicker({ value, onChange, onBlur, countryCode, baseCity, inputStyle, listStyle, hint, addLabel, removeLabel, placeholder, id }) {
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [homes, setHomes] = useState([])
  const [cities, setCities] = useState([])
  const chosen = split(value)

  useEffect(() => {
    let alive = true
    apiRequest('/api/locations').then((data) => { if (alive) setHomes(data.cities || []) }).catch(() => {})
    return () => { alive = false }
  }, [])

  useEffect(() => {
    let alive = true
    const q = term.trim()
    const timer = setTimeout(() => {
      apiRequest(`/api/reference/cities?countryCode=${encodeURIComponent(countryCode || 'DE')}&limit=8${q ? `&q=${encodeURIComponent(q)}` : ''}`)
        .then((data) => { if (alive) setCities(data.cities || []) }).catch(() => {})
    }, 160)
    return () => { alive = false; clearTimeout(timer) }
  }, [term, countryCode])

  // the base city and its districts come first, then other cities
  const home = countryCode === 'DE' ? homes.find((city) => baseCity && city.name.toLowerCase().startsWith(baseCity.toLowerCase())) : null
  const districts = (home?.districts || []).map((district) => `${district.name} (${home.name})`)
  const needle = term.trim().toLowerCase()
  const options = [...new Set([
    ...(baseCity ? [baseCity] : []),
    ...districts,
    ...cities.map((city) => city.name),
  ])].filter((option) => option.toLowerCase().includes(needle) && !chosen.some((item) => same(item, option))).slice(0, 40)

  function add(entry) {
    const clean = entry.replace(/,/g, ' ').trim()
    if (clean && !chosen.some((item) => same(item, clean))) onChange([...chosen, clean].join(', '))
    setTerm('')
  }

  return (
    <div>
      {chosen.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {chosen.map((entry) => (
            <button key={entry} type="button" aria-label={`${removeLabel}: ${entry}`} onClick={() => onChange(chosen.filter((item) => item !== entry).join(', '))}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 10px 7px 12px', border: 0, borderRadius: 4, background: INK, color: '#fff', fontFamily: '"Lexend", sans-serif', fontSize: 13, cursor: 'pointer' }}>
              {entry}<span aria-hidden="true" style={{ color: 'rgb(255,102,37)', fontSize: 16, lineHeight: 1 }}>×</span>
            </button>
          ))}
        </div>
      ) : null}
      <div style={{ position: 'relative' }}>
        <input
          id={id} type="text" value={term} placeholder={placeholder} autoComplete="off" style={inputStyle}
          onChange={(e) => { setTerm(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => { setOpen(false); onBlur?.() }, 150)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
            if (e.key === 'Enter') { e.preventDefault(); if (term.trim()) add(options[0] || term) }
          }}
        />
        {open && (options.length || needle) ? (
          <div style={listStyle}>
            {options.map((option) => (
              <button key={option} type="button" onMouseDown={(e) => { e.preventDefault(); add(option) }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', border: 0, borderRadius: 4, background: 'transparent', color: INK, fontFamily: '"Lexend", sans-serif', fontSize: 14, cursor: 'pointer' }}>
                {option}
              </button>
            ))}
            {needle && !options.some((option) => same(option, term.trim())) ? (
              <button type="button" onMouseDown={(e) => { e.preventDefault(); add(term) }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', border: 0, borderRadius: 4, background: 'rgba(255,102,37,0.09)', color: INK, fontFamily: '"Lexend", sans-serif', fontSize: 14, cursor: 'pointer' }}>
                {addLabel} “{term.trim()}”
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      <p style={{ margin: '4px 0 0', fontFamily: '"Lexend", sans-serif', fontSize: 13, lineHeight: 1.55, color: 'rgba(25,26,32,0.58)' }}>{hint}</p>
    </div>
  )
}
