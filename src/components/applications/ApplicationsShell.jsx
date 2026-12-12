import React, { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useApplications } from '../../hooks/useApplications.js'
import { useApplicationThread } from '../../hooks/useApplicationThread.js'
import { usePropertiesByIds } from '../../hooks/usePropertiesByIds.js'
import { useProfile } from '../../hooks/useProfile.js'
import { buildListingDetailHref } from '../../lib/listingRouting.js'
import { hasImpossiblePrice } from '../../lib/listingLabels.js'

const STOCK_IMGS = [
  '/assets/images/YB8HvCRaMzDFv3gr1oraLARMV10.jpg',
  '/assets/images/uJIxALexex0qutxW0BGT1e8RZU.jpg',
  '/assets/images/6tsHyqe0lsOpKgANd4B3r8lEwak.jpg',
  '/assets/images/gRIsS7b7H7QhFCmWRl88B6uVZMQ.jpg',
  '/assets/images/bmKq0zjCmV9aMdk4qbciIhZPU.jpg',
]

const INPUT = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 14,
  border: '1px solid rgba(25,26,32,0.12)',
  backgroundColor: 'white',
  fontFamily: '"Lexend", sans-serif',
  fontSize: 14,
  color: 'rgb(25,26,32)',
  outline: 'none',
}

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

