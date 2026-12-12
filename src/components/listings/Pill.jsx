// Small fact about a flat, with its icon. Used on search and cabinet cards.
import React from 'react'

const PILL_ICONS = {
  time: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  rooms: <><path d="M3 18v-7.5h14a4 4 0 014 4V18M3 18h18M3 6v12" /><path d="M7 10.5V9h5v1.5" /></>,
  area: <><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" /></>,
  district: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.2" /></>,
}

export default function Pill({ icon, children }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, maxWidth: '100%', borderRadius: 999, padding: '6px 11px 6px 9px', border: '1px solid rgba(25,26,32,0.1)', backgroundColor: '#fff', color: 'rgb(25,26,32)', fontFamily: '"Lexend", sans-serif', fontSize: 12, whiteSpace: 'nowrap' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgb(255,102,37)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>{PILL_ICONS[icon]}</svg>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{children}</span>
    </span>
  )
}
