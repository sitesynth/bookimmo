import React from 'react'

// Marks a partner exclusive on a listing photo: on book.immo first, before the portals.
export default function ExclusiveBadge({ de = false, style }) {
  return (
    <span
      title={de ? 'Zuerst bei book.immo, vor den Portalen' : 'On book.immo first, before the portals'}
      style={{
        position: 'absolute', top: 14, left: 14, zIndex: 2,
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '6px 11px 6px 7px', borderRadius: 999,
        background: 'linear-gradient(135deg, #ff9a60 0%, #ff6625 50%, #d94d17 100%)',
        boxShadow: '0 4px 10px rgba(138,58,18,0.3)',
        color: '#fff', fontFamily: '"Lexend", sans-serif', fontSize: 12, fontWeight: 700, letterSpacing: '0.02em',
        ...style,
      }}
    >
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <circle cx="10" cy="10" r="10" fill="rgba(255,255,255,0.22)" />
        <path d="M10 4.2l1.7 3.6 3.9.5-2.9 2.7.8 3.9L10 13l-3.5 1.9.8-3.9-2.9-2.7 3.9-.5z" fill="#fff" />
      </svg>
      {de ? 'Exklusiv' : 'Exclusive'}
    </span>
  )
}
