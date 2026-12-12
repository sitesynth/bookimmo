// look.immo prototype: a vertical, swipeable feed of the agencies' own properties.
// There are no videos yet, so each "tour" is the property's photos in slow motion.
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { buildListingDetailHref } from '../lib/listingRouting.js'

const INK = 'rgb(25,26,32)'
const ORANGE = 'rgb(255,102,37)'
const CREAM = '#fdf9f3'
const FONT = '"Lexend", sans-serif'
const SLIDE_MS = 3800
const ON_LOOK_HOST = typeof window !== 'undefined' && window.location.hostname.startsWith('look.')
const CLUB = ON_LOOK_HOST ? 'https://www.book.immo' : ''

const COPY = {
  en: {
    by: 'by book.immo', demo: 'Prototype · photos in motion, video tours follow',
    tabs: ['Look', 'Saved', 'Film', 'About'],
    apply: 'Apply', details: 'Details', save: 'Save', saved: 'Saved', share: 'Share', copied: 'Link copied',
    rooms: 'rooms', onRequest: 'Price on request', warm: 'Warm rent', deposit: 'Deposit', from: 'Available', area: 'Area',
    honestTitle: 'The honest part', honestText: 'Here the agent shows on site what is not perfect: noise, wear, light. Not filmed for this property yet.',
    applyNote: 'Your application and documents are handled by the book.immo club.',
    noSaved: 'Nothing saved yet. Tap the heart on a property you like.', loading: 'Loading properties…', empty: 'No properties yet.',
    filmTitle: 'Film a property', filmText: 'The app leads the agent through the flat. AI cuts the tour and translates it for the viewer.',
    shots: ['Entrance and hallway', 'Living room', 'Kitchen', 'Bathroom', 'Window: view and noise', 'What is not perfect'],
    filmed: 'filmed', filmNote: 'Prototype: tap a step to mark it. Filming comes with the app.', publish: 'Send for review',
    aboutTitle: 'See the flat before you apply', aboutText: 'look.immo is a feed of short property tours from agencies. You swipe, save and apply with one tap. The club book.immo takes care of the application.',
    points: ['Tours from partner agencies', 'An honest part in every tour', 'Subtitles in your language', 'One tap to apply'],
    agencies: 'For agencies', side: 'Swipe up for the next property. Tap left or right for the next shot.',
  },
  de: {
    by: 'von book.immo', demo: 'Prototyp · bewegte Fotos, Videorundgänge folgen',
    tabs: ['Look', 'Gemerkt', 'Filmen', 'Über'],
    apply: 'Bewerben', details: 'Details', save: 'Merken', saved: 'Gemerkt', share: 'Teilen', copied: 'Link kopiert',
    rooms: 'Zi.', onRequest: 'Preis auf Anfrage', warm: 'Warmmiete', deposit: 'Kaution', from: 'Frei ab', area: 'Fläche',
    honestTitle: 'Der ehrliche Teil', honestText: 'Hier zeigt der Makler vor Ort, was nicht perfekt ist: Lärm, Abnutzung, Licht. Für dieses Objekt noch nicht gefilmt.',
    applyNote: 'Bewerbung und Unterlagen übernimmt der Club book.immo.',
    noSaved: 'Noch nichts gemerkt. Tippe auf das Herz bei einem Objekt.', loading: 'Objekte werden geladen…', empty: 'Noch keine Objekte.',
    filmTitle: 'Objekt filmen', filmText: 'Die App führt den Makler durch die Wohnung. KI schneidet den Rundgang und übersetzt ihn für den Zuschauer.',
    shots: ['Eingang und Flur', 'Wohnzimmer', 'Küche', 'Bad', 'Fenster: Blick und Lärm', 'Was nicht perfekt ist'],
    filmed: 'gefilmt', filmNote: 'Prototyp: Schritt antippen, um ihn abzuhaken. Gefilmt wird in der App.', publish: 'Zur Prüfung senden',
    aboutTitle: 'Erst ansehen, dann bewerben', aboutText: 'look.immo ist ein Feed kurzer Objektrundgänge von Agenturen. Wischen, merken, mit einem Tipp bewerben. Um die Bewerbung kümmert sich der Club book.immo.',
    points: ['Rundgänge von Partneragenturen', 'Ein ehrlicher Teil in jedem Rundgang', 'Untertitel in deiner Sprache', 'Bewerbung mit einem Tipp'],
    agencies: 'Für Agenturen', side: 'Nach oben wischen für das nächste Objekt. Links oder rechts tippen für die nächste Einstellung.',
  },
}

