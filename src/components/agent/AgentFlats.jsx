// The agency's own flats: drop in the exposé, check what was read, add photos, publish.
import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { buildListingDetailHref } from '../../lib/listingRouting.js'
import { CSS, Heading, ui } from '../profile/ui.jsx'

const COPY = {
  en: {
    brand: { title: 'Your agency', logo: 'Logo (PNG, JPG or SVG)', name: 'Agency name', about: 'One or two sentences about you, shown with your properties', website: 'Website (only for us)', phone: 'Phone (only for us)', save: 'Save', saved: 'Saved. Your properties show it now.' },
    crm: { title: 'Your CRM', intro: 'Connect it once: your rental properties and their changes arrive by themselves, every five minutes, and applications go back into your CRM.', key: 'API key', token: 'API token', secret: 'API secret', connect: 'Connect', now: 'Check now', off: 'Disconnect', running: 'Reading your properties…', never: 'Connected. The first check is running.', last: 'Last check', found: 'properties found', live: 'online', sent: 'applications sent to your CRM', waiting: 'not delivered yet', help: { propstack: 'Your Propstack admin creates the key under Verwaltung, API-Schlüssel, with rights to read properties and to write contacts and deals.', onoffice: 'Create an API user in onOffice enterprise. The API module of onOffice is paid.', flowfact: 'In FLOWFACT: Settings, Company, API access. Properties arrive as drafts: add photos and publish them. Applications are not sent to FlowFact yet.' } },
    title: 'Your properties', add: 'Add a property', close: 'Close', paste: 'Paste the exposé text or a link to your advert', pdf: 'or choose the exposé as PDF (up to 3 MB)',
    read: 'Read the exposé', reading: 'Reading…', manual: 'Fill in by hand', check: 'Check what we read, then add photos.', photos: 'Photos (the first one is the cover)',
    publish: 'Publish on book.immo', publishing: 'Publishing…', done: 'Your property is live.', view: 'View', down: 'Take down', up: 'Put online', live: 'Online', off: 'Not online', none: 'No properties yet.',
    missing: 'Please fill in', chosen: 'chosen',
    errors: { pdf_too_big: 'The PDF is larger than 3 MB. Paste the text instead.', nothing_to_read: 'There is too little text to read. Paste the description, or a PDF with text in it.', read_failed: 'We could not read it. Try again or fill in by hand.', photo_too_big: 'This photo is too large.', logo_not_usable: 'This logo could not be used. Try a PNG.', crm_wrong_access: 'The CRM did not accept this access data.', crm_refused: 'The CRM refused the request. Check the rights of the key.', crm_unreachable: 'The CRM could not be reached. We try again.', other: 'That did not work. Please try again.' },
    fields: { titleDe: 'Title (German)', titleEn: 'Title (English)', rent: 'Cold rent, € per month', warmRent: 'Warm rent, €', deposit: 'Deposit, €', rooms: 'Rooms', areaSqm: 'Area, m²', street: 'Street and number', postcode: 'Postcode', city: 'City', district: 'District', availableFrom: 'Available from', descriptionDe: 'Description (German)', descriptionEn: 'Description (English)' },
  },
  de: {
    brand: { title: 'Ihre Agentur', logo: 'Logo (PNG, JPG oder SVG)', name: 'Name der Agentur', about: 'Ein bis zwei Sätze über Sie, sichtbar bei Ihren Objekten', website: 'Website (nur für uns)', phone: 'Telefon (nur für uns)', save: 'Speichern', saved: 'Gespeichert. Ihre Objekte zeigen es jetzt.' },
    crm: { title: 'Ihr CRM', intro: 'Einmal verbinden: Ihre Mietobjekte und Änderungen kommen von selbst, alle fünf Minuten, und Bewerbungen gehen in Ihr CRM zurück.', key: 'API-Schlüssel', token: 'API-Token', secret: 'API-Secret', connect: 'Verbinden', now: 'Jetzt prüfen', off: 'Trennen', running: 'Ihre Objekte werden gelesen…', never: 'Verbunden. Die erste Prüfung läuft.', last: 'Letzte Prüfung', found: 'Objekte gefunden', live: 'online', sent: 'Bewerbungen an Ihr CRM gesendet', waiting: 'noch nicht zugestellt', help: { propstack: 'Ihr Propstack-Admin legt den Schlüssel unter Verwaltung, API-Schlüssel an: Objekte lesen, Kontakte und Deals schreiben.', onoffice: 'Legen Sie in onOffice enterprise einen API-Benutzer an. Das API-Modul von onOffice ist kostenpflichtig.', flowfact: 'In FLOWFACT: Einstellungen, Firma, API-Zugang. Objekte kommen als Entwurf an: Fotos ergänzen und veröffentlichen. Bewerbungen gehen noch nicht an FlowFact.' } },
    title: 'Ihre Objekte', add: 'Objekt hinzufügen', close: 'Schließen', paste: 'Exposé-Text oder Link zu Ihrem Inserat einfügen', pdf: 'oder das Exposé als PDF wählen (bis 3 MB)',
    read: 'Exposé auslesen', reading: 'Wird gelesen…', manual: 'Selbst ausfüllen', check: 'Bitte prüfen Sie die Angaben und fügen Sie Fotos hinzu.', photos: 'Fotos (das erste ist das Titelbild)',
    publish: 'Auf book.immo veröffentlichen', publishing: 'Wird veröffentlicht…', done: 'Ihr Objekt ist online.', view: 'Ansehen', down: 'Offline nehmen', up: 'Online stellen', live: 'Online', off: 'Nicht online', none: 'Noch keine Objekte.',
    missing: 'Bitte ausfüllen', chosen: 'gewählt',
    errors: { pdf_too_big: 'Das PDF ist größer als 3 MB. Fügen Sie stattdessen den Text ein.', nothing_to_read: 'Zu wenig Text. Fügen Sie die Beschreibung ein oder ein PDF mit Text.', read_failed: 'Auslesen nicht möglich. Bitte erneut versuchen oder selbst ausfüllen.', photo_too_big: 'Dieses Foto ist zu groß.', logo_not_usable: 'Dieses Logo geht nicht. Bitte als PNG versuchen.', crm_wrong_access: 'Das CRM hat diese Zugangsdaten nicht angenommen.', crm_refused: 'Das CRM hat die Anfrage abgelehnt. Bitte Rechte des Schlüssels prüfen.', crm_unreachable: 'Das CRM ist nicht erreichbar. Wir versuchen es erneut.', other: 'Das hat nicht geklappt. Bitte erneut versuchen.' },
    fields: { titleDe: 'Titel (Deutsch)', titleEn: 'Titel (Englisch)', rent: 'Kaltmiete, € pro Monat', warmRent: 'Warmmiete, €', deposit: 'Kaution, €', rooms: 'Zimmer', areaSqm: 'Fläche, m²', street: 'Straße und Hausnummer', postcode: 'PLZ', city: 'Stadt', district: 'Stadtteil', availableFrom: 'Verfügbar ab', descriptionDe: 'Beschreibung (Deutsch)', descriptionEn: 'Beschreibung (Englisch)' },
  },
}
const NUMBERS = ['rent', 'warmRent', 'deposit', 'rooms', 'areaSqm']
const WIDE = ['titleDe', 'titleEn', 'descriptionDe', 'descriptionEn']

