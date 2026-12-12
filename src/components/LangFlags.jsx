import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const FLAGS = {
  de: (
    <svg viewBox="0 0 24 16" width="28" height="28" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="24" height="5.34" fill="#000" />
      <rect y="5.33" width="24" height="5.34" fill="#dd0000" />
      <rect y="10.66" width="24" height="5.34" fill="#ffce00" />
    </svg>
  ),
  en: (
    <svg viewBox="0 0 24 16" width="28" height="28" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M12 0V16M0 8H24" stroke="#fff" strokeWidth="5.4" />
      <path d="M12 0V16M0 8H24" stroke="#c8102e" strokeWidth="3.2" />
    </svg>
  ),
}

const LANGS = [['de', 'Deutsch'], ['en', 'English']]
const ROUND = { display: 'inline-flex', lineHeight: 0, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 0 0 1px rgba(25,26,32,0.18)' }

// Language switch: both flags are visible, the current one is ringed. The visitor stays on the same page.
export default function LangFlags() {
  const location = useLocation()
  const lang = /^\/de(\/|$)/.test(location.pathname) ? 'de' : 'en'
  const hrefFor = (code) => `${location.pathname.replace(/^\/(de|en|fr|it|nl)(?=\/|$)/, `/${code}`)}${location.search}`

  return (
    <nav aria-label="Language" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {LANGS.map(([code, label]) => (
        <Link key={code} to={hrefFor(code)} aria-label={label} title={label} aria-current={lang === code ? 'true' : undefined} style={{ ...ROUND, ...(lang === code ? { boxShadow: '0 0 0 2px #fff, 0 0 0 4px rgb(255,102,37)' } : null) }}>
          {FLAGS[code]}
        </Link>
      ))}
    </nav>
  )
}
