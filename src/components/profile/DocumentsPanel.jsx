import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { Icon, ui } from './ui.jsx'

const PART = 1024 * 1024
const MAX = 15 * PART
const ICON = { schufa: 'shield', income: 'euro', identity: 'id', rent_proof: 'receipt', recommendation: 'letter' }

const COPY = {
  en: {
    you: 'Applicant 1', second: 'Applicant 2', drop: 'Drop files here or choose', formats: 'PDF, JPG, PNG or HEIC, up to 15 MB each',
    consent: 'book.immo may store these documents and use them to apply for flats for me. For a second applicant: I have their permission.',
    privacy: 'Privacy policy', consentFirst: 'Please tick the consent box first.',
    safe: 'Stored encrypted on our server in the EU. Only you and the verified agent handling an application you sent can open them. Delete them at any time.',
    view: 'Preview', close: 'Close', noPreview: 'No preview for this format. Download the file to open it.',
    idHint: 'On ID copies you may black out the access number (CAN) and serial number.',
    download: 'Download', remove: 'Delete', confirm: 'Delete this file for good?', uploading: 'Uploading',
    errors: { too_large: 'The file is larger than 15 MB.', bad_type: 'Only PDF, JPG, PNG or HEIC files.', too_many: 'You have reached the limit of 30 files.', other: 'Upload failed. Please try again.' },
  },
  de: {
    you: 'Bewerber 1', second: 'Bewerber 2', drop: 'Dateien hierher ziehen oder auswählen', formats: 'PDF, JPG, PNG oder HEIC, je bis 15 MB',
    consent: 'book.immo darf diese Unterlagen speichern und damit Wohnungsbewerbungen für mich einreichen. Für eine zweite Person: Ich habe ihr Einverständnis.',
    privacy: 'Datenschutz­erklärung', consentFirst: 'Bitte zuerst die Einwilligung ankreuzen.',
    safe: 'Verschlüsselt auf unserem Server in der EU gespeichert. Öffnen können sie nur du und die geprüfte Person, die deine gesendete Bewerbung betreut. Jederzeit löschbar.',
    view: 'Ansehen', close: 'Schließen', noPreview: 'Für dieses Format gibt es keine Vorschau. Lade die Datei herunter.',
    idHint: 'Auf Ausweiskopien darfst du Zugangsnummer (CAN) und Seriennummer schwärzen.',
    download: 'Herunterladen', remove: 'Löschen', confirm: 'Diese Datei endgültig löschen?', uploading: 'Wird hochgeladen',
    errors: { too_large: 'Die Datei ist größer als 15 MB.', bad_type: 'Nur PDF, JPG, PNG oder HEIC.', too_many: 'Die Grenze von 30 Dateien ist erreicht.', other: 'Hochladen fehlgeschlagen. Bitte noch einmal versuchen.' },
  },
}

const base64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(String(reader.result).split(',')[1])
  reader.onerror = () => reject(reader.error)
  reader.readAsDataURL(blob)
})

