import { loadLocalEnv } from './env.js'

loadLocalEnv()

const APP_URL = (process.env.BOOKIMMO_APP_URL || 'https://book.immo').replace(/\/$/, '')
const FROM_EMAIL = process.env.BOOKIMMO_FROM_EMAIL || 'Bookimmo <noreply@book.immo>'
const RESEND_API_KEY = process.env.RESEND_API_KEY || process.env.RESEND_API || ''

// One layout for every e-mail: our drawing, a title, a few lines, an optional button and a note.
// German is "du" for members and "Sie" for agencies. {x} placeholders are filled per message.
const COPY = {
  en: {
    footer: 'book.immo · The housing club for expats', imprint: 'Legal notice', privacy: 'Privacy',
    fallback: 'If the button does not work, copy this link into your browser:',
    verify: { art: 'member', subject: 'Confirm your e-mail for book.immo', title: 'Confirm your e-mail', intro: 'One click and your account is active.', cta: 'Confirm account', note: 'If you did not sign up, you can ignore this e-mail.' },
    welcome: { art: 'member', subject: 'Welcome to the club', title: 'Welcome to the club', intro: 'Your account is active. Complete your profile and upload your documents once, then every application is ready to go. The first month is free, no card needed.', cta: 'Complete my profile', note: 'Questions? Just write to hello@book.immo.' },
    agentVerify: { art: 'agent', subject: 'Confirm your agency account', title: 'Confirm your agency account', intro: 'Confirm your e-mail address to activate your account. Listing your flats and receiving leads is free.', cta: 'Activate account', note: 'If you did not sign up, you can ignore this e-mail.' },
    reset: { art: 'verified', subject: 'Reset your book.immo password', title: 'Reset your password', intro: 'Use the button to set a new password. The link is valid for one hour.', cta: 'Set a new password', note: 'If you did not ask for this, you can ignore this e-mail. Your password stays as it is.' },
    change: { art: 'ai-applies', subject: 'Confirm your new e-mail', title: 'Confirm your new e-mail', intro: 'You asked to use this address for your book.immo account. Confirm it to finish the change. The link is valid for 24 hours.', cta: 'Confirm new e-mail', note: 'If you did not ask for this, you can ignore this e-mail.' },
    passwordChanged: { art: 'verified', subject: 'Your password was changed', title: 'Your password was changed', intro: 'The password of your book.immo account has just been changed. Other devices were signed out.', note: 'Was this not you? Reset your password right away and write to hello@book.immo.' },
    emailChanged: { art: 'verified', subject: 'Your e-mail address was changed', title: 'Your e-mail address was changed', intro: 'Your book.immo account now uses {newEmail}.', note: 'Was this not you? Write to hello@book.immo right away.' },
    deleted: { art: 'member', subject: 'Your account has been deleted', title: 'Your account has been deleted', intro: 'Your profile, favourites, saved searches and applications have been removed. Thank you for having been with us.', note: 'Was this not you? Write to hello@book.immo.' },
    application: { art: 'ai-applies', subject: 'Your application: {stage}', title: '{stage}', intro: 'There is news on your application for “{listing}”.', cta: 'Open my applications', note: 'You can switch these e-mails off under Settings, Notifications.' },
    agentNew: { art: 'agent', subject: 'New application: {client}', title: 'New application', intro: '{client} wants to apply for “{listing}”. The cover letter and documents are in your workspace.', cta: 'Open the workspace', note: 'This message goes to approved agents only.' },
    message: { art: 'ai-applies', subject: 'New message from {from}', title: 'You have a new message', intro: '{from} wrote to you on book.immo.', cta: 'Read the message', note: 'We send one e-mail until you have read the conversation.' },
    agentPending: { art: 'agent', subject: 'Agent awaiting approval: {name}', title: 'New agent', intro: '{name} ({email}) registered as an agent and waits for your approval.', cta: 'Review and approve', note: 'Without approval the agent sees no client data. The link works for 14 days.' },
    stages: { queued_for_agent: 'Waiting for your agent', assigned: 'Agent assigned', agent_review: 'Agent is reviewing', outreach_sent: 'Your application was sent', contact_requested: 'Contact requested', reply_received: 'You got a reply', docs_requested: 'Documents requested', viewing_requested: 'Viewing requested', viewing_confirmed: 'Viewing confirmed', closed: 'Application closed', rejected: 'Not successful this time', accepted: 'Accepted', other: 'New status' },
  },
  de: {
    footer: 'book.immo · Der Wohnungsclub für Expats', imprint: 'Impressum', privacy: 'Datenschutz',
    fallback: 'Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:',
    verify: { art: 'member', subject: 'Bestätige deine E-Mail für book.immo', title: 'E-Mail bestätigen', intro: 'Ein Klick, und dein Konto ist aktiv.', cta: 'Konto bestätigen', note: 'Wenn du dich nicht registriert hast, kannst du diese E-Mail ignorieren.' },
    welcome: { art: 'member', subject: 'Willkommen im Club', title: 'Willkommen im Club', intro: 'Dein Konto ist aktiv. Vervollständige dein Profil und lade deine Unterlagen einmal hoch, dann ist jede Bewerbung startklar. Der erste Monat ist gratis, ohne Karte.', cta: 'Profil vervollständigen', note: 'Fragen? Schreib uns an hello@book.immo.' },
    agentVerify: { art: 'agent', subject: 'Bestätigen Sie Ihr Agenturkonto', title: 'Agenturkonto bestätigen', intro: 'Bestätigen Sie Ihre E-Mail-Adresse, um Ihr Konto zu aktivieren. Inserieren und Leads sind kostenlos.', cta: 'Konto aktivieren', note: 'Wenn Sie sich nicht registriert haben, können Sie diese E-Mail ignorieren.', fallback: 'Falls der Button nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:' },
    reset: { art: 'verified', subject: 'Passwort für book.immo zurücksetzen', title: 'Passwort zurücksetzen', intro: 'Über den Button legst du ein neues Passwort fest. Der Link gilt eine Stunde.', cta: 'Neues Passwort festlegen', note: 'Wenn du das nicht angefordert hast, ignoriere diese E-Mail. Dein Passwort bleibt, wie es ist.' },
    change: { art: 'ai-applies', subject: 'Bestätige deine neue E-Mail', title: 'Neue E-Mail bestätigen', intro: 'Du möchtest diese Adresse für dein book.immo Konto verwenden. Bestätige sie, um die Änderung abzuschließen. Der Link gilt 24 Stunden.', cta: 'Neue E-Mail bestätigen', note: 'Wenn du das nicht angefordert hast, kannst du die E-Mail ignorieren.' },
    passwordChanged: { art: 'verified', subject: 'Dein Passwort wurde geändert', title: 'Passwort geändert', intro: 'Das Passwort deines book.immo Kontos wurde gerade geändert. Andere Geräte wurden abgemeldet.', note: 'Warst du das nicht? Setze dein Passwort sofort zurück und schreib an hello@book.immo.' },
    emailChanged: { art: 'verified', subject: 'Deine E-Mail-Adresse wurde geändert', title: 'E-Mail-Adresse geändert', intro: 'Dein book.immo Konto verwendet jetzt {newEmail}.', note: 'Warst du das nicht? Schreib sofort an hello@book.immo.' },
    deleted: { art: 'member', subject: 'Dein Konto wurde gelöscht', title: 'Konto gelöscht', intro: 'Profil, Favoriten, gespeicherte Suchen und Bewerbungen wurden entfernt. Schön, dass du bei uns warst.', note: 'Warst du das nicht? Schreib an hello@book.immo.' },
    application: { art: 'ai-applies', subject: 'Deine Bewerbung: {stage}', title: '{stage}', intro: 'Es gibt Neues zu deiner Bewerbung für „{listing}“.', cta: 'Bewerbungen öffnen', note: 'Diese E-Mails kannst du unter Einstellungen, Benachrichtigungen abschalten.' },
    agentNew: { art: 'agent', subject: 'Neue Bewerbung: {client}', title: 'Neue Bewerbung', intro: '{client} möchte sich auf „{listing}“ bewerben. Anschreiben und Unterlagen liegen in Ihrem Arbeitsbereich.', cta: 'Arbeitsbereich öffnen', note: 'Diese Nachricht geht nur an freigeschaltete Agenten.' },
    message: { art: 'ai-applies', subject: 'Neue Nachricht von {from}', title: 'Du hast eine neue Nachricht', intro: '{from} hat dir auf book.immo geschrieben.', cta: 'Nachricht lesen', note: 'Wir schicken nur eine E-Mail, bis die Unterhaltung gelesen ist.' },
    agentPending: { art: 'agent', subject: 'Agent wartet auf Freigabe: {name}', title: 'Neuer Agent', intro: '{name} ({email}) hat sich als Agent registriert und wartet auf Ihre Freigabe.', cta: 'Prüfen und freigeben', note: 'Ohne Freigabe sieht der Agent keine Kundendaten. Der Link gilt 14 Tage.' },
    stages: { queued_for_agent: 'Wartet auf deinen Agenten', assigned: 'Agent zugewiesen', agent_review: 'Agent prüft', outreach_sent: 'Deine Bewerbung ist raus', contact_requested: 'Kontakt angefragt', reply_received: 'Du hast eine Antwort', docs_requested: 'Unterlagen angefragt', viewing_requested: 'Besichtigung angefragt', viewing_confirmed: 'Besichtigung bestätigt', closed: 'Bewerbung abgeschlossen', rejected: 'Diesmal nicht geklappt', accepted: 'Zusage', other: 'Neuer Status' },
  },
}

