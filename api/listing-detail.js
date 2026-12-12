import { fetchIs24Expose } from './_lib/is24.js'
import { agencyDetail } from './_lib/agency-listings.js'
import { proxyToBridge } from './_lib/bridge.js'
import { fetchImmoweltExpose } from './_lib/immowelt.js'

export default async function handler(req, res) {
  const source = String(req.query.source || '').trim().toLowerCase()
  const id = String(req.query.id || '').trim()

  if (!source || !id) {
    return res.status(400).json({ error: 'source_and_id_required' })
  }

  try {
    // an agency's own flat lives in our database, behind the bridge
    if (source === 'agency') {
      if (await proxyToBridge(req, res)) return
      const detail = await agencyDetail(id)
      return detail ? res.status(200).json(detail) : res.status(404).json({ error: 'not_found' })
    }

    if (source === 'is24') {
      const detail = await fetchIs24Expose(id)
      res.setHeader('Access-Control-Allow-Origin', '*')
      return res.status(200).json(detail)
    }

    if (source === 'immowelt') {
      const detail = await fetchImmoweltExpose(id)
      res.setHeader('Access-Control-Allow-Origin', '*')
      return res.status(200).json(detail)
    }

    return res.status(400).json({ error: 'unsupported_source', source })
  } catch (error) {
    return res.status(502).json({ error: 'listing_detail_failed', detail: String(error) })
  }
}
