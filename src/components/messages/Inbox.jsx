// The conversations: a list of threads beside the open one. `Conversation` alone sits inside an application.
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest } from '../../lib/api.js'
import { refreshInbox, useInbox } from '../../hooks/useInbox.js'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const MUTED = 'rgba(25,26,32,0.56)'
const LINE = '1px solid rgba(25,26,32,0.08)'

const COPY = {
  en: { threads: 'Conversations', club: 'The club', clubHint: 'Questions, requests, anything', empty: 'Write the first message.', placeholder: 'Your message…', send: 'Send', sending: 'Sending…', failed: 'The message could not be sent. Please try again.', loading: 'Loading…' },
  de: { threads: 'Unterhaltungen', club: 'Der Club', clubHint: 'Fragen, Wünsche, alles', empty: 'Schreib die erste Nachricht.', placeholder: 'Deine Nachricht…', send: 'Senden', sending: 'Wird gesendet…', failed: 'Die Nachricht konnte nicht gesendet werden. Bitte versuche es noch einmal.', loading: 'Wird geladen…' },
}

export const when = (value, lang) => (value ? new Date(value).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
export const threadName = (thread, lang) => (thread.id === 'club' ? (lang === 'de' ? COPY.de : COPY.en).club : thread.with)

export function Conversation({ thread, lang, height = 380 }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const [messages, setMessages] = useState(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const scroller = useRef(null)
  const current = useRef(thread)
  current.current = thread

  const load = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/messages?thread=${encodeURIComponent(thread)}`)
      if (current.current !== thread) return
      setMessages(data.messages || [])
      refreshInbox()
    } catch {
      if (current.current === thread) setMessages([])
    }
  }, [thread])

  useEffect(() => {
    setMessages(null); setDraft(''); setFailed(false)
    load()
    const timer = setInterval(() => { if (!document.hidden) load() }, 15000)
    return () => clearInterval(timer)
  }, [load])

  useEffect(() => { if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight }, [messages?.length])

  async function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || sending) return
    setSending(true); setFailed(false)
    try {
      await apiRequest('/api/messages', { method: 'POST', body: JSON.stringify({ thread, text }) })
      setDraft('')
      await load()
    } catch {
      setFailed(true)
    }
    setSending(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, fontFamily: FONT }}>
      <div ref={scroller} style={{ height, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, padding: 14, borderRadius: 16, background: 'rgb(248,246,241)' }}>
        {messages === null ? <p style={{ margin: 'auto', fontSize: 13, color: MUTED }}>{t.loading}</p> : null}
        {messages?.length === 0 ? <p style={{ margin: 'auto', fontSize: 13, color: MUTED }}>{t.empty}</p> : null}
        {messages?.map((message, index) => (
          <div key={message.id} style={{ alignSelf: message.mine ? 'flex-end' : 'flex-start', maxWidth: '82%', marginTop: index ? 0 : 'auto', padding: '10px 14px', borderRadius: 14, background: message.mine ? INK : '#fff', color: message.mine ? '#fff' : INK, border: message.mine ? 'none' : LINE }}>
            {message.mine || !message.name ? null : <p style={{ margin: '0 0 2px', fontSize: 12, fontWeight: 600, color: 'rgb(178,62,10)' }}>{message.name}</p>}
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{message.text}</p>
            <p style={{ margin: '4px 0 0', fontSize: 11, opacity: 0.55, textAlign: 'right' }}>{when(message.at, lang)}</p>
          </div>
        ))}
      </div>
      {failed ? <p role="alert" style={{ margin: 0, fontSize: 13, color: '#b23d37' }}>{t.failed}</p> : null}
      <form onSubmit={send} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e) }} placeholder={t.placeholder} aria-label={t.placeholder} rows={2}
          style={{ flex: 1, minWidth: 0, resize: 'vertical', padding: '12px 14px', borderRadius: 4, border: '1px solid rgba(25,26,32,0.16)', fontFamily: FONT, fontSize: 14, lineHeight: 1.5, color: INK, background: '#fff' }} />
        <button type="submit" disabled={sending || !draft.trim()} style={{ border: 'none', borderRadius: 4, padding: '14px 22px', background: 'rgb(255,102,37)', color: '#fff', fontFamily: FONT, fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: sending || !draft.trim() ? 0.5 : 1 }}>{sending ? t.sending : t.send}</button>
      </form>
    </div>
  )
}

export default function Inbox({ lang, initial = '' }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const { threads, loaded } = useInbox()
  const [picked, setPicked] = useState(initial)
  useEffect(() => { if (initial) setPicked(initial) }, [initial])
  const selected = threads.find((item) => item.id === picked) || threads[0]

  if (!selected) return loaded ? null : <p style={{ fontFamily: FONT, color: MUTED }}>{t.loading}</p>

  return (
    <div className="inbox">
      <style>{`.inbox { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 20px; align-items: start; } @media (max-width: 1100px) { .inbox { grid-template-columns: minmax(0, 1fr); } }`}</style>
      <section style={{ padding: 14, borderRadius: 24, background: '#fff', border: LINE, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 520, overflowY: 'auto' }}>
        <p style={{ margin: '4px 6px', fontFamily: FONT, fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: MUTED }}>{t.threads}</p>
        {threads.map((item) => {
          const on = item.id === selected.id
          return (
            <button key={item.id} type="button" onClick={() => setPicked(item.id)} aria-pressed={on}
              style={{ textAlign: 'left', padding: 12, borderRadius: 14, cursor: 'pointer', border: on ? '1px solid rgb(255,102,37)' : LINE, background: on ? 'rgba(255,102,37,0.08)' : '#fff', fontFamily: FONT, color: INK }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <b style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{threadName(item, lang)}</b>
                {item.unread ? <span style={{ minWidth: 20, height: 20, padding: '0 6px', boxSizing: 'border-box', borderRadius: 999, background: 'rgb(255,102,37)', color: '#fff', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{item.unread}</span> : null}
              </span>
              <span style={{ display: 'block', fontSize: 12, color: MUTED, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.id === 'club' ? t.clubHint : item.title}</span>
              {item.preview ? <span style={{ display: 'block', fontSize: 12, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.preview}</span> : null}
            </button>
          )
        })}
      </section>
      <section style={{ padding: 20, borderRadius: 24, background: '#fff', border: LINE, minWidth: 0 }}>
        <p style={{ margin: 0, fontFamily: FONT, fontSize: 18, fontWeight: 600, color: INK }}>{threadName(selected, lang)}</p>
        <p style={{ margin: '4px 0 14px', fontFamily: FONT, fontSize: 13, color: MUTED }}>{selected.id === 'club' ? t.clubHint : selected.title}</p>
        <Conversation thread={selected.id} lang={lang} />
      </section>
    </div>
  )
}
