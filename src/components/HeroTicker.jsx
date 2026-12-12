import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

// One short line under the headline plus club facts on a slowly turning 3D ring:
// the phrase in front is sharp and dark, phrases on the sides shrink, blur and fade.

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

const COPY = {
  en: {
    lead: 'The housing club for expats.',
    rentBuy: 'Rent or buy.',
    phrases: [
      'One document pack for every agency',
      'AI writes to agencies in their language',
      'Applications sent within minutes',
      'Viewings lined up for you',
      'Partner exclusives before the portals',
      'No success fee, ever',
      'First month free',
    ],
  },
  de: {
    lead: 'Der Wohnungsclub für Expats.',
    rentBuy: 'Mieten oder kaufen.',
    phrases: [
      'Eine Unterlagenmappe für jede Agentur',
      'KI schreibt Agenturen in ihrer Sprache',
      'Bewerbungen in wenigen Minuten raus',
      'Besichtigungen für dich organisiert',
      'Partner-Exklusivangebote vor den Portalen',
      'Nie eine Erfolgsprovision',
      'Erster Monat gratis',
    ],
  },
}

const TURN_SECONDS = 44
const STEP = (Math.PI * 2) / COPY.en.phrases.length

function useNarrow() {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 1100px)')
    const update = () => setNarrow(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return narrow
}

function LinearTicker({ phrases }) {
  const items = [...phrases, ...phrases]
  return (
    <div
      className="hero-ticker"
      style={{
        overflow: 'hidden',
        maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
      }}
    >
      <div className="hero-ticker-track" style={{ display: 'flex', width: 'max-content' }}>
        {items.map((phrase, index) => (
          <span
            key={`${phrase}-${index}`}
            aria-hidden={index >= phrases.length}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 16, paddingRight: 16, fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', color: 'rgb(25,26,32)' }}
          >
            {phrase}
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'rgb(255,102,37)', flexShrink: 0 }} />
          </span>
        ))}
      </div>
      <style>{`
        .hero-ticker-track { animation: heroTicker 38s linear infinite; }
        @keyframes heroTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      `}</style>
    </div>
  )
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

function Ring({ phrases }) {
  const itemsRef = useRef([])
  const frameRef = useRef(0)
  const pausedRef = useRef(false)
  const ringRef = useRef(null)

  useEffect(() => {
    let start = performance.now()
    let pausedAt = 0
    let visible = true

    const radiusFor = () => 540

    const render = (now) => {
      // While paused, keep the clock frozen so nothing jumps on resume.
      if (pausedRef.current) {
        if (!pausedAt) pausedAt = now
      } else if (pausedAt) {
        start += now - pausedAt
        pausedAt = 0
      }
      const clock = pausedAt ? pausedAt : now
      const radius = radiusFor()
      const base = ((clock - start) / 1000 / TURN_SECONDS) * Math.PI * 2
      if (!visible) { frameRef.current = 0; return }
      itemsRef.current.forEach((el, index) => {
        if (!el) return
        const angle = index * STEP - base
        const depth = Math.cos(angle) // 1 in front, -1 at the back
        const x = Math.sin(angle) * radius
        const z = depth * radius
        if (depth < 0.02) {
          el.style.opacity = '0'
          el.style.transform = `translate3d(${x}px, 0, ${z}px)`
          return
        }
        const eased = depth ** 1.6
        el.style.opacity = String(0.08 + 0.92 * eased)
        el.style.transform = `translate3d(${x}px, 0, ${z}px)`
      })
      frameRef.current = requestAnimationFrame(render)
    }

    frameRef.current = requestAnimationFrame(render)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frameRef.current) frameRef.current = requestAnimationFrame(render)
    })
    seen.observe(ringRef.current)
    return () => { seen.disconnect(); cancelAnimationFrame(frameRef.current) }
  }, [])

  return (
    <div
      ref={ringRef}
      onMouseEnter={() => { pausedRef.current = true }}
      onMouseLeave={() => { pausedRef.current = false }}
      style={{
        position: 'relative',
        height: 56,
        width: '100%',
        overflow: 'hidden',
        perspective: 1500,
        perspectiveOrigin: '50% 50%',
        maskImage: 'linear-gradient(90deg, transparent, #000 16%, #000 84%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 16%, #000 84%, transparent)',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}>
        {phrases.map((phrase, index) => (
          <span
            key={phrase}
            ref={(el) => { itemsRef.current[index] = el }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              marginTop: -12,
              marginLeft: 'calc(var(--w, 0px) / -2)',
              whiteSpace: 'nowrap',
              fontFamily: '"Lexend", sans-serif',
              fontSize: 16,
              fontWeight: 500,
              letterSpacing: '-0.01em',
              color: 'rgb(25,26,32)',
              willChange: 'transform, opacity',
              opacity: 0,
              transform: 'translate3d(0, 0, 0)',
            }}
          >
            <Measured>{phrase}</Measured>
          </span>
        ))}
      </div>
    </div>
  )
}

// Centres each phrase on its own width without a layout pass per frame.
function Measured({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const apply = () => el.parentElement?.style.setProperty('--w', `${el.getBoundingClientRect().width}px`)
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <span ref={ref} style={{ display: 'inline-block' }}>{children}</span>
}

function StaticList({ phrases }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 22px' }}>
      {phrases.map((phrase) => (
        <span key={phrase} style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 500, color: 'rgb(25,26,32)' }}>{phrase}</span>
      ))}
    </div>
  )
}

export default function HeroTicker() {
  const reduced = useReducedMotion()
  const narrow = useNarrow()
  const { pathname } = useLocation()
  const t = readLang(pathname) === 'de' ? COPY.de : COPY.en
  return (
    <div style={{ width: '100%', margin: '0 auto' }}>
      <p
        style={{
          margin: '0 auto',
          maxWidth: 940,
          textAlign: 'center',
          fontFamily: '"Lexend", sans-serif',
          fontSize: 'clamp(18px, 2.1vw, 24px)',
          fontWeight: 500,
          lineHeight: 1.4,
          color: 'rgb(25,26,32)',
          textWrap: 'balance',
        }}
      >
        <span style={{ fontWeight: 600 }}>{t.lead}</span> <span style={{ color: 'rgba(25,26,32,0.62)' }}>{t.rentBuy}</span>
      </p>
      <div style={{ marginTop: 34 }} aria-label={t.phrases.join('. ')}>
        {reduced ? <StaticList phrases={t.phrases} /> : narrow ? <LinearTicker phrases={t.phrases} /> : <Ring phrases={t.phrases} />}
      </div>
    </div>
  )
}
