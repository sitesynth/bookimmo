import { proxyToBridge } from './_lib/bridge.js'
import { query } from './_lib/db.js'

// City and district taxonomy, taken from the homes we currently have.
export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  const { rows } = await query(
    `SELECT city, district, COUNT(*)::int AS n
     FROM public.listings_cache
     WHERE is_active AND COALESCE(city, '') <> '' AND COALESCE(district, '') <> '' AND district !~ '[0-9,()/]'
     GROUP BY city, district`,
  )
  const cities = new Map()
  rows.forEach(({ city, district, n }) => {
    const entry = cities.get(city) || { name: city, count: 0, districts: [] }
    entry.count += n
    entry.districts.push({ name: district, count: n })
    cities.set(city, entry)
  })
  const list = [...cities.values()].sort((a, b) => b.count - a.count)
  list.forEach((city) => city.districts.sort((a, b) => b.count - a.count))
  res.setHeader('Cache-Control', 'public, max-age=3600')
  return res.status(200).json({ cities: list })
}
