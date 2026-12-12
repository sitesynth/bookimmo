// Hands a submitted application to an approved agent and tells them.
import { pickAssignedAgent } from './agent-routing.js'
import { queueLead } from './crm.js'
import { newId, query } from './db.js'
import { appUrl, sendNotice } from './email-auth.js'

export async function dispatchApplication(applicationId) {
  const { rows } = await query(
    `SELECT a.id, a.property_id, a.provider_source, a.provider_expose_id, a.assigned_agent_id,
            COALESCE(NULLIF(TRIM(COALESCE(p.first_name, '') || ' ' || COALESCE(p.last_name, '')), ''), u.email) AS client,
            (SELECT title FROM public.listings_cache lc WHERE lc.external_id = COALESCE(a.provider_expose_id, a.property_id) LIMIT 1) AS title
     FROM public.applications a
     JOIN public.app_users u ON u.id = a.user_id
     LEFT JOIN public.profiles p ON p.user_id = a.user_id
     WHERE a.id = $1 AND a.status <> 'draft'`,
    [applicationId],
  )
  const application = rows[0]
  if (!application) return

  const agentUserId = application.assigned_agent_id || (await pickAssignedAgent({
    providerSource: application.provider_source || '',
    providerExposeId: application.provider_expose_id || '',
    propertyId: application.property_id,
  }))?.userId || null

  await query(
    `UPDATE public.applications SET assigned_agent_id = $2, stage = $3, stage_updated_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [application.id, agentUserId, agentUserId ? 'queued_for_agent' : 'submitted'],
  )
  await query(
    `INSERT INTO public.application_events (id, application_id, event_type, event_source, actor_role, title, body, payload, occurred_at, created_at)
     VALUES ($1, $2, 'submitted', 'client', 'client', 'Sent to the club', '', '{}'::jsonb, NOW(), NOW())`,
    [newId(), application.id],
  )
  // a failure here must not undo the submission; the five-minute job retries
  await queueLead(application.id).catch((error) => console.error('crm_lead_failed', application.id, error.message))
  if (!agentUserId) return

  const agent = (await query('SELECT email, preferred_language FROM public.app_users WHERE id = $1', [agentUserId])).rows[0]
  if (agent) {
    await sendNotice(agent.email, 'agentNew', {
      language: agent.preferred_language,
      url: appUrl(agent.preferred_language, '/agent-workspace'),
      values: { client: application.client, listing: application.title || application.property_id },
    })
  }
}