const langOf = (language) => (language === 'de' ? 'de' : 'en')
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '')

export function renderEmail(kind, { language = 'en', url = '', values = {} } = {}) {
  const lang = langOf(language)
  const base = COPY[lang]
  const copy = base[kind]
  const title = escapeHtml(fill(copy.title, values))
  const font = "font-family:Lexend,'Helvetica Neue',Arial,sans-serif;"
  const button = url && copy.cta ? `
          <tr><td align="center" style="padding:28px 32px 0;">
            <a href="${url}" style="display:inline-block;background:#ff6625;background-image:linear-gradient(#ff6625,#ff6625);color:#ffffff;text-decoration:none;${font}font-size:15px;font-weight:600;border-radius:4px;"><div class="gm-screen"><div class="gm-diff" style="padding:14px 28px;color:#ffffff;">${copy.cta}</div></div></a>
          </td></tr>
          <tr><td align="center" class="m-muted" style="padding:18px 32px 0;${font}font-size:12px;line-height:1.6;color:#8b8c90;">
            ${copy.fallback || base.fallback}<br /><a class="m-link" href="${url}" style="color:#55565c;word-break:break-all;">${url}</a>
          </td></tr>` : ''

  const html = `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" /><meta name="supported-color-schemes" content="light dark" />
    <title>${title}</title>
    <style>
      :root { color-scheme: light dark; supported-color-schemes: light dark; }
      u + .body .gm-screen { background: #000; mix-blend-mode: screen; }
      u + .body .gm-diff { background: #000; mix-blend-mode: difference; }
      @media (prefers-color-scheme: dark) {
        .body, .m-page { background: #141416 !important; }
        .m-card { background: #1f2024 !important; border-color: #33343a !important; }
        .m-title, .m-logo { color: #ffffff !important; }
        .m-text { color: #d3d4d8 !important; }
        .m-muted, .m-muted a, .m-link { color: #9a9ba1 !important; }
        .m-line { border-color: #33343a !important; }
      }
    </style>
  </head>
  <body class="body" style="margin:0;padding:0;background:#f5f1ea;">
    <table role="presentation" class="m-page" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1ea;padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
          <tr><td align="center" style="padding:0 0 20px;">
            <a href="${APP_URL}/${lang}"><img src="${APP_URL}/assets/email/v2/mark.png" width="36" height="32" alt="" style="display:inline-block;width:36px;height:32px;border:0;vertical-align:middle;" /><span class="m-logo" style="${font}font-size:28px;line-height:32px;font-weight:500;letter-spacing:-0.5px;color:#191a20;vertical-align:middle;padding-left:9px;">BookImmo</span></a>
          </td></tr>
        </table>
        <table role="presentation" class="m-card" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #ebe7df;border-radius:16px;">
          <tr><td align="center" style="padding:28px 32px 0;"><img src="${APP_URL}/assets/email/v2/${copy.art}.png" width="128" height="128" alt="" style="display:block;border:0;" /></td></tr>
          <tr><td align="center" class="m-title" style="padding:12px 32px 0;${font}font-size:24px;line-height:1.25;font-weight:600;color:#191a20;">${title}</td></tr>
          <tr><td align="center" class="m-text" style="padding:14px 32px 0;${font}font-size:15px;line-height:1.7;color:#55565c;">${escapeHtml(fill(copy.intro, values))}</td></tr>${button}
          <tr><td style="padding:24px 32px 28px;">
            <div class="m-line m-muted" style="border-top:1px solid #efece6;padding-top:16px;text-align:center;${font}font-size:12px;line-height:1.6;color:#8b8c90;">${copy.note}</div>
          </td></tr>
        </table>
        <p class="m-muted" style="${font}font-size:12px;line-height:1.7;color:#8b8c90;margin:18px 0 0;text-align:center;">
          ${base.footer}<br />
          Digihub OÜ · <a href="${APP_URL}/${lang}/imprint" style="color:#8b8c90;">${base.imprint}</a> · <a href="${APP_URL}/${lang}/privacy-policy" style="color:#8b8c90;">${base.privacy}</a>
        </p>
      </td></tr>
    </table>
  </body>
</html>`

  return { subject: fill(copy.subject, values), html }
}

