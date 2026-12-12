// One client of the signed-in agent: flats that fit the client's profile and flats the client saved.
import { requireAgent } from '../_lib/auth.js'
import { proxyToBridge } from '../_lib/bridge.js'
import { query } from '../_lib/db.js'
import { getCachedListingsByIds, searchListingCards } from '../_lib/listings-cache.js'

const card = (row) => ({
  source: row.source,
  id: row.external_id,
  slug: row.slug,
  title: row.title || '',
  address: row.address || '',
  priceLabel: row.price_label || '',
  roomsLabel: row.rooms_label || '',
  areaLabel: row.area_label || '',
  imageUrl: row.image_url || '',
})

// "Mitte (Berlin), Köln" as stored by the district picker
function areas(value) {
  const cities = []
  const districts = []
  String(value || '').split(',').map((part) => part.trim()).filter(Boolean).forEach((part) => {
    const match = /^(.*) \((.*)\)$/.exec(part)
    if (match) districts.push({ district: match[1], city: match[2] })
    else cities.push(part)
  })
  return { cities, districts }
}

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const agent = await requireAgent(req, res)
  if (!agent) return
  res.setHeader('Cache-Control', 'no-store')

  const clientId = String(req.query?.id || '')
  const mine = await query(
    "SELECT 1 FROM public.applications WHERE user_id = $1 AND assigned_agent_id = $2 AND status <> 'draft' LIMIT 1",
    [clientId, agent.id],
  )
  if (!mine.rows.length) return res.status(404).json({ error: 'Client not found' })

  const profile = (await query('SELECT preferred_districts, max_budget FROM public.profiles WHERE user_id = $1', [clientId])).rows[0] || {}
  const { cities, districts } = areas(profile.preferred_districts)
  const budget = Number(profile.max_budget) || 0

  const favorites = await query('SELECT property_id FROM public.favorites WHERE user_id = $1 ORDER BY created_at DESC LIMIT 24', [clientId])
  const [matches, saved] = await Promise.all([
    cities.length || districts.length || budget
      ? searchListingCards({ cities, districts, priceMax: budget || undefined }, { limit: 12 })
      : { rows: [], total: 0 },
    favorites.rows.length ? getCachedListingsByIds(favorites.rows.map((row) => row.property_id)) : [],
  ])

  return res.status(200).json({
    matches: matches.rows.map(card),
    matchesTotal: matches.total,
    favorites: saved.map(card),
  })
}