const base64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(String(reader.result).split(',')[1])
  reader.onerror = reject
  reader.readAsDataURL(blob)
})

// drawn anew at most 1600px wide: small enough to send, and without the camera's GPS data
async function shrink(file) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
}

// whatever was chosen (SVG too) goes up as a small PNG that keeps its transparency
async function logoPng(file) {
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  await image.decode()
  const scale = 400 / Math.max(image.naturalWidth || 400, image.naturalHeight || 400)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round((image.naturalWidth || 400) * Math.min(1, scale))
  canvas.height = Math.round((image.naturalHeight || 400) * Math.min(1, scale))
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  URL.revokeObjectURL(url)
  return base64(await new Promise((resolve) => canvas.toBlob(resolve, 'image/png')))
}

const post = (body) => apiRequest('/api/agent/listing', { method: 'POST', body: JSON.stringify(body) })

function AgencyBrand({ t, initial, onSaved }) {
  const [profile, setProfile] = useState(initial)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(initial.logo)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(event) {
    event.preventDefault()
    setBusy(true); setMessage('')
    try {
      const { name, about, website, phone } = profile
      await post({ action: 'profile', profile: { name, about, website, phone, logo: file ? await logoPng(file) : '' } })
      setFile(null)
      setMessage(t.brand.saved)
      onSaved()
    } catch (error) { setMessage(t.errors[error.message] || t.errors.other) }
    setBusy(false)
  }

  const input = (name, props) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: ui.muted, gridColumn: name === 'about' ? '1 / -1' : 'auto', minWidth: 0 }}>
      {t.brand[name]}
      <input className="pk-input" value={profile[name]} onChange={(event) => setProfile({ ...profile, [name]: event.target.value })} {...props} />
    </label>
  )

  return (
    <form onSubmit={save} className="pk" style={{ background: '#fff', border: `1px solid ${ui.line}`, borderRadius: 20, padding: 20, marginBottom: 20 }}>
      <Heading icon="letter">{t.brand.title}</Heading>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', margin: '14px 0' }}>
        {preview ? <img src={preview} alt="" style={{ maxWidth: 160, maxHeight: 64, objectFit: 'contain' }} /> : null}
        <label style={{ fontSize: 13, color: ui.muted }}>{t.brand.logo}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" style={{ display: 'block', marginTop: 8 }}
            onChange={(event) => { const chosen = event.target.files[0]; if (!chosen) return; setFile(chosen); setPreview(URL.createObjectURL(chosen)) }} />
        </label>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 }}>
        {input('name', { required: true, maxLength: 120 })}
        {input('website', { maxLength: 200 })}
        {input('phone', { type: 'tel', maxLength: 60 })}
        {input('about', { maxLength: 400 })}
      </div>
      <button type="submit" className="pk-primary" disabled={busy} style={{ marginTop: 16 }}>{t.brand.save}</button>
      {message ? <p role="status" style={{ fontSize: 13, marginTop: 12, color: ui.accentText }}>{message}</p> : null}
    </form>
  )
}