async function send(to, kind, options) {
  if (!RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY missing')
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], ...renderEmail(kind, options) }),
  })

  if (!response.ok) {
    throw new Error(`Resend error ${response.status}: ${await response.text()}`)
  }
}

// Notices that must never make the action itself fail.
export async function sendNotice(to, kind, options) {
  try {
    await send(to, kind, options)
  } catch (error) {
    console.error('email_notice_failed', kind, error.message)
  }
}

export function stageLabel(stage, language) {
  const stages = COPY[langOf(language)].stages
  return stages[stage] || stages.other
}

export const appUrl = (language, path) => `${APP_URL}/${langOf(language)}${path}`

const callbackUrl = (language, token, extra = '') => appUrl(language, `/auth/callback?token=${encodeURIComponent(token)}${extra}`)

export async function sendVerifyEmail({ email, language = 'en', token }) {
  await send(email, 'verify', { language, url: callbackUrl(language, token) })
}

export async function sendEmailChangeEmail({ email, language = 'en', token }) {
  await send(email, 'change', { language, url: callbackUrl(language, token) })
}

export async function sendAgentVerifyEmail({ email, language = 'en', token }) {
  await send(email, 'agentVerify', { language, url: callbackUrl(language, token, '&portal=agent') })
}

export async function sendPasswordResetEmail({ email, language = 'en', token }) {
  await send(email, 'reset', { language, url: appUrl(language, `/update-password?token=${encodeURIComponent(token)}`) })
}
