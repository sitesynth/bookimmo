// The conversations: one window with the threads on the left and the open one on the right.
// `Conversation` alone sits inside an application.
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { refreshInbox, useInbox } from '../../hooks/useInbox.js'
import { MESSAGE_CSS } from './messageStyles.js'

const COPY = {
  en: {
    threads: 'Conversations', club: 'The club', clubHint: 'Questions, requests, anything', viewings: 'Viewings',
    empty: 'Write the first message.', emptyClub: 'Ask the club anything', emptyAgent: 'Say hello to the agent', ideas: ['How does an application work?', 'Which documents do I need?', 'Can you help me find a flat?'], agentIdeas: ['When can I view the flat?', 'Is the flat still available?', 'Are my documents complete?'],
    note: 'Each application you send gets its own conversation with the agent.', find: 'Find a flat',
    placeholder: 'Your message…', send: 'Send', keys: 'Enter to send, Shift + Enter for a new line', attach: 'Attach files', remove: 'Remove', privacy: 'Files are stored encrypted. Only the people in this conversation can open them.', fileErrors: { too_large: 'The file is larger than 15 MB.', bad_type: 'Only PDF, JPG, PNG or HEIC.', too_many: 'That is too many files for one day.', five: 'Up to 5 files per message.', download: 'The file could not be opened. Please try again.' }, failed: 'The message could not be sent. Please try again.', loading: 'Loading…', today: 'Today', yesterday: 'Yesterday',
  },
  de: {
    threads: 'Unterhaltungen', club: 'Der Club', clubHint: 'Fragen, Wünsche, alles', viewings: 'Besichtigungen',
    empty: 'Schreib die erste Nachricht.', emptyClub: 'Frag den Club, was du willst', emptyAgent: 'Schreib dem Agenten', ideas: ['Wie läuft eine Bewerbung ab?', 'Welche Unterlagen brauche ich?', 'Könnt ihr mir bei der Suche helfen?'], agentIdeas: ['Wann kann ich die Wohnung besichtigen?', 'Ist die Wohnung noch frei?', 'Sind meine Unterlagen vollständig?'],
    note: 'Jede gesendete Bewerbung bekommt eine eigene Unterhaltung mit dem Agenten.', find: 'Wohnung finden',
    placeholder: 'Deine Nachricht…', send: 'Senden', keys: 'Enter zum Senden, Shift + Enter für eine neue Zeile', attach: 'Dateien anhängen', remove: 'Entfernen', privacy: 'Dateien werden verschlüsselt gespeichert. Öffnen können sie nur die Beteiligten dieser Unterhaltung.', fileErrors: { too_large: 'Die Datei ist größer als 15 MB.', bad_type: 'Nur PDF, JPG, PNG oder HEIC.', too_many: 'Das sind zu viele Dateien für einen Tag.', five: 'Höchstens 5 Dateien pro Nachricht.', download: 'Die Datei konnte nicht geöffnet werden. Bitte versuche es noch einmal.' }, failed: 'Die Nachricht konnte nicht gesendet werden. Bitte versuche es noch einmal.', loading: 'Wird geladen…', today: 'Heute', yesterday: 'Gestern',
  },
}

const locale = (lang) => (lang === 'de' ? 'de-DE' : 'en-GB')
const time = (value, lang) => new Date(value).toLocaleTimeString(locale(lang), { hour: '2-digit', minute: '2-digit' })

function day(value, lang) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const date = new Date(value)
  const ago = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(value).setHours(0, 0, 0, 0)) / 86400000)
  if (ago === 0) return t.today
  if (ago === 1) return t.yesterday
  return date.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long' })
}