const COPY = {
  en: {
    locale: 'en-GB',
    draft: 'Draft',
    stages: {},
    provider: 'Provider', agent: 'Bookimmo agent', inbound: 'Inbound', outbound: 'Outbound',
    noText: 'No message text.', attachment: (n) => `Attachment ${n}`,
    emptyEyebrow: 'Applications', emptyTitle: 'No applications yet',
    emptyBody: 'Click Apply on a listing in search. This page then shows its status, messages, timeline, cover letter and documents.',
    browse: 'Browse properties',
    total: 'Total', totalHint: 'All applications and drafts.',
    drafts: 'Drafts', draftsHint: 'Applications still being prepared.',
    submitted: 'Submitted', submittedHint: 'Applications already marked as sent.',
    fPrice: 'Rent', fArea: 'Area', fPerSqm: 'Per m²', fRooms: 'Rooms', fMap: 'On the map', fListing: 'Listing', fOpen: 'Open',
    documents: 'Documents', documentsHint: 'Ready to attach to an application.',
    list: 'Your applications', property: (id) => `Property #${id}`,
    lastActivity: (d) => `Last activity ${d}`, updated: (d) => `Updated ${d}`,
    syncing: 'Syncing messages…', loadingSel: 'Loading selected application…',
    detailsLoading: 'Listing details are still loading', propertyFallback: 'Property',
    rooms: (n) => `${n} rooms`, roomsReq: 'Rooms on request', priceReq: 'Price on request',
    stage: 'Stage', lastAct: 'Last activity', counterparty: 'Counterparty', conversation: 'Conversation', notLinked: 'Not linked yet',
    sync: 'Provider sync', linked: () => 'Linked to the provider conversation', waiting: 'Waiting for the link to the provider conversation.',
    s1: '1. Profile', s2: '2. Documents', s3: '3. Cover letter', s4: '4. Review',
    readiness: 'Profile completeness:',
    profileText: 'Your applicant profile comes from the profile page. Before sending, make sure household, employment and contact details are complete.',
    openProfile: 'Open profile',
    docsText: 'This application reuses the documents from your profile. Complete them first so the cover letter can reflect the full package.',
    missing: 'Missing', ready: 'Ready', manageDocs: 'Manage documents',
    letterTitle: 'Application letter',
    letterText: 'The AI drafts a tailored message from the property, your profile, household, income, preferred language and uploaded documents.',
    generating: 'Generating…', generate: (l) => `Generate with AI (${l})`, useBase: 'Use profile base',
    placeholder: 'Hello, we are very interested in this property...',
    readyTitle: 'Ready to submit', missingTitle: 'Parts of the package are still missing',
    reviewLine: (a, b, c) => `Profile: ${a ? 'ok' : 'needs work'}. Cover letter: ${b ? 'ok' : 'missing'}. Documents: ${c ? 'ok' : 'not enough core documents'}.`,
    saving: 'Saving…', submittedBtn: 'Submitted', markSubmitted: 'Mark as submitted', openListing: 'Open listing',
    activity: 'Application activity', history: 'History and messaging',
    messages: 'Messages', timeline: 'Timeline',
    loadingAct: 'Loading application activity…',
    noMessages: 'No messages yet. Replies will appear here as soon as they arrive.',
    noEvents: 'No timeline events yet. Sent applications and replies will show up here.',
    letterSaved: 'Application letter saved.', letterFail: 'Could not generate a cover letter.',
    letterFallback: 'Cover letter generated from the standard template.', letterDone: (l) => `Cover letter generated in ${l}.`,
    marked: 'Application marked as submitted.',
  },
  de: {
    locale: 'de-DE',
    draft: 'Entwurf',
    stages: {
      draft: 'Entwurf', submitted: 'Gesendet', contact_sent: 'Anfrage gesendet', reply_received: 'Antwort erhalten',
      viewing_requested: 'Besichtigung angefragt', viewing_confirmed: 'Besichtigung bestätigt',
      documents_requested: 'Unterlagen angefragt', accepted: 'Zugesagt', rejected: 'Abgelehnt',
    },
    provider: 'Anbieter', agent: 'Bookimmo-Agent', inbound: 'Eingehend', outbound: 'Ausgehend',
    noText: 'Kein Nachrichtentext.', attachment: (n) => `Anhang ${n}`,
    emptyEyebrow: 'Bewerbungen', emptyTitle: 'Noch keine Bewerbungen',
    emptyBody: 'Klicke in der Suche bei einer Wohnung auf Bewerben. Hier siehst du dann Status, Nachrichten, Verlauf, Anschreiben und Unterlagen.',
    browse: 'Wohnungen ansehen',
    total: 'Gesamt', totalHint: 'Alle Bewerbungen und Entwürfe.',
    drafts: 'Entwürfe', draftsHint: 'Bewerbungen in Vorbereitung.',
    submitted: 'Gesendet', submittedHint: 'Bewerbungen, die als gesendet markiert sind.',
    fPrice: 'Miete', fArea: 'Fläche', fPerSqm: 'Pro m²', fRooms: 'Zimmer', fMap: 'Auf der Karte', fListing: 'Inserat', fOpen: 'Öffnen',
    documents: 'Unterlagen', documentsHint: 'Bereit für deine Bewerbung.',
    list: 'Deine Bewerbungen', property: (id) => `Objekt #${id}`,
    lastActivity: (d) => `Letzte Aktivität ${d}`, updated: (d) => `Aktualisiert ${d}`,
    syncing: 'Nachrichten werden abgeglichen…', loadingSel: 'Bewerbung wird geladen…',
    detailsLoading: 'Angebotsdetails werden noch geladen', propertyFallback: 'Objekt',
    rooms: (n) => `${n} Zimmer`, roomsReq: 'Zimmer auf Anfrage', priceReq: 'Preis auf Anfrage',
    stage: 'Status', lastAct: 'Letzte Aktivität', counterparty: 'Gegenseite', conversation: 'Konversation', notLinked: 'Noch nicht verknüpft',
    sync: 'Abgleich mit dem Anbieter', linked: () => 'Mit der Konversation des Anbieters verknüpft', waiting: 'Warte auf die Verknüpfung mit der Konversation des Anbieters.',
    s1: '1. Profil', s2: '2. Unterlagen', s3: '3. Anschreiben', s4: '4. Prüfen',
    readiness: 'Profil vollständig:',
    profileText: 'Dein Bewerberprofil stammt von der Profilseite. Prüfe vor dem Senden, dass Haushalt, Beschäftigung und Kontaktdaten vollständig sind.',
    openProfile: 'Profil öffnen',
    docsText: 'Diese Bewerbung nutzt die Unterlagen aus deinem Profil. Vervollständige sie zuerst, damit das Anschreiben das ganze Paket berücksichtigt.',
    missing: 'Fehlt', ready: 'Vorhanden', manageDocs: 'Unterlagen verwalten',
    letterTitle: 'Anschreiben',
    letterText: 'Die KI verfasst eine passende Nachricht aus Wohnung, Profil, Haushalt, Einkommen, bevorzugter Sprache und hochgeladenen Unterlagen.',
    generating: 'Wird erstellt…', generate: (l) => `Mit KI erstellen (${l})`, useBase: 'Profilvorlage verwenden',
    placeholder: 'Guten Tag, wir interessieren uns sehr für diese Wohnung...',
    readyTitle: 'Bereit zum Senden', missingTitle: 'Im Paket fehlen noch Teile',
    reviewLine: (a, b, c) => `Profil: ${a ? 'ok' : 'unvollständig'}. Anschreiben: ${b ? 'ok' : 'fehlt'}. Unterlagen: ${c ? 'ok' : 'zu wenige Kernunterlagen'}.`,
    saving: 'Wird gespeichert…', submittedBtn: 'Gesendet', markSubmitted: 'Als gesendet markieren', openListing: 'Angebot öffnen',
    activity: 'Aktivität zur Bewerbung', history: 'Verlauf und Nachrichten',
    messages: 'Nachrichten', timeline: 'Verlauf',
    loadingAct: 'Aktivität wird geladen…',
    noMessages: 'Noch keine Nachrichten. Antworten erscheinen hier, sobald sie eintreffen.',
    noEvents: 'Noch keine Verlaufseinträge. Gesendete Bewerbungen und Antworten erscheinen hier.',
    letterSaved: 'Anschreiben gespeichert.', letterFail: 'Anschreiben konnte nicht erstellt werden.',
    letterFallback: 'Anschreiben aus der Standardvorlage erstellt.', letterDone: (l) => `Anschreiben auf ${l} erstellt.`,
    marked: 'Bewerbung als gesendet markiert.',
  },
}

