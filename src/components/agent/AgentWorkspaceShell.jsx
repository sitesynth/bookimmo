import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAgentWorkspace } from '../../hooks/useAgentWorkspace.js'
import { useAgentApplicationThread } from '../../hooks/useAgentApplicationThread.js'
import { apiRequest } from '../../lib/api.js'
import { buildListingDetailHref } from '../../lib/listingRouting.js'
import { DocumentList } from '../profile/DocumentsPanel.jsx'
import { CSS, Heading, Icon, ui } from '../profile/ui.jsx'
import Select from '../profile/Select.jsx'
import { Conversation } from '../messages/Inbox.jsx'
import { refreshInbox } from '../../hooks/useInbox.js'

const STAGES = ['queued_for_agent', 'contact_sent', 'reply_received', 'documents_requested', 'viewing_requested', 'viewing_confirmed', 'accepted', 'rejected']

const COPY = {
  en: {
    clients: 'Applications', none: 'No applications yet. They appear here as soon as a client sends one to the club.', search: 'Client or flat',
    loading: 'Loading…', pending: 'Your account is waiting for approval. We check every new agent by hand before client data becomes visible, and you will receive an e-mail.',
    noAccess: 'This area is for approved agents.', login: 'Agent log in',
    flat: 'Applied for', openPortal: 'Open on the portal', openOurs: 'View on book.immo', status: 'Status', client: 'Client',
    letter: 'Cover letter', copy: 'Copy', copied: 'Copied', noLetter: 'The client has not written a cover letter.',
    docs: 'Documents', noDocs: 'No documents uploaded yet.',
    matches: 'Flats that fit the profile', noMatches: 'The client has not chosen districts or a budget yet.', saved: 'Saved by the client', noSaved: 'Nothing saved yet.',
    note: 'Note', notePh: 'Shown in the timeline, the client sees it too', addNote: 'Add note', timeline: 'Timeline',
    facts: { email: 'E-mail', phone: 'Phone', moveIn: 'Move-in', budget: 'Budget', districts: 'Districts', household: 'Household', occupation: 'Occupation', employment: 'Employment', income: 'Net income', nationality: 'Nationality', address: 'Current address' },
    adults: 'adults', children: 'children', pets: 'pets', shared: 'shared flat', asap: 'As soon as possible',
    emp: { full_time: 'Full-time', part_time: 'Part-time', self_employed: 'Self-employed', student: 'Student', retired: 'Retired' },
    cat: { schufa: 'SCHUFA', income: 'Income', identity: 'Identity', rent_proof: 'Rent payments', recommendation: 'Recommendation' },
    stages: { submitted: 'New', queued_for_agent: 'New', contact_sent: 'Request sent', reply_received: 'Reply received', documents_requested: 'Documents requested', viewing_requested: 'Viewing requested', viewing_confirmed: 'Viewing confirmed', accepted: 'Accepted', rejected: 'Rejected' },
  },
  de: {
    clients: 'Bewerbungen', none: 'Noch keine Bewerbungen. Sie erscheinen hier, sobald jemand eine an den Club sendet.', search: 'Name oder Wohnung',
    loading: 'Wird geladen…', pending: 'Ihr Konto wartet auf die Freigabe. Jeden neuen Agenten prüfen wir von Hand, bevor Kundendaten sichtbar werden. Sie erhalten eine E-Mail.',
    noAccess: 'Dieser Bereich ist für freigeschaltete Agenten.', login: 'Agenten-Login',
    flat: 'Beworben auf', openPortal: 'Im Portal öffnen', openOurs: 'Auf book.immo ansehen', status: 'Status', client: 'Kunde',
    letter: 'Anschreiben', copy: 'Kopieren', copied: 'Kopiert', noLetter: 'Es wurde noch kein Anschreiben verfasst.',
    docs: 'Unterlagen', noDocs: 'Noch keine Unterlagen hochgeladen.',
    matches: 'Passende Wohnungen', noMatches: 'Es sind noch keine Stadtteile und kein Budget gewählt.', saved: 'Vom Kunden gespeichert', noSaved: 'Noch nichts gespeichert.',
    note: 'Notiz', notePh: 'Erscheint im Verlauf, auch beim Kunden', addNote: 'Notiz hinzufügen', timeline: 'Verlauf',
    facts: { email: 'E-Mail', phone: 'Telefon', moveIn: 'Einzug', budget: 'Budget', districts: 'Stadtteile', household: 'Haushalt', occupation: 'Beruf', employment: 'Beschäftigung', income: 'Nettoeinkommen', nationality: 'Staatsangehörigkeit', address: 'Aktuelle Anschrift' },
    adults: 'Erwachsene', children: 'Kinder', pets: 'Haustiere', shared: 'WG', asap: 'So bald wie möglich',
    emp: { full_time: 'Vollzeit', part_time: 'Teilzeit', self_employed: 'Selbstständig', student: 'Studium', retired: 'Rente' },
    cat: { schufa: 'SCHUFA', income: 'Einkommen', identity: 'Ausweis', rent_proof: 'Mietzahlungen', recommendation: 'Empfehlung' },
    stages: { submitted: 'Neu', queued_for_agent: 'Neu', contact_sent: 'Anfrage gesendet', reply_received: 'Antwort erhalten', documents_requested: 'Unterlagen angefragt', viewing_requested: 'Besichtigung angefragt', viewing_confirmed: 'Besichtigung bestätigt', accepted: 'Zusage', rejected: 'Absage' },
  },
}