const sizeLabel = (bytes) => (bytes >= PART ? `${(bytes / PART).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

// the file only exists decrypted in this tab: fetched part by part, shown from a temporary address
async function fileUrl(doc) {
  const parts = []
  for (let part = 0; part < doc.parts; part += 1) {
    const response = await fetch(`/api/documents?id=${doc.id}&part=${part}`, { credentials: 'include' })
    if (!response.ok) throw new Error('download')
    parts.push(await response.arrayBuffer())
  }
  return URL.createObjectURL(new Blob(parts, { type: doc.type }))
}

function save(url, name) {
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
}

async function download(doc) {
  const url = await fileUrl(doc)
  save(url, doc.name)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Preview({ doc, onClose, t }) {
  const [url, setUrl] = useState('')
  const [failed, setFailed] = useState(false)
  const shows = doc.type === 'application/pdf' || doc.type === 'image/jpeg' || doc.type === 'image/png'

  useEffect(() => {
    let alive = true
    let made = ''
    fileUrl(doc).then((next) => { made = next; if (alive) setUrl(next); else URL.revokeObjectURL(next) }).catch(() => { if (alive) setFailed(true) })
    const key = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', key)
    return () => { alive = false; window.removeEventListener('keydown', key); if (made) URL.revokeObjectURL(made) }
  }, [doc.id])

  return createPortal(
    <div className="pk" role="dialog" aria-modal="true" aria-label={doc.name} onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(25,26,32,0.72)', display: 'grid', placeItems: 'center', padding: 12 }}>
      <div onClick={(event) => event.stopPropagation()} style={{ width: 'min(920px, 100%)', height: 'min(90vh, 100%)', display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: ui.cardRadius, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: `1px solid ${ui.line}` }}>
          <p style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</p>
          <button type="button" className="pk-chip" disabled={!url} aria-label={t.download} onClick={() => save(url, doc.name)} style={{ width: 40, padding: 0, justifyContent: 'center' }}><Icon name="download" size={16} color={ui.ink} /></button>
          <button type="button" className="pk-chip" autoFocus onClick={onClose}>{t.close}</button>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'grid', placeItems: 'center', background: ui.cream, overflow: 'auto' }}>
          {failed ? <p style={{ fontSize: 14 }}>{t.errors.other}</p>
            : !shows ? <p style={{ fontSize: 14, padding: 20, textAlign: 'center' }}>{t.noPreview}</p>
              : !url ? <p style={{ fontSize: 14 }}>…</p>
                : doc.type === 'application/pdf' ? <iframe title={doc.name} src={url} style={{ width: '100%', height: '100%', border: 0 }} />
                  : <img src={url} alt={doc.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />}
        </div>
      </div>
    </div>,
    document.body,
  )
}

// read-only list for the agent: open or download what the client uploaded
export function DocumentList({ documents, labels, lang }) {
  const t = COPY[lang === 'de' ? 'de' : 'en']
  const [shown, setShown] = useState(null)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {documents.map((doc) => (
        <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 8px 8px 12px', borderRadius: ui.radius, background: '#fff' }}>
          <button type="button" onClick={() => setShown(doc)} style={{ minWidth: 0, flex: 1, border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}>
            <span style={{ display: 'block', fontSize: 13, textDecoration: 'underline', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</span>
            <span style={{ display: 'block', fontSize: 11, color: ui.muted }}>{labels[doc.category] || doc.category}{doc.applicant === 2 ? ` · ${t.second}` : ''} · {sizeLabel(doc.size)}</span>
          </button>
          <button type="button" className="pk-chip" aria-label={`${t.download}: ${doc.name}`} onClick={() => download(doc)} style={{ width: 40, padding: 0, justifyContent: 'center' }}><Icon name="download" size={16} color={ui.ink} /></button>
        </div>
      ))}
      {shown ? <Preview doc={shown} onClose={() => setShown(null)} t={t} /> : null}
    </div>
  )
}

export default function DocumentsPanel({ labels, documents, onChange, applicants, lang }) {
  const t = COPY[lang === 'de' ? 'de' : 'en']
  const [applicant, setApplicant] = useState(1)
  const [consent, setConsent] = useState(documents.length > 0)
  const [busy, setBusy] = useState(null) // { category, name, progress }
  const [error, setError] = useState('')
  const [over, setOver] = useState('')
  const [shown, setShown] = useState(null)
  const two = applicants > 1 || documents.some((doc) => doc.applicant === 2)

  async function upload(category, files) {
    if (!consent) { setError(t.consentFirst); return }
    setError('')
    for (const file of Array.from(files)) {
      try {
        if (file.size > MAX) throw new Error('too_large')
        let doc = null
        for (let index = 0; index * PART < file.size; index += 1) {
          setBusy({ category, name: file.name, progress: (index * PART) / file.size })
          const data = await base64(file.slice(index * PART, (index + 1) * PART))
          const reply = await apiRequest('/api/documents', {
            method: 'POST',
            body: JSON.stringify({ id: doc?.id, category, applicant, name: file.name, size: file.size, index, data, consent }),
          })
          doc = reply.document
        }
        if (doc) onChange((list) => [...list, doc])
      } catch (err) {
        setError(`${file.name}: ${t.errors[err.message] || t.errors.other}`)
      }
    }
    setBusy(null)
  }

  async function remove(doc) {
    if (!window.confirm(t.confirm)) return
    try {
      await apiRequest(`/api/documents?id=${doc.id}`, { method: 'DELETE' })
      onChange((list) => list.filter((item) => item.id !== doc.id))
    } catch {
      setError(t.errors.other)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: ui.cardRadius, background: 'rgba(31,122,68,0.08)' }}>
        <Icon name="shield" size={22} color={ui.ok} />
        <p style={{ fontSize: 13, lineHeight: 1.6 }}>{t.safe}</p>
      </div>

      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, lineHeight: 1.6, cursor: 'pointer' }}>
        <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError('') }} style={{ width: 18, height: 18, marginTop: 2, accentColor: ui.accent, flex: '0 0 auto' }} />
        <span>{t.consent} <Link to={`/${lang}/privacy-policy`} style={{ color: ui.ink }}>{t.privacy}</Link></span>
      </label>

      {two ? (
        <div style={{ display: 'flex', gap: 8 }}>
          {[1, 2].map((n) => (
            <button key={n} type="button" className="pk-chip" aria-pressed={applicant === n} onClick={() => setApplicant(n)}>
              {n === 1 ? t.you : t.second} <small>{documents.filter((doc) => doc.applicant === n).length}</small>
            </button>
          ))}
        </div>
      ) : null}

      {error ? <p role="alert" style={{ fontSize: 13, color: '#c0392b' }}>{error}</p> : null}

      <div className="pk-two">
        {Object.entries(labels).map(([category, [title, hint]]) => {
          const files = documents.filter((doc) => doc.category === category && doc.applicant === applicant)
          const uploading = busy?.category === category ? busy : null
          return (
            <div key={category} className="pk-block" style={{ display: 'flex', flexDirection: 'column', gap: 12, background: '#fff' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ flex: '0 0 42px', height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', background: files.length ? 'rgba(31,122,68,0.12)' : ui.accentSoft }}>
                  <Icon name={files.length ? 'check' : ICON[category]} size={20} color={files.length ? ui.ok : ui.accent} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <h4 style={{ fontSize: 15, fontWeight: 600 }}>{title}</h4>
                  <p style={{ fontSize: 12, lineHeight: 1.6, color: ui.muted, marginTop: 4 }}>{hint}{category === 'identity' ? ` ${t.idHint}` : ''}</p>
                </div>
              </div>

              {files.map((doc) => (
                <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 8px 8px 12px', borderRadius: ui.radius, background: ui.cream }}>
                  <button type="button" onClick={() => setShown(doc)} aria-label={`${t.view}: ${doc.name}`} style={{ minWidth: 0, flex: 1, border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}>
                    <span style={{ display: 'block', fontSize: 13, textDecoration: 'underline', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</span>
                    <span style={{ display: 'block', fontSize: 11, color: ui.muted }}>{sizeLabel(doc.size)} · {t.view}</span>
                  </button>
                  <button type="button" className="pk-chip" title={t.download} aria-label={`${t.download}: ${doc.name}`} onClick={() => download(doc).catch(() => setError(t.errors.other))} style={{ width: 40, padding: 0, justifyContent: 'center' }}><Icon name="download" size={16} color={ui.ink} /></button>
                  <button type="button" className="pk-chip" title={t.remove} aria-label={`${t.remove}: ${doc.name}`} onClick={() => remove(doc)} style={{ width: 40, padding: 0, justifyContent: 'center' }}><Icon name="trash" size={16} color={ui.ink} /></button>
                </div>
              ))}

              {uploading ? (
                <div role="status" style={{ fontSize: 12 }}>
                  {t.uploading}: {uploading.name}
                  <div style={{ height: 6, borderRadius: 3, background: ui.line, marginTop: 6 }}>
                    <div style={{ width: `${Math.round(uploading.progress * 100)}%`, height: '100%', borderRadius: 3, background: ui.accent, transition: 'width .3s' }} />
                  </div>
                </div>
              ) : null}

              <label
                onDragOver={(e) => { e.preventDefault(); setOver(category) }}
                onDragLeave={() => setOver('')}
                onDrop={(e) => { e.preventDefault(); setOver(''); if (!busy) upload(category, e.dataTransfer.files) }}
                style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '16px 12px', borderRadius: ui.radius, border: `1.5px dashed ${over === category ? ui.accent : 'rgba(25,26,32,0.22)'}`, background: over === category ? ui.accentSoft : 'transparent', textAlign: 'center', cursor: busy ? 'default' : 'pointer' }}
              >
                <Icon name="upload" />
                <span style={{ fontSize: 13, fontWeight: 600 }}>{t.drop}</span>
                <span style={{ fontSize: 11, color: ui.muted }}>{t.formats}</span>
                <input type="file" multiple disabled={Boolean(busy)} accept=".pdf,.jpg,.jpeg,.png,.heic" onChange={(e) => { upload(category, e.target.files).finally(() => { e.target.value = '' }) }}
                  style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
              </label>
            </div>
          )
        })}
      </div>
      {shown ? <Preview doc={shown} onClose={() => setShown(null)} t={t} /> : null}
    </div>
  )
}
