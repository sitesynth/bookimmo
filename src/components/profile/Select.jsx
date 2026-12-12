// Dropdown in the design of the site: searchable, keyboard friendly, optionally accepting own text.
import React, { useEffect, useRef, useState } from 'react'
import { ui } from './ui.jsx'

export const flag = (code) => String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)))

export default function Select({ label, value, options, onChange, placeholder = '', search = '', custom = '', shown, style }) {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [at, setAt] = useState(0)
  const box = useRef(null)
  const list = useRef(null)

  const needle = term.trim().toLowerCase()
  const found = options.filter((item) => `${item.label} ${item.hint || ''} ${item.value}`.toLowerCase().includes(needle))
  // own text as a last row, for places that are not in the list
  if (custom && needle && !found.some((item) => item.label.toLowerCase() === needle)) found.push({ value: term.trim(), label: term.trim(), hint: custom })
  const current = options.find((item) => item.value === value)

  useEffect(() => {
    if (!open) return undefined
    const outside = (event) => { if (!box.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: 'nearest' }) }, [at, open])

  const toggle = () => { setTerm(''); setAt(Math.max(0, options.findIndex((item) => item.value === value))); setOpen(!open) }
  const pick = (item) => { onChange(item.value); setOpen(false); box.current?.querySelector('button')?.focus() }
  const keys = (event) => {
    if (event.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() }
    if (event.key === 'ArrowDown') { event.preventDefault(); setAt((n) => Math.min(n + 1, found.length - 1)) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setAt((n) => Math.max(n - 1, 0)) }
    if (event.key === 'Enter' && found[at]) { event.preventDefault(); pick(found[at]) }
  }

  return (
    <div ref={box} style={{ position: 'relative', minWidth: 0 }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={toggle} onKeyDown={open ? keys : undefined}
        style={{ width: '100%', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 14px', borderRadius: ui.radius, border: `1px solid ${open ? ui.ink : ui.line}`, background: '#fff', fontFamily: ui.font, fontSize: 14, color: value ? ui.ink : ui.muted, textAlign: 'left', cursor: 'pointer', ...style }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shown || current?.label || value || placeholder}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={ui.ink} strokeWidth="1.6" aria-hidden="true" style={{ flex: '0 0 auto', transform: open ? 'rotate(180deg)' : 'none' }}><path d="M2 4l4 4 4-4" /></svg>
      </button>
      {open ? (
        <div style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 6px)', left: 0, width: 'max(100%, 250px)', padding: 6, background: '#fff', border: `1px solid ${ui.line}`, borderRadius: 8, boxShadow: '0 18px 48px rgba(25,26,32,0.16)' }}>
          {search ? <input className="pk-input" autoFocus value={term} placeholder={search} aria-label={search} onChange={(e) => { setTerm(e.target.value); setAt(0) }} onKeyDown={keys} style={{ marginBottom: 6, minHeight: 42 }} /> : null}
          <div ref={list} role="listbox" aria-label={label} style={{ maxHeight: 264, overflowY: 'auto', overscrollBehavior: 'contain' }}>
            {found.map((item, index) => (
              <button key={item.value} type="button" role="option" aria-selected={item.value === value} onClick={() => pick(item)} onPointerEnter={() => setAt(index)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px', border: 0, borderRadius: ui.radius, background: item.value === value ? ui.accentSoft : index === at ? ui.cream : 'transparent', fontFamily: ui.font, fontSize: 14, color: item.value === value ? ui.accentText : ui.ink, fontWeight: item.value === value ? 600 : 400, textAlign: 'left', cursor: 'pointer' }}>
                <span>{item.label}</span>
                {item.hint ? <span style={{ fontSize: 12, color: ui.muted }}>{item.hint}</span> : null}
              </button>
            ))}
            {!found.length ? <p style={{ margin: 0, padding: 10, fontSize: 13, color: ui.muted }}>—</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
