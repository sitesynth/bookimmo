import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import SvgSprites from '../components/SvgSprites.jsx'
import CabinetLayout from '../components/cabinet/CabinetLayout.jsx'
import Is24MapView from '../components/maps/Is24MapView.jsx'
import { useListingDetail } from '../hooks/useListingDetail.js'
import { useTranslation } from '../hooks/useTranslation.js'
import { toEnglish } from '../lib/listingDictionary.js'
import { useApplications } from '../hooks/useApplications.js'
import { buildListingDetailHref, parseListingDetailSlug } from '../lib/listingRouting.js'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

const COPY = {
  en: {
    loading: 'Loading listing…', missing: 'This listing is no longer available.', back: 'Back to search',
    apply: 'Apply', applyNote: 'The club sends your application to the agency.',
    address: 'Address on request', description: 'Description', details: 'Details', price: 'Price details',
    contact: 'Agency', map: 'On the map', photo: (n) => `Photo ${n}`, yes: 'Yes',
    labels: {},
  },
  de: {
    loading: 'Angebot wird geladen…', missing: 'Dieses Angebot ist nicht mehr verfügbar.', back: 'Zurück zur Suche',
    apply: 'Bewerben', applyNote: 'Der Club sendet deine Bewerbung an die Agentur.',
    address: 'Adresse auf Anfrage', description: 'Beschreibung', details: 'Details', price: 'Preisdetails',
    contact: 'Agentur', map: 'Auf der Karte', photo: (n) => `Foto ${n}`, yes: 'Ja',
    labels: { Price: 'Preis', Rooms: 'Zimmer', Area: 'Fläche', Availability: 'Verfügbar ab', 'On request': 'Auf Anfrage', 'Price on request': 'Preis auf Anfrage', 'Cold rent': 'Kaltmiete', 'Warm rent': 'Warmmiete', Deposit: 'Kaution', 'Listing facts': 'Eckdaten', Description: 'Beschreibung' },
  },
}

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const MUTED = 'rgba(25,26,32,0.56)'

function Card({ title, children, style }) {
  return (
    <section style={{ padding: 24, borderRadius: 16, backgroundColor: 'white', border: '1px solid rgba(25,26,32,0.08)', minWidth: 0, ...style }}>
      {title ? <h2 style={{ margin: '0 0 16px', fontFamily: FONT, fontSize: 20, fontWeight: 600, color: INK }}>{title}</h2> : null}
      {children}
    </section>
  )
}

function Rows({ items }) {
  return (
    <dl style={{ margin: 0 }}>
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '10px 0', borderTop: index ? '1px solid rgba(25,26,32,0.08)' : 'none', fontFamily: FONT, fontSize: 14, lineHeight: 1.5 }}>
          <dt style={{ color: MUTED }}>{item.label}</dt>
          <dd style={{ margin: 0, color: INK, fontWeight: 500, textAlign: 'right' }}>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

const BUTTON = { display: 'block', width: '100%', boxSizing: 'border-box', textAlign: 'center', borderRadius: 4, padding: '14px 22px', fontFamily: FONT, fontSize: 14, fontWeight: 600, textDecoration: 'none', cursor: 'pointer' }

