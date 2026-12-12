import crypto from 'node:crypto'
import { removeUserDocuments } from '../_lib/documents.js'
import { clearSessionCookie, createSession, requireUser, setSessionCookie, verifyPassword, hashPassword } from '../_lib/auth.js'
import { proxyToBridge } from '../_lib/bridge.js'
import { query, sha256 } from '../_lib/db.js'
import { sendEmailChangeEmail, sendNotice } from '../_lib/email-auth.js'

// Account settings of the signed-in user: change password, change e-mail, delete the account.
// Every action asks for the current password again.
export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  if (req.method !== 'POST' && req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const user = await requireUser(req, res)
  if (!user) return

  // notification settings need no password
  if (req.method === 'GET') {
    const prefs = await query('SELECT notify_updates FROM public.app_users WHERE id = $1', [user.id])
    return res.status(200).json({ notifyUpdates: prefs.rows[0]?.notify_updates !== false })
  }
  if (req.body?.action === 'notify') {
    await query('UPDATE public.app_users SET notify_updates = $2, updated_at = NOW() WHERE id = $1', [user.id, req.body.notifyUpdates === true])
    return res.status(200).json({ ok: true })
  }

  const { action = '', currentPassword = '', newPassword = '', newEmail = '', language = 'de' } = req.body || {}

  const { rows } = await query('SELECT password_hash FROM public.app_users WHERE id = $1', [user.id])
  if (!verifyPassword(String(currentPassword), rows[0]?.password_hash)) {
    return res.status(403).json({ error: 'wrong_password' })
  }

  if (action === 'password') {
    if (String(newPassword).length < 8) return res.status(400).json({ error: 'password_too_short' })
    await query('UPDATE public.app_users SET password_hash = $2, updated_at = NOW() WHERE id = $1', [user.id, hashPassword(String(newPassword))])
    // sign out every other device, keep this one
    await query('DELETE FROM public.auth_sessions WHERE user_id = $1', [user.id])
    setSessionCookie(res, await createSession(user.id))
    await sendNotice(user.email, 'passwordChanged', { language: user.preferred_language })
    return res.status(200).json({ ok: true })
  }

  if (action === 'email') {
    const email = String(newEmail).trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'email_invalid' })
    if (email === user.email) return res.status(400).json({ error: 'email_same' })
    const taken = await query('SELECT 1 FROM public.app_users WHERE email = $1', [email])
    if (taken.rows.length) return res.status(409).json({ error: 'email_taken' })

    // the address changes only after the link sent to the new one is opened
    const token = crypto.randomBytes(32).toString('hex')
    await query('DELETE FROM public.email_change_tokens WHERE user_id = $1', [user.id])
    await query(
      `INSERT INTO public.email_change_tokens (token_hash, user_id, new_email, expires_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '1 day')`,
      [sha256(token), user.id, email],
    )
    try {
      await sendEmailChangeEmail({ email, language: language === 'en' ? 'en' : 'de', token })
    } catch (error) {
      console.error('email_change_send_failed', error)
      return res.status(502).json({ error: 'email_send_failed' })
    }
    return res.status(200).json({ ok: true })
  }

  if (action === 'delete') {
    // profile, favourites, searches, applications and sessions go with the user (ON DELETE CASCADE)
    await removeUserDocuments(user.id) // the files on disk do not cascade with the database rows
    await query('DELETE FROM public.app_users WHERE id = $1', [user.id])
    clearSessionCookie(res)
    await sendNotice(user.email, 'deleted', { language: user.preferred_language })
    return res.status(200).json({ ok: true })
  }

  return res.status(400).json({ error: 'unknown_action' })
}