const VIEWING = {
  en: { title: 'Viewing', day: 'Day', time: 'Time', set: 'Fix the viewing', done: 'Sent to the client', chat: 'Messages with the client' },
  de: { title: 'Besichtigung', day: 'Tag', time: 'Uhrzeit', set: 'Termin festlegen', done: 'An den Kunden gesendet', chat: 'Nachrichten mit dem Kunden' },
}
const TIMES = Array.from({ length: 25 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`).map((value) => ({ value, label: value }))

// the next 45 days, as the agent's own calendar day
const days = (lang) => Array.from({ length: 45 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() + i + 1)
  const pad = (n) => String(n).padStart(2, '0')
  return { value: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, label: date.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) }
})

function Viewing({ application, lang, saving, onSet }) {
  const t = VIEWING[lang]
  const [day, setDay] = useState('')
  const [time, setTime] = useState('')
  const [done, setDone] = useState(false)
  const current = application.viewingAt ? new Date(application.viewingAt).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'full', timeStyle: 'short' }) : ''

  async function submit() {
    const result = await onSet(new Date(`${day}T${time}`).toISOString())
    if (result.ok) { setDone(true); refreshInbox() }
  }

  return (
    <section className="ag-card">
      <Heading icon="calendar">{t.title}</Heading>
      {current ? <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>{current}</p> : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div style={{ flex: '1 1 200px' }}><Select label={t.day} value={day} options={days(lang)} onChange={(value) => { setDay(value); setDone(false) }} placeholder={t.day} /></div>
        <div style={{ flex: '0 1 140px' }}><Select label={t.time} value={time} options={TIMES} onChange={(value) => { setTime(value); setDone(false) }} placeholder={t.time} /></div>
        <button type="button" className="pk-primary" disabled={saving || !day || !time} onClick={submit}>{t.set}</button>
      </div>
      {done ? <p style={{ fontSize: 13, color: ui.muted, marginTop: 10 }}>{t.done}</p> : null}
    </section>
  )
}

const langOf = (pathname) => (/^\/de(\/|$)/.test(pathname) ? 'de' : 'en')

function Flats({ items, lang, empty }) {
  if (!items.length) return <p style={{ fontSize: 13, color: ui.muted }}>{empty}</p>
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 10 }}>
      {items.map((item) => (
        <Link key={`${item.source}-${item.id}`} to={buildListingDetailHref(lang, item)} target="_blank" style={{ display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: ui.radius, overflow: 'hidden', border: `1px solid ${ui.line}`, textDecoration: 'none', color: ui.ink, minWidth: 0 }}>
          <span style={{ aspectRatio: '4 / 3', background: item.imageUrl ? `center / cover no-repeat url("${item.imageUrl}")` : ui.cream }} />
          <span style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b style={{ fontSize: 14 }}>{item.priceLabel}</b>
            <span style={{ fontSize: 12, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.title}</span>
            <span style={{ fontSize: 11, color: ui.muted }}>{[item.roomsLabel, item.areaLabel].filter(Boolean).join(' · ')}</span>
          </span>
        </Link>
      ))}
    </div>
  )
}

export default function AgentWorkspaceShell() {
  const location = useLocation()
  const lang = langOf(location.pathname)
  const t = COPY[lang]
  const { applications, loading, saving, error, updateApplication } = useAgentWorkspace({})
  const [selectedId, setSelectedId] = useState('')
  const [term, setTerm] = useState('')
  const [client, setClient] = useState(null)
  const [documents, setDocuments] = useState([])
  const [note, setNote] = useState('')
  const [noted, setNoted] = useState([])
  const [copied, setCopied] = useState(false)

  const selected = applications.find((item) => String(item.id) === selectedId) || applications[0] || null
  const { thread } = useAgentApplicationThread(selected ? String(selected.id) : '')
  const clientId = selected?.userId || ''

  useEffect(() => {
    setClient(null)
    setDocuments([])
    if (!clientId) return undefined
    let alive = true
    apiRequest(`/api/agent/client?id=${encodeURIComponent(clientId)}`).then((data) => { if (alive) setClient(data) }).catch(() => {})
    apiRequest(`/api/documents?client=${encodeURIComponent(clientId)}`).then((data) => { if (alive) setDocuments(data.documents || []) }).catch(() => {})
    return () => { alive = false }
  }, [clientId])

  useEffect(() => { setNote(''); setNoted([]); setCopied(false) }, [selected?.id])

  if (loading) return <p style={{ fontFamily: ui.font, color: ui.muted }}>{t.loading}</p>

  if (error === 'agent_pending' || /Authentication required|Agent access required/.test(error)) {
    return (
      <section className="pk" style={{ background: '#fff', borderRadius: 24, padding: 28, border: `1px solid ${ui.line}` }}>
        <style>{CSS}</style>
        <p style={{ fontSize: 15, lineHeight: 1.7, maxWidth: 640 }}>{error === 'agent_pending' ? t.pending : t.noAccess}</p>
        {error === 'agent_pending' ? null : <Link to={`/${lang}/agent-log-in`} className="pk-primary" style={{ display: 'inline-flex', marginTop: 20, color: '#fff', textDecoration: 'none' }}>{t.login}</Link>}
      </section>
    )
  }

  const list = applications.filter((item) => `${item.client.name} ${item.client.email} ${item.listing.title}`.toLowerCase().includes(term.trim().toLowerCase()))
  const who = selected?.client
  const household = who ? [
    who.adults ? `${who.adults} ${t.adults}` : '', who.children ? `${who.children} ${t.children}` : '',
    who.pets === 'yes' ? t.pets : '', who.shared === 'yes' ? t.shared : '',
  ].filter(Boolean).join(', ') : ''
  const facts = who ? [
    ['email', who.email], ['phone', who.phone], ['moveIn', who.moveInDate === 'ASAP' ? t.asap : who.moveInDate],
    ['budget', who.budget ? `${Number(who.budget).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')} €` : ''],
    ['districts', who.preferredDistricts], ['household', household], ['occupation', who.occupation],
    ['employment', t.emp[who.employment] || who.employment], ['income', who.income ? `${who.income} €` : ''],
    ['nationality', who.nationality], ['address', [who.address, who.city, who.country ? new Intl.DisplayNames([lang], { type: 'region' }).of(who.country) : ''].filter(Boolean).join(', ')],
  ] : []
  const events = [...noted, ...(thread.events || [])]

  async function addNote() {
    const text = note.trim()
    if (!text) return
    const result = await updateApplication(selected.id, { agentNote: text })
    if (result.ok) {
      setNoted((items) => [{ id: `new-${Date.now()}`, body: text, occurredAt: new Date().toISOString() }, ...items])
      setNote('')
    }
  }

  return (
    <div className="pk ag">
      <style>{CSS}{`
        .ag { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 20px; align-items: start; }
        .ag-card { background: #fff; border: 1px solid rgba(25,26,32,.08); border-radius: 20px; padding: 20px; min-width: 0; }
        @media (max-width: 900px) { .ag { grid-template-columns: minmax(0, 1fr); } }
      `}</style>

      <aside className="ag-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Heading icon="people" aside={applications.length || null}>{t.clients}</Heading>
        {applications.length > 5 ? <input className="pk-input" value={term} onChange={(e) => setTerm(e.target.value)} placeholder={t.search} /> : null}
        {!applications.length ? <p style={{ fontSize: 13, lineHeight: 1.6, color: ui.muted }}>{t.none}</p> : null}
        {list.map((item) => {
          const on = item.id === selected?.id
          return (
            <button key={item.id} type="button" onClick={() => setSelectedId(String(item.id))} aria-pressed={on}
              style={{ textAlign: 'left', padding: 12, borderRadius: ui.radius, border: `1px solid ${on ? ui.accent : ui.line}`, background: on ? ui.accentSoft : '#fff' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <b style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.client.name || item.client.email}</b>
                <span style={{ fontSize: 11, color: ui.accentText, whiteSpace: 'nowrap' }}>{t.stages[item.stage] || item.stage}</span>
              </span>
              <span style={{ display: 'block', fontSize: 12, color: ui.muted, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.listing.title || item.propertyId}</span>
            </button>
          )
        })}
      </aside>

      {selected ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          {error ? <p role="alert" style={{ color: '#c0392b', fontSize: 13 }}>{error}</p> : null}

          <section className="ag-card">
            <Heading icon="home">{t.flat}</Heading>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {selected.listing.imageUrl ? <img src={selected.listing.imageUrl} alt="" style={{ width: 200, height: 140, objectFit: 'cover', borderRadius: ui.radius }} /> : null}
              <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.35 }}>{selected.listing.title || selected.propertyId}</p>
                <p style={{ fontSize: 13, color: ui.muted, marginTop: 6 }}>{selected.listing.address}</p>
                <p style={{ fontSize: 20, fontWeight: 700, marginTop: 8 }}>{selected.listing.priceLabel}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {selected.listing.sourceUrl ? <a href={selected.listing.sourceUrl} target="_blank" rel="noreferrer" className="pk-primary" style={{ color: '#fff', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>{t.openPortal}</a> : null}
                  {selected.listing.externalId ? <Link to={buildListingDetailHref(lang, { source: selected.listing.source, id: selected.listing.externalId, slug: selected.listing.slug })} target="_blank" className="pk-ghost" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>{t.openOurs}</Link> : null}
                </div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: ui.muted, margin: '16px 0 8px' }}>{t.status}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {STAGES.map((stage) => (
                <button key={stage} type="button" className="pk-chip" disabled={saving} aria-pressed={selected.stage === stage} onClick={() => updateApplication(selected.id, { stage })}>{t.stages[stage]}</button>
              ))}
            </div>
          </section>

          <Viewing key={selected.id} application={selected} lang={lang} saving={saving} onSet={(viewingAt) => updateApplication(selected.id, { stage: 'viewing_confirmed', viewingAt })} />

          <section className="ag-card">
            <Heading icon="letter">{VIEWING[lang].chat}</Heading>
            <Conversation thread={String(selected.id)} lang={lang} height={300} />
          </section>

          <section className="ag-card">
            <Heading icon="id">{t.client}: {who.name}</Heading>
            <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, margin: 0 }}>
              {facts.map(([key, value]) => (
                <div key={key} style={{ minWidth: 0 }}>
                  <dt style={{ fontSize: 12, color: ui.muted }}>{t.facts[key]}</dt>
                  <dd style={{ margin: '4px 0 0', fontSize: 14, overflowWrap: 'anywhere' }}>{value || '—'}</dd>
                </div>
              ))}
            </dl>
            {who.about ? <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16, whiteSpace: 'pre-wrap' }}>{who.about}</p> : null}
          </section>

          <div className="pk-two">
            <section className="ag-card">
              <Heading icon="letter">{t.letter}</Heading>
              <p style={{ fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap', color: selected.coverMessage ? ui.ink : ui.muted }}>{selected.coverMessage || t.noLetter}</p>
              {selected.coverMessage ? <button type="button" className="pk-ghost" style={{ marginTop: 12 }} onClick={() => navigator.clipboard.writeText(selected.coverMessage).then(() => setCopied(true))}>{copied ? t.copied : t.copy}</button> : null}
            </section>
            <section className="ag-card" style={{ background: ui.cream }}>
              <Heading icon="shield" aside={documents.length || null}>{t.docs}</Heading>
              {documents.length ? <DocumentList documents={documents} labels={t.cat} lang={lang} /> : <p style={{ fontSize: 13, color: ui.muted }}>{t.noDocs}</p>}
            </section>
          </div>

          <section className="ag-card">
            <Heading icon="pin" aside={client?.matchesTotal || null}>{t.matches}</Heading>
            {client ? <Flats items={client.matches} lang={lang} empty={t.noMatches} /> : <p style={{ fontSize: 13, color: ui.muted }}>{t.loading}</p>}
          </section>

          <section className="ag-card">
            <Heading icon="check" aside={client?.favorites.length || null}>{t.saved}</Heading>
            {client ? <Flats items={client.favorites} lang={lang} empty={t.noSaved} /> : <p style={{ fontSize: 13, color: ui.muted }}>{t.loading}</p>}
          </section>

          <section className="ag-card">
            <Heading icon="calendar">{t.timeline}</Heading>
            <textarea className="pk-input" aria-label={t.note} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} style={{ minHeight: 80 }} />
            <button type="button" className="pk-primary" style={{ marginTop: 10 }} disabled={saving || !note.trim()} onClick={addNote}>{t.addNote}</button>
            {events.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: `1px solid ${ui.line}`, marginTop: 10 }}>
                <Icon name="check" size={16} />
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                  <b>{item.title || t.note}</b>
                  {item.body ? <div>{item.body}</div> : null}
                  <div style={{ fontSize: 11, color: ui.muted }}>{item.occurredAt ? new Date(item.occurredAt).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB') : ''}</div>
                </div>
              </div>
            ))}
          </section>
        </div>
      ) : null}
    </div>
  )
}
