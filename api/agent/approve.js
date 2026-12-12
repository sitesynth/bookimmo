// Approving a new agent from the e-mail link. Opening the link only shows who it is;
// approval takes the button, so that mail scanners following links approve nobody.
import { approvalUser } from '../_lib/agent-approval.js'
import { dispatchApplication } from '../_lib/applications.js'
import { proxyToBridge } from '../_lib/bridge.js'
import { query } from '../_lib/db.js'

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

function page(res, status, title, body) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  return res.status(status).send(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${escape(title)} · book.immo</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:#f4efe6;font-family:Lexend,system-ui,sans-serif;color:#191a20}main{width:min(440px,100%);background:#fff;border-radius:24px;padding:28px;box-sizing:border-box}h1{margin:0 0 16px;font-size:22px}p{margin:0 0 8px;font-size:14px;line-height:1.6;overflow-wrap:anywhere}button{margin-top:16px;width:100%;border:0;border-radius:4px;padding:15px;background:#ff6625;color:#fff;font:600 15px Lexend,system-ui,sans-serif;cursor:pointer}</style>
<main><h1>${escape(title)}</h1>${body}</main></html>`)
}

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const userId = approvalUser(req.query?.token)
  const agent = userId ? (await query(
    `SELECT u.email, u.email_verified, ap.display_name, ap.phone, ap.base_city, ap.account_type, ap.is_active, ap.license_number, o.name AS company
     FROM public.agent_profiles ap
     JOIN public.app_users u ON u.id = ap.user_id
     LEFT JOIN public.organizations o ON o.id = ap.organization_id
     WHERE ap.user_id = $1`,
    [userId],
  )).rows[0] : null
  if (!agent) return page(res, 404, 'This link is not valid', '<p>It may have expired, or the account no longer exists.</p>')

  const facts = [agent.email, agent.phone, agent.company || (agent.account_type === 'company' ? '' : 'Independent'), agent.base_city,
    `Licence: ${agent.license_number || 'not given'}`,
    agent.email_verified ? 'E-mail confirmed' : 'E-mail not confirmed yet'].filter(Boolean).map((fact) => `<p>${escape(fact)}</p>`).join('')

  if (agent.is_active) return page(res, 200, `${agent.display_name} is approved`, facts)

  if (req.method === 'GET') {
    // no action attribute: the form posts back to this very address, token included
    return page(res, 200, `Approve ${agent.display_name}?`, `${facts}<p>An approved agent sees the clients whose applications are assigned to them.</p><form method="post"><button type="submit">Approve</button></form>`)
  }

  await query('UPDATE public.agent_profiles SET is_active = TRUE WHERE user_id = $1', [userId])
  const waiting = await query("SELECT id FROM public.applications WHERE status <> 'draft' AND assigned_agent_id IS NULL")
  for (const { id } of waiting.rows) await dispatchApplication(id)
  return page(res, 200, `${agent.display_name} is approved`, facts)
}
