// Tokens and controls of the application package. Semantic names, one place to change them.
import React, { useState } from 'react'

export const ui = {
  font: '"Lexend", sans-serif',
  ink: 'rgb(25,26,32)',
  muted: 'rgba(25,26,32,0.62)',
  line: 'rgba(25,26,32,0.12)',
  accent: 'rgb(255,102,37)',
  accentText: 'rgb(178,62,10)',
  accentSoft: 'rgba(255,102,37,0.1)',
  cream: 'rgb(248,246,241)',
  ok: '#1f7a44',
  radius: 4,
  cardRadius: 16,
}

export const CSS = `
.pk, .pk button, .pk input, .pk textarea { font-family: ${ui.font}; color: ${ui.ink}; }
.pk p, .pk h4 { margin: 0; }
.pk button { cursor: pointer; transition: border-color .15s, background-color .15s, color .15s, transform .15s; }
.pk button:disabled { cursor: default; opacity: .45; }
.pk button:focus-visible, .pk input:focus-visible, .pk textarea:focus-visible { outline: 2px solid ${ui.accent}; outline-offset: 2px; }
.pk-input { width: 100%; min-height: 48px; padding: 12px 14px; border-radius: ${ui.radius}px; border: 1px solid ${ui.line}; background: #fff; font-size: 14px; }
.pk textarea.pk-input { line-height: 1.6; resize: vertical; }
.pk-chip { min-height: 40px; padding: 8px 14px; border-radius: ${ui.radius}px; border: 1px solid ${ui.line}; background: #fff; font-size: 13px; display: inline-flex; align-items: center; gap: 8px; }
.pk-chip:hover:not(:disabled) { border-color: ${ui.ink}; }
.pk-chip[aria-pressed="true"] { border-color: ${ui.accent}; background: ${ui.accentSoft}; color: ${ui.accentText}; font-weight: 600; }
.pk-chip small { color: ${ui.muted}; font-size: 11px; font-weight: 400; }
.pk-primary { min-height: 46px; padding: 12px 24px; border-radius: ${ui.radius}px; border: 1px solid ${ui.ink}; background: ${ui.ink}; font-size: 13px; font-weight: 600; }
.pk .pk-primary { color: #fff; }
.pk-ghost { min-height: 46px; padding: 12px 20px; border-radius: ${ui.radius}px; border: 1px solid ${ui.line}; background: #fff; font-size: 13px; font-weight: 600; }
.pk-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.pk-step { display: flex; align-items: center; gap: 10px; min-height: 60px; padding: 10px 12px; border: 0; border-bottom: 3px solid ${ui.line}; background: transparent; text-align: left; font-size: 13px; font-weight: 600; min-width: 0; }
.pk-step[aria-current="step"] { border-color: ${ui.accent}; }
.pk-num { flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: ${ui.cream}; font-size: 13px; }
.pk-step[aria-current="step"] .pk-num { background: ${ui.accent}; color: #fff; }
.pk-block { border: 1px solid rgba(25,26,32,.08); border-radius: ${ui.cardRadius}px; padding: 20px; background: ${ui.cream}; min-width: 0; }
.pk-two { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: 14px; }
.pk-range { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 3px; margin: 0; }
.pk-range::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; border-radius: 50%; background: #fff; border: 7px solid ${ui.accent}; box-shadow: 0 2px 8px rgba(25,26,32,.25); cursor: grab; }
.pk-range::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 7px solid ${ui.accent}; cursor: grab; }
.pk-cities-box { container-type: inline-size; }
.pk-cities { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 6px; }
.pk .pk-city { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; padding: 12px 4px 10px; border-radius: ${ui.radius}px; border: 1px solid ${ui.line}; background: #fff; font-size: 13px; font-weight: 500; }
.pk .pk-city[aria-selected="true"] { border-color: ${ui.accent}; box-shadow: inset 0 -3px 0 ${ui.accent}; font-weight: 700; }
.pk .pk-city b { position: absolute; top: 6px; right: 6px; min-width: 20px; padding: 1px 6px; border-radius: 999px; background: ${ui.accent}; color: #fff; font-size: 11px; }
@container (max-width: 520px) {
  .pk-cities { grid-auto-flow: row; }
  .pk .pk-city { flex-direction: row; gap: 14px; padding: 8px 14px; font-size: 15px; text-align: left; }
  .pk .pk-city b { position: static; margin-left: auto; }
  .pk .pk-city svg { width: 52px; height: 42px; flex-shrink: 0; }
  .pk .pk-city[aria-selected="true"] { box-shadow: inset 3px 0 0 ${ui.accent}; }
}
@media (max-width: 760px) {
  .pk-two { grid-template-columns: minmax(0,1fr); }
  .pk-step { flex-direction: column; justify-content: center; gap: 6px; text-align: center; font-size: 11px; padding: 8px 2px; }
  .pk-block { padding: 16px; }
}
`