const CRMS = { propstack: { name: 'Propstack', fields: [['apiKey', 'key']] }, onoffice: { name: 'onOffice', fields: [['token', 'token'], ['secret', 'secret']] }, flowfact: { name: 'FlowFact', fields: [['token', 'token']] } }

function CrmConnect({ t, lang, crm, onChange }) {
  const [provider, setProvider] = useState('propstack')
  const [access, setAccess] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(body) {
    setBusy(true); setMessage('')
    try {
      await post(body)
      setAccess({})
      await onChange()
    } catch (error) { setMessage(t.errors[error.message] || t.errors.other) }
    setBusy(false)
  }

  // while the server is reading, look again shortly
  useEffect(() => {
    if (!crm || !(crm.running || (!crm.syncedAt && !crm.error))) return undefined
    const timer = setTimeout(onChange, 5000)
    return () => clearTimeout(timer)
  }, [crm, onChange])

  return (
    <section className="pk" style={{ background: '#fff', border: `1px solid ${ui.line}`, borderRadius: 20, padding: 20, marginBottom: 20 }}>
      <Heading icon="letter" aside={crm ? CRMS[crm.provider].name : null}>{t.crm.title}</Heading>
      {crm ? (
        <>
          <p role="status" style={{ fontSize: 13, margin: '12px 0', color: crm.error ? ui.accentText : ui.muted }}>
            {crm.error ? t.errors[crm.error] || t.errors.other
              : crm.running ? t.crm.running
              : !crm.syncedAt ? t.crm.never
              : `${t.crm.last}: ${new Date(crm.syncedAt).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')} · ${crm.total} ${t.crm.found} · ${crm.online} ${t.crm.live}`}
          </p>
          {crm.sent || crm.waiting ? <p style={{ fontSize: 13, margin: '0 0 12px', color: ui.muted }}>{[crm.sent ? `${crm.sent} ${t.crm.sent}` : '', crm.waiting ? `${crm.waiting} ${t.crm.waiting}` : ''].filter(Boolean).join(' · ')}</p> : null}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="pk-primary" disabled={busy} onClick={() => send({ action: 'crm_sync' })}>{t.crm.now}</button>
            <button type="button" className="pk-ghost" disabled={busy} onClick={() => send({ action: 'crm_disconnect' })}>{t.crm.off}</button>
          </div>
        </>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); send({ action: 'crm_connect', provider, access }) }}>
          <p style={{ fontSize: 13, color: ui.muted, margin: '12px 0' }}>{t.crm.intro}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {Object.entries(CRMS).map(([id, item]) => (
              <button key={id} type="button" className={provider === id ? 'pk-primary' : 'pk-ghost'} aria-pressed={provider === id} onClick={() => { setProvider(id); setAccess({}); setMessage('') }}>{item.name}</button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12 }}>
            {CRMS[provider].fields.map(([name, label]) => (
              <label key={name} style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: ui.muted, minWidth: 0 }}>
                {t.crm[label]}
                <input className="pk-input" type="password" autoComplete="off" required value={access[name] || ''} onChange={(event) => setAccess({ ...access, [name]: event.target.value })} />
              </label>
            ))}
          </div>
          <p style={{ fontSize: 12, color: ui.muted, margin: '10px 0 14px' }}>{t.crm.help[provider]}</p>
          <button type="submit" className="pk-primary" disabled={busy}>{t.crm.connect}</button>
        </form>
      )}
      {message ? <p role="status" style={{ fontSize: 13, marginTop: 12, color: ui.accentText }}>{message}</p> : null}
    </section>
  )
}