const Icon = ({ d, fill = 'none' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const HEART = 'M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10z'
const SHARE = 'M4 12v7h16v-7M12 15V4m0 0L8 8m4-4 4 4'
const INFO = 'M12 11v6m0-9.5v.5M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 0 0-17 0z'
const TAB_ICONS = ['M4 5h16v14H4zM10 9.5v5l4.5-2.5z', HEART, 'M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', INFO]

const money = (value) => (value ? `${Number(value).toLocaleString('de-DE')} €` : '')

function Reel({ item, t, lang, active, saved, onSave, onDetails }) {
  const slides = item.photos.length + 1 // the last one is the honest part
  const [index, setIndex] = useState(0)
  const [note, setNote] = useState('')
  useEffect(() => { if (!active) setIndex(0) }, [active])
  useEffect(() => {
    if (!active) return undefined
    const timer = setTimeout(() => setIndex((value) => (value + 1) % slides), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [active, index, slides])

  const title = (lang === 'de' ? item.fields?.titleDe : item.fields?.titleEn) || item.title
  const facts = [item.rooms ? `${item.rooms} ${t.rooms}` : '', item.areaLabel, item.district || item.fields?.city].filter(Boolean).join(' · ')
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${item.slug}`
    try {
      if (navigator.share) await navigator.share({ title, url })
      else { await navigator.clipboard.writeText(url); setNote(t.copied); setTimeout(() => setNote(''), 1800) }
    } catch { /* the share sheet was closed */ }
  }
  const rail = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#fff', fontFamily: FONT, fontSize: 11, cursor: 'pointer', padding: 0, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.5))' }

  return (
    <section id={item.slug} data-slug={item.slug} className="look-reel">
      {item.photos.map((src, i) => (
        <img key={src} src={src} alt="" loading={i ? 'lazy' : 'eager'} className={`look-photo${i === index ? ' on' : ''}`} />
      ))}
      <div className={`look-photo look-honest${index === slides - 1 ? ' on' : ''}`}>
        <img src={item.photos[item.photos.length - 1]} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.75)', transform: 'scale(1.2)' }} />
        <div style={{ position: 'relative', maxWidth: 280, textAlign: 'center', background: CREAM, borderRadius: 18, padding: '24px 20px', marginBottom: 120 }}>
          <p style={{ fontSize: 22, fontWeight: 600, margin: '0 0 12px', color: INK }}>{t.honestTitle}</p>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0, color: 'rgba(25,26,32,0.7)' }}>{t.honestText}</p>
        </div>
      </div>
      <div className="look-shade" />

      <div style={{ position: 'absolute', top: 58, left: 12, right: 12, display: 'flex', gap: 4 }}>
        {Array.from({ length: slides }, (_, i) => (
          <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.35)', overflow: 'hidden', boxShadow: '0 0 2px rgba(0,0,0,0.3)' }}>
            <span key={`${i}-${index}-${active}`} style={{ display: 'block', height: '100%', background: i === slides - 1 ? ORANGE : '#fff', width: i < index ? '100%' : 0, animation: active && i === index ? `look-fill ${SLIDE_MS}ms linear forwards` : 'none' }} />
          </span>
        ))}
      </div>

      <button type="button" aria-label="previous" onClick={() => setIndex((value) => (value + slides - 1) % slides)} style={{ position: 'absolute', inset: '70px auto 190px 0', width: '35%', background: 'none', border: 'none' }} />
      <button type="button" aria-label="next" onClick={() => setIndex((value) => (value + 1) % slides)} style={{ position: 'absolute', inset: '70px 64px 190px auto', width: '45%', background: 'none', border: 'none' }} />

      <div style={{ position: 'absolute', zIndex: 2, right: 10, bottom: 190, display: 'flex', flexDirection: 'column', gap: 20, color: '#fff' }}>
        <button type="button" style={{ ...rail, color: saved ? ORANGE : 'inherit' }} onClick={onSave}><Icon d={HEART} fill={saved ? ORANGE : 'none'} />{saved ? t.saved : t.save}</button>
        <button type="button" style={{ ...rail, color: 'inherit' }} onClick={share}><Icon d={SHARE} />{note || t.share}</button>
        <button type="button" style={{ ...rail, color: 'inherit' }} onClick={onDetails}><Icon d={INFO} />{t.details}</button>
      </div>

      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 84, color: '#fff' }}>
        {item.realtorName ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            {item.realtorLogo ? <span style={{ width: 30, height: 30, borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><img src={item.realtorLogo} alt="" style={{ maxWidth: 24, maxHeight: 24, objectFit: 'contain' }} /></span> : null}
            <span style={{ fontSize: 13, fontWeight: 500 }}>{item.realtorName}</span>
          </div>
        ) : null}
        <p style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3, margin: '0 64px 6px 0' }}>{title}</p>
        <p style={{ fontSize: 13, margin: '0 0 12px', opacity: 0.9 }}>{facts}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontSize: 22, fontWeight: 600 }}>{item.priceLabel || t.onRequest}</span>
          <a href={`${CLUB}${buildListingDetailHref(lang, item)}`} style={{ background: ORANGE, color: '#fff', textDecoration: 'none', borderRadius: 4, padding: '12px 28px', fontSize: 14, fontWeight: 600 }}>{t.apply}</a>
        </div>
      </div>
    </section>
  )
}

function Details({ item, t, lang, onClose }) {
  const f = item.fields || {}
  const rows = [[t.warm, money(f.warmRent)], [t.deposit, money(f.deposit)], [t.area, item.areaLabel], [t.from, f.availableFrom]].filter(([, value]) => value)
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 5, background: 'rgba(25,26,32,0.45)', display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div onClick={(event) => event.stopPropagation()} style={{ background: CREAM, width: '100%', maxHeight: '72%', overflowY: 'auto', borderRadius: '18px 18px 0 0', padding: '14px 20px 24px', boxSizing: 'border-box', color: INK }}>
        <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(25,26,32,0.18)', margin: '0 auto 16px' }} />
        <p style={{ fontSize: 18, fontWeight: 600, margin: '0 0 4px', lineHeight: 1.3 }}>{(lang === 'de' ? f.titleDe : f.titleEn) || item.title}</p>
        <p style={{ fontSize: 13, margin: '0 0 14px', color: 'rgba(25,26,32,0.6)' }}>{item.address}</p>
        <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 16px' }}>{(lang === 'de' ? f.descriptionDe : f.descriptionEn) || ''}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
          {rows.map(([label, value]) => (
            <div key={label} style={{ background: '#fff', border: '1px solid rgba(25,26,32,0.08)', borderRadius: 12, padding: '10px 12px' }}>
              <p style={{ fontSize: 11, margin: '0 0 2px', color: 'rgba(25,26,32,0.55)' }}>{label}</p>
              <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{value}</p>
            </div>
          ))}
        </div>
        <a href={`${CLUB}${buildListingDetailHref(lang, item)}`} style={{ display: 'block', textAlign: 'center', background: ORANGE, color: '#fff', textDecoration: 'none', borderRadius: 4, padding: '14px 0', fontSize: 15, fontWeight: 600 }}>{t.apply}</a>
        <p style={{ fontSize: 12, textAlign: 'center', margin: '10px 0 0', color: 'rgba(25,26,32,0.55)' }}>{t.applyNote}</p>
      </div>
    </div>
  )
}

function Page({ children }) {
  return <div style={{ position: 'absolute', inset: 0, overflowY: 'auto', background: CREAM, color: INK, padding: '76px 20px 96px', boxSizing: 'border-box' }}>{children}</div>
}

export default function LookApp() {
  const [lang, setLang] = useState(() => (/^\/de(\/|$)/.test(window.location.pathname) || (navigator.language || '').startsWith('de') ? 'de' : 'en'))
  const t = COPY[lang]
  const [items, setItems] = useState(null)
  const [tab, setTab] = useState(0)
  const [activeSlug, setActiveSlug] = useState('')
  const [detail, setDetail] = useState(null)
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('look_saved') || '[]') } catch { return [] } })
  const [shots, setShots] = useState([])
  const feed = useRef(null)

  useEffect(() => { document.title = 'look.immo · by book.immo' }, [])
  useEffect(() => {
    fetch('/api/is24/search')
      .then((response) => response.json())
      .then((data) => setItems((data.listings || []).filter((item) => item.source === 'agency' && item.photos?.length)))
      .catch(() => setItems([]))
  }, [])
  useEffect(() => { localStorage.setItem('look_saved', JSON.stringify(saved)) }, [saved])

  // the reel that fills the screen is the one that plays
  useEffect(() => {
    if (tab !== 0 || !items?.length || !feed.current) return undefined
    const wanted = decodeURIComponent(window.location.hash.slice(1))
    const start = (wanted && feed.current.querySelector(`[data-slug="${CSS.escape(wanted)}"]`)) || null
    if (start) start.scrollIntoView()
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveSlug(entry.target.dataset.slug) })
    }, { root: feed.current, threshold: 0.6 })
    feed.current.querySelectorAll('.look-reel').forEach((node) => watcher.observe(node))
    return () => watcher.disconnect()
  }, [items, tab])

  const toggle = (slug) => setSaved((list) => (list.includes(slug) ? list.filter((value) => value !== slug) : [...list, slug]))
  const savedItems = useMemo(() => (items || []).filter((item) => saved.includes(item.slug)), [items, saved])
  const open = (slug) => { window.location.hash = slug; setTab(0) }
  const light = tab !== 0

  return (
    <div className="look-stage">
      <style>{`
        html, body, #root { height: 100%; margin: 0; background: ${CREAM}; }
        .look-stage { height: 100dvh; display: flex; align-items: center; justify-content: center; gap: 56px; font-family: ${FONT}; background: ${CREAM}; }
        .look-phone { position: relative; width: 100%; height: 100%; overflow: hidden; background: ${INK}; }
        .look-side { display: none; }
        @media (min-width: 700px) {
          .look-phone { width: 390px; height: min(844px, calc(100dvh - 48px)); border-radius: 36px; box-shadow: 0 30px 80px rgba(25,26,32,0.25), 0 0 0 10px ${INK}; }
          .look-side { display: block; max-width: 340px; color: ${INK}; }
        }
        .look-feed { position: absolute; inset: 0; overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none; }
        .look-feed::-webkit-scrollbar { display: none; }
        .look-reel { position: relative; height: 100%; scroll-snap-align: start; scroll-snap-stop: always; overflow: hidden; background: ${INK}; }
        .look-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 600ms ease; transform: scale(1); }
        .look-photo.on { opacity: 1; animation: look-zoom ${SLIDE_MS + 800}ms ease-out forwards; }
        .look-honest { overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; }
        .look-honest.on { animation: none; }
        .look-shade { position: absolute; inset: 0; pointer-events: none; transition: opacity 400ms; background: linear-gradient(180deg, rgba(0,0,0,0.45) 0, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.72) 100%); }
        .look-reel button { cursor: pointer; }
        @keyframes look-zoom { from { transform: scale(1); } to { transform: scale(1.09); } }
        @keyframes look-fill { from { width: 0; } to { width: 100%; } }
      `}</style>

      <div className="look-side">
        <p style={{ fontSize: 34, fontWeight: 600, margin: '0 0 4px', letterSpacing: '-1px' }}>look<span style={{ color: ORANGE }}>.</span>immo</p>
        <p style={{ fontSize: 14, margin: '0 0 28px', color: 'rgba(25,26,32,0.6)' }}>{t.by}</p>
        <p style={{ fontSize: 26, fontWeight: 500, lineHeight: 1.25, margin: '0 0 14px', letterSpacing: '-0.5px' }}>{t.aboutTitle}</p>
        <p style={{ fontSize: 15, lineHeight: 1.65, margin: '0 0 20px', color: 'rgba(25,26,32,0.7)' }}>{t.aboutText}</p>
        <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, color: 'rgba(25,26,32,0.55)' }}>{t.side}</p>
      </div>

      <div className="look-phone">
        {tab === 0 ? (
          <div className="look-feed" ref={feed}>
            {items === null || !items.length ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14 }}>{items === null ? t.loading : t.empty}</div>
            ) : items.map((item, i) => (
              <Reel key={item.slug} item={item} t={t} lang={lang} active={(activeSlug || items[0].slug) === item.slug && !detail} saved={saved.includes(item.slug)} onSave={() => toggle(item.slug)} onDetails={() => setDetail(item)} />
            ))}
          </div>
        ) : null}

        {tab === 1 ? (
          <Page>
            {savedItems.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {savedItems.map((item) => (
                  <button key={item.slug} type="button" onClick={() => open(item.slug)} style={{ position: 'relative', aspectRatio: '9 / 14', border: 'none', padding: 0, borderRadius: 14, overflow: 'hidden', cursor: 'pointer', background: INK }}>
                    <img src={item.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '28px 10px 10px', textAlign: 'left', color: '#fff', fontFamily: FONT, fontSize: 14, fontWeight: 600, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.7))' }}>{item.priceLabel || t.onRequest}<br /><span style={{ fontSize: 11, fontWeight: 400 }}>{item.district}</span></span>
                  </button>
                ))}
              </div>
            ) : <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(25,26,32,0.6)', textAlign: 'center', marginTop: 120 }}>{t.noSaved}</p>}
          </Page>
        ) : null}

        {tab === 2 ? (
          <Page>
            <p style={{ fontSize: 22, fontWeight: 600, margin: '0 0 8px' }}>{t.filmTitle}</p>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 18px', color: 'rgba(25,26,32,0.7)' }}>{t.filmText}</p>
            <div style={{ display: 'grid', gap: 8 }}>
              {t.shots.map((shot, i) => {
                const done = shots.includes(i)
                return (
                  <button key={shot} type="button" onClick={() => setShots((list) => (done ? list.filter((value) => value !== i) : [...list, i]))} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', background: '#fff', border: `1px solid ${done ? ORANGE : 'rgba(25,26,32,0.1)'}`, borderRadius: 12, padding: '12px 14px', cursor: 'pointer', fontFamily: FONT, color: INK }}>
                    <span style={{ width: 26, height: 26, borderRadius: 13, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, background: done ? ORANGE : 'rgba(25,26,32,0.06)', color: done ? '#fff' : INK }}>{done ? '✓' : i + 1}</span>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{shot}</span>
                    {done ? <span style={{ fontSize: 12, color: ORANGE }}>{t.filmed}</span> : null}
                  </button>
                )
              })}
            </div>
            <button type="button" disabled style={{ width: '100%', marginTop: 16, border: 'none', borderRadius: 4, padding: '14px 0', background: INK, color: '#fff', fontFamily: FONT, fontSize: 15, fontWeight: 600, opacity: shots.length === t.shots.length ? 1 : 0.35 }}>{t.publish} · {shots.length}/{t.shots.length}</button>
            <p style={{ fontSize: 12, lineHeight: 1.5, textAlign: 'center', margin: '10px 0 0', color: 'rgba(25,26,32,0.55)' }}>{t.filmNote}</p>
          </Page>
        ) : null}

        {tab === 3 ? (
          <Page>
            <p style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.25, margin: '0 0 10px', letterSpacing: '-0.5px' }}>{t.aboutTitle}</p>
            <p style={{ fontSize: 14, lineHeight: 1.65, margin: '0 0 18px', color: 'rgba(25,26,32,0.7)' }}>{t.aboutText}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {t.points.map((point, i) => (
                <div key={point} style={{ background: '#fff', border: '1px solid rgba(25,26,32,0.08)', borderRadius: 14, padding: 14 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: ORANGE, margin: '0 0 6px' }}>0{i + 1}</p>
                  <p style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, margin: 0 }}>{point}</p>
                </div>
              ))}
            </div>
            <a href={`${CLUB}/${lang}/for-agencies`} style={{ display: 'block', textAlign: 'center', border: `1px solid rgba(25,26,32,0.16)`, color: INK, textDecoration: 'none', borderRadius: 4, padding: '13px 0', fontSize: 14, fontWeight: 600 }}>{t.agencies}</a>
            <p style={{ fontSize: 12, textAlign: 'center', margin: '16px 0 0', color: 'rgba(25,26,32,0.55)' }}>{t.demo}</p>
          </Page>
        ) : null}

        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 16px 0', color: light ? INK : '#fff', pointerEvents: 'none' }}>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.5px', textShadow: light ? 'none' : '0 1px 4px rgba(0,0,0,0.4)' }}>look<span style={{ color: ORANGE }}>.</span>immo <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.85, letterSpacing: 0 }}>{t.by}</span></span>
          <button type="button" onClick={() => setLang(lang === 'de' ? 'en' : 'de')} style={{ pointerEvents: 'auto', background: light ? 'rgba(25,26,32,0.06)' : 'rgba(0,0,0,0.3)', color: 'inherit', border: 'none', borderRadius: 4, padding: '6px 10px', fontFamily: FONT, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>{lang === 'de' ? 'EN' : 'DE'}</button>
        </div>

        {detail ? <Details item={detail} t={t} lang={lang} onClose={() => setDetail(null)} /> : null}

        <nav style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 4, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '8px 0 14px', background: light ? '#fff' : 'rgba(25,26,32,0.55)', backdropFilter: 'blur(10px)', borderTop: light ? '1px solid rgba(25,26,32,0.08)' : 'none' }}>
          {t.tabs.map((label, i) => (
            <button key={label} type="button" onClick={() => { setDetail(null); setTab(i) }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer', fontFamily: FONT, fontSize: 11, fontWeight: tab === i ? 600 : 400, color: tab === i ? ORANGE : light ? 'rgba(25,26,32,0.6)' : 'rgba(255,255,255,0.85)' }}>
              <Icon d={TAB_ICONS[i]} />{label}{i === 1 && saved.length ? ` ${saved.length}` : ''}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