const ICONS = {
  calendar: <><rect x="3.5" y="5" width="17" height="15.500" rx="2.500" /><path d="M3.500 10h17M8 3v4M16 3v4" /></>,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="2.500" /><path d="M16 12.500h2M3 9h18" /></>,
  home: <path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z" />,
  pin: <><path d="M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0113 0c0 5.400-6.500 11-6.500 11z" /><circle cx="12" cy="10" r="2.200" /></>,
  paw: <><circle cx="7" cy="9" r="1.800" /><circle cx="12" cy="6.500" r="1.800" /><circle cx="17" cy="9" r="1.800" /><path d="M8 17c0-2.500 2-4.500 4-4.500s4 2 4 4.500c0 2.500-2.500 2-4 2s-4 .5-4-2z" /></>,
  people: <><circle cx="9" cy="8.500" r="3" /><path d="M3.500 19c.5-3.200 2.700-5 5.500-5s5 1.800 5.500 5M15.500 6a3 3 0 010 5.500M17 14.300c2 .6 3.200 2.200 3.500 4.700" /></>,
  shield: <><path d="M12 3l7 3v5.500c0 4.500-3 7.800-7 9.500-4-1.700-7-5-7-9.500V6z" /><path d="M9 12l2.200 2.200L15.500 10" /></>,
  euro: <path d="M17 6.500A6.500 6.500 0 007 12a6.500 6.500 0 0010 5.500M4 10.500h9M4 13.500h8" />,
  id: <><rect x="3" y="5" width="18" height="14" rx="2.500" /><circle cx="8.500" cy="11" r="2" /><path d="M5.800 16c.5-1.600 1.500-2.400 2.700-2.400s2.200.8 2.700 2.400M14 10h4M14 14h4" /></>,
  receipt: <path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  letter: <><rect x="3" y="5.500" width="18" height="13" rx="2.500" /><path d="M3.500 7l8.500 6 8.500-6" /></>,
  upload: <path d="M12 16V5m0 0l-4 4m4-4l4 4M5 16v3h14v-3" />,
  check: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  download: <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />,
  trash: <path d="M5 7h14M10 7V4.500h4V7m-7 0l1 13h8l1-13" />,
}

export function Icon({ name, size = 18, color = ui.accent }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: '0 0 auto' }}>{ICONS[name]}</svg>
}

export function Heading({ icon, children, aside }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
      <Icon name={icon} />
      <h4 style={{ fontSize: 15, fontWeight: 600 }}>{children}</h4>
      {aside ? <span style={{ marginLeft: 'auto', fontSize: 12, color: ui.muted }}>{aside}</span> : null}
    </div>
  )
}

export function Label({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <span style={{ fontSize: 13, color: ui.muted }}>{label}</span>
      {children}
    </label>
  )
}

export function Chips({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ fontSize: 13, color: ui.muted }}>{label}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {options.map(([key, text]) => (
          <button key={key} type="button" className="pk-chip" aria-pressed={String(value) === key} onClick={() => onChange(key)}>{text}</button>
        ))}
      </div>
    </div>
  )
}

