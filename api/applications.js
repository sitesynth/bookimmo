import { requireUser } from './_lib/auth.js'
import { dispatchApplication } from './_lib/applications.js'
import { proxyToBridge } from './_lib/bridge.js'
import { newId, query } from './_lib/db.js'

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  const user = await requireUser(req, res)
  if (!user) return

  if (req.method === 'GET') {
    const result = await query(
      `SELECT id, property_id, status, cover_message, source_channel,
              provider_source, provider_expose_id, provider_conversation_id,
              assigned_agent_id, stage, stage_updated_at, last_message_at,
              last_message_preview, unread_count, conversation_state,
              created_at, updated_at
       FROM public.applications
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [user.id],
    )
    return res.status(200).json({ items: result.rows })
  }

  if (req.method === 'POST') {
    // a new application is always a private draft: the client cannot choose an agent or a stage
    const {
      propertyId,
      coverMessage = null,
      sourceChannel = 'client_cabinet_search',
      providerSource = null,
      providerExposeId = null,
    } = req.body || {}
    if (!propertyId) return res.status(400).json({ error: 'propertyId is required' })

    const normalizedPropertyId = String(propertyId)
    const normalizedProviderSource = providerSource ? String(providerSource).trim().toLowerCase() : null
    const normalizedProviderExposeId = providerExposeId
      ? String(providerExposeId).trim()
      : (normalizedProviderSource === 'is24' || normalizedProviderSource === 'immowelt' ? normalizedPropertyId : null)

    // pressing "Apply" again must not turn a sent application back into a draft
    await query(
      `INSERT INTO public.applications (
         id, user_id, property_id, status, cover_message, source_channel,
         provider_source, provider_expose_id, stage, stage_updated_at, created_at, updated_at
       )
       VALUES ($1, $2, $3, 'draft', $4, $5, $6, $7, 'draft', NOW(), NOW(), NOW())
       ON CONFLICT (user_id, property_id) DO UPDATE SET
         cover_message = COALESCE(EXCLUDED.cover_message, public.applications.cover_message),
         provider_source = COALESCE(EXCLUDED.provider_source, public.applications.provider_source),
         provider_expose_id = COALESCE(EXCLUDED.provider_expose_id, public.applications.provider_expose_id),
         updated_at = NOW()`,
      [newId(), user.id, normalizedPropertyId, coverMessage, sourceChannel, normalizedProviderSource, normalizedProviderExposeId],
    )
    const result = await query(
      `SELECT id, property_id, status, cover_message, source_channel,
              provider_source, provider_expose_id, provider_conversation_id,
              assigned_agent_id, stage, stage_updated_at, last_message_at,
              last_message_preview, unread_count, conversation_state,
              created_at, updated_at
       FROM public.applications
       WHERE user_id = $1 AND property_id = $2
       LIMIT 1`,
      [user.id, normalizedPropertyId],
    )
    return res.status(200).json({ item: result.rows[0] })
  }

  if (req.method === 'PUT') {
    const { id, status, coverMessage } = req.body || {}
    if (!id) return res.status(400).json({ error: 'id is required' })
    const nextStatus = ['draft', 'submitted'].includes(status) ? status : null

    const before = (await query('SELECT status FROM public.applications WHERE id = $1 AND user_id = $2', [String(id), user.id])).rows[0]
    if (!before) return res.status(404).json({ error: 'Application not found' })

    await query(
      `UPDATE public.applications
       SET status = COALESCE($3, status), cover_message = COALESCE($4, cover_message), updated_at = NOW()
       WHERE id = $1 AND user_id = $2`,
      [String(id), user.id, before.status === 'draft' ? nextStatus : null, coverMessage ?? null],
    )
    if (before.status === 'draft' && nextStatus === 'submitted') await dispatchApplication(String(id))

    const item = (await query('SELECT status, stage FROM public.applications WHERE id = $1', [String(id)])).rows[0]
    return res.status(200).json({ ok: true, item })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
