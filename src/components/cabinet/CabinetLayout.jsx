import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthUser } from '../../hooks/useAuthUser.js'
import CabinetSidebar from './CabinetSidebar.jsx'
import { apiRequest } from '../../lib/api.js'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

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

export default function CabinetLayout({ title, subtitle, children, aside = null }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loading, isAuthenticated } = useAuthUser()
  const lang = readLang(location.pathname)

  async function handleSignOut() {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    window.dispatchEvent(new Event('bookimmo-auth-changed'))
    navigate(`/${lang}`)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #fffdf8 0%, #f2ede4 100%)',
      padding: '24px',
      overflow: 'visible',
    }}>
      <div style={{
        maxWidth: 1440,
        margin: '0 auto',
        display: 'flex',
        gap: 24,
        alignItems: 'flex-start',
        flexWrap: 'wrap',
      }}>
        <CabinetSidebar
          isAuthenticated={isAuthenticated}
          userEmail={user?.email}
          onSignOut={handleSignOut}
        />

        <main style={{
          flex: '1 1 560px',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          minHeight: 'auto',
          overflow: 'visible',
        }}>
          <header style={{ padding: '8px 4px 4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div>
                <h1 style={{ margin: 0, fontFamily: '"Lexend", sans-serif', fontSize: 'clamp(26px, 3vw, 34px)', lineHeight: 1.1, fontWeight: 600, letterSpacing: '-0.02em', color: 'rgb(25,26,32)' }}>
                  {title}
                </h1>
                {subtitle ? (
                  <p style={{ margin: '10px 0 0', fontFamily: '"Lexend", sans-serif', fontSize: 15, lineHeight: 1.6, color: 'rgba(25,26,32,0.62)', maxWidth: 680 }}>
                    {subtitle}
                  </p>
                ) : null}
              </div>

              {isAuthenticated && !loading ? (
                <p style={{ margin: 0, fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.5)' }}>
                  {user?.email || 'Signed in'}
                </p>
              ) : null}
            </div>
          </header>

          <div style={{
            display: 'grid',
            gridTemplateColumns: aside ? 'minmax(0, 1fr) 320px' : 'minmax(0, 1fr)',
            gap: 20,
            alignItems: 'start',
            overflow: 'visible',
          }}>
            <div style={{
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              overflow: 'visible',
            }}>
              {children}
            </div>

            {aside ? (
              <div style={{ minWidth: 0 }}>
                {aside}
              </div>
            ) : null}
          </div>

          <nav aria-label="Language" style={{ display: 'flex', gap: 12, justifyContent: 'center', padding: '24px 0 8px' }}>
            {[['de', 'Deutsch'], ['en', 'English']].map(([code, label]) => (
              <Link
                key={code}
                to={`${location.pathname.replace(/^\/(de|en|fr|it|nl)(?=\/|$)/, `/${code}`)}${location.search}`}
                aria-label={label}
                title={label}
                aria-current={lang === code ? 'true' : undefined}
                style={{ display: 'inline-flex', lineHeight: 0, borderRadius: 3, overflow: 'hidden', boxShadow: '0 0 0 1px rgba(25,26,32,0.14)', opacity: lang === code ? 1 : 0.45, transition: 'opacity 0.2s ease' }}
              >
                {FLAGS[code]}
              </Link>
            ))}
          </nav>
        </main>
      </div>
    </div>
  )
}