export default function PropertyDetailPage() {
  const { slug = '' } = useParams()
  const location = useLocation()
  const lang = readLang(location.pathname)
  const t = COPY[lang === 'de' ? 'de' : 'en']
  const parsed = useMemo(() => parseListingDetailSlug(slug), [slug])
  const { property, loading, error } = useListingDetail(parsed)
  const { strings, busy } = useTranslation(property, lang)
  // the fixed words come from a dictionary at once, title and description from the translator
  const tr = (value) => strings[value] || (lang === 'de' ? t.labels[value] || value : toEnglish(value))
  const { createDraftApplication } = useApplications()
  const [photo, setPhoto] = useState(0)

  useEffect(() => setPhoto(0), [slug])

  useLayoutEffect(() => {
    const html = document.documentElement
    const body = document.body
    const root = document.getElementById('root')

    const previous = {
      htmlOverflow: html.style.overflow,
      htmlOverflowY: html.style.overflowY,
      htmlHeight: html.style.height,
      bodyOverflow: body.style.overflow,
      bodyOverflowY: body.style.overflowY,
      bodyHeight: body.style.height,
      bodyMinHeight: body.style.minHeight,
      rootOverflow: root?.style.overflow || '',
      rootOverflowY: root?.style.overflowY || '',
      rootHeight: root?.style.height || '',
      rootMinHeight: root?.style.minHeight || '',
    }

    html.style.overflow = 'visible'
    html.style.overflowY = 'auto'
    html.style.height = 'auto'

    body.style.overflow = 'visible'
    body.style.overflowY = 'visible'
    body.style.height = 'auto'
    body.style.minHeight = '100vh'

    if (root) {
      root.style.overflow = 'visible'
      root.style.overflowY = 'visible'
      root.style.height = 'auto'
      root.style.minHeight = '100vh'
    }

    return () => {
      html.style.overflow = previous.htmlOverflow
      html.style.overflowY = previous.htmlOverflowY
      html.style.height = previous.htmlHeight

      body.style.overflow = previous.bodyOverflow
      body.style.overflowY = previous.bodyOverflowY
      body.style.height = previous.bodyHeight
      body.style.minHeight = previous.bodyMinHeight

      if (root) {
        root.style.overflow = previous.rootOverflow
        root.style.overflowY = previous.rootOverflowY
        root.style.height = previous.rootHeight
        root.style.minHeight = previous.rootMinHeight
      }
    }
  }, [])

  async function handleApply() {
    if (!property) return
    const result = await createDraftApplication({
      property: {
        id: property.id,
        externalId: property.id,
        title: property.title,
        source: property.source,
        slug: property.slug,
        address: property.address,
        url: property.sourceUrl || property.url,
      },
    })

    if (result?.ok) {
      window.location.href = `/${lang}/applications?application=${encodeURIComponent(result.id || '')}`
    }
  }

  if (loading || error || !property) {
    return (
      <CabinetLayout title={loading ? t.loading : t.missing}>
        {loading ? null : (
          <div>
            <Link to={`/${lang}/search`} style={{ ...BUTTON, display: 'inline-block', width: 'auto', backgroundColor: INK, color: 'white' }}>{t.back}</Link>
          </div>
        )}
      </CabinetLayout>
    )
  }

  const gallery = (property.gallery || []).filter((item) => item.fullUrl || item.previewUrl)
  const hero = gallery[photo] || gallery[0]
  const attributes = (property.topAttributes || []).filter((item) => item.value && item.value !== '—')
  const [price, ...facts] = attributes
  const agent = property.agent
  const agentName = agent?.company || agent?.name
  const sections = (property.textSections || []).filter((section) => section.text)
  // Immowelt repeats the headline facts and adds a raw provider block; keep only what is new.
  const shown = new Set(attributes.map((item) => item.value))
  const groups = (property.attributeGroups || [])
    .filter((group) => group.title !== 'Provider')
    .map((group) => ({ ...group, items: (group.items || []).filter((item) => !shown.has(item.text)) }))
    .filter((group) => group.items.length)
  const priceItems = property.priceInfo?.items || []
  // some listings publish no exact address, and then no point either
  const place = Number.isFinite(property.lat) && Number.isFinite(property.lon)
    ? [{ id: property.id, lat: property.lat, lon: property.lon, title: property.title, address: property.address, priceLabel: price?.value, imageUrl: gallery[0]?.previewUrl }]
    : null

  return (
    <div style={{ minHeight: '100vh', width: 'auto', overflow: 'visible' }}>
      <style>
        {`
          html,
          body,
          #root {
            min-height: 100vh;
            height: auto;
            overflow: visible !important;
          }
          html { overflow-y: auto !important; }
          .pd { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 20px; align-items: start; }
          .pd-col { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
          @media (max-width: 1100px) { .pd { grid-template-columns: minmax(0, 1fr); } .pd-col { display: contents; } .pd-text { order: 3; } }
        `}
      </style>
      <SvgSprites />
      <CabinetLayout title={tr(property.title)} subtitle={property.address || t.address}>
        <div className="pd">
          <div className="pd-col">
          <Card style={{ padding: 12 }}>
            <div style={{ position: 'relative', aspectRatio: '3 / 2', borderRadius: 12, overflow: 'hidden', background: 'linear-gradient(180deg, #f7f2e8 0%, #efe7d8 100%)' }}>
              {hero ? <img src={hero.fullUrl || hero.previewUrl} alt={hero.caption || property.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
            </div>
            {gallery.length > 1 ? (
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: 12 }}>
                {gallery.map((item, index) => (
                  <button key={`${item.fullUrl}-${index}`} type="button" onClick={() => setPhoto(index)} aria-label={t.photo(index + 1)} style={{ flex: '0 0 96px', height: 72, padding: 0, borderRadius: 8, overflow: 'hidden', cursor: 'pointer', border: index === photo ? '2px solid rgb(255,102,37)' : '2px solid transparent', background: 'rgb(248,246,241)' }}>
                    <img src={item.previewUrl || item.fullUrl} alt="" loading="lazy" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            ) : null}
          </Card>
            {place ? (
              <Card title={t.map} style={{ order: 3 }}>
                <Is24MapView listings={place} height={360} single />
              </Card>
            ) : null}
            {sections.length ? (
              <Card style={{ order: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                  <h2 style={{ margin: '0 0 16px', fontFamily: FONT, fontSize: 20, fontWeight: 600, color: INK }}>{t.description}</h2>
                  {busy ? <p style={{ margin: 0, fontFamily: FONT, fontSize: 12, color: MUTED }}>Translating…</p> : null}
                </div>
                {sections.map((section, index) => (
                  <div key={`${section.title}-${index}`} style={{ marginTop: index ? 20 : 0 }}>
                    {section.title && tr(section.title) !== t.description && section.title !== property.title ? <h3 style={{ margin: '0 0 8px', fontFamily: FONT, fontSize: 16, fontWeight: 600, color: INK }}>{tr(section.title)}</h3> : null}
                    <p style={{ margin: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontFamily: FONT, fontSize: 14, lineHeight: 1.75, color: 'rgba(25,26,32,0.74)' }}>{tr(section.text)}</p>
                  </div>
                ))}
                {Object.keys(strings).length ? <p style={{ margin: '16px 0 0', fontFamily: FONT, fontSize: 12, color: MUTED }}>Machine translation. The German text is what counts.</p> : null}
              </Card>
            ) : null}
          </div>

          <div className="pd-col">
          <Card>
            {price ? (
              <div style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: INK }}>{tr(price.value)}</p>
                {price.label && price.label !== 'Price' ? <p style={{ margin: '4px 0 0', fontFamily: FONT, fontSize: 13, color: MUTED }}>{tr(price.label)}</p> : null}
              </div>
            ) : null}
            <Rows items={[
              ...facts.map((item) => ({ label: tr(item.label), value: tr(item.value) })),
              ...priceItems.filter((item) => !shown.has(item.value)).map((item) => ({ label: tr(item.label), value: tr(item.value) })),
            ]} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
              <button type="button" className="btn-shine" onClick={handleApply} style={{ ...BUTTON, border: 'none', backgroundColor: 'rgb(255,102,37)', color: '#fff' }}>{t.apply}</button>
              <Link to={`/${lang}/search`} style={{ ...BUTTON, border: '1px solid rgba(25,26,32,0.16)', color: INK }}>{t.back}</Link>
            </div>
            <p style={{ margin: '14px 0 0', fontFamily: FONT, fontSize: 13, lineHeight: 1.5, color: MUTED, textAlign: 'center' }}>{t.applyNote}</p>
            {agentName ? (
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(25,26,32,0.08)' }}>
                {agent.logoUrl || agent.portraitUrl ? <img src={agent.logoUrl || agent.portraitUrl} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'contain', flexShrink: 0 }} /> : null}
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontFamily: FONT, fontSize: 12, color: MUTED }}>{t.contact}</p>
                  <p style={{ margin: '2px 0 0', fontFamily: FONT, fontSize: 15, fontWeight: 600, color: INK }}>{agentName}</p>
                  {agent.about ? <p style={{ margin: '4px 0 0', fontFamily: FONT, fontSize: 13, lineHeight: 1.45, color: MUTED }}>{agent.about}</p> : null}
                </div>
              </div>
            ) : null}
          </Card>
            {groups.map((group) => (
              <Card key={group.title} title={tr(group.title) || t.details}>
                <Rows items={group.items.map((item) => ({ label: String(item.text).includes(item.label) ? '' : tr(item.label), value: item.text ? tr(item.text) : t.yes }))} />
              </Card>
            ))}
          </div>
        </div>
      </CabinetLayout>
    </div>
  )
}
