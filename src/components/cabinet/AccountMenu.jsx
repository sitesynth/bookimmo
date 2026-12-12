import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AccountSettingsModal from './AccountSettingsModal.jsx'
import NotificationBell from '../messages/NotificationBell.jsx'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'

const COPY = {
  en: { menu: 'Account menu', profile: 'My profile', applications: 'Applications', favorites: 'Favorites', settings: 'Settings', support: 'Get support', signOut: 'Sign out' },
  de: { menu: 'Kontomenü', profile: 'Mein Profil', applications: 'Bewerbungen', favorites: 'Favoriten', settings: 'Einstellungen', support: 'Hilfe', signOut: 'Abmelden' },
}

const ICONS = {
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></>,
  applications: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  favorites: <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.600-7 10-7 10z" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.100 2.100M16.3 16.3l2.100 2.100M18.4 5.6l-2.100 2.100M7.7 16.3l-2.100 2.100" /></>,
  support: <><path d="M4 17v-5a8 8 0 0116 0v5" /><path d="M20 18a2 2 0 01-2 2h-1v-6h3zM4 18a2 2 0 002 2h1v-6H4z" /></>,
  signOut: <path d="M14 8V5H5v14h9v-3M10 12h10M17 9l3 3-3 3" />,
}

const Icon = ({ name }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
)

const Avatar = ({ initial, size }) => (
  <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: size, height: size, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #ff9a60 0%, #ff6625 55%, #d94d17 100%)', color: '#fff', fontFamily: FONT, fontSize: size * 0.42, fontWeight: 600 }}>{initial}</span>
)

const item = { display: 'flex', alignItems: 'center', gap: 10, width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: 'none', background: 'none', textAlign: 'left', textDecoration: 'none', fontFamily: FONT, fontSize: 14, color: INK, cursor: 'pointer' }

export default function AccountMenu({ lang, email, name, onSignOut }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState(false)
  const ref = useRef(null)
  const { pathname } = useLocation()
  const initial = String(name || email || '?').trim().charAt(0).toUpperCase()
  const closeSettings = useCallback(() => setSettings(false), [])

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => { if (!ref.current?.contains(event.target)) setOpen(false) }
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    // one capsule: the bell on the left, the account menu on the right
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, padding: 4, borderRadius: 999, border: '1px solid rgba(25,26,32,0.1)', background: '#fff' }}>
    <NotificationBell lang={lang === 'de' ? 'de' : 'en'} />
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <style>{`.acc-item:hover { background: rgb(248,246,241) !important; }`}</style>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu" aria-label={t.menu}
        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px 0 0', borderRadius: 999, border: 'none', background: 'none', color: INK, cursor: 'pointer' }}>
        <Avatar initial={initial} size={40} />
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d={open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} /></svg>
      </button>

      {open ? (
        <div role="menu" style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 200, width: 250, background: '#fff', border: '1px solid rgba(25,26,32,0.08)', borderRadius: 14, boxShadow: '0 16px 40px rgba(25,26,32,0.14)', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 14, borderBottom: '1px solid rgba(25,26,32,0.08)' }}>
            <Avatar initial={initial} size={40} />
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontFamily: FONT, fontSize: 13, fontWeight: 600, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name || String(email || '').split('@')[0]}</p>
              <p style={{ margin: '2px 0 0', fontFamily: FONT, fontSize: 12, color: 'rgba(25,26,32,0.55)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</p>
            </div>
          </div>
          <div style={{ padding: 6 }}>
            {[['profile', 'account'], ['applications', 'applications'], ['favorites', 'Bookmark']].map(([key, path]) => (
              <Link key={key} role="menuitem" className="acc-item" to={`/${lang}/${path}`} onClick={() => setOpen(false)} style={item}><Icon name={key} />{t[key]}</Link>
            ))}
            <button type="button" role="menuitem" className="acc-item" onClick={() => { setOpen(false); setSettings(true) }} style={item}><Icon name="settings" />{t.settings}</button>
            <a role="menuitem" className="acc-item" href="mailto:hello@book.immo" style={item}><Icon name="support" />{t.support}</a>
          </div>
          <div style={{ padding: 6, borderTop: '1px solid rgba(25,26,32,0.08)' }}>
            <button type="button" role="menuitem" className="acc-item" onClick={onSignOut} style={item}><Icon name="signOut" />{t.signOut}</button>
          </div>
        </div>
      ) : null}

      {settings ? (
        <AccountSettingsModal lang={lang} email={email} onClose={closeSettings} onDeleted={() => { setSettings(false); onSignOut() }} />
      ) : null}
    </div>
    </div>
  )
}
