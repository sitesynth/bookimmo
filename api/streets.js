// Street suggestions from OpenStreetMap (Photon). Asked through our server, so the
// outside service sees a few letters and a city, not who is typing.
import { requireUser } from './_lib/auth.js'
import { proxyToBridge } from './_lib/bridge.js'

export default async function handler(req, res) {
  if (await proxyToBridge(req, res)) return
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  if (!(await requireUser(req, res))) return

  const term = String(req.query.q || '').trim().slice(0, 80)
  const city = String(req.query.city || '').trim().slice(0, 60)
  const country = String(req.query.country || 'DE').trim().slice(0, 2).toUpperCase()
  if (term.length < 3) return res.status(200).json({ streets: [] })

  const ask = async (q) => {
    const url = new URL('https://photon.komoot.io/api/')
    url.searchParams.set('q', q)
    url.searchParams.set('layer', 'street')
    url.searchParams.set('limit', '30')
    // German city names for Germany; the other lists use the English ones (Vienna, Zurich)
    url.searchParams.set('lang', country === 'DE' ? 'de' : 'en')
    const response = await fetch(url, { headers: { 'User-Agent': 'book.immo address form' }, signal: AbortSignal.timeout(4000) })
    if (!response.ok) return []
    return ((await response.json()).features || []).map((feature) => feature.properties || {}).filter((p) => p.name && p.countrycode === country)
  }

  try {
    let found = await ask(`${term} ${city}`.trim())
    if (city && !found.length) found = await ask(term)
    const wanted = city.toLowerCase()
    const inCity = found.filter((p) => [p.city, p.county, p.state].some((place) => String(place || '').toLowerCase() === wanted))
    // a city spelled another way must not leave the field without suggestions: then show the town beside each street
    const elsewhere = !inCity.length
    const seen = new Set()
    const streets = (elsewhere ? found : inCity)
      .map((p) => ({ street: p.name, hint: [p.postcode, elsewhere ? p.city : p.district].filter(Boolean).join(' ') }))
      .filter((item) => {
        const key = elsewhere ? `${item.street}|${item.hint}` : item.street
        return !seen.has(key) && seen.add(key)
      })
      .slice(0, 8)
    return res.status(200).json({ streets })
  } catch {
    // without suggestions the address is simply typed by hand
    return res.status(200).json({ streets: [] })
  }
}