export function Stepper({ label, value, min, max, onChange }) {
  const n = Number(value) || 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 48 }}>
      <span style={{ fontSize: 14 }}>{label}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <button type="button" className="pk-chip" aria-label={`${label} −`} disabled={n <= min} onClick={() => onChange(String(n - 1))} style={{ width: 40, justifyContent: 'center', padding: 0, fontSize: 18 }}>−</button>
        <b aria-live="polite" style={{ minWidth: 32, textAlign: 'center', fontSize: 18 }}>{n}{n === max ? '+' : ''}</b>
        <button type="button" className="pk-chip" aria-label={`${label} +`} disabled={n >= max} onClick={() => onChange(String(n + 1))} style={{ width: 40, justifyContent: 'center', padding: 0, fontSize: 18 }}>+</button>
      </span>
    </div>
  )
}

export function Budget({ value, onChange, lang, hint }) {
  const min = 300
  const max = 6000
  const n = Number(value) || 0
  const fill = Math.max(0, Math.min(100, ((n - min) / (max - min)) * 100))
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <input inputMode="numeric" aria-label="EUR" value={value || ''} placeholder="0" onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
          style={{ border: 0, background: 'transparent', fontSize: 36, fontWeight: 700, width: `${Math.max(2, String(value || '0').length) + 0.5}ch`, padding: 0 }} />
        <span style={{ fontSize: 22, fontWeight: 600 }}>€</span>
        <span style={{ fontSize: 13, color: ui.muted }}>{hint}</span>
      </div>
      <input type="range" className="pk-range" min={min} max={max} step="50" value={n || min} onChange={(e) => onChange(e.target.value)} aria-label="Budget"
        style={{ marginTop: 14, background: `linear-gradient(90deg, ${ui.accent} ${fill}%, rgba(25,26,32,0.12) ${fill}%)` }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
        {[1000, 1500, 2000, 3000].map((step) => (
          <button key={step} type="button" className="pk-chip" aria-pressed={n === step} onClick={() => onChange(String(step))}>{step.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')} €</button>
        ))}
      </div>
    </div>
  )
}

const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export function MoveInDate({ value, onChange, lang }) {
  const locale = lang === 'de' ? 'de-DE' : 'en-GB'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : null
  const [month, setMonth] = useState(null)
  const shown = month || new Date((picked || today).getFullYear(), (picked || today).getMonth(), 1)
  const move = (by) => setMonth(new Date(shown.getFullYear(), shown.getMonth() + by, 1))
  const lead = (shown.getDay() + 6) % 7 // the week starts on Monday
  const days = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate()

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button type="button" className="pk-chip" aria-pressed={value === 'ASAP'} onClick={() => onChange('ASAP')}>{lang === 'de' ? 'So bald wie möglich' : 'As soon as possible'}</button>
        {picked ? <b style={{ fontSize: 14 }}>{picked.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}</b> : null}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '14px 0 8px' }}>
        <button type="button" className="pk-chip" aria-label="‹" onClick={() => move(-1)} disabled={shown <= new Date(today.getFullYear(), today.getMonth(), 1)} style={{ width: 40, padding: 0, justifyContent: 'center' }}>‹</button>
        <b style={{ fontSize: 14, textTransform: 'capitalize' }}>{shown.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</b>
        <button type="button" className="pk-chip" aria-label="›" onClick={() => move(1)} style={{ width: 40, padding: 0, justifyContent: 'center' }}>›</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center' }}>
        {Array.from({ length: 7 }, (_, i) => <span key={`h${i}`} style={{ fontSize: 11, color: ui.muted }}>{new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'short' })}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(shown.getFullYear(), shown.getMonth(), i + 1)
          const on = picked && iso(date) === value
          return (
            <button key={i} type="button" disabled={date < today} aria-pressed={Boolean(on)} onClick={() => onChange(iso(date))}
              style={{ height: 34, border: 0, borderRadius: ui.radius, background: on ? ui.accent : '#fff', color: on ? '#fff' : ui.ink, fontSize: 13, fontWeight: on ? 700 : 400 }}>{i + 1}</button>
          )
        })}
      </div>
    </div>
  )
}
