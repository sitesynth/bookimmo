import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import LangFlags from './LangFlags.jsx'
import BookImmoLogo from './BookImmoLogo.jsx'
import { PAPER_G, ORANGE_G, PEACH_G, SOFT_DROP } from './ArtDefs.jsx'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const ORANGE = 'rgb(255,102,37)'

const link = { fontFamily: FONT, fontSize: 14, color: 'rgba(25,26,32,0.74)', textDecoration: 'none', padding: '6px 0' }
const label = { margin: '0 0 8px', fontFamily: FONT, fontSize: 15, fontWeight: 700, color: INK }
const column = { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }

// A street in line art: ties the footer to the drawings in the cabinet.
function Street() {
  const house = (x, w, h, fill = PAPER_G) => (
    <path d={`M${x} 88V${88 - h}l${w / 2} ${-w / 3} ${w / 2} ${w / 3}V88z`} fill={fill} filter={SOFT_DROP} />
  )
  return (
    <svg viewBox="0 0 1100 90" aria-hidden="true" preserveAspectRatio="xMidYMax slice" fill="none" stroke="rgba(25,26,32,0.82)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round"
      style={{ display: 'block', width: '100%', height: 'clamp(60px, 9vw, 90px)' }}>
      {house(40, 70, 34)}
      {house(130, 52, 24, PEACH_G)}
      <path d="M214 88V30h62v58z" fill={PAPER_G} filter={SOFT_DROP} />
      <path d="M228 44h10M252 44h10M228 60h10M252 60h10" />
      {house(318, 80, 40)}
      <path d="M430 88V70M430 70c-13 0-17-11-12-20 3-8 8-16 12-16s9 8 12 16c5 9 1 20-12 20z" fill={PAPER_G} filter={SOFT_DROP} />
      {house(486, 96, 46, PEACH_G)}
      <path d="M525 88V66h18v22" fill={ORANGE_G} />
      <path d="M618 88V46h70v42z" fill={PAPER_G} filter={SOFT_DROP} />
      <path d="M634 60h12M660 60h12M634 74h12M660 74h12" />
      {house(724, 60, 30)}
      <path d="M822 88V72M822 72c-10 0-13-9-9-15 2-6 6-12 9-12s7 6 9 12c4 6 1 15-9 15z" fill={PAPER_G} filter={SOFT_DROP} />
      {house(866, 84, 42)}
      {house(978, 56, 26, PEACH_G)}
      <path d="M0 88h1100" />
    </svg>
  )
}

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
    <footer style={{ width: '100%', alignSelf: 'stretch', boxSizing: 'border-box', background: 'linear-gradient(180deg, rgba(255,253,248,0) 0%, rgba(245,241,234,0.72) 100%), #fff', color: INK, padding: '32px clamp(20px, 4vw, 40px) 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <Street />

        <div className="club-foot-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) repeat(3, minmax(0, 1fr))', gap: '32px 24px', paddingTop: 40 }}>
          <div className="club-foot-brand" style={column}>
            <Link to={home} aria-label="BookImmo" style={{ display: 'inline-block', lineHeight: 0 }}>
              <BookImmoLogo height={30} />
            </Link>
            <p style={{ margin: '16px 0 8px', maxWidth: 300, fontFamily: FONT, fontSize: 14, lineHeight: 1.7, color: 'rgba(25,26,32,0.64)', textWrap: 'balance' }}>
              {t.tagline}
            </p>
            <a href="mailto:hello@book.immo" style={{ ...link, fontWeight: 600, color: INK }}>hello@book.immo</a>
            <div style={{ marginTop: 12 }}>
              <LangFlags />
            </div>
          </div>

          <nav style={column}>
            <p style={label}>Club</p>
            <a href={`${home}#how-it-works`} style={link}>{t.how}</a>
            <a href={`${home}#membership`} style={link}>{t.membership}</a>
            <Link to={`/${lang}/search`} style={link}>{t.search}</Link>
            <Link to={`/${lang}/for-agencies`} style={link}>{t.agencies}</Link>
          </nav>

          <nav style={column}>
            <p style={label}>{t.account}</p>
            <Link to={`/${lang}/sign-up`} style={link}>{t.join}</Link>
            <Link to={`/${lang}/log-in`} style={link}>{t.login}</Link>
            <Link to={`/${lang}/agent-sign-up`} style={link}>{t.partner}</Link>
            <Link to={`/${lang}/agent-log-in`} style={link}>{t.agencyLogin}</Link>
          </nav>

          <nav className="club-foot-legal" style={column}>
            <p style={label}>{t.legal}</p>
            <Link to={`/${lang}/imprint`} style={link}>{t.imprint}</Link>
            <Link to={`/${lang}/privacy-policy`} style={link}>{t.privacy}</Link>
            <Link to={`/${lang}/terms-of-service`} style={link}>{t.terms}</Link>
          </nav>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, borderTop: '1px solid rgba(25,26,32,0.12)', marginTop: 32, paddingTop: 20, fontFamily: FONT, fontSize: 13, color: 'rgba(25,26,32,0.5)' }}>
          <span>© 2026 book.immo. {t.rights}</span>
          <Link to={`/${lang}/imprint`} style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>Digihub OÜ</Link>
        </div>
      </div>
      <style>{`
        @media (max-width: 809px) {
          .club-foot-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .club-foot-brand { grid-column: 1 / -1; }
          .club-foot-legal { grid-column: 1 / -1; flex-direction: row !important; flex-wrap: wrap; column-gap: 20px; }
          .club-foot-legal p { width: 100%; }
        }
      `}</style>
    </footer>
  )
}
