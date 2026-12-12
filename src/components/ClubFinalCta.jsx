import React, { useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import HolidayDecor, { isHolidaySeason } from './HolidayDecor.jsx'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

const COPY = {
  en: { title: 'Moving soon? Let the club do the hunting.', text: 'Join in a minute. First month free, no card needed.', join: 'Join the club', browse: 'Browse live listings' },
  de: { title: 'Bald Umzug? Lass den Club suchen.', text: 'In einer Minute dabei. Erster Monat gratis, ohne Karte.', join: 'Club beitreten', browse: 'Inserate ansehen' },
}

// Closing call to action: replaces the old e-mail newsletter band.
export default function ClubFinalCta() {
  const { pathname } = useLocation()
  const lang = readLang(pathname)
  const t = lang === 'de' ? COPY.de : COPY.en
  const panel = useRef(null)

  return (
    <section style={{ width: '100%', alignSelf: 'stretch', boxSizing: 'border-box', padding: 'clamp(40px, 6vw, 72px) clamp(20px, 4vw, 40px)' }}>
      <div
        ref={panel}
        className="cta-panel"
        style={{
          position: 'relative',
          overflow: 'hidden',
          isolation: 'isolate',
          maxWidth: 1100,
          margin: '0 auto',
          borderRadius: 28,
          padding: 'clamp(32px, 6vw, 72px) clamp(24px, 5vw, 64px)',
          paddingTop: isHolidaySeason() ? 'clamp(84px, 8vw, 88px)' : 'clamp(32px, 6vw, 72px)',
          textAlign: 'center',
          color: '#fff',
          background: 'linear-gradient(135deg, rgb(255,122,58) 0%, rgb(255,102,37) 45%, rgb(232,84,22) 100%)',
          boxShadow: '0 28px 60px rgba(255,102,37,0.24)',
        }}
      >
        <HolidayDecor panel={panel} />
        <h3 style={{ margin: 0, fontFamily: FONT, fontSize: 'clamp(30px, 4.6vw, 52px)', fontWeight: 600, lineHeight: 1.08, letterSpacing: '-0.025em', textWrap: 'balance' }}>
          {t.title.split(/(?<=[.?!])\s+/).map((part) => <React.Fragment key={part}><span className="sentence">{part}</span>{' '}</React.Fragment>)}
        </h3>
        <p style={{ margin: '16px auto 0', maxWidth: 480, fontFamily: FONT, fontSize: 'clamp(16px, 1.8vw, 18px)', lineHeight: 1.5, color: 'rgba(255,255,255,0.86)', textWrap: 'balance' }}>
          {t.text}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 30 }}>
          <Link
            to={`/${lang}/sign-up`}
            className="btn-shine on-light"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 54, padding: '0 30px', borderRadius: 4, backgroundColor: '#fff', color: INK, fontFamily: FONT, fontSize: 16, fontWeight: 600, textDecoration: 'none', boxShadow: '0 10px 24px rgba(25,26,32,0.18)' }}
          >
            {t.join}
          </Link>
          <Link
            to={`/${lang}/search`}
            className="btn-shine"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 54, padding: '0 28px', borderRadius: 4, border: '1.5px solid rgba(255,255,255,0.7)', color: '#fff', fontFamily: FONT, fontSize: 16, fontWeight: 600, textDecoration: 'none' }}
          >
            {t.browse}
          </Link>
        </div>
      </div>
    </section>
  )
}
