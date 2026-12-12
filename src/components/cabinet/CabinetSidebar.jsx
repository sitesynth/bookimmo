import React from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import BookImmoLogo from '../BookImmoLogo.jsx'
import { useInbox } from '../../hooks/useInbox.js'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

const ICONS = {
  dashboard: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  applications: <><path d="M6 3.5h8l4 4V20a.5.5 0 01-.5.5h-11A.5.5 0 016 20V3.5z" /><path d="M14 3.5V8h4M9 12.5h6M9 16h6" /></>,
  favorites: <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.6 4.2 4.2 0 0119.5 10c0 5.4-7.5 10-7.5 10z" />,
  messages: <><path d="M4 5.5h16v11H10l-4.5 3.5v-3.5H4z" /><path d="M8 9.5h8M8 12.5h5" /></>,
  profile: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.6-3.7 3.7-5.8 7.5-5.8s6.9 2.1 7.5 5.8" /></>,
}

const COPY = {
  en: { tag: 'Client cabinet', dashboard: 'Dashboard', search: 'Search', applications: 'Applications', favorites: 'Favorites', messages: 'Messages', profile: 'Profile',
    signedAs: 'Signed in as', signOut: 'Sign out', hint: 'Sign in to save favorites, complete your profile and track applications.', logIn: 'Log in', signUp: 'Sign up' },
  de: { tag: 'Kundenbereich', dashboard: 'Übersicht', search: 'Suche', applications: 'Bewerbungen', favorites: 'Favoriten', messages: 'Nachrichten', profile: 'Profil',
    signedAs: 'Angemeldet als', signOut: 'Abmelden', hint: 'Melde dich an, um Favoriten zu speichern, dein Profil zu vervollständigen und Bewerbungen zu verfolgen.', logIn: 'Anmelden', signUp: 'Registrieren' },
}

const WRAP = {
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
  minWidth: 240,
  maxWidth: 240,
  padding: 20,
  borderRadius: 24,
  background: 'linear-gradient(180deg, #ffffff 0%, #f5f1ea 100%)',
  border: '1px solid rgba(25,26,32,0.08)',
  boxShadow: '0 24px 60px rgba(25,26,32,0.08)',
  // stays in view while the page scrolls; its column ends where the footer begins
  position: 'sticky',
  top: 24,
  maxHeight: 'calc(100vh - 48px)',
  overflowY: 'auto',
  boxSizing: 'border-box',
}

const BRAND = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 0,
  paddingTop: 4,
  paddingBottom: 18,
  borderBottom: '1px solid rgba(25,26,32,0.08)',
}

const NAV = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
}

const FOOT = {
  marginTop: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  paddingTop: 16,
  borderTop: '1px solid rgba(25,26,32,0.08)',
}