export const when = (value, lang) => (value ? new Date(value).toLocaleString(locale(lang), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
export const threadName = (thread, lang) => (thread.id === 'club' ? (lang === 'de' ? COPY.de : COPY.en).club : thread.with)

const PART = 1024 * 1024
const sizeLabel = (bytes) => (bytes >= PART ? `${(bytes / PART).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

const base64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(String(reader.result).split(',')[1])
  reader.onerror = () => reject(reader.error)
  reader.readAsDataURL(blob)
})

async function uploadFile(thread, file) {
  let id
  for (let index = 0; index * PART < file.size; index += 1) {
    const data = await base64(file.slice(index * PART, (index + 1) * PART))
    const reply = await apiRequest('/api/messages', { method: 'POST', body: JSON.stringify({ thread, id, name: file.name, size: file.size, index, data }) })
    id = reply.file.id
  }
  return id
}

// decrypted only for this reader: fetched part by part and saved from a temporary address
async function saveFile(file) {
  const parts = []
  for (let part = 0; part < file.parts; part += 1) {
    const response = await fetch(`/api/messages?file=${file.id}&part=${part}`, { credentials: 'include' })
    if (!response.ok) throw new Error('download')
    parts.push(await response.arrayBuffer())
  }
  const url = URL.createObjectURL(new Blob(parts, { type: file.type }))
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const ClipIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9.2-9.2a3.7 3.7 0 015.2 5.2l-9.2 9.2a1.8 1.8 0 01-2.6-2.6l8.5-8.5" /></svg>

const SendIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>

export function Conversation({ thread, lang, height = 380, emptyTitle = '', ideas = [] }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const [messages, setMessages] = useState(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState('')
  const [files, setFiles] = useState([])
  const picker = useRef(null)
  const scroller = useRef(null)
  const input = useRef(null)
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
    setMessages(null); setDraft(''); setFailed(''); setFiles([])
    load()
    const timer = setInterval(() => { if (!document.hidden) load() }, 15000)
    return () => clearInterval(timer)
  }, [load])

  useEffect(() => { if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight }, [messages?.length])

  // the field grows with the text
  useEffect(() => {
    const field = input.current
    if (!field) return
    field.style.height = 'auto'
    field.style.height = `${Math.min(field.scrollHeight, 160)}px`
  }, [draft])

  function attach(list) {
    const added = Array.from(list)
    const bad = added.find((file) => file.size > 15 * PART || !/\.(pdf|jpe?g|png|heic)$/i.test(file.name))
    setFailed(bad ? t.fileErrors[bad.size > 15 * PART ? 'too_large' : 'bad_type'] : files.length + added.length > 5 ? t.fileErrors.five : '')
    if (!bad) setFiles([...files, ...added].slice(0, 5))
  }

  async function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if ((!text && !files.length) || sending) return
    setSending(true); setFailed('')
    try {
      const ids = []
      for (const file of files) ids.push(await uploadFile(thread, file))
      await apiRequest('/api/messages', { method: 'POST', body: JSON.stringify({ thread, text, files: ids }) })
      setDraft(''); setFiles([])
      await load()
    } catch (error) {
      setFailed(t.fileErrors[error.message] || t.failed)
    }
    setSending(false)
  }

  return (
    <div className="msg conv" style={height ? undefined : { flex: 1 }}>
      <style>{MESSAGE_CSS}</style>
      <div ref={scroller} className="conv-list" style={height ? { height } : undefined}>
        {messages === null ? <p className="conv-state">{t.loading}</p> : null}
        {messages?.length === 0 ? (
          <div className="conv-empty">
            <p>{emptyTitle || t.empty}</p>
            {ideas.map((idea) => <button key={idea} type="button" onClick={() => { setDraft(idea); input.current?.focus() }}>{idea}</button>)}
          </div>
        ) : null}
        {messages?.map((message, index) => {
          const label = day(message.at, lang)
          return (
            <React.Fragment key={message.id}>
              {index === 0 || day(messages[index - 1].at, lang) !== label ? <p className="conv-day" style={index ? undefined : { marginTop: 'auto' }}>{label}</p> : null}
              <div className={`conv-bubble${message.mine ? ' is-mine' : ''}`}>
                {message.mine || !message.name ? null : <b>{message.name}</b>}
                {message.text ? <span>{message.text}</span> : null}
                {message.files?.map((file) => (
                  <button key={file.id} type="button" className="conv-file" onClick={() => saveFile(file).catch(() => setFailed(t.fileErrors.download))}>
                    <ClipIcon />
                    <span><strong>{file.name}</strong><em>{sizeLabel(file.size)}</em></span>
                  </button>
                ))}
                <time>{time(message.at, lang)}</time>
              </div>
            </React.Fragment>
          )
        })}
      </div>
      {failed ? <p role="alert" className="conv-error">{failed}</p> : null}
      {files.length ? (
        <div className="conv-pending">
          {files.map((file, index) => (
            <span key={`${file.name}-${index}`}>
              <b>{file.name}</b> {sizeLabel(file.size)}
              <button type="button" aria-label={`${t.remove}: ${file.name}`} title={t.remove} disabled={sending} onClick={() => setFiles(files.filter((_, at) => at !== index))}>×</button>
            </span>
          ))}
          <p>{t.privacy}</p>
        </div>
      ) : null}
      <form onSubmit={send} className="conv-compose">
        <button type="button" className="conv-clip" aria-label={t.attach} title={t.attach} disabled={sending} onClick={() => picker.current?.click()}><ClipIcon /></button>
        <input ref={picker} type="file" multiple hidden accept=".pdf,.jpg,.jpeg,.png,.heic" onChange={(e) => { attach(e.target.files); e.target.value = '' }} />
        <textarea ref={input} value={draft} rows={1} placeholder={t.placeholder} aria-label={t.placeholder} title={t.keys}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e) }} />
        <button type="submit" disabled={sending || (!draft.trim() && !files.length)} aria-label={t.send} title={t.send}><SendIcon /></button>
      </form>
    </div>
  )
}

const Avatar = ({ name }) => <span className="msg-avatar" aria-hidden="true">{String(name || '?').trim().charAt(0).toUpperCase()}</span>

export default function Inbox({ lang, initial = '', agent = false }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const { threads, viewings, loaded } = useInbox()
  const [picked, setPicked] = useState(initial)
  useEffect(() => { if (initial) setPicked(initial) }, [initial])
  const selected = threads.find((item) => item.id === picked) || threads[0]

  if (!selected) return loaded ? null : <p className="msg" style={{ color: 'rgba(25,26,32,0.56)' }}>{t.loading}</p>

  const sub = (item) => (item.id === 'club' ? t.clubHint : item.title)
  const isClub = selected.id === 'club'

  return (
    <div className={`msg inbox${threads.length > 1 ? ' has-many' : ''}`}>
      <style>{MESSAGE_CSS}</style>
      <aside className="inbox-side">
        <p className="inbox-label">{t.threads}</p>
        <div className="inbox-threads">
          {threads.map((item) => (
            <button key={item.id} type="button" className="inbox-thread" onClick={() => setPicked(item.id)} aria-pressed={item.id === selected.id}>
              <Avatar name={item.id === 'club' ? 'book.immo' : threadName(item, lang)} />
              <span className="inbox-text">
                <b>{threadName(item, lang)}</b>
                <span>{item.preview || sub(item)}</span>
              </span>
              {item.unread ? <span className="inbox-unread">{item.unread}</span> : null}
            </button>
          ))}
        </div>
        {viewings.length ? (
          <div className="inbox-viewings">
            <p className="inbox-label">{t.viewings}</p>
            {viewings.map((item) => (
              <button key={item.id} type="button" onClick={() => setPicked(item.id)}>
                <b>{when(item.at, lang)}</b>
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        ) : null}
        {!agent && threads.length === 1 ? (
          <div className="inbox-note">
            <p>{t.note}</p>
            <Link to={`/${lang}/search`}>{t.find}</Link>
          </div>
        ) : null}
      </aside>
      <section className="inbox-main">
        <header>
          <Avatar name={isClub ? 'book.immo' : threadName(selected, lang)} />
          <span className="inbox-text">
            <b>{threadName(selected, lang)}</b>
            <span>{sub(selected)}</span>
          </span>
        </header>
        <Conversation thread={selected.id} lang={lang} height={0}
          emptyTitle={agent ? t.empty : isClub ? t.emptyClub : t.emptyAgent}
          ideas={agent ? [] : isClub ? t.ideas : t.agentIdeas} />
      </section>
    </div>
  )
}
