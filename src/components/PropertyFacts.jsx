import React from 'react'
import { Link } from 'react-router-dom'
import { hasImpossiblePrice } from '../lib/listingLabels.js'
import { buildListingDetailHref } from '../lib/listingRouting.js'

const COPY = {
  en: { price: 'Rent', area: 'Area', perSqm: 'Per m²', rooms: 'Rooms', map: 'On the map', listing: 'Listing', open: 'Open', locale: 'en-GB' },
  de: { price: 'Miete', area: 'Fläche', perSqm: 'Pro m²', rooms: 'Zimmer', map: 'Auf der Karte', listing: 'Inserat', open: 'Öffnen', locale: 'de-DE' },
}

function Fact({ icon, label, value, href, to }) {
  const style = { display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 12px', borderRadius: 12, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', fontFamily: '"Lexend", sans-serif', color: 'rgb(25,26,32)', textDecoration: 'none', minWidth: 0 }
  const body = (
    <>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgb(255,102,37)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
      <span style={{ fontSize: 12, color: 'rgba(25,26,32,0.54)' }}>{label}</span>
      <span lang="de" className="facts-value" style={{ fontWeight: 700, overflowWrap: 'anywhere', hyphens: 'auto' }}>{value}</span>
    </>
  )
  if (to) return <Link to={to} style={style}>{body}</Link>
  if (href) return <a href={href} target="_blank" rel="noreferrer" style={style}>{body}</a>
  return <div style={style}>{body}</div>
}

// Six tiles, so they always pair up: 2x3 in a narrow card, 3x2 in a wide one.
export default function PropertyFacts({ property, lang }) {
  const t = COPY[lang] || COPY.en
  const price = Number(property?.price)
  const area = Number(property?.areaSqm)
  const hidden = hasImpossiblePrice(property)
  const perSqm = !hidden && price > 0 && area > 0 ? `€ ${(price / area).toLocaleString(t.locale, { maximumFractionDigits: 1 })}` : '—'
  const address = property?.address || property?.district
  // "65931 Frankfurt am Main, Sindlingen": the city follows the postcode
  const city = property?.city || /\b\d{5}\s+([^,]+)/.exec(property?.address || '')?.[1]?.trim()

  return (
    <div style={{ containerType: 'inline-size' }}>
      <style>{`
        .facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .facts-value { font-size: 15px; }
        @container (min-width: 420px) {
          .facts { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .facts-value { font-size: 17px; }
        }
      `}</style>
      <div className="facts">
        <Fact label={t.price} value={hidden ? '—' : property?.priceLabel || (price ? `€ ${price.toLocaleString(t.locale)}` : '—')}
          icon={<path d="M17 6.5A7 7 0 007 12a7 7 0 0010 5.5M4 10.5h9M4 13.5h8" />} />
        <Fact label={t.area} value={property?.areaLabel || (area ? `${area.toLocaleString(t.locale)} m²` : '—')}
          icon={<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" />} />
        <Fact label={t.perSqm} value={perSqm}
          icon={<><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="M8 16l8-8M8.5 9h.01M15.5 15h.01" /></>} />
        <Fact label={t.rooms} value={Number(property?.rooms) ? Number(property.rooms).toLocaleString(t.locale) : '—'}
          icon={<><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5" /><circle cx="7" cy="11" r="1.6" /></>} />
        <Fact label={city || t.map} value={property?.district || city || t.open}
          href={address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : undefined}
          icon={<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>} />
        <Fact label={t.listing} value={t.open} to={property ? buildListingDetailHref(lang, property) : undefined}
          icon={<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6" />} />
      </div>
    </div>
  )
}
