import { agencyDetail, addPhoto, getProfile, linkText, publicProfile, readLogo, saveProfile, listOwn, MAX_PDF_BYTES, MAX_PHOTO_BYTES, missingFields, ownListing, pdfText, readExpose, readPhoto, saveDraft, setLive } from '../_lib/agency-listings.js'
import { requireAgent } from '../_lib/auth.js'
import { proxyToBridge } from '../_lib/bridge.js'
import { connect, disconnect, status, sync } from '../_lib/crm.js'

const bytesOf = (value) => Buffer.from(String(value || ''), 'base64')

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return

  // photos of published flats are public, like the flats themselves
  if (req.method === 'GET' && req.query?.photo) {
    const photo = await readPhoto(String(req.query.photo))
    if (!photo) return res.status(404).json({ error: 'Not found' })
    res.setHeader('Content-Type', 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    return res.status(200).send(photo)
  }

  if (req.method === 'GET' && req.query?.logo) {
    const logo = await readLogo(String(req.query.logo))
    if (!logo) return res.status(404).json({ error: 'Not found' })
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    return res.status(200).send(logo)
  }

  const agent = await requireAgent(req, res)
  if (!agent) return
  if (req.method === 'GET') return res.status(200).json({ items: await listOwn(agent.id), profile: publicProfile(await getProfile(agent.id)), crm: await status(agent.id) })
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { action, id } = req.body || {}

  if (action === 'read') {
    if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({ error: 'reader_not_set_up' })
    const pdf = req.body.pdf ? bytesOf(req.body.pdf) : null
    if (pdf && pdf.length > MAX_PDF_BYTES) return res.status(413).json({ error: 'pdf_too_big' })
    try {
      const typed = String(req.body.text || '').trim()
      const text = [typed, pdf ? pdfText(pdf) : '', await linkText(typed)].filter(Boolean).join('\n\n').trim()
      if (text.length < 40) return res.status(422).json({ error: 'nothing_to_read' })
      return res.status(200).json({ fields: await readExpose(text) })
    } catch (error) {
      console.error('expose_read_failed', error.message)
      return res.status(502).json({ error: 'read_failed' })
    }
  }

  if (action === 'profile') {
    try {
      return res.status(200).json({ profile: await saveProfile(agent.id, req.body.profile || {}) })
    } catch (error) {
      if (error.message !== 'logo_not_usable') throw error
      return res.status(400).json({ error: error.message })
    }
  }

  if (action === 'crm_connect') {
    try {
      await connect(agent.id, req.body.provider, req.body.access || {})
    } catch (error) {
      if (!error.message.startsWith('crm_')) throw error
      return res.status(400).json({ error: error.message })
    }
    return res.status(200).json({ ok: true })
  }
  if (action === 'crm_sync') {
    sync(agent.id)
    return res.status(200).json({ ok: true })
  }
  if (action === 'crm_disconnect') {
    await disconnect(agent.id)
    return res.status(200).json({ ok: true })
  }

  if (action === 'save') {
    const agency = agent.agentProfile.organization_name || agent.agentProfile.display_name || ''
    return res.status(200).json({ id: await saveDraft(agent.id, agency, req.body.fields, id) })
  }

  const row = await ownListing(id, agent.id)
  if (!row) return res.status(404).json({ error: 'Not found' })

  if (action === 'photo') {
    const photo = bytesOf(req.body.data)
    if (!photo.length || photo.length > MAX_PHOTO_BYTES) return res.status(413).json({ error: 'photo_too_big' })
    try {
      await addPhoto(row, photo)
    } catch (error) {
      return res.status(400).json({ error: error.message })
    }
    return res.status(200).json({ ok: true })
  }

  if (action === 'publish') {
    const missing = missingFields(row.raw_payload?.fields || {})
    if (missing.length) return res.status(422).json({ error: 'missing_fields', missing })
    await setLive(row, true)
    return res.status(200).json({ ok: true, listing: await agencyDetail(row.external_id) })
  }

  if (action === 'unpublish') {
    await setLive(row, false)
    return res.status(200).json({ ok: true })
  }

  return res.status(400).json({ error: 'unknown_action' })
}
