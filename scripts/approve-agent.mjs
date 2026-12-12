// Run on the server: node --env-file=.env.bridge scripts/approve-agent.mjs agent@example.com
// Approving lets this person see the clients whose applications are assigned to them.
import { dispatchApplication } from '../api/_lib/applications.js'
import { query } from '../api/_lib/db.js'

const email = String(process.argv[2] || '').trim().toLowerCase()
const { rows } = await query(
  `UPDATE public.agent_profiles SET is_active = TRUE
   WHERE user_id = (SELECT id FROM public.app_users WHERE email = $1) RETURNING display_name`,
  [email],
)
if (!rows.length) {
  console.log(email ? 'No agent with this e-mail.' : 'Usage: approve-agent.mjs <email>')
  process.exit(1)
}
console.log('Approved:', rows[0].display_name)

const waiting = await query("SELECT id FROM public.applications WHERE status <> 'draft' AND assigned_agent_id IS NULL")
for (const { id } of waiting.rows) await dispatchApplication(id)
console.log('Waiting applications handed out:', waiting.rows.length)
process.exit(0)
