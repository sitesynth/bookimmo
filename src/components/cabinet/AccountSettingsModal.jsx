import React, { useEffect, useState } from 'react'
import { apiRequest } from '../../lib/api.js'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const ORANGE = 'rgb(255,102,37)'

const COPY = {
  en: {
    title: 'Settings', close: 'Close', tabs: { email: 'E-mail', password: 'Password', notify: 'Notifications', delete: 'Delete account' },
    notifyLabel: 'E-mail me when the status of an application changes', notifyNote: 'E-mails about your account and password are always sent.',
    currentEmail: 'Current e-mail', newEmail: 'New e-mail', currentPassword: 'Current password', newPassword: 'New password (at least 8 characters)',
    emailButton: 'Send confirmation link', emailDone: 'We sent a link to the new address. The e-mail changes once you open it.',
    passwordButton: 'Change password', passwordDone: 'Password changed. Other devices have been signed out.',
    deleteText: 'Your profile, favourites, saved searches and applications are deleted. This cannot be undone.',
    deleteConfirm: 'Yes, delete my account and everything in it', deleteButton: 'Delete account',
    errors: { wrong_password: 'The current password is wrong.', password_too_short: 'The new password needs at least 8 characters.', email_invalid: 'Please enter a valid e-mail address.', email_same: 'This is already your e-mail.', email_taken: 'This address already has an account.', email_send_failed: 'The e-mail could not be sent. Please try again later.', other: 'That did not work. Please try again.' },
  },
  de: {
    title: 'Einstellungen', close: 'Schließen', tabs: { email: 'E-Mail', password: 'Passwort', notify: 'Benachrichtigungen', delete: 'Konto löschen' },
    notifyLabel: 'E-Mail, wenn sich der Status einer Bewerbung ändert', notifyNote: 'E-Mails zu Konto und Passwort werden immer gesendet.',
    currentEmail: 'Aktuelle E-Mail', newEmail: 'Neue E-Mail', currentPassword: 'Aktuelles Passwort', newPassword: 'Neues Passwort (mindestens 8 Zeichen)',
    emailButton: 'Bestätigungslink senden', emailDone: 'Wir haben einen Link an die neue Adresse geschickt. Die E-Mail ändert sich, sobald du ihn öffnest.',
    passwordButton: 'Passwort ändern', passwordDone: 'Passwort geändert. Andere Geräte wurden abgemeldet.',
    deleteText: 'Dein Profil, deine Favoriten, gespeicherten Suchen und Bewerbungen werden gelöscht. Das lässt sich nicht rückgängig machen.',
    deleteConfirm: 'Ja, mein Konto mit allen Daten löschen', deleteButton: 'Konto löschen',
    errors: { wrong_password: 'Das aktuelle Passwort ist falsch.', password_too_short: 'Das neue Passwort braucht mindestens 8 Zeichen.', email_invalid: 'Bitte gib eine gültige E-Mail-Adresse ein.', email_same: 'Das ist bereits deine E-Mail.', email_taken: 'Zu dieser Adresse gibt es schon ein Konto.', email_send_failed: 'Die E-Mail konnte nicht gesendet werden. Bitte versuch es später noch einmal.', other: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' },
  },
}

const input = { width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 8, border: '1px solid rgba(25,26,32,0.14)', fontFamily: FONT, fontSize: 14, color: INK, background: '#fff' }
const label = { display: 'block', fontFamily: FONT, fontSize: 12, color: 'rgba(25,26,32,0.6)', margin: '0 0 6px' }

export default function AccountSettingsModal({ lang, email, onClose, onDeleted }) {
  const t = lang === 'de' ? COPY.de : COPY.en
  const [tab, setTab] = useState('email')
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', newEmail: '' })
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const [notify, setNotify] = useState(null)
  useEffect(() => {
    apiRequest('/api/auth/account').then((data) => setNotify(data.notifyUpdates)).catch(() => {})
  }, [])
  async function toggleNotify(event) {
    const next = event.target.checked
    setNotify(next); setError('')
    try {
      await apiRequest('/api/auth/account', { method: 'POST', body: JSON.stringify({ action: 'notify', notifyUpdates: next }) })
    } catch {
      setNotify(!next); setError(t.errors.other)
    }
  }

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const open = (next) => { setTab(next); setError(''); setDone(''); setConfirmed(false); setForm({ currentPassword: '', newPassword: '', newEmail: '' }) }

  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError(''); setDone('')
    try {
      await apiRequest('/api/auth/account', { method: 'POST', body: JSON.stringify({ action: tab, language: lang, ...form }) })
      if (tab === 'delete') { onDeleted(); return }
      setDone(tab === 'email' ? t.emailDone : t.passwordDone)
      setForm({ currentPassword: '', newPassword: '', newEmail: '' })
    } catch (failure) {
      setError(t.errors[failure.message] || t.errors.other)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(25,26,32,0.4)', display: 'grid', placeItems: 'center', padding: 16 }}>
      <div role="dialog" aria-modal="true" aria-label={t.title} onClick={(event) => event.stopPropagation()}
        style={{ width: '100%', maxWidth: 440, maxHeight: '100%', overflowY: 'auto', background: '#fff', borderRadius: 16, padding: 24, boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(25,26,32,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontFamily: FONT, fontSize: 20, fontWeight: 600, color: INK }}>{t.title}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} style={{ width: 36, height: 36, borderRadius: 4, border: '1px solid rgba(25,26,32,0.12)', background: '#fff', color: INK, fontSize: 18, cursor: 'pointer' }}>×</button>
        </div>

        <style>{`.acc-tabs { display: flex; gap: 16px; } @media (max-width: 480px) { .acc-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .acc-tabs button { justify-self: start; } }`}</style>
        <div role="tablist" className="acc-tabs" style={{ margin: '16px 0 20px', borderBottom: '1px solid rgba(25,26,32,0.08)' }}>
          {Object.entries(t.tabs).map(([id, name]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => open(id)}
              style={{ padding: '0 0 10px', marginBottom: -1, background: 'none', border: 'none', borderBottom: `2px solid ${tab === id ? ORANGE : 'transparent'}`, fontFamily: FONT, fontSize: 14, fontWeight: tab === id ? 600 : 400, color: tab === id ? INK : 'rgba(25,26,32,0.55)', cursor: 'pointer' }}>
              {name}
            </button>
          ))}
        </div>

        {tab === 'notify' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontFamily: FONT, fontSize: 14, color: INK }}>
              <input type="checkbox" checked={notify === true} disabled={notify === null} onChange={toggleNotify} style={{ accentColor: ORANGE, width: 18, height: 18, flexShrink: 0 }} />
              <span>{t.notifyLabel}</span>
            </label>
            <p style={{ margin: 0, fontFamily: FONT, fontSize: 12, color: 'rgba(25,26,32,0.55)' }}>{t.notifyNote}</p>
            {error ? <p role="alert" style={{ margin: 0, fontFamily: FONT, fontSize: 13, color: 'rgb(184,53,21)' }}>{error}</p> : null}
          </div>
        ) : (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tab === 'email' ? (
            <>
              <div><span style={label}>{t.currentEmail}</span><p style={{ margin: 0, fontFamily: FONT, fontSize: 14, color: INK, overflowWrap: 'anywhere' }}>{email}</p></div>
              <label><span style={label}>{t.newEmail}</span><input type="email" required autoComplete="email" value={form.newEmail} onChange={set('newEmail')} style={input} /></label>
            </>
          ) : null}
          {tab === 'delete' ? <p style={{ margin: 0, fontFamily: FONT, fontSize: 14, lineHeight: 1.6, color: INK }}>{t.deleteText}</p> : null}

          <label><span style={label}>{t.currentPassword}</span><input type="password" required autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} style={input} /></label>

          {tab === 'password' ? (
            <label><span style={label}>{t.newPassword}</span><input type="password" required minLength={8} autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} style={input} /></label>
          ) : null}
          {tab === 'delete' ? (
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontFamily: FONT, fontSize: 13, color: INK }}>
              <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
              <span>{t.deleteConfirm}</span>
            </label>
          ) : null}

          {error ? <p role="alert" style={{ margin: 0, fontFamily: FONT, fontSize: 13, color: 'rgb(184,53,21)' }}>{error}</p> : null}
          {done ? <p role="status" style={{ margin: 0, fontFamily: FONT, fontSize: 13, color: 'rgb(31,122,68)' }}>{done}</p> : null}

          <button type="submit" disabled={busy || (tab === 'delete' && !confirmed)}
            style={{ padding: '12px 16px', borderRadius: 4, border: 'none', background: tab === 'delete' ? 'rgb(184,53,21)' : INK, color: '#fff', fontFamily: FONT, fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: busy || (tab === 'delete' && !confirmed) ? 0.45 : 1 }}>
            {tab === 'delete' ? t.deleteButton : tab === 'email' ? t.emailButton : t.passwordButton}
          </button>
        </form>
        )}
      </div>
    </div>
  )
}