export default function CabinetSidebar({ isAuthenticated, userEmail, onSignOut, account }) {
  const location = useLocation()
  const lang = readLang(location.pathname)
  const t = COPY[lang] || COPY.en
  const { unread } = useInbox(isAuthenticated)
  const navItems = [
    { to: `/${lang}/dashboard-home`, label: t.dashboard, icon: 'dashboard' },
    { to: `/${lang}/search`, label: t.search, icon: 'search' },
    { to: `/${lang}/applications`, label: t.applications, icon: 'applications' },
    { to: `/${lang}/Bookmark`, label: t.favorites, icon: 'favorites' },
    { to: `/${lang}/messages`, label: t.messages, icon: 'messages', count: unread },
    { to: `/${lang}/account`, label: t.profile, icon: 'profile' },
  ]

  return (
    <aside className="cab-side" style={WRAP}>
      <style>{`
        @media (max-width: 900px) {
          .cab-side { position: static !important; max-height: none !important; overflow: visible !important; min-width: 0 !important; max-width: none !important; width: 100%; box-sizing: border-box; padding: 14px 16px !important; gap: 14px !important; border-radius: 16px !important; display: grid !important; grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
          .cab-head { padding-top: 8px !important; }
          .cab-side .cab-brand { grid-column: 1; grid-row: 1; padding: 0 !important; border-bottom: none !important; }
          .cab-side .cab-brand svg { height: 26px; width: auto; }
          .cab-side .cab-foot { grid-column: 2; grid-row: 1; margin: 0 !important; padding: 0 !important; border-top: none !important; flex-direction: row !important; align-items: center; }
          .cab-side .cab-foot-hint, .cab-side .cab-foot-user, .cab-side .cab-label { display: none !important; }
          .cab-side .cab-ico { display: block !important; }
          .cab-side .cab-signout { display: none !important; }
          .cab-side .cab-foot > div:not(.cab-foot-user) { gap: 8px !important; flex-direction: row !important; }
          .cab-side .cab-foot > div > a { width: 44px; height: 44px; padding: 0 !important; flex: 0 0 44px !important; display: flex; align-items: center; justify-content: center; }
          .cab-side .cab-nav { grid-column: 1 / -1; grid-row: 2; flex-direction: row !important; justify-content: space-between; gap: 4px !important; padding-top: 12px; border-top: 1px solid rgba(25,26,32,0.08); }
          .cab-side .cab-nav a { flex: 1 1 0; justify-content: center; height: 44px; padding: 0 !important; }
        }
      `}</style>
      <div className="cab-brand" style={BRAND}>
        <Link to={`/${lang}`} aria-label="BookImmo" style={{ display: 'inline-block', lineHeight: 0 }}>
          <BookImmoLogo height={32} />
        </Link>
      </div>

      <nav className="cab-nav" style={NAV}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            aria-label={item.label}
            title={item.label}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '11px 14px',
              borderRadius: 8,
              textDecoration: 'none',
              background: isActive ? 'rgb(25,26,32)' : 'transparent',
              color: isActive ? 'rgb(245,245,245)' : 'rgb(25,26,32)',
              transition: 'background-color 0.2s ease, color 0.2s ease',
            })}
          >
            {({ isActive }) => (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: isActive ? 'rgb(255,102,37)' : 'rgba(25,26,32,0.55)' }}>
                  {ICONS[item.icon]}
                </svg>
                <span className="cab-label" style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 500 }}>
                  {item.label}
                </span>
                {item.count ? <span className="cab-label" style={{ marginLeft: 'auto', minWidth: 20, height: 20, padding: '0 6px', boxSizing: 'border-box', borderRadius: 999, background: 'rgb(255,102,37)', color: '#fff', fontFamily: '"Lexend", sans-serif', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{item.count}</span> : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="cab-foot" style={FOOT}>
        {isAuthenticated ? (
          <>
            <div className="cab-foot-user">
              <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.48)' }}>
                {t.signedAs}
              </p>
              <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600, color: 'rgb(25,26,32)' }}>
                {userEmail || 'User'}
              </p>
            </div>
            {account}
            <button
              type="button"
              className="cab-signout"
              onClick={onSignOut}
              aria-label={t.signOut}
              title={t.signOut}
              style={{
                border: '1px solid rgba(25,26,32,0.12)',
                borderRadius: 4,
                padding: '10px 12px',
                backgroundColor: 'white',
                color: 'rgb(25,26,32)',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <svg className="cab-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'none' }}><path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 16l-4-4 4-4M6 12h10" /></svg>
              <span className="cab-label">{t.signOut}</span>
            </button>
          </>
        ) : (
          <>
            <p className="cab-foot-hint" style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.68)' }}>
              {t.hint}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <NavLink
                to={`/${lang}/log-in`}
                aria-label={t.logIn}
                title={t.logIn}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  textDecoration: 'none',
                  borderRadius: 4,
                  padding: '12px 22px',
                  border: '1px solid rgba(25,26,32,0.16)',
                  backgroundColor: 'transparent',
                  color: 'rgb(25,26,32)',
                  fontFamily: '"Lexend", sans-serif',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <svg className="cab-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'none' }}><path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 8l4 4-4 4M14 12H4" /></svg>
                <span className="cab-label">{t.logIn}</span>
              </NavLink>
              <NavLink
                to={`/${lang}/sign-up`}
                aria-label={t.signUp}
                title={t.signUp}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  textDecoration: 'none',
                  borderRadius: 4,
                  padding: '12px 22px',
                  border: '1px solid rgb(255,102,37)',
                  backgroundColor: 'rgb(255,102,37)',
                  color: '#fff',
                  fontFamily: '"Lexend", sans-serif',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <svg className="cab-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'none' }}><circle cx="10" cy="8.5" r="3.8" /><path d="M3 20c.6-3.7 3.4-5.8 7-5.8s6.4 2.1 7 5.8M19 6v6M16 9h6" /></svg>
                <span className="cab-label">{t.signUp}</span>
              </NavLink>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