export default function AgentFlats() {
  const lang = /^\/de(\/|$)/.test(useLocation().pathname) ? 'de' : 'en'
  const t = COPY[lang]
  const [items, setItems] = useState(null)
  const [profile, setProfile] = useState(null)
  const [crm, setCrm] = useState(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [pdf, setPdf] = useState(null)
  const [fields, setFields] = useState(null)
  const [photos, setPhotos] = useState([])
  const [draftId, setDraftId] = useState('')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(() => apiRequest('/api/agent/listing').then((data) => { setItems(data.items || []); setProfile(data.profile); setCrm(data.crm) }), [])
  // not an approved agent: the workspace below already says so
  useEffect(() => { load().catch(() => {}) }, [load])
  if (!items) return null

  const fail = (error) => setMessage(t.errors[error.message] || t.errors.other)

  async function read() {
    setBusy('read'); setMessage('')
    try {
      const data = await post({ action: 'read', text, pdf: pdf ? await base64(pdf) : '' })
      setFields(data.fields)
    } catch (error) { fail(error) }
    setBusy('')
  }

  async function publish() {
    setBusy('publish'); setMessage('')
    const missing = ['titleDe', 'city', 'rooms', 'areaSqm'].filter((name) => !fields[name])
    if (missing.length) { setMessage(`${t.missing}: ${missing.map((name) => t.fields[name]).join(', ')}`); setBusy(''); return }
    try {
      const { id } = await post({ action: 'save', id: draftId, fields })
      setDraftId(id)
      let waiting = photos
      while (waiting.length) {
        await post({ action: 'photo', id, data: await base64(await shrink(waiting[0])) })
        waiting = waiting.slice(1)
        setPhotos(waiting)
      }
      await post({ action: 'publish', id })
      setOpen(false); setFields(null); setDraftId(''); setText(''); setPdf(null)
      setMessage(t.done)
      await load()
    } catch (error) { fail(error) }
    setBusy('')
  }

  async function toggle(item) {
    try { await post({ action: item.live ? 'unpublish' : 'publish', id: item.id }); await load() } catch (error) { fail(error) }
  }

  const input = (name) => {
    const set = (event) => setFields({ ...fields, [name]: NUMBERS.includes(name) ? Number(event.target.value) || null : event.target.value })
    return (
      <label key={name} style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: ui.muted, gridColumn: WIDE.includes(name) ? '1 / -1' : 'auto', minWidth: 0 }}>
        {t.fields[name]}
        {name.startsWith('description')
          ? <textarea className="pk-input" rows={5} value={fields[name] || ''} onChange={set} />
          : <input className="pk-input" type={NUMBERS.includes(name) ? 'number' : 'text'} min="0" step="any" value={fields[name] ?? ''} onChange={set} />}
      </label>
    )
  }

  return (
    <>
    {profile ? <AgencyBrand t={t} initial={profile} onSaved={load} /> : null}
    <CrmConnect t={t} lang={lang} crm={crm} onChange={load} />
    <section className="pk" style={{ background: '#fff', border: `1px solid ${ui.line}`, borderRadius: 20, padding: 20, marginBottom: 20 }}>
      <style>{CSS}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Heading icon="letter" aside={items.length || null}>{t.title}</Heading>
        <button type="button" className={open ? 'pk-ghost' : 'pk-primary'} onClick={() => { setOpen(!open); setMessage('') }}>{open ? t.close : t.add}</button>
      </div>

      {open && !fields ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
          <textarea className="pk-input" rows={6} value={text} onChange={(event) => setText(event.target.value)} placeholder={t.paste} aria-label={t.paste} />
          <label style={{ fontSize: 13, color: ui.muted }}>{t.pdf}<input type="file" accept="application/pdf" onChange={(event) => setPdf(event.target.files[0] || null)} style={{ display: 'block', marginTop: 8 }} /></label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="pk-primary" disabled={busy === 'read' || (!text.trim() && !pdf)} onClick={read}>{busy === 'read' ? t.reading : t.read}</button>
            <button type="button" className="pk-ghost" onClick={() => setFields({})}>{t.manual}</button>
          </div>
        </div>
      ) : null}

      {open && fields ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 13, color: ui.muted, margin: '0 0 14px' }}>{t.check}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 }}>
            {['titleDe', 'titleEn', 'rent', 'warmRent', 'deposit', 'rooms', 'areaSqm', 'availableFrom', 'street', 'postcode', 'city', 'district', 'descriptionDe', 'descriptionEn'].map(input)}
          </div>
          <label style={{ display: 'block', fontSize: 13, color: ui.muted, margin: '16px 0' }}>{t.photos}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setPhotos([...event.target.files].slice(0, 20))} style={{ display: 'block', marginTop: 8 }} />
            {photos.length ? <span>{photos.length} {t.chosen}</span> : null}
          </label>
          <button type="button" className="pk-primary" disabled={busy === 'publish'} onClick={publish}>{busy === 'publish' ? t.publishing : t.publish}</button>
        </div>
      ) : null}

      {message ? <p role="status" style={{ fontSize: 13, marginTop: 14, color: ui.accentText }}>{message}</p> : null}

      {!open && !items.length ? <p style={{ fontSize: 13, color: ui.muted, marginTop: 12 }}>{t.none}</p> : null}
      {items.map((item) => (
        <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', borderTop: `1px solid ${ui.line}`, paddingTop: 12, marginTop: 12 }}>
          {item.image ? <img src={item.image} alt="" style={{ width: 72, height: 54, objectFit: 'cover', borderRadius: ui.radius }} /> : null}
          <div style={{ flex: '1 1 220px', minWidth: 0 }}>
            <b style={{ fontSize: 14 }}>{item.title}</b>
            <div style={{ fontSize: 12, color: ui.muted }}>{[item.price, item.address, item.live ? t.live : t.off].filter(Boolean).join(' · ')}</div>
          </div>
          {item.live ? <Link className="pk-ghost" target="_blank" to={buildListingDetailHref(lang, { source: 'agency', id: item.id })} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>{t.view}</Link> : null}
          <button type="button" className="pk-ghost" onClick={() => toggle(item)}>{item.live ? t.down : t.up}</button>
        </div>
      ))}
    </section>
    </>
  )
}
