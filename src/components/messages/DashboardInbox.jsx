// On the dashboard: when the next viewings are and what was written last.
import React from 'react'
import { Link } from 'react-router-dom'
import { useInbox } from '../../hooks/useInbox.js'
import { threadName, when } from './Inbox.jsx'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const MUTED = 'rgba(25,26,32,0.56)'
const CARD = { padding: 28, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.9)', border: '1px solid rgba(25,26,32,0.08)', boxShadow: '0 24px 60px rgba(25,26,32,0.06)', fontFamily: FONT, color: INK, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }

const COPY = {
  en: { viewings: 'Viewings', noViewings: 'No viewing yet. As soon as a date is fixed it shows up here, in the bell and by e-mail.', messages: 'Messages', noMessages: 'No messages yet. Ask the club anything, or your agent once an application is sent.', all: 'Open messages' },
  de: { viewings: 'Besichtigungen', noViewings: 'Noch keine Besichtigung. Sobald ein Termin steht, erscheint er hier, bei der Glocke und per E-Mail.', messages: 'Nachrichten', noMessages: 'Noch keine Nachrichten. Frag den Club, oder deinen Agenten, sobald eine Bewerbung gesendet ist.', all: 'Nachrichten öffnen' },
}

export default function DashboardInbox({ lang }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const { threads, viewings } = useInbox()
  const latest = threads.filter((item) => item.at).slice(0, 3)
  const to = (id) => `/${lang}/messages?thread=${encodeURIComponent(id)}`

  const row = (key, id, title, line, badge) => (
    <Link key={key} to={to(id)} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', padding: 14, borderRadius: 16, background: 'rgb(248,246,241)', textDecoration: 'none', color: INK }}>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{title}</span>
        <span style={{ display: 'block', fontSize: 13, color: MUTED, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{line}</span>
      </span>
      {badge ? <span style={{ minWidth: 22, height: 22, borderRadius: 999, background: 'rgb(255,102,37)', color: '#fff', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{badge}</span> : null}
    </Link>
  )
  const title = (text) => <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 600 }}>{text}</h2>
  const empty = (text) => <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: MUTED }}>{text}</p>

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
      <article style={CARD}>
        {title(t.viewings)}
        {viewings.length ? viewings.slice(0, 3).map((item) => row(item.id, item.id, when(item.at, lang), `${item.title} · ${item.with}`)) : empty(t.noViewings)}
      </article>
      <article style={CARD}>
        {title(t.messages)}
        {latest.length ? latest.map((item) => row(item.id, item.id, threadName(item, lang), item.preview, item.unread)) : empty(t.noMessages)}
        <Link to={`/${lang}/messages`} style={{ alignSelf: 'flex-start', marginTop: 'auto', padding: '12px 22px', borderRadius: 4, background: INK, color: '#fff', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>{t.all}</Link>
      </article>
    </section>
  )
}
