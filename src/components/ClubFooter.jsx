import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import LangFlags from './LangFlags.jsx'
import BookImmoLogo from './BookImmoLogo.jsx'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const ORANGE = 'rgb(255,102,37)'

const link = { fontFamily: FONT, fontSize: 14, color: 'rgba(255,255,255,0.72)', textDecoration: 'none' }
const label = { margin: '0 0 6px', fontFamily: FONT, fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }

const COPY = {
  en: {
    tagline: 'The housing club for expats. We find it, we apply, you move in.',
    how: 'How it works', membership: 'Membership', search: 'Live search', agencies: 'For agencies',
    account: 'Account', join: 'Join the club', login: 'Log in', partner: 'Become a partner', agencyLogin: 'Agency log in',
    legal: 'Legal', imprint: 'Imprint', privacy: 'Privacy policy', terms: 'Terms of service', rights: 'All rights reserved.',
  },
  de: {
    tagline: 'Der Wohnungsclub für Expats. Wir finden, wir bewerben, du ziehst ein.',
    how: 'So funktioniert es', membership: 'Mitgliedschaft', search: 'Wohnungssuche', agencies: 'Für Agenturen',
    account: 'Konto', join: 'Club beitreten', login: 'Anmelden', partner: 'Partner werden', agencyLogin: 'Login für Agenturen',
    legal: 'Rechtliches', imprint: 'Impressum', privacy: 'Datenschutz', terms: 'AGB', rights: 'Alle Rechte vorbehalten.',
  },
}

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

export default function ClubFooter() {
  const { pathname } = useLocation()
  const lang = readLang(pathname)
  const t = lang === 'de' ? COPY.de : COPY.en
  const home = `/${lang}`

  return (
    <footer style={{ width: '100%', alignSelf: 'stretch', boxSizing: 'border-box', backgroundColor: INK, color: '#fff', padding: 'clamp(48px, 6vw, 72px) clamp(20px, 4vw, 40px) 28px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="club-foot-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: 'clamp(24px, 4vw, 48px)' }}>
          <div>
            <Link to={home} aria-label="BookImmo" style={{ display: 'inline-block', lineHeight: 0 }}>
              <BookImmoLogo height={30} wordColor="#FFFFFF" />
            </Link>
            <p style={{ margin: '14px 0 0', maxWidth: 280, fontFamily: FONT, fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.6)' }}>
              {t.tagline}
            </p>
            <p style={{ margin: '18px 0 0', fontFamily: FONT, fontSize: 13, lineHeight: 1.7, color: 'rgba(255,255,255,0.5)' }}>
              Digihub OÜ<br />Tartu mnt 65, 10115 Tallinn, Estonia<br />
              <a href="mailto:hello@book.immo" style={{ color: '#fff', textDecoration: 'none' }}>hello@book.immo</a>
            </p>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={label}>Club</p>
            <a href={`${home}#how-it-works`} style={link}>{t.how}</a>
            <a href={`${home}#membership`} style={link}>{t.membership}</a>
            <Link to={`/${lang}/search`} style={link}>{t.search}</Link>
            <Link to={`/${lang}/for-agencies`} style={link}>{t.agencies}</Link>
          </nav>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={label}>{t.account}</p>
            <Link to={`/${lang}/sign-up`} style={link}>{t.join}</Link>
            <Link to={`/${lang}/log-in`} style={link}>{t.login}</Link>
            <Link to={`/${lang}/agent-sign-up`} style={link}>{t.partner}</Link>
            <Link to={`/${lang}/agent-log-in`} style={link}>{t.agencyLogin}</Link>
          </nav>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={label}>{t.legal}</p>
            <Link to={`/${lang}/imprint`} style={link}>{t.imprint}</Link>
            <Link to={`/${lang}/privacy-policy`} style={link}>{t.privacy}</Link>
            <Link to={`/${lang}/terms-of-service`} style={link}>{t.terms}</Link>
          </nav>
        </div>

        <div className="club-foot-bottom" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,0.12)', marginTop: 44, paddingTop: 22 }}>
          <p style={{ margin: 0, fontFamily: FONT, fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>© 2026 book.immo. {t.rights}</p>
          <LangFlags />
        </div>
      </div>
      <style>{`
        @media (max-width: 809px) {
          .club-foot-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .club-foot-grid > div:first-child { grid-column: 1 / -1; }
          .club-foot-bottom { flex-direction: column-reverse; align-items: flex-start !important; gap: 18px !important; }
        }
      `}</style>
    </footer>
  )
}
