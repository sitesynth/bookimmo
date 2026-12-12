import React from 'react'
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

  // the spheres lean towards the pointer, the nearer ones further, and a light follows it
  function follow(event) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty('--mx', x.toFixed(3))
    event.currentTarget.style.setProperty('--my', y.toFixed(3))
  }
  function settle(event) {
    event.currentTarget.style.setProperty('--mx', 0)
    event.currentTarget.style.setProperty('--my', 0)
  }

  return (
    <section style={{ width: '100%', alignSelf: 'stretch', boxSizing: 'border-box', padding: 'clamp(40px, 6vw, 72px) clamp(20px, 4vw, 40px)' }}>
      <div
        className="cta-panel"
        onPointerMove={follow}
        onPointerLeave={settle}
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
        {/* light flares and glossy spheres drifting at different depths behind the text */}
        <div className="cta-space" aria-hidden="true">
          {[1, 2, 3].map((n) => <span key={`f${n}`} className={`cta-flare cta-flare-${n}`} />)}
          {isHolidaySeason() ? <HolidayDecor /> : [1, 2, 3, 4, 5].map((n) => <span key={`o${n}`} className={`cta-orb cta-orb-${n}`} />)}
          <span className="cta-light" />
        </div>
        <style>{`
          .cta-space { position: absolute; inset: 0; z-index: -1; perspective: 800px; transform-style: preserve-3d; pointer-events: none; }
          .cta-flare { position: absolute; width: 60%; aspect-ratio: 1; border-radius: 50%; mix-blend-mode: screen; animation: cta-flare 11s ease-in-out infinite alternate; }
          .cta-flare-1 { left: -14%; top: -55%; background: radial-gradient(circle, rgba(255,214,102,0.85), rgba(255,214,102,0) 68%); }
          .cta-flare-2 { right: -18%; bottom: -70%; background: radial-gradient(circle, rgba(255,72,140,0.75), rgba(255,72,140,0) 68%); animation-duration: 14s; animation-delay: -5s; }
          .cta-flare-3 { left: 34%; top: -30%; width: 40%; background: radial-gradient(circle, rgba(255,240,220,0.6), rgba(255,240,220,0) 66%); animation-duration: 8s; animation-delay: -3s; }
          @keyframes cta-flare { 0% { transform: translate3d(0, 0, -120px) scale(0.85); opacity: 0.55; } 50% { opacity: 1; } 100% { transform: translate3d(22%, 14%, 140px) scale(1.15); opacity: 0.7; } }
          .cta-orb { position: absolute; width: var(--size); height: var(--size); border-radius: 50%; background: radial-gradient(circle at 32% 28%, #fff 0%, rgb(255,196,150) 18%, rgb(255,118,46) 55%, rgb(196,62,8) 100%); box-shadow: 0 18px 40px rgba(140,40,0,0.35), inset -6px -10px 22px rgba(120,30,0,0.35); animation: cta-orb var(--time) ease-in-out infinite alternate; }
          .cta-orb { translate: calc(var(--mx, 0) * var(--depth)) calc(var(--my, 0) * var(--depth)); transition: translate 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
          .cta-light { position: absolute; width: 420px; height: 420px; border-radius: 50%; left: calc((var(--mx, 0) + 0.5) * 100% - 210px); top: calc((var(--my, 0) + 0.5) * 100% - 210px); background: radial-gradient(circle, rgba(255,244,214,0.62), rgba(255,244,214,0) 65%); mix-blend-mode: screen; opacity: 0; transition: opacity 0.4s ease, left 0.18s ease-out, top 0.18s ease-out; }
          .cta-panel:hover .cta-light { opacity: 1; }
          .cta-orb-1 { --depth: 70px; --size: 92px; --time: 9s; left: 7%; top: 16%; }
          .cta-orb-2 { --depth: -40px; --size: 46px; --time: 7s; left: 17%; bottom: 14%; animation-delay: -2s; }
          .cta-orb-3 { --depth: 110px; --size: 128px; --time: 12s; right: -28px; top: 10%; filter: blur(2px); animation-delay: -4s; }
          .cta-orb-4 { --depth: -60px; --size: 58px; --time: 8s; right: 14%; bottom: 17%; animation-delay: -5s; }
          .cta-orb-5 { --depth: 30px; --size: 24px; --time: 6s; right: 24%; top: 12%; filter: blur(1px); animation-delay: -1s; }
          @keyframes cta-orb { from { transform: translate3d(0, 0, -90px) rotate(0deg); } to { transform: translate3d(18px, -26px, 110px) rotate(40deg); } }
          @media (max-width: 640px) { .cta-orb { opacity: 0.55; scale: 0.65; } }
          @media (prefers-reduced-motion: reduce) { .cta-flare, .cta-orb { animation: none; } .cta-orb { translate: none; } .cta-light { display: none; } }
        `}</style>
        <h3 style={{ margin: 0, fontFamily: FONT, fontSize: 'clamp(30px, 4.6vw, 52px)', fontWeight: 600, lineHeight: 1.08, letterSpacing: '-0.025em', textWrap: 'balance' }}>
          {t.title}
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
