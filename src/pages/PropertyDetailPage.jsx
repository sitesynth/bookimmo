import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import SvgSprites from '../components/SvgSprites.jsx'
import CabinetLayout from '../components/cabinet/CabinetLayout.jsx'
import { useListingDetail } from '../hooks/useListingDetail.js'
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
    contact: 'Agency', photo: (n) => `Photo ${n}`, yes: 'Yes',
    labels: {},
  },
  de: {
    loading: 'Angebot wird geladen…', missing: 'Dieses Angebot ist nicht mehr verfügbar.', back: 'Zurück zur Suche',
    apply: 'Bewerben', applyNote: 'Der Club sendet deine Bewerbung an die Agentur.',
    address: 'Adresse auf Anfrage', description: 'Beschreibung', details: 'Details', price: 'Preisdetails',
    contact: 'Agentur', photo: (n) => `Foto ${n}`, yes: 'Ja',
    labels: { Price: 'Preis', Rooms: 'Zimmer', Area: 'Fläche', Availability: 'Verfügbar ab', 'On request': 'Auf Anfrage', 'Price on request': 'Preis auf Anfrage', 'Listing facts': 'Eckdaten', Description: 'Beschreibung' },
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
  const tr = (value) => t.labels[value] || value
  const parsed = useMemo(() => parseListingDetailSlug(slug), [slug])
  const { property, loading, error } = useListingDetail(parsed)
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
    body.style.overflowY = 'auto'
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
            overflow-y: auto !important;
          }
          .pd-top { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 20px; align-items: start; }
          .pd-bottom { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 20px; align-items: start; }
          @media (max-width: 1100px) { .pd-top, .pd-bottom { grid-template-columns: minmax(0, 1fr); } }
        `}
      </style>
      <SvgSprites />
      <CabinetLayout title={property.title} subtitle={property.address || t.address}>
        <div className="pd-top">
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

          <Card>
            {price ? (
              <div style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: INK }}>{tr(price.value)}</p>
                {price.label && price.label !== 'Price' ? <p style={{ margin: '4px 0 0', fontFamily: FONT, fontSize: 13, color: MUTED }}>{price.label}</p> : null}
              </div>
            ) : null}
            <Rows items={facts.map((item) => ({ label: tr(item.label), value: tr(item.value) }))} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
              <button type="button" className="btn-shine" onClick={handleApply} style={{ ...BUTTON, border: 'none', backgroundColor: 'rgb(255,102,37)', color: '#fff' }}>{t.apply}</button>
              <Link to={`/${lang}/search`} style={{ ...BUTTON, border: '1px solid rgba(25,26,32,0.16)', color: INK }}>{t.back}</Link>
            </div>
            <p style={{ margin: '14px 0 0', fontFamily: FONT, fontSize: 13, lineHeight: 1.5, color: MUTED, textAlign: 'center' }}>{t.applyNote}</p>
          </Card>
        </div>

        <div className="pd-bottom">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
            {sections.length ? (
              <Card title={t.description}>
                {sections.map((section, index) => (
                  <div key={`${section.title}-${index}`} style={{ marginTop: index ? 20 : 0 }}>
                    {section.title && tr(section.title) !== t.description && section.title !== property.title ? <h3 style={{ margin: '0 0 8px', fontFamily: FONT, fontSize: 16, fontWeight: 600, color: INK }}>{tr(section.title)}</h3> : null}
                    <p style={{ margin: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontFamily: FONT, fontSize: 14, lineHeight: 1.75, color: 'rgba(25,26,32,0.74)' }}>{section.text}</p>
                  </div>
                ))}
              </Card>
            ) : null}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
            {groups.map((group) => (
              <Card key={group.title} title={tr(group.title) || t.details}>
                <Rows items={group.items.map((item) => ({ label: String(item.text).includes(item.label) ? '' : tr(item.label), value: item.text || t.yes }))} />
              </Card>
            ))}
            {priceItems.length ? (
              <Card title={t.price}>
                <Rows items={priceItems.map((item) => ({ label: tr(item.label), value: item.value }))} />
              </Card>
            ) : null}
            {agentName ? (
              <Card title={t.contact}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  {agent.logoUrl || agent.portraitUrl ? <img src={agent.logoUrl || agent.portraitUrl} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'contain', flexShrink: 0 }} /> : null}
                  <p style={{ margin: 0, fontFamily: FONT, fontSize: 15, fontWeight: 600, color: INK }}>{agentName}</p>
                </div>
              </Card>
            ) : null}
          </div>
        </div>
      </CabinetLayout>
    </div>
  )
}
