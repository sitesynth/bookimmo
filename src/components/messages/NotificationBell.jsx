// The bell: it swings while something waits, and lists new messages and the coming viewings.
import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useInbox } from '../../hooks/useInbox.js'
import { threadName, when } from './Inbox.jsx'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const MUTED = 'rgba(25,26,32,0.56)'

const COPY = {
  en: { label: (n) => (n ? `Notifications, ${n} new` : 'Notifications'), viewings: 'Viewings', messages: 'New messages', none: 'Nothing new. Messages and viewing dates appear here.', all: 'All messages' },
  de: { label: (n) => (n ? `Benachrichtigungen, ${n} neu` : 'Benachrichtigungen'), viewings: 'Besichtigungen', messages: 'Neue Nachrichten', none: 'Nichts Neues. Nachrichten und Besichtigungstermine erscheinen hier.', all: 'Alle Nachrichten' },
}

export default function NotificationBell({ lang }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const { threads, viewings, unread } = useInbox()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const [top, setTop] = useState(0)
  const { pathname } = useLocation()
  const fresh = threads.filter((item) => item.unread).slice(0, 5)
  const news = unread + viewings.length

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => { if (!ref.current?.contains(event.target)) setOpen(false) }
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const row = (key, to, title, line) => (
    <Link key={key} to={to} onClick={() => setOpen(false)} className="acc-item" style={{ display: 'block', padding: '10px 12px', borderRadius: 8, textDecoration: 'none', color: INK, fontFamily: FONT }}>
      <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{title}</span>
      <span style={{ display: 'block', fontSize: 12, color: MUTED, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{line}</span>
    </Link>
  )
  const heading = (text) => <p style={{ margin: '8px 12px 2px', fontFamily: FONT, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: MUTED }}>{text}</p>

  return (
    <div ref={ref} className="bell">
      <style>{`
        .bell { position: relative; display: flex; }
        .acc-item:hover { background: rgb(248,246,241); }
        @keyframes bell-ring { 0%, 55%, 100% { transform: rotate(0); } 61% { transform: rotate(18deg); } 67% { transform: rotate(-15deg); } 73% { transform: rotate(10deg); } 79% { transform: rotate(-6deg); } 85% { transform: rotate(2deg); } }
        @keyframes bell-idle { 0%, 88%, 100% { transform: rotate(0); } 91% { transform: rotate(10deg); } 94% { transform: rotate(-8deg); } 97% { transform: rotate(3deg); } }
        @keyframes bell-pulse { 0% { box-shadow: 0 0 0 0 rgba(255,102,37,0.45); } 70%, 100% { box-shadow: 0 0 0 8px rgba(255,102,37,0); } }
        .bell svg { transform-origin: 50% 3px; animation: bell-idle 7s ease-in-out infinite; }
        .bell button:hover svg, .bell-news svg { animation: bell-ring 2.4s ease-in-out infinite; }
        .bell-badge { animation: bell-pulse 1.8s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .bell svg, .bell-badge { animation: none !important; } }
        /* on a narrow screen the panel spans it, right under the bell */
        @media (max-width: 600px) { .bell-panel { position: fixed !important; left: 12px; right: 12px !important; top: var(--bell-top) !important; width: auto !important; max-height: calc(100vh - var(--bell-top) - 12px); overflow-y: auto; } }
        .bell button:focus:not(:focus-visible) { outline: none; }
      `}</style>
      <button type="button" className={news ? 'bell-news' : ''} onClick={(event) => { setTop(event.currentTarget.getBoundingClientRect().bottom + 10); setOpen((value) => !value) }} aria-expanded={open} aria-label={t.label(news)}
        style={{ position: 'relative', display: 'grid', placeItems: 'center', width: 40, height: 40, padding: 0, border: 'none', borderRadius: '50%', background: news ? 'rgba(255,102,37,0.12)' : 'rgb(248,246,241)', color: news ? 'rgb(217,77,23)' : INK, cursor: 'pointer' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 10a6 6 0 0112 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20.5a2.2 2.2 0 004 0M12 4V2.5" /></svg>
        {news ? <span className="bell-badge" style={{ position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, padding: '0 5px', boxSizing: 'border-box', borderRadius: 999, background: 'rgb(255,102,37)', color: '#fff', fontFamily: FONT, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{news > 9 ? '9+' : news}</span> : null}
      </button>

      {open ? (
        <div className="bell-panel" style={{ '--bell-top': `${top}px`, position: 'absolute', top: 'calc(100% + 12px)', right: -52, zIndex: 200, width: 300, padding: 6, background: '#fff', border: '1px solid rgba(25,26,32,0.08)', borderRadius: 14, boxShadow: '0 16px 40px rgba(25,26,32,0.14)' }}>
          {viewings.length ? heading(t.viewings) : null}
          {viewings.slice(0, 3).map((item) => row(`v-${item.id}`, `/${lang}/messages?thread=${encodeURIComponent(item.id)}`, when(item.at, lang), item.title))}
          {fresh.length ? heading(t.messages) : null}
          {fresh.map((item) => row(item.id, `/${lang}/messages?thread=${encodeURIComponent(item.id)}`, `${threadName(item, lang)} · ${item.unread}`, item.preview))}
          {viewings.length || fresh.length ? null : <p style={{ margin: 0, padding: '14px 12px', fontFamily: FONT, fontSize: 13, lineHeight: 1.6, color: MUTED }}>{t.none}</p>}
          <Link to={`/${lang}/messages`} onClick={() => setOpen(false)} style={{ display: 'block', marginTop: 6, padding: '12px', borderRadius: 4, textAlign: 'center', textDecoration: 'none', background: INK, color: '#fff', fontFamily: FONT, fontSize: 13, fontWeight: 600 }}>{t.all}</Link>
        </div>
      ) : null}
    </div>
  )
}
