import crypto from 'node:crypto'
import { requireUser } from './_lib/auth.js'
import { proxyToBridge } from './_lib/bridge.js'
import { query } from './_lib/db.js'
import { CATEGORIES, MAX_FILES, MAX_FILE_BYTES, PART_BYTES, readPart, removeFiles, sniffType, writePart } from './_lib/documents.js'

const COLUMNS = 'id, user_id, category, applicant, name, mime, size, parts, ready, uploaded_at'

const present = (row) => ({
  id: row.id,
  category: row.category,
  applicant: row.applicant,
  name: row.name,
  type: row.mime,
  size: row.size,
  parts: row.parts,
  uploadedAt: row.uploaded_at,
})

const log = (documentId, userId, action) => query(
  'INSERT INTO public.document_access_log (document_id, user_id, action) VALUES ($1, $2, $3)',
  [documentId, userId, action],
)

// The owner, or an approved agent holding an application the owner has actually sent.
// Agents are approved by hand and clients cannot choose one, see dispatchApplication.
async function mayRead(user, ownerId) {
  if (user.id === ownerId) return true
  const { rows } = await query(
    `SELECT 1 FROM public.applications a
     JOIN public.agent_profiles ap ON ap.user_id = a.assigned_agent_id AND ap.is_active
     WHERE a.user_id = $1 AND a.assigned_agent_id = $2 AND a.status <> 'draft' LIMIT 1`,
    [ownerId, user.id],
  )
  return rows.length > 0
}

async function findDocument(id) {
  const { rows } = await query(`SELECT ${COLUMNS} FROM public.user_documents WHERE id = $1`, [String(id || '')])
  return rows[0] || null
}

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  const user = await requireUser(req, res)
  if (!user) return
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET' && req.query.id) {
    const doc = await findDocument(req.query.id)
    if (!doc || !doc.ready || !(await mayRead(user, doc.user_id))) return res.status(404).json({ error: 'Not found' })
    const part = Math.max(0, Math.min(Number(req.query.part) || 0, doc.parts - 1))
    const bytes = await readPart(doc.id, part)
    if (part === 0) await log(doc.id, user.id, 'download')
    res.setHeader('Content-Type', 'application/octet-stream')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    return res.status(200).send(bytes)
  }

  if (req.method === 'GET') {
    const owner = String(req.query.client || user.id)
    if (!(await mayRead(user, owner))) return res.status(403).json({ error: 'No access' })
    const { rows } = await query(
      `SELECT ${COLUMNS} FROM public.user_documents WHERE user_id = $1 AND ready ORDER BY uploaded_at`,
      [owner],
    )
    return res.status(200).json({ documents: rows.map(present) })
  }

  if (req.method === 'POST') {
    const { id, category, applicant, name, size, index, data, consent } = req.body || {}
    const bytes = Buffer.from(String(data || ''), 'base64')
    const at = Number(index)
    if (!Number.isInteger(at) || at < 0 || !bytes.length || bytes.length > PART_BYTES) {
      return res.status(400).json({ error: 'bad_part' })
    }

    let doc
    if (at === 0) {
      const total = Number(size)
      if (consent !== true) return res.status(400).json({ error: 'consent_required' })
      if (!CATEGORIES.includes(category)) return res.status(400).json({ error: 'bad_category' })
      if (!Number.isInteger(total) || total <= 0 || total > MAX_FILE_BYTES) return res.status(400).json({ error: 'too_large' })
      const mime = sniffType(bytes)
      if (!mime) return res.status(400).json({ error: 'bad_type' })

      // uploads that were never finished do not count and are cleared away
      const stale = await query('DELETE FROM public.user_documents WHERE user_id = $1 AND NOT ready RETURNING id', [user.id])
      for (const row of stale.rows) await removeFiles(row.id)
      const count = await query('SELECT COUNT(*)::int AS n FROM public.user_documents WHERE user_id = $1', [user.id])
      if (count.rows[0].n >= MAX_FILES) return res.status(400).json({ error: 'too_many' })

      const created = await query(
        `INSERT INTO public.user_documents (id, user_id, category, applicant, name, mime, size, parts, consent_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING ${COLUMNS}`,
        [crypto.randomUUID(), user.id, category, Number(applicant) === 2 ? 2 : 1,
          String(name || 'document').replace(/[\x00-\x1f\\/]/g, '_').slice(0, 160), mime, total, Math.ceil(total / PART_BYTES)],
      )
      doc = created.rows[0]
    } else {
      doc = await findDocument(id)
      if (!doc || doc.user_id !== user.id || doc.ready || at >= doc.parts) return res.status(404).json({ error: 'Not found' })
    }

    // every part has exactly the length the announced size implies
    if (bytes.length !== Math.min(PART_BYTES, doc.size - at * PART_BYTES)) return res.status(400).json({ error: 'bad_part' })
    await writePart(doc.id, at, bytes)
    if (at === doc.parts - 1) {
      await query('UPDATE public.user_documents SET ready = TRUE WHERE id = $1', [doc.id])
      await log(doc.id, user.id, 'upload')
    }
    return res.status(200).json({ document: present(doc) })
  }

  if (req.method === 'DELETE') {
    const doc = await findDocument(req.query.id)
    if (!doc || doc.user_id !== user.id) return res.status(404).json({ error: 'Not found' })
    await removeFiles(doc.id)
    await query('DELETE FROM public.user_documents WHERE id = $1', [doc.id])
    await log(doc.id, user.id, 'delete')
    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
