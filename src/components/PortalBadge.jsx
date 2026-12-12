import React from 'react'

// Small line drawing above the auth title: a member with a home key, or an agent with a briefcase.
const INK = 'rgb(25,26,32)'
const ORANGE = 'rgb(255,102,37)'
const SOFT = 'rgb(255,214,194)'

export default function PortalBadge({ portal = 'client' }) {
  const agent = portal === 'agent'
  return (
    <>
    <style>{`.portal-badge + h4 { margin-top: 0 !important; }`}</style>
    <span className="portal-badge" style={{ display: 'flex', width: 64, height: 64, borderRadius: 16, background: 'rgb(255,248,244)', border: '1px solid rgba(255,102,37,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="15" r="7" fill={SOFT} />
        <path d="M7 40c1-8 6-12 13-12s12 4 13 12" fill="#fff" />
        {agent ? (
          <>
            <path d="M17 28l3 5 3-5" />
            <path d="M20 33v6" />
            <rect x="29" y="29" width="15" height="11" rx="2" fill={ORANGE} />
            <path d="M33 29v-2.5h7V29M29 34h15" />
          </>
        ) : (
          <>
            <circle cx="37" cy="30" r="5" fill={ORANGE} />
            <circle cx="37" cy="30" r="1.6" fill="#fff" stroke="none" />
            <path d="M37 35v7M37 39h3" />
          </>
        )}
      </svg>
    </span>
    </>
  )
}
