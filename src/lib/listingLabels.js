// Listings arrive with German labels ("vor 9 Minuten", "2,5 Zi."): show them in the page language.
export function formatPublished(value, lang) {
  const text = String(value || '')
  const de = lang === 'de'
  const date = /^Updated (\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (date) return de ? `Aktualisiert ${date[3]}.${date[2]}.${date[1]}` : `Updated ${date[3]}/${date[2]}/${date[1]}`
  if (de) return text
  const ago = /^vor (\d+|einer|einem) (Minute|Stunde|Tag|Woche|Monat|Jahr)/.exec(text)
  if (!ago) return text
  const n = /^\d+$/.test(ago[1]) ? Number(ago[1]) : 1
  const unit = { Minute: 'minute', Stunde: 'hour', Tag: 'day', Woche: 'week', Monat: 'month', Jahr: 'year' }[ago[2]]
  return `${n} ${unit}${n === 1 ? '' : 's'} ago`
}

export function formatRooms(listing, lang) {
  const rooms = Number(listing?.rooms)
  if (!rooms) return listing?.roomsLabel || ''
  if (lang === 'de') return `${rooms.toLocaleString('de-DE')} Zimmer`
  return `${rooms.toLocaleString('en-US')} ${rooms === 1 ? 'room' : 'rooms'}`
}

// Same bounds as the search filter: a saved home stays, only its impossible rent is not shown.
export function hasImpossiblePrice(listing) {
  const price = Number(listing?.price)
  return !listing?.exclusive && price > 0 && (price < 100 || price > 30000)
}

// Portal addresses repeat the district ("81373 München - Westpark, Westpark"): the fact tiles
// already name it, so the address line keeps the street and the city.
export function shortAddress(listing) {
  const district = String(listing?.district || '').trim()
  const parts = String(listing?.address || '').split(/,|\s[-–]\s/).map((part) => part.trim()).filter(Boolean)
  return [...new Set(parts)].filter((part) => part !== district).join(', ')
}

export function listingCity(listing) {
  return listing?.city || /\b\d{5}\s+([^,]+?)(?:\s[-–]\s|,|$)/.exec(listing?.address || '')?.[1]?.trim() || ''
}
