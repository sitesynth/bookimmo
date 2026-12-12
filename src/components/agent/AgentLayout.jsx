import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthUser } from '../../hooks/useAuthUser.js'
import { apiRequest } from '../../lib/api.js'
import BookImmoLogo from '../BookImmoLogo.jsx'

export default function AgentLayout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthUser()
  const lang = /^\/de(\/|$)/.test(location.pathname) ? 'de' : 'en'

  async function handleSignOut() {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    window.dispatchEvent(new Event('bookimmo-auth-changed'))
    navigate(`/${lang}`)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #fffdf8 0%, #f2ede4 100%)', padding: 'clamp(12px, 2vw, 24px)', fontFamily: '"Lexend", sans-serif', color: 'rgb(25,26,32)' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <Link to={`/${lang}`} aria-label="book.immo"><BookImmoLogo height={26} /></Link>
          <span style={{ fontSize: 13, color: 'rgba(25,26,32,0.62)' }}>{lang === 'de' ? 'Arbeitsbereich für Agenten' : 'Agent workspace'}</span>
          {isAuthenticated ? (
            <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{user?.email}</span>
              <button type="button" onClick={handleSignOut} style={{ border: '1px solid rgba(25,26,32,0.12)', borderRadius: 4, padding: '10px 16px', background: '#fff', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {lang === 'de' ? 'Abmelden' : 'Sign out'}
              </button>
            </span>
          ) : null}
        </header>
        <main>{children}</main>
      </div>
    </div>
  )
}
