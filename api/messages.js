// Messages between a member, the agent handling an application and the club, plus upcoming viewings.
// Threads: an application id, 'club' (a member writing to us) or 'club:<userId>' (our side of it).
// Files are sent in 1 MB parts, stored encrypted like application documents, and only readable in their conversation.
import crypto from 'node:crypto'
import { getAgentProfileByUserId, requireUser } from './_lib/auth.js'
import { proxyToBridge } from './_lib/bridge.js'
import { newId, query } from './_lib/db.js'
import { MAX_FILE_BYTES, PART_BYTES, readPart, removeFiles, sniffType, writePart } from './_lib/documents.js'
import { appUrl, sendNotice } from './_lib/email-auth.js'

const opsEmail = () => String(process.env.BOOKIMMO_OPS_EMAIL || 'hello@book.immo').toLowerCase()
const TITLE = `(SELECT title FROM public.listings_cache lc WHERE lc.external_id = COALESCE(a.provider_expose_id, a.property_id) ORDER BY lc.imported_at DESC LIMIT 1)`
const NAME = (u, p) => `COALESCE(NULLIF(TRIM(COALESCE(${p}.first_name, '') || ' ' || COALESCE(${p}.last_name, '')), ''), ${u}.name, ${u}.email)`

async function applicationsFor(me) {
  const where = me.isAgent
    ? `(a.assigned_agent_id = $1${me.staff ? ' OR a.assigned_agent_id IS NULL' : ''})`
    : 'a.user_id = $1'
  const { rows } = await query(
    `SELECT a.id, a.user_id, a.assigned_agent_id, a.viewing_at, a.stage, a.property_id, ${TITLE} AS title,
            ${NAME('u', 'p')} AS client_name, ap.display_name AS agent_name
     FROM public.applications a
     JOIN public.app_users u ON u.id = a.user_id
     LEFT JOIN public.profiles p ON p.user_id = a.user_id
     LEFT JOIN public.agent_profiles ap ON ap.user_id = a.assigned_agent_id
     WHERE ${where} AND a.status <> 'draft'`,
    [me.id],
  )
  return rows
}

async function list(me) {
  const applications = await applicationsFor(me)
  const unreadColumn = me.isAgent ? 'is_unread_for_staff' : 'is_unread_for_client'
  const summary = (where, key, params) => query(
    `SELECT ${key} AS key,
            (array_agg(COALESCE(NULLIF(body_text, ''), attachments->0->>'name') ORDER BY message_timestamp DESC))[1] AS preview,
            MAX(message_timestamp) AS at,
            COUNT(*) FILTER (WHERE ${unreadColumn})::int AS unread
     FROM public.application_messages WHERE ${where} GROUP BY ${key}`,
    params,
  ).then(({ rows }) => new Map(rows.map((row) => [row.key, row])))

  const perApplication = await summary('application_id = ANY($1)', 'application_id', [applications.map((item) => item.id)])
  const thread = (id, extra, stats) => ({ id, ...extra, preview: stats?.preview || '', at: stats?.at || null, unread: stats?.unread || 0 })
  const threads = applications.map((item) => thread(item.id, {
    title: item.title || item.property_id,
    with: me.isAgent ? item.client_name : item.agent_name || 'book.immo',
  }, perApplication.get(item.id)))

  if (!me.isAgent) {
    const own = await summary('application_id IS NULL AND user_id = $1', 'user_id', [me.id])
    threads.push(thread('club', { title: 'book.immo', with: 'book.immo' }, own.get(me.id)))
  } else if (me.staff) {
    const club = await summary('application_id IS NULL', 'user_id', [])
    const { rows } = await query(
      `SELECT u.id, ${NAME('u', 'p')} AS name FROM public.app_users u LEFT JOIN public.profiles p ON p.user_id = u.id WHERE u.id = ANY($1)`,
      [[...club.keys()]],
    )
    for (const row of rows) threads.push(thread(`club:${row.id}`, { title: 'book.immo', with: row.name }, club.get(row.id)))
  }

  // the newest conversation first, untouched ones after it
  threads.sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0))
  const soon = Date.now() - 2 * 3600 * 1000
  const viewings = applications
    .filter((item) => item.viewing_at && new Date(item.viewing_at).getTime() > soon)
    .sort((a, b) => new Date(a.viewing_at) - new Date(b.viewing_at))
    .map((item) => ({ id: item.id, title: item.title || item.property_id, at: item.viewing_at, with: me.isAgent ? item.client_name : item.agent_name || 'book.immo' }))
  return { threads, viewings, unread: threads.reduce((sum, item) => sum + item.unread, 0) }
}

