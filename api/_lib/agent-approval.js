// The link in the "new agent" e-mail to the club: signed, names one agent, expires.
// Whoever has it can approve that agent, so it only ever goes to the club's own mailbox.
import crypto from 'node:crypto'

const DAYS = 14

function sign(userId, expires) {
  const secret = process.env.BOOKIMMO_DOCS_KEY || ''
  if (!secret) throw new Error('BOOKIMMO_DOCS_KEY missing')
  return crypto.createHmac('sha256', secret).update(`approve-agent:${userId}:${expires}`).digest('base64url')
}

export function approvalToken(userId) {
  const expires = Date.now() + DAYS * 86400000
  return `${userId}.${expires}.${sign(userId, expires)}`
}

// the agent's user id, or '' for a forged or expired token
export function approvalUser(token) {
  const [userId, expires, signature] = String(token || '').split('.')
  if (!userId || !signature || !(Number(expires) > Date.now())) return ''
  const expected = Buffer.from(sign(userId, expires))
  const given = Buffer.from(signature)
  return given.length === expected.length && crypto.timingSafeEqual(given, expected) ? userId : ''
}