function useT() {
  const { pathname } = useLocation()
  return COPY[readLang(pathname) === 'de' ? 'de' : 'en']
}

function propertyImage(property, index) {
  return property?.imageUrl
    ? property.imageUrl
    : STOCK_IMGS[index % STOCK_IMGS.length]
}

function formatStatus(status, t) {
  if (!status) return t.draft
  return t.stages[status] || status.charAt(0).toUpperCase() + status.slice(1)
}

function formatStage(stage, t) {
  if (!stage) return t.draft
  if (t.stages[stage]) return t.stages[stage]
  return String(stage)
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function formatDateTime(value, locale) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(locale)
}

function stageTone(stage) {
  switch (stage) {
    case 'reply_received':
    case 'viewing_requested':
    case 'viewing_confirmed':
    case 'documents_requested':
      return { background: 'rgba(255,184,0,0.14)', color: 'rgb(25,26,32)' }
    case 'accepted':
      return { background: 'rgba(39,174,96,0.12)', color: '#1f7a44' }
    case 'rejected':
      return { background: 'rgba(214,83,79,0.12)', color: '#b23d37' }
    default:
      return { background: 'rgba(25,26,32,0.08)', color: 'rgb(25,26,32)' }
  }
}

function StepPill({ active, done, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: active ? '1px solid rgb(25,26,32)' : '1px solid rgba(25,26,32,0.08)',
        borderRadius: 4,
        padding: '11px 18px',
        backgroundColor: active ? 'rgb(25,26,32)' : done ? 'rgba(255,184,0,0.14)' : 'white',
        color: active ? 'rgb(245,245,245)' : 'rgb(25,26,32)',
        fontFamily: '"Lexend", sans-serif',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}

function StatusBadge({ stage }) {
  const t = useT()
  const tone = stageTone(stage)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: 999,
        padding: '7px 10px',
        backgroundColor: tone.background,
        color: tone.color,
        fontFamily: '"Lexend", sans-serif',
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {formatStage(stage, t)}
    </span>
  )
}

function UnreadPill({ count }) {
  if (!count) return null
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 24,
        height: 24,
        padding: '0 8px',
        borderRadius: 999,
        backgroundColor: 'rgb(25,26,32)',
        color: 'rgb(245,245,245)',
        fontFamily: '"Lexend", sans-serif',
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {count}
    </span>
  )
}

function ThreadMetaCard({ label, value, accent = 'rgb(248,246,241)' }) {
  return (
    <div style={{ padding: 16, borderRadius: 18, backgroundColor: accent, border: '1px solid rgba(25,26,32,0.06)' }}>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.5)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</p>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 600, color: 'rgb(25,26,32)', marginTop: 8, lineHeight: 1.5 }}>{value || '—'}</p>
    </div>
  )
}

