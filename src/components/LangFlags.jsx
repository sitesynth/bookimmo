import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const FLAGS = {
  de: (
    <svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true">
      <rect width="24" height="5.34" fill="#000" />
      <rect y="5.33" width="24" height="5.34" fill="#dd0000" />
      <rect y="10.66" width="24" height="5.34" fill="#ffce00" />
    </svg>
  ),
  en: (
    <svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M12 0V16M0 8H24" stroke="#fff" strokeWidth="5.4" />
      <path d="M12 0V16M0 8H24" stroke="#c8102e" strokeWidth="3.2" />
    </svg>
  ),
}

// Two-flag language switch that keeps the visitor on the current page.
export default function LangFlags() {
  const location = useLocation()
  const lang = /^\/(de|en|fr|it|nl)(\/|$)/.exec(location.pathname)?.[1] || 'en'

  return (
    <nav aria-label="Language" style={{ display: 'flex', gap: 16, padding: 4 }}>
      {[['de', 'Deutsch'], ['en', 'English']].map(([code, label]) => (
        <Link
          key={code}
          to={`${location.pathname.replace(/^\/(de|en|fr|it|nl)(?=\/|$)/, `/${code}`)}${location.search}`}
          aria-label={label}
          title={label}
          aria-current={lang === code ? 'true' : undefined}
          style={{ display: 'inline-flex', lineHeight: 0, borderRadius: 3, overflow: 'hidden', outline: lang === code ? '2px solid rgb(255,102,37)' : '1px solid rgba(255,255,255,0.25)', outlineOffset: lang === code ? 2 : 0 }}
        >
          {FLAGS[code]}
        </Link>
      ))}
    </nav>
  )
}
