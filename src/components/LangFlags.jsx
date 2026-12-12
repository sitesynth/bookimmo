import React, { useState } from 'react'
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
const ROUND = { display: 'inline-flex', lineHeight: 0, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 0 0 1px rgba(255,255,255,0.3)' }

// Language switch: the current flag opens the choice. The visitor stays on the same page.
export default function LangFlags() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const lang = /^\/de(\/|$)/.test(location.pathname) ? 'de' : 'en'
  const hrefFor = (code) => `${location.pathname.replace(/^\/(de|en|fr|it|nl)(?=\/|$)/, `/${code}`)}${location.search}`

  return (
    <nav aria-label="Language" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={LANGS.find(([code]) => code === lang)[1]} style={{ ...ROUND, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}>
        {FLAGS[lang]}
      </button>
      {open ? LANGS.filter(([code]) => code !== lang).map(([code, label]) => (
        <Link key={code} to={hrefFor(code)} onClick={() => setOpen(false)} aria-label={label} title={label} style={{ ...ROUND, opacity: 0.85 }}>
          {FLAGS[code]}
        </Link>
      )) : null}
    </nav>
  )
}