function MessageCard({ message }) {
  const t = useT()
  const inbound = message.direction === 'inbound'
  return (
    <div
      style={{
        padding: 16,
        borderRadius: 18,
        backgroundColor: inbound ? 'rgb(248,246,241)' : 'rgba(25,26,32,0.04)',
        border: `1px solid ${inbound ? 'rgba(25,26,32,0.08)' : 'rgba(25,26,32,0.06)'}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 700, color: 'rgb(25,26,32)' }}>
            {message.senderName || (inbound ? t.provider : t.agent)}
          </p>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.54)', marginTop: 4 }}>
            {inbound ? t.inbound : t.outbound} · {formatDateTime(message.messageTimestamp, t.locale)}
          </p>
        </div>
        {message.isUnreadForClient && inbound ? <UnreadPill count={1} /> : null}
      </div>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.7, color: 'rgba(25,26,32,0.76)', marginTop: 12, whiteSpace: 'pre-wrap' }}>
        {message.bodyText || t.noText}
      </p>
      {message.attachments?.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {message.attachments.map((attachment, index) => (
            <span
              key={`${attachment.name || attachment.url || index}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: 999,
                padding: '8px 10px',
                backgroundColor: 'white',
                border: '1px solid rgba(25,26,32,0.08)',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 12,
                color: 'rgb(25,26,32)',
              }}
            >
              {attachment.name || attachment.url || t.attachment(index + 1)}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function EventRow({ event }) {
  const t = useT()
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '140px minmax(0, 1fr)', gap: 14, alignItems: 'start' }}>
      <p style={{ fontFamily: '"Fragment Mono", monospace', fontSize: 11, color: 'rgba(25,26,32,0.5)', marginTop: 2 }}>
        {formatDateTime(event.occurredAt, t.locale)}
      </p>
      <div style={{ padding: 14, borderRadius: 16, border: '1px solid rgba(25,26,32,0.08)', backgroundColor: 'white' }}>
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 700, color: 'rgb(25,26,32)' }}>
          {event.title || formatStage(event.eventType, t)}
        </p>
        {event.body ? (
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, lineHeight: 1.6, color: 'rgba(25,26,32,0.68)', marginTop: 8 }}>
            {event.body}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function Fact({ icon, label, value, href, to }) {
  const style = { display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 12px', borderRadius: 12, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', fontFamily: '"Lexend", sans-serif', color: 'rgb(25,26,32)', textDecoration: 'none', minWidth: 0 }
  const body = (
    <>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgb(255,102,37)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
      <span style={{ fontSize: 12, color: 'rgba(25,26,32,0.54)' }}>{label}</span>
      <span lang="de" className="apps-fact-value" style={{ fontSize: 17, fontWeight: 700, overflowWrap: 'anywhere', hyphens: 'auto' }}>{value}</span>
    </>
  )
  if (to) return <Link to={to} style={style}>{body}</Link>
  if (href) return <a href={href} target="_blank" rel="noreferrer" style={style}>{body}</a>
  return <div style={style}>{body}</div>
}