// Resolves a thread id to what this person may read and write.
async function open(me, id) {
  if (id === 'club') return me.isAgent ? null : { userId: me.id, applicationId: null }
  if (id.startsWith('club:')) return me.staff ? { userId: id.slice(5), applicationId: null } : null
  const application = (await applicationsFor(me)).find((item) => item.id === id)
  return application ? { userId: application.user_id, applicationId: id, agentId: application.assigned_agent_id } : null
}

const inThread = (target) => (target.applicationId
  ? { sql: 'application_id = $1', params: [target.applicationId] }
  : { sql: 'application_id IS NULL AND user_id = $1', params: [target.userId] })

// a day's worth of files per sender, so nobody can fill the disk
const FILES_PER_DAY = 40
const FILES_PER_MESSAGE = 5

async function upload(me, target, body) {
  const { id, name, size, index, data } = body
  const bytes = Buffer.from(String(data || ''), 'base64')
  const at = Number(index)
  if (!Number.isInteger(at) || at < 0 || !bytes.length || bytes.length > PART_BYTES) return [400, { error: 'bad_part' }]

  let file
  if (at === 0) {
    const total = Number(size)
    if (!Number.isInteger(total) || total <= 0 || total > MAX_FILE_BYTES) return [400, { error: 'too_large' }]
    const mime = sniffType(bytes)
    if (!mime) return [400, { error: 'bad_type' }]
    // files that were never sent are cleared away after an hour
    const stale = await query(`DELETE FROM public.message_files WHERE sender_id = $1 AND NOT sent AND uploaded_at < NOW() - INTERVAL '1 hour' RETURNING id`, [me.id])
    for (const row of stale.rows) await removeFiles(row.id)
    const today = await query(`SELECT COUNT(*)::int AS n FROM public.message_files WHERE sender_id = $1 AND uploaded_at > NOW() - INTERVAL '1 day'`, [me.id])
    if (today.rows[0].n >= FILES_PER_DAY) return [400, { error: 'too_many' }]
    const created = await query(
      `INSERT INTO public.message_files (id, user_id, application_id, sender_id, name, mime, size, parts)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [crypto.randomUUID(), target.userId, target.applicationId, me.id,
        String(name || 'file').replace(/[\x00-\x1f\\/]/g, '_').slice(0, 160), mime, total, Math.ceil(total / PART_BYTES)],
    )
    file = created.rows[0]
  } else {
    file = (await query('SELECT * FROM public.message_files WHERE id = $1 AND sender_id = $2 AND NOT ready', [String(id || ''), me.id])).rows[0]
    if (!file || at >= file.parts) return [404, { error: 'Not found' }]
  }

  if (bytes.length !== Math.min(PART_BYTES, file.size - at * PART_BYTES)) return [400, { error: 'bad_part' }]
  await writePart(file.id, at, bytes)
  if (at === file.parts - 1) await query('UPDATE public.message_files SET ready = TRUE WHERE id = $1', [file.id])
  return [200, { file: { id: file.id } }]
}

async function download(me, req, res) {
  const file = (await query('SELECT * FROM public.message_files WHERE id = $1 AND ready AND sent', [String(req.query.file)])).rows[0]
  // whoever may read the conversation may read its files
  const thread = file && (file.application_id || (me.isAgent ? `club:${file.user_id}` : file.user_id === me.id ? 'club' : ''))
  if (!thread || !(await open(me, thread))) return res.status(404).json({ error: 'Not found' })
  const part = Math.max(0, Math.min(Number(req.query.part) || 0, file.parts - 1))
  const bytes = await readPart(file.id, part)
  if (part === 0) await query('INSERT INTO public.document_access_log (document_id, user_id, action) VALUES ($1, $2, $3)', [file.id, me.id, 'download'])
  res.setHeader('Content-Type', 'application/octet-stream')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  return res.status(200).send(bytes)
}

async function notify(me, target) {
  const { rows } = await query(
    `SELECT u.id, u.email, u.preferred_language, u.notify_updates, ${NAME('u', 'p')} AS name
     FROM public.app_users u LEFT JOIN public.profiles p ON p.user_id = u.id
     WHERE u.id = ANY($1)`,
    [[target.userId, target.agentId].filter(Boolean)],
  )
  const client = rows.find((row) => row.id === target.userId)
  const agent = rows.find((row) => row.id === target.agentId)
  if (me.isAgent) {
    if (!client || client.notify_updates === false) return
    await sendNotice(client.email, 'message', { language: client.preferred_language, url: appUrl(client.preferred_language, '/messages'), values: { from: me.staff ? 'book.immo' : me.label } })
  } else {
    const language = agent?.preferred_language || 'en'
    await sendNotice(agent?.email || opsEmail(), 'message', { language, url: appUrl(language, '/messages'), values: { from: client?.name || me.email } })
  }
}

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  const user = await requireUser(req, res)
  if (!user) return

  const profile = await getAgentProfileByUserId(user.id)
  const isAgent = user.role === 'agent' || Boolean(profile)
  if (isAgent && !profile?.is_active) return res.status(403).json({ error: 'agent_pending' })
  const me = { id: user.id, email: user.email, isAgent, staff: isAgent && String(user.email).toLowerCase() === opsEmail(), label: profile?.display_name || user.name || user.email }
  const mine = isAgent ? 'is_unread_for_staff' : 'is_unread_for_client'

  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'GET' && req.query?.file) return download(me, req, res)

  if (req.method === 'GET') {
    const id = String(req.query?.thread || '')
    if (!id) return res.status(200).json(await list(me))
    const target = await open(me, id)
    if (!target) return res.status(404).json({ error: 'Conversation not found' })
    const where = inThread(target)
    const { rows } = await query(
      `SELECT id, sender_role, sender_name, body_text AS text, attachments, message_timestamp AS at
       FROM public.application_messages WHERE ${where.sql} ORDER BY message_timestamp, created_at LIMIT 500`,
      where.params,
    )
    await query(`UPDATE public.application_messages SET ${mine} = FALSE WHERE ${where.sql} AND ${mine}`, where.params)
    if (!isAgent && target.applicationId) await query('UPDATE public.applications SET unread_count = 0 WHERE id = $1', [target.applicationId])
    const own = (role) => (isAgent ? role !== 'client' : role === 'client')
    return res.status(200).json({ messages: rows.map((row) => ({ id: row.id, mine: own(row.sender_role), name: row.sender_name || '', text: row.text || '', files: row.attachments || [], at: row.at })) })
  }

  if (req.method === 'POST') {
    const id = String(req.body?.thread || '')
    const text = String(req.body?.text || '').trim().slice(0, 4000)
    const target = await open(me, id)
    if (!target) return res.status(404).json({ error: 'Conversation not found' })
    if (req.body?.data) {
      const [status, payload] = await upload(me, target, req.body)
      return res.status(status).json(payload)
    }

    // only files this person uploaded for this very conversation and has not sent yet
    const wanted = (Array.isArray(req.body?.files) ? req.body.files : []).slice(0, FILES_PER_MESSAGE).map(String)
    const files = wanted.length
      ? (await query(
        `SELECT id, name, mime AS type, size, parts FROM public.message_files
         WHERE id = ANY($1) AND sender_id = $2 AND user_id = $3 AND application_id IS NOT DISTINCT FROM $4 AND ready AND NOT sent`,
        [wanted, me.id, target.userId, target.applicationId],
      )).rows
      : []
    if (!text && !files.length) return res.status(400).json({ error: 'text is required' })

    const theirs = isAgent ? 'is_unread_for_client' : 'is_unread_for_staff'
    const where = inThread(target)
    // one e-mail until they have looked, not one per message
    const waiting = (await query(`SELECT 1 FROM public.application_messages WHERE ${where.sql} AND ${theirs} LIMIT 1`, where.params)).rows.length > 0

    const role = !isAgent ? 'client' : me.staff && !target.applicationId ? 'club' : 'agent'
    await query(
      `INSERT INTO public.application_messages
         (id, application_id, user_id, provider_source, direction, sender_role, sender_name, body_text, message_timestamp, is_unread_for_client, is_unread_for_staff, created_at, attachments)
       VALUES ($1, $2, $3, 'club', $4, $5, $6, $7, NOW(), $8, $9, NOW(), $10)`,
      [newId(), target.applicationId, target.userId, isAgent ? 'inbound' : 'outbound', role, role === 'club' ? 'book.immo' : me.label, text, isAgent, !isAgent, JSON.stringify(files)],
    )
    if (files.length) await query('UPDATE public.message_files SET sent = TRUE WHERE id = ANY($1)', [files.map((file) => file.id)])
    if (target.applicationId) {
      await query(
        `UPDATE public.applications SET last_message_at = NOW(), last_message_preview = $2, unread_count = unread_count + $3, updated_at = NOW() WHERE id = $1`,
        [target.applicationId, (text || files[0].name).slice(0, 140), isAgent ? 1 : 0],
      )
    }
    if (!waiting) await notify(me, target)
    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