// Six tiles, so they always pair up: 3x2, or 2x3 on phones.
function PropertyFacts({ property, lang, t }) {
  const price = Number(property?.price)
  const area = Number(property?.areaSqm)
  const hidden = hasImpossiblePrice(property)
  const perSqm = !hidden && price > 0 && area > 0 ? `€ ${(price / area).toLocaleString(t.locale, { maximumFractionDigits: 1 })}` : '—'
  const address = property?.address || property?.district
  // "65931 Frankfurt am Main, Sindlingen" -> the city follows the postcode
  const city = property?.city || /\b\d{5}\s+([^,]+)/.exec(property?.address || '')?.[1]?.trim()
  return (
    <div className="apps-facts">
      <Fact label={t.fPrice} value={hidden ? '—' : property?.priceLabel || (price ? `€ ${price.toLocaleString(t.locale)}` : '—')}
        icon={<path d="M17 6.5A7 7 0 007 12a7 7 0 0010 5.5M4 10.5h9M4 13.5h8" />} />
      <Fact label={t.fArea} value={property?.areaLabel || (area ? `${area.toLocaleString(t.locale)} m²` : '—')}
        icon={<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" />} />
      <Fact label={t.fPerSqm} value={perSqm}
        icon={<><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="M8 16l8-8M8.5 9h.01M15.5 15h.01" /></>} />
      <Fact label={t.fRooms} value={Number(property?.rooms) ? Number(property.rooms).toLocaleString(t.locale) : '—'}
        icon={<><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5" /><circle cx="7" cy="11" r="1.6" /></>} />
      <Fact label={city || t.fMap} value={property?.district || city || t.fOpen}
        href={address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : undefined}
        icon={<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>} />
      <Fact label={t.fListing} value={t.fOpen} to={property ? buildListingDetailHref(lang, property) : undefined}
        icon={<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6" />} />
    </div>
  )
}

function MagicWandIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M4 20L14.5 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13 4L13.8 6.2L16 7L13.8 7.8L13 10L12.2 7.8L10 7L12.2 6.2L13 4Z" fill="currentColor" />
      <path d="M18 11L18.5 12.5L20 13L18.5 13.5L18 15L17.5 13.5L16 13L17.5 12.5L18 11Z" fill="currentColor" />
      <circle cx="6.5" cy="17.5" r="1.8" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export default function ApplicationsShell() {
  const location = useLocation()
  const lang = readLang(location.pathname)
  const t = useT()
  const query = new URLSearchParams(location.search)
  const {
    applications,
    applicationCount,
    draftCount,
    submittedCount,
    loading,
    saving,
    updateApplication,
  } = useApplications()
  const { properties, loading: propertiesLoading } = usePropertiesByIds(applications.map((item) => item.propertyId))
  const { profile, completionPercent, documentStats } = useProfile()
  const [selectedId, setSelectedId] = useState(query.get('application') || '')
  const [currentStep, setCurrentStep] = useState('profile')
  const [threadTab, setThreadTab] = useState('messages')
  const [notice, setNotice] = useState('')
  const [coverDraft, setCoverDraft] = useState('')
  const [generatingLetter, setGeneratingLetter] = useState(false)

  useEffect(() => {
    const paramId = query.get('application')
    if (paramId) {
      setSelectedId(paramId)
      return
    }
    if (!selectedId && applications[0]?.id) {
      setSelectedId(String(applications[0].id))
    }
  }, [applications, query, selectedId])

  const propertiesById = new Map(properties.map((property) => [String(property.id), property]))
  const selectedApplication = applications.find((item) => String(item.id) === String(selectedId)) || applications[0] || null
  const selectedProperty = selectedApplication ? propertiesById.get(String(selectedApplication.propertyId)) : null
  const { thread, loading: threadLoading, syncing: threadSyncing, error: threadError } = useApplicationThread(selectedApplication)

  useEffect(() => {
    if (!selectedApplication) return
    setCoverDraft(selectedApplication.coverMessage || profile.coverLetterTemplate || '')
  }, [profile.coverLetterTemplate, selectedApplication])

  const stepState = useMemo(() => {
    const profileDone = completionPercent >= 60
    const docsDone = documentStats.readyCount >= 3
    const coverDone = Boolean(selectedApplication?.coverMessage?.trim())
    const reviewDone = profileDone && coverDone && docsDone
    return { profileDone, coverDone, docsDone, reviewDone }
  }, [completionPercent, documentStats.readyCount, selectedApplication])

  const activeApplication = thread.application
    ? {
        ...selectedApplication,
        status: thread.application.status || selectedApplication?.status,
        stage: thread.application.stage || selectedApplication?.stage,
        lastMessageAt: thread.application.last_message_at || selectedApplication?.lastMessageAt,
        lastMessagePreview: thread.application.last_message_preview || selectedApplication?.lastMessagePreview,
        unreadCount: Number(thread.application.unread_count || selectedApplication?.unreadCount || 0),
        providerConversationId: thread.application.provider_conversation_id || selectedApplication?.providerConversationId,
        providerExposeId: thread.application.provider_expose_id || selectedApplication?.providerExposeId,
      }
    : selectedApplication

  async function saveCoverMessage(value) {
    if (!selectedApplication) return
    const result = await updateApplication(selectedApplication.id, { coverMessage: value })
    if (result.ok) setNotice(t.letterSaved)
  }

  async function generateCoverLetter() {
    if (!selectedApplication) return
    setGeneratingLetter(true)
    setNotice('')
    try {
      const response = await fetch('/api/generate-cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: profile.preferredLanguage || lang,
          property: selectedProperty || { id: selectedApplication.propertyId, title: selectedApplication.title },
          profile,
          application: selectedApplication,
        }),
      })
      const json = await response.json()
      const text = json?.text || ''
      if (!text.trim()) {
        setNotice(t.letterFail)
        setGeneratingLetter(false)
        return
      }
      setCoverDraft(text)
      await saveCoverMessage(text)
      setNotice(json?.fallback ? t.letterFallback : t.letterDone(profile.preferredLanguage || lang))
    } catch {
      setNotice(t.letterFail)
    }
    setGeneratingLetter(false)
  }

  async function submitApplication() {
    if (!selectedApplication) return
    const result = await updateApplication(selectedApplication.id, { status: 'submitted' })
    if (result.ok) setNotice(t.marked)
  }

  if (!applications.length && !loading) {
    return (
      <section style={{ padding: 28, borderRadius: 28, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', boxShadow: '0 18px 48px rgba(25,26,32,0.06)' }}>
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.52)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t.emptyEyebrow}</p>
        <h2 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 30, color: 'rgb(25,26,32)', marginTop: 8 }}>{t.emptyTitle}</h2>
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, lineHeight: 1.65, color: 'rgba(25,26,32,0.68)', marginTop: 12, maxWidth: 760 }}>
          {t.emptyBody}
        </p>
        <Link to={`/${lang}/search`} style={{ display: 'inline-flex', marginTop: 28, textDecoration: 'none', borderRadius: 4, padding: '12px 22px', backgroundColor: 'rgb(25,26,32)', color: 'rgb(245,245,245)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600 }}>
          {t.browse}
        </Link>
      </section>
    )
  }

  return (
    <>
      <style>{`
        .apps-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .apps-main { display: grid; grid-template-columns: 340px minmax(0, 1fr); gap: 20px; align-items: start; }
        .apps-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
        @media (max-width: 1100px) {
          .apps-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .apps-main { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 560px) {
          .apps-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .apps-fact-value { font-size: 15px !important; }
          .apps-stats { gap: 10px; }
          .apps-stats > div { padding: 16px !important; border-radius: 18px !important; }
        }
      `}</style>
      <section className="apps-stats">
        {[
          { label: t.total, value: applicationCount, hint: t.totalHint },
          { label: t.drafts, value: draftCount, hint: t.draftsHint },
          { label: t.submitted, value: submittedCount, hint: t.submittedHint },
          { label: t.documents, value: `${documentStats.readyCount}/${documentStats.requiredCount}`, hint: t.documentsHint },
        ].map((item) => (
          <div key={item.label} style={{ padding: 22, borderRadius: 24, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', boxShadow: '0 18px 48px rgba(25,26,32,0.06)' }}>
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.52)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.label}</p>
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 34, fontWeight: 700, color: 'rgb(25,26,32)', marginTop: 8 }}>{item.value}</p>
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.62)', marginTop: 10 }}>{item.hint}</p>
          </div>
        ))}
      </section>

      <section className="apps-main">
        <div style={{ padding: 22, borderRadius: 24, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', boxShadow: '0 18px 48px rgba(25,26,32,0.06)' }}>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.52)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t.list}</p>
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {applications.map((application) => {
              const property = propertiesById.get(String(application.propertyId))
              return (
                <button
                  type="button"
                  key={application.id}
                  onClick={() => setSelectedId(String(application.id))}
                  style={{
                    textAlign: 'left',
                    padding: 14,
                    borderRadius: 18,
                    border: String(application.id) === String(selectedApplication?.id) ? '1px solid rgb(25,26,32)' : '1px solid rgba(25,26,32,0.08)',
                    backgroundColor: String(application.id) === String(selectedApplication?.id) ? 'rgb(248,246,241)' : 'white',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                    <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 600, color: 'rgb(25,26,32)', flex: 1 }}>
                      {property?.title || application.title || t.property(application.propertyId)}
                    </p>
                    <UnreadPill count={Number(application.unreadCount || 0)} />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                    <StatusBadge stage={application.stage || application.status} />
                    {application.lastMessageAt ? (
                      <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.54)' }}>
                        {t.lastActivity(new Date(application.lastMessageAt).toLocaleDateString(t.locale))}
                      </span>
                    ) : null}
                  </div>
                  {application.lastMessagePreview ? (
                    <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.6)', lineHeight: 1.5, marginTop: 8 }}>
                      {application.lastMessagePreview}
                    </p>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        {loading || propertiesLoading || !selectedApplication ? (
          <section style={{ padding: 24, borderRadius: 24, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)' }}>
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.64)' }}>{t.loadingSel}</p>
          </section>
        ) : (
          <section style={{ padding: 24, borderRadius: 24, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', boxShadow: '0 18px 48px rgba(25,26,32,0.06)' }}>
            <article style={{ display: 'flex', flexDirection: 'column', borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgb(248,246,241)', border: '1px solid rgba(25,26,32,0.06)' }}>
              <div style={{ position: 'relative', height: 'clamp(220px, 32vw, 360px)' }}>
                <img src={propertyImage(selectedProperty, 0)} alt={selectedProperty?.title || selectedApplication.title || t.propertyFallback} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <StatusBadge stage={activeApplication?.stage || activeApplication?.status} />
                  <UnreadPill count={Number(activeApplication?.unreadCount || 0)} />
                  <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.54)' }}>
                    {t.updated(new Date(activeApplication?.updatedAt || activeApplication?.createdAt || Date.now()).toLocaleDateString(t.locale))}
                  </span>
                  {threadSyncing ? <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.54)' }}>{t.syncing}</span> : null}
                </div>

                <div>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 24, fontWeight: 700, color: 'rgb(25,26,32)' }}>
                    {selectedProperty?.title || selectedApplication.title || t.property(selectedApplication.propertyId)}
                  </p>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.56)', marginTop: 8 }}>
                    {selectedProperty?.address || selectedProperty?.district || selectedProperty?.postcode || t.detailsLoading}
                  </p>
                </div>

                <PropertyFacts property={selectedProperty} lang={lang} t={t} />
              </div>
            </article>

            <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              <ThreadMetaCard label={t.stage} value={formatStage(activeApplication?.stage || activeApplication?.status, t)} />
              <ThreadMetaCard label={t.lastAct} value={formatDateTime(activeApplication?.lastMessageAt, t.locale)} />
              <ThreadMetaCard label={t.counterparty} value={thread.providerThread?.counterpartyName || t.notLinked} />
              <ThreadMetaCard label={t.conversation} value={thread.providerThread?.providerConversationId || activeApplication?.providerConversationId || t.notLinked} />
            </div>

            <div style={{ marginTop: 22, padding: 18, borderRadius: 20, border: '1px solid rgba(25,26,32,0.08)', backgroundColor: 'rgb(248,246,241)' }}>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.52)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t.sync}</p>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.72)', marginTop: 6 }}>
                    {thread.providerThread?.providerSource ? t.linked() : t.waiting}
                  </p>
                </div>
              </div>
              {thread.providerThread?.providerListingAddress ? (
                <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.64)', marginTop: 10 }}>
                  {thread.providerThread.providerListingAddress}
                </p>
              ) : null}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
              <StepPill active={currentStep === 'profile'} done={stepState.profileDone} onClick={() => setCurrentStep('profile')}>{t.s1}</StepPill>
              <StepPill active={currentStep === 'documents'} done={stepState.docsDone} onClick={() => setCurrentStep('documents')}>{t.s2}</StepPill>
              <StepPill active={currentStep === 'letter'} done={stepState.coverDone} onClick={() => setCurrentStep('letter')}>{t.s3}</StepPill>
              <StepPill active={currentStep === 'review'} done={stepState.reviewDone} onClick={() => setCurrentStep('review')}>{t.s4}</StepPill>
            </div>

            <div style={{ marginTop: 20 }}>
              {currentStep === 'profile' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 16, color: 'rgb(25,26,32)' }}>{t.readiness} <strong>{completionPercent}%</strong></p>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.6, color: 'rgba(25,26,32,0.68)' }}>
                    {t.profileText}
                  </p>
                  <Link to={`/${lang}/account`} style={{ display: 'inline-flex', textDecoration: 'none', borderRadius: 4, padding: '12px 22px', backgroundColor: 'rgb(25,26,32)', color: 'rgb(245,245,245)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600, width: 'fit-content' }}>
                    {t.openProfile}
                  </Link>
                </div>
              ) : null}

              {currentStep === 'documents' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.6, color: 'rgba(25,26,32,0.68)' }}>
                    {t.docsText}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                    {documentStats.requiredCategories.map((item) => (
                      <div key={item} style={{ padding: 16, borderRadius: 18, backgroundColor: documentStats.missingCategories.includes(item) ? 'rgba(255,184,0,0.12)' : 'rgba(39,174,96,0.08)', border: '1px solid rgba(25,26,32,0.06)' }}>
                        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 600, color: 'rgb(25,26,32)', textTransform: 'capitalize' }}>{item.replace('_', ' ')}</p>
                        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.58)', marginTop: 8 }}>
                          {documentStats.missingCategories.includes(item) ? t.missing : t.ready}
                        </p>
                      </div>
                    ))}
                  </div>
                  <Link to={`/${lang}/account`} style={{ display: 'inline-flex', textDecoration: 'none', borderRadius: 4, padding: '12px 22px', border: '1px solid rgba(25,26,32,0.12)', color: 'rgb(25,26,32)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600, width: 'fit-content' }}>
                    {t.manageDocs}
                  </Link>
                </div>
              ) : null}

              {currentStep === 'letter' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ padding: 18, borderRadius: 18, backgroundColor: 'rgb(248,246,241)', border: '1px solid rgba(25,26,32,0.06)' }}>
                    <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 600, color: 'rgb(25,26,32)' }}>{t.letterTitle}</p>
                    <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, lineHeight: 1.6, color: 'rgba(25,26,32,0.68)', marginTop: 8 }}>
                      {t.letterText}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={generateCoverLetter}
                      disabled={generatingLetter}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: 'none', borderRadius: 4, padding: '12px 22px', backgroundColor: 'rgb(25,26,32)', color: 'rgb(245,245,245)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600, cursor: generatingLetter ? 'default' : 'pointer', opacity: generatingLetter ? 0.7 : 1 }}
                    >
                      <MagicWandIcon />
                      <span>{generatingLetter ? t.generating : t.generate(profile.preferredLanguage || lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverDraft(profile.coverLetterTemplate || '')}
                      style={{ border: '1px solid rgba(25,26,32,0.12)', borderRadius: 4, padding: '12px 22px', backgroundColor: 'white', color: 'rgb(25,26,32)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                    >
                      {t.useBase}
                    </button>
                  </div>
                  <textarea value={coverDraft} onChange={(e) => setCoverDraft(e.target.value)} onBlur={(e) => saveCoverMessage(e.target.value)} style={{ ...INPUT, minHeight: 220, resize: 'vertical' }} placeholder={t.placeholder} />
                </div>
              ) : null}

              {currentStep === 'review' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ padding: 18, borderRadius: 18, backgroundColor: stepState.reviewDone ? 'rgba(39,174,96,0.08)' : 'rgba(255,184,0,0.12)', border: '1px solid rgba(25,26,32,0.06)' }}>
                    <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 600, color: 'rgb(25,26,32)' }}>
                      {stepState.reviewDone ? t.readyTitle : t.missingTitle}
                    </p>
                    <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, lineHeight: 1.6, color: 'rgba(25,26,32,0.68)', marginTop: 8 }}>
                      {t.reviewLine(stepState.profileDone, stepState.coverDone, stepState.docsDone)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={submitApplication}
                      disabled={saving || !stepState.reviewDone}
                      style={{ border: 'none', borderRadius: 4, padding: '12px 22px', backgroundColor: 'rgb(25,26,32)', color: 'rgb(245,245,245)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600, cursor: saving || !stepState.reviewDone ? 'default' : 'pointer', opacity: saving || !stepState.reviewDone ? 0.65 : 1 }}
                    >
                      {saving ? t.saving : selectedApplication.status === 'submitted' ? t.submittedBtn : t.markSubmitted}
                    </button>
                    <Link to={selectedProperty ? buildListingDetailHref(lang, selectedProperty) : `/${lang}/search`} style={{ display: 'inline-flex', textDecoration: 'none', borderRadius: 4, padding: '12px 22px', border: '1px solid rgba(25,26,32,0.12)', color: 'rgb(25,26,32)', fontFamily: '"Lexend", sans-serif', fontSize: 13, fontWeight: 600 }}>
                      {t.openListing}
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            {notice ? (
              <div style={{ marginTop: 18, padding: '12px 14px', borderRadius: 14, backgroundColor: 'rgba(39,174,96,0.08)', color: '#1f7a44', fontFamily: '"Lexend", sans-serif', fontSize: 13 }}>
                {notice}
              </div>
            ) : null}

            <div style={{ marginTop: 22, padding: 20, borderRadius: 24, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.52)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t.activity}</p>
                  <h3 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 24, color: 'rgb(25,26,32)', marginTop: 8 }}>{t.history}</h3>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <StepPill active={threadTab === 'messages'} done={Boolean(thread.messages.length)} onClick={() => setThreadTab('messages')}>
                    {t.messages} {thread.messages.length ? `(${thread.messages.length})` : ''}
                  </StepPill>
                  <StepPill active={threadTab === 'timeline'} done={Boolean(thread.events.length)} onClick={() => setThreadTab('timeline')}>
                    {t.timeline} {thread.events.length ? `(${thread.events.length})` : ''}
                  </StepPill>
                </div>
              </div>

              {threadError ? (
                <div style={{ marginTop: 16, padding: '12px 14px', borderRadius: 14, backgroundColor: 'rgba(214,83,79,0.08)', color: '#b23d37', fontFamily: '"Lexend", sans-serif', fontSize: 13 }}>
                  {threadError}
                </div>
              ) : null}

              {threadLoading ? (
                <div style={{ marginTop: 18, padding: 18, borderRadius: 18, backgroundColor: 'rgb(248,246,241)' }}>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.64)' }}>{t.loadingAct}</p>
                </div>
              ) : null}

              {!threadLoading && threadTab === 'messages' ? (
                <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {thread.messages.length ? thread.messages.map((message) => (
                    <MessageCard key={message.id} message={message} />
                  )) : (
                    <div style={{ padding: 18, borderRadius: 18, backgroundColor: 'rgb(248,246,241)' }}>
                      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.64)' }}>
                        {t.noMessages}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}

              {!threadLoading && threadTab === 'timeline' ? (
                <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {thread.events.length ? thread.events.map((event) => (
                    <EventRow key={event.id} event={event} />
                  )) : (
                    <div style={{ padding: 18, borderRadius: 18, backgroundColor: 'rgb(248,246,241)' }}>
                      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.64)' }}>
                        {t.noEvents}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </section>
        )}
      </section>
    </>
  )
}
