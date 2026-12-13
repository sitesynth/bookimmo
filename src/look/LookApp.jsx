// look.immo prototype: flats as a list and a map, a vertical feed of tours, saved, profile, and a search by words.
// There are no videos yet, so each "tour" is the property's photos in slow motion.
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { buildListingDetailHref } from '../lib/listingRouting.js'
import Assistant, { TasteGraph, Advisor, Lena } from './Assistant.jsx'
import { emptyGraph, learn, rank } from './assistant.js'

const MapView = lazy(() => import('../components/maps/Is24MapView.jsx'))

export const INK = 'rgb(25,26,32)'
export const ORANGE = 'rgb(255,102,37)'
export const CREAM = '#fdf9f3'
const MUTED = 'rgba(25,26,32,0.6)'
const LINE = '1px solid rgba(25,26,32,0.1)'
export const FONT = '"Lexend", sans-serif'
const SLIDE_MS = 3000
const ON_LOOK_HOST = typeof window !== 'undefined' && window.location.hostname.startsWith('look.')
const CLUB = ON_LOOK_HOST ? 'https://www.book.immo' : ''

const COPY = {
  en: {
    by: 'by book.immo', demo: 'Prototype · photos in motion, video tours follow',
    tabs: ['Search', 'Tours', 'Saved', 'Profile'], ask: 'Ask', advise: 'What does Lena think?',
    apply: 'Apply', share: 'Share', copied: 'Link copied', photos: 'Photos', tour: 'Tour',
    rooms: 'rooms', onRequest: 'Price on request', warm: 'Warm rent', deposit: 'Deposit', from: 'Available', area: 'Area', roomsLabel: 'Rooms',
    exclusive: 'Only here', honest: 'Honest part',
    honestTitle: 'The honest part', honestText: 'Here the agent shows on site what is not perfect: noise, wear, light. Not filmed for this property yet.',
    applyNote: 'Your application and documents are handled by the book.immo club.',
    search: 'District, street or word', any: 'Any', upTo: 'up to', list: 'List', map: 'Map', found: (n) => `${n} ${n === 1 ? 'property' : 'properties'}`, nothing: 'Nothing matches. Loosen the filters.',
    noSaved: 'Nothing saved yet. Tap the heart on a property you like.', loading: 'Loading properties…', empty: 'No properties yet.',
    setupTitle: 'Where are you looking?', setupText: 'Tell us once. The tours you see will match.', place: 'District', budget: 'Rent', anywhere: 'Anywhere', show: (n) => `Show ${n} ${n === 1 ? 'tour' : 'tours'}`, skip: 'Show everything', change: 'Change the search',
    aboutTitle: 'See the home before you apply', aboutText: 'look.immo is a feed of short property tours from agencies. You swipe, save and apply with one tap. The club book.immo takes care of the application.',
    points: ['Tours from partner agencies', 'An honest part in every tour', 'Subtitles in your language', 'One tap to apply'],
    language: 'Deutsch', agenciesTitle: 'For agencies: film a property', filmText: 'The app leads the agent through the property. AI cuts the tour and translates it for the viewer.',
    shots: ['Entrance and hallway', 'Living room', 'Kitchen', 'Bathroom', 'Window: view and noise', 'What is not perfect'],
    filmed: 'filmed', filmNote: 'Prototype: tap a step to mark it. Filming comes with the app.', agencies: 'More for agencies',
    side: 'Tours as a feed, homes as a list and on the map. Swipe up for the next tour, tap left or right for the next shot.',
  },
  de: {
    by: 'von book.immo', demo: 'Prototyp · bewegte Fotos, Videorundgänge folgen',
    tabs: ['Suche', 'Rundgänge', 'Gemerkt', 'Profil'], ask: 'Fragen', advise: 'Was meint Lena?',
    apply: 'Bewerben', share: 'Teilen', copied: 'Link kopiert', photos: 'Fotos', tour: 'Rundgang',
    rooms: 'Zi.', onRequest: 'Preis auf Anfrage', warm: 'Warmmiete', deposit: 'Kaution', from: 'Frei ab', area: 'Fläche', roomsLabel: 'Zimmer',
    exclusive: 'Nur hier', honest: 'Ehrlicher Teil',
    honestTitle: 'Der ehrliche Teil', honestText: 'Hier zeigt der Makler vor Ort, was nicht perfekt ist: Lärm, Abnutzung, Licht. Für dieses Objekt noch nicht gefilmt.',
    applyNote: 'Bewerbung und Unterlagen übernimmt der Club book.immo.',
    search: 'Bezirk, Straße oder Stichwort', any: 'Alle', upTo: 'bis', list: 'Liste', map: 'Karte', found: (n) => `${n} ${n === 1 ? 'Objekt' : 'Objekte'}`, nothing: 'Nichts gefunden. Filter lockern.',
    noSaved: 'Noch nichts gemerkt. Tippe auf das Herz bei einem Objekt.', loading: 'Objekte werden geladen…', empty: 'Noch keine Objekte.',
    setupTitle: 'Wo suchst du?', setupText: 'Einmal angeben. Die Rundgänge passen dann dazu.', place: 'Bezirk', budget: 'Miete', anywhere: 'Überall', show: (n) => `${n} ${n === 1 ? 'Rundgang' : 'Rundgänge'} zeigen`, skip: 'Alles zeigen', change: 'Suche ändern',
    aboutTitle: 'Erst ansehen, dann bewerben', aboutText: 'look.immo ist ein Feed kurzer Objektrundgänge von Agenturen. Wischen, merken, mit einem Tipp bewerben. Um die Bewerbung kümmert sich der Club book.immo.',
    points: ['Rundgänge von Partneragenturen', 'Ein ehrlicher Teil in jedem Rundgang', 'Untertitel in deiner Sprache', 'Bewerbung mit einem Tipp'],
    language: 'English', agenciesTitle: 'Für Agenturen: Objekt filmen', filmText: 'Die App führt den Makler durch das Objekt. KI schneidet den Rundgang und übersetzt ihn für den Zuschauer.',
    shots: ['Eingang und Flur', 'Wohnzimmer', 'Küche', 'Bad', 'Fenster: Blick und Lärm', 'Was nicht perfekt ist'],
    filmed: 'gefilmt', filmNote: 'Prototyp: Schritt antippen, um ihn abzuhaken. Gefilmt wird in der App.', agencies: 'Mehr für Agenturen',
    side: 'Rundgänge als Feed, Objekte als Liste und auf der Karte. Nach oben wischen für den nächsten Rundgang, links oder rechts tippen für die nächste Einstellung.',
  },
}

export const Icon = ({ d, fill = 'none', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
export const HEART = 'M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10z'
const SHARE = 'M4 12v7h16v-7M12 15V4m0 0L8 8m4-4 4 4'
const BACK = 'M15 5l-7 7 7 7'
export const CLOSE = 'M6 6l12 12M18 6L6 18'
const MAP = 'M9 4 3.5 6.5v13L9 17l6 2.5 5.5-2.5V4L15 6.5zM9 4v13m6-10.5v13'
const LIST = 'M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01'
export const SPARK = 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z'
const TAB_ICONS = ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20', 'M4 5h16v14H4zM10 9.5v5l4.5-2.5z', HEART, 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0']

const money = (value) => (value ? `${Number(value).toLocaleString('de-DE')} €` : '')
const titleOf = (item, lang) => (lang === 'de' ? item.fields?.titleDe : item.fields?.titleEn) || item.title
const factsOf = (item, t) => [item.rooms ? `${item.rooms} ${t.rooms}` : '', item.areaLabel, item.district || item.fields?.city].filter(Boolean).join(' · ')
const applyHref = (item, lang) => `${CLUB}${buildListingDetailHref(lang, item)}`

async function shareItem(item, lang, t, say) {
  const url = `${window.location.origin}${window.location.pathname}#${item.slug}`
  try {
    if (navigator.share) await navigator.share({ title: titleOf(item, lang), url })
    else { await navigator.clipboard.writeText(url); say(t.copied); setTimeout(() => say(''), 1800) }
  } catch { /* the share sheet was closed */ }
}

// the property's photos in slow motion, then the honest part
const STICKER_LOOKS = [[ORANGE, '#fff', -4], [CREAM, INK, 3], ['#fff', ORANGE, -2]]

export function Tour({ item, t, active, barTop = 58, fun }) {
  const slides = item.photos.length + 1
  const f = item.fields || {}
  const stickers = [item.priceLabel, [item.rooms ? `${item.rooms} ${t.rooms}` : '', item.areaLabel].filter(Boolean).join(' · '), item.district, item.exclusive ? t.exclusive : '', f.availableFrom ? `${t.from} ${f.availableFrom}` : ''].filter(Boolean)
  const [index, setIndex] = useState(0)
  useEffect(() => { if (!active) setIndex(0) }, [active])
  useEffect(() => {
    if (!active) return undefined
    const timer = setTimeout(() => setIndex((value) => (value + 1) % slides), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [active, index, slides])
  return (
    <>
      {item.photos.map((src, i) => <img key={src} src={src} alt="" loading={i ? 'lazy' : 'eager'} className={`look-photo look-m${i % 4}${i === index ? ' on' : ''}`} />)}
      <div className={`look-photo look-honest${index === slides - 1 ? ' on' : ''}`}>
        <img src={item.photos[item.photos.length - 1]} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.75)', transform: 'scale(1.2)' }} />
        <div style={{ position: 'relative', maxWidth: 280, textAlign: 'center', background: CREAM, borderRadius: 18, padding: '22px 20px', marginBottom: 60 }}>
          <p style={{ fontSize: 20, fontWeight: 600, margin: '0 0 10px', color: INK }}>{t.honestTitle}</p>
          <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, color: 'rgba(25,26,32,0.7)' }}>{t.honestText}</p>
        </div>
      </div>
      <div className="look-shade" />
      {fun && active && index < slides - 1 && stickers.length > 0 && (() => {
        const n = index % stickers.length
        const [bg, color, tilt] = STICKER_LOOKS[index % 3]
        return <span key={index} className="look-sticker" style={{ position: 'absolute', top: barTop + 26, left: 14, maxWidth: '70%', background: bg, color, '--tilt': `${tilt}deg`, fontSize: n === 0 ? 30 : 20, fontWeight: 700, letterSpacing: '-0.5px', padding: n === 0 ? '6px 14px' : '6px 12px', borderRadius: 12, boxShadow: '0 6px 18px rgba(0,0,0,0.3)' }}>{stickers[n]}</span>
      })()}
      <div style={{ position: 'absolute', top: barTop, left: 12, right: 12, display: 'flex', gap: 4 }}>
        {Array.from({ length: slides }, (_, i) => (
          <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.35)', overflow: 'hidden', boxShadow: '0 0 2px rgba(0,0,0,0.3)' }}>
            <span key={`${i}-${index}-${active}`} style={{ display: 'block', height: '100%', background: i === slides - 1 ? ORANGE : '#fff', width: i < index ? '100%' : 0, animation: active && i === index ? `look-fill ${SLIDE_MS}ms linear forwards` : 'none' }} />
          </span>
        ))}
      </div>
      <button type="button" aria-label="previous" onClick={() => setIndex((value) => (value + slides - 1) % slides)} style={{ position: 'absolute', top: barTop + 12, bottom: 0, left: 0, width: '35%', background: 'none', border: 'none' }} />
      <button type="button" aria-label="next" onClick={() => setIndex((value) => (value + 1) % slides)} style={{ position: 'absolute', top: barTop + 12, bottom: 0, right: 0, width: '50%', background: 'none', border: 'none' }} />
    </>
  )
}

function MiniCard({ item, t, onOpen, wide }) {
  return (
    <button type="button" onClick={() => onOpen(item)} style={{ flex: `0 0 ${wide ? '86%' : '78%'}`, scrollSnapAlign: 'start', display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', background: 'rgba(25,26,32,0.55)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 14, padding: 8, color: '#fff', fontFamily: FONT, cursor: 'pointer' }}>
      <img src={item.photos[0]} alt="" style={{ width: 58, height: 58, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{item.priceLabel || t.onRequest}</span>
        <span style={{ display: 'block', fontSize: 12, opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{factsOf(item, t)}</span>
        <span style={{ display: 'block', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.realtorName}</span>
      </span>
    </button>
  )
}

function Reel({ item, others, t, lang, active, saved, onSave, onOpen, onAdvise }) {
  const [note, setNote] = useState('')
  const [burst, setBurst] = useState(0)
  const rail = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, background: 'none', border: 'none', color: '#fff', fontFamily: FONT, fontSize: 11, cursor: 'pointer', padding: 0, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.5))' }
  return (
    <section data-slug={item.slug} className="look-reel">
      <Tour item={item} t={t} active={active} fun />
      {burst > 0 && <span key={burst} className="look-burst" style={{ color: ORANGE }}><Icon d={HEART} fill={ORANGE} size={120} /></span>}
      <div style={{ position: 'absolute', zIndex: 2, right: 12, bottom: 196, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <button type="button" aria-label="save" style={{ ...rail, color: saved ? ORANGE : '#fff' }} onClick={() => { if (!saved) setBurst(burst + 1); onSave() }}><span key={String(saved)} className="look-pop" style={{ display: 'flex' }}><Icon d={HEART} fill={saved ? ORANGE : 'none'} size={28} /></span></button>
        <button type="button" style={rail} onClick={() => shareItem(item, lang, t, setNote)}><Icon d={SHARE} size={28} />{note}</button>
        <button type="button" aria-label={t.advise} style={rail} onClick={() => onAdvise(item)}><span style={{ borderRadius: 20, boxShadow: '0 0 0 2px #fff' }}><Lena size={36} /></span></button>
      </div>
      <div style={{ position: 'absolute', zIndex: 2, left: 0, right: 0, bottom: 84 }}>
        <p key={String(active)} className={active ? 'look-rise' : ''} style={{ margin: '0 64px 10px 14px', color: '#fff', fontSize: 15, fontWeight: 600, lineHeight: 1.3, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{titleOf(item, lang)}</p>
        <div className="look-row" style={{ padding: '0 14px' }}>
          <MiniCard item={item} t={t} onOpen={onOpen} wide={!others.length} />
          {others.map((other) => <MiniCard key={other.slug} item={other} t={t} onOpen={onOpen} />)}
        </div>
      </div>
    </section>
  )
}

function FlatCard({ item, t, lang, saved, onSave, onOpen }) {
  return (
    <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: INK }}>
      <button type="button" onClick={() => onOpen(item)} style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: '9 / 15', padding: 0, border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: FONT, color: '#fff' }}>
        <img src={item.photos[0]} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 100%)' }} />
        {item.exclusive ? <span style={{ position: 'absolute', top: 10, left: 10, background: ORANGE, borderRadius: 20, padding: '3px 9px', fontSize: 10, fontWeight: 600 }}>{t.exclusive}</span> : null}
        <span style={{ position: 'absolute', left: 10, right: 10, bottom: 10 }}>
          <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>{item.priceLabel || t.onRequest}</span>
          <span style={{ display: 'block', fontSize: 11, opacity: 0.9, margin: '1px 0 4px' }}>{factsOf(item, t)}</span>
          <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 12, fontWeight: 500, lineHeight: 1.3 }}>{titleOf(item, lang)}</span>
        </span>
      </button>
      <button type="button" aria-label="save" onClick={() => onSave(item.slug)} style={{ position: 'absolute', top: 6, right: 6, width: 32, height: 32, borderRadius: 16, border: 'none', background: 'rgba(25,26,32,0.45)', color: saved ? ORANGE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon d={HEART} fill={saved ? ORANGE : 'none'} size={18} /></button>
    </div>
  )
}

function Detail({ item, t, lang, saved, onSave, onClose, onAdvise }) {
  const [mode, setMode] = useState('tour')
  const [shot, setShot] = useState(0)
  const [note, setNote] = useState('')
  const f = item.fields || {}
  const rows = [[t.roomsLabel, item.rooms], [t.area, item.areaLabel], [t.warm, money(f.warmRent)], [t.deposit, money(f.deposit)], [t.from, f.availableFrom]].filter(([, value]) => value)
  const round = { width: 38, height: 38, borderRadius: 19, border: 'none', background: '#fff', color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }
  const pill = (on) => ({ border: 'none', borderRadius: 20, padding: '7px 16px', fontFamily: FONT, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: on ? '#fff' : 'transparent', color: on ? INK : '#fff' })
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 6, background: CREAM, color: INK }}>
      <div style={{ position: 'absolute', inset: '0 0 78px', overflowY: 'auto' }}>
        <div style={{ position: 'relative', height: '72%', minHeight: 360, background: INK, overflow: 'hidden' }}>
          {mode === 'tour' ? <Tour item={item} t={t} active barTop={62} /> : (
            <div className="look-row" style={{ height: '100%', gap: 0 }} onScroll={(event) => setShot(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}>
              {item.photos.map((src) => <img key={src} src={src} alt="" style={{ flex: '0 0 100%', width: '100%', height: '100%', objectFit: 'cover', scrollSnapAlign: 'start' }} />)}
            </div>
          )}
          <div style={{ position: 'absolute', zIndex: 2, top: 14, left: 14, right: 14, display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" aria-label="back" style={round} onClick={onClose}><Icon d={BACK} size={20} /></button>
            {mode === 'photos' ? <span style={{ alignSelf: 'center', background: 'rgba(25,26,32,0.6)', color: '#fff', borderRadius: 20, padding: '4px 10px', fontSize: 12 }}>{shot + 1} / {item.photos.length}</span> : null}
          </div>
          <div style={{ position: 'absolute', zIndex: 2, bottom: 14, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 2, background: 'rgba(25,26,32,0.6)', backdropFilter: 'blur(10px)', borderRadius: 22, padding: 3 }}>
            <button type="button" style={pill(mode === 'tour')} onClick={() => setMode('tour')}>{t.tour}</button>
            <button type="button" style={pill(mode === 'photos')} onClick={() => setMode('photos')}>{t.photos}</button>
          </div>
        </div>
        <div style={{ padding: '18px 20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.5px' }}>{item.priceLabel || t.onRequest}</span>
            {item.exclusive ? <span style={{ background: ORANGE, color: '#fff', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 600 }}>{t.exclusive}</span> : null}
          </div>
          <p style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3, margin: '8px 0 4px' }}>{titleOf(item, lang)}</p>
          <p style={{ fontSize: 13, margin: '0 0 16px', color: MUTED }}>{item.address}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
            {rows.map(([label, value], i) => (
              <div key={label} style={{ background: '#fff', border: LINE, borderRadius: 12, padding: '9px 12px', gridColumn: rows.length % 2 && i === rows.length - 1 ? '1 / -1' : 'auto' }}>
                <p style={{ fontSize: 11, margin: '0 0 2px', color: MUTED }}>{label}</p>
                <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{value}</p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.65, margin: '0 0 16px' }}>{(lang === 'de' ? f.descriptionDe : f.descriptionEn) || ''}</p>
          {item.realtorName ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: LINE, borderRadius: 12, padding: '10px 12px', marginBottom: 12 }}>
              {item.realtorLogo ? <img src={item.realtorLogo} alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} /> : null}
              <span style={{ fontSize: 14, fontWeight: 500 }}>{item.realtorName}</span>
            </div>
          ) : null}
          <div style={{ border: `1px dashed ${ORANGE}`, borderRadius: 12, padding: '10px 12px' }}>
            <p style={{ fontSize: 13, fontWeight: 600, margin: '0 0 2px', color: ORANGE }}>{t.honest}</p>
            <p style={{ fontSize: 13, lineHeight: 1.55, margin: 0, color: 'rgba(25,26,32,0.7)' }}>{t.honestText}</p>
          </div>
          <p style={{ fontSize: 12, textAlign: 'center', margin: '14px 0 0', color: MUTED }}>{t.applyNote}</p>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 78, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', background: '#fff', borderTop: LINE }}>
        <button type="button" aria-label="save" onClick={() => onSave(item.slug)} style={{ ...round, width: 46, height: 46, borderRadius: 23, border: LINE, color: saved ? ORANGE : INK }}><Icon d={HEART} fill={saved ? ORANGE : 'none'} size={22} /></button>
        <button type="button" aria-label="share" onClick={() => shareItem(item, lang, t, setNote)} style={{ ...round, width: 46, height: 46, borderRadius: 23, border: LINE }}><Icon d={SHARE} size={22} /></button>
        <button type="button" aria-label={t.advise} onClick={() => onAdvise(item)} style={{ ...round, width: 46, height: 46, borderRadius: 23, padding: 0 }}><Lena size={46} /></button>
        <a href={applyHref(item, lang)} style={{ flex: 1, textAlign: 'center', background: ORANGE, color: '#fff', textDecoration: 'none', borderRadius: 4, padding: '14px 0', fontSize: 15, fontWeight: 600 }}>{note || t.apply}</a>
      </div>
    </div>
  )
}

// "2 rooms in Charlottenburg up to 1500": rooms, a price ceiling, and the rest as words
export function understand(text) {
  let rest = ` ${text.toLowerCase()} `
  let rooms = 0
  let price = 0
  rest = rest.replace(/(\d)\s*(-\s*)?(rooms?|zimmer|zi\b\.?|beds?|bedrooms?|комн|к\b)/, (_, n) => { rooms = Number(n); return ' ' })
  // Russian, while Lena speaks it: room words become a number, wishes become words the listings use
  rest = rest.replace(/(одн[оа]?комнатн|однушк|студи)\S*/, () => { rooms = rooms || 1; return ' ' })
    .replace(/(двух?комнатн|двушк)\S*/, () => { rooms = rooms || 2; return ' ' })
    .replace(/(тр[её]х?комнатн|тр[её]шк)\S*/, () => { rooms = rooms || 3; return ' ' })
    .replace(/балкон\S*/g, ' balkon ').replace(/лифт\S*/g, ' aufzug ').replace(/меблир\S*|с мебелью/g, ' möbliert ').replace(/кухн\S*/g, ' küche ')
  rest = rest.replace(/(\d[\d.,]{2,})\s*(€|eur|euro)?/, (_, n) => { price = Number(n.replace(/[.,]/g, '')); return ' ' })
  const skip = new Set(['in', 'up', 'to', 'under', 'bis', 'unter', 'max', 'with', 'mit', 'and', 'und', 'a', 'the', 'for', 'near', 'flat', 'wohnung', 'apartment'])
  return { rooms, price, words: rest.split(/[^a-zäöüß]+/).filter((word) => word.length > 1 && !skip.has(word)) }
}
export function matches(item, { rooms, price, words }) {
  const hay = [item.title, item.address, item.fields?.titleEn, item.fields?.descriptionEn, item.fields?.descriptionDe].join(' ').toLowerCase()
  return (!rooms || Number(item.rooms) === rooms) && (!price || (item.price && item.price <= price)) && words.every((word) => hay.includes(word))
}

function Row({ item, t, lang, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(item)} style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', width: '100%', boxSizing: 'border-box', overflow: 'hidden', background: '#fff', border: LINE, borderRadius: 14, padding: 8, cursor: 'pointer', fontFamily: FONT, color: INK }}>
      <img src={item.photos[0]} alt="" style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{item.priceLabel || t.onRequest}</span>
        <span style={{ display: 'block', fontSize: 12, color: MUTED }}>{factsOf(item, t)}</span>
        <span style={{ display: 'block', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titleOf(item, lang)}</span>
      </span>
    </button>
  )
}

// tours come first: the feed is the product, the list is the way to find something specific
const TAB_ORDER = [1, 0, 2, 3]
const ROOM_STEPS = [0, 1, 2, 3]
const PRICE_STEPS = [0, 1200, 1500, 2000]

export default function LookApp() {
  const [lang, setLang] = useState(() => (/^\/de(\/|$)/.test(window.location.pathname) || (navigator.language || '').startsWith('de') ? 'de' : 'en'))
  const t = COPY[lang]
  const [items, setItems] = useState(null)
  const [tab, setTab] = useState(1)
  const [activeSlug, setActiveSlug] = useState('')
  const [detail, setDetail] = useState(null)
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('look_saved') || '[]') } catch { return [] } })
  const [shots, setShots] = useState([])
  const prefs = useMemo(() => { try { return JSON.parse(localStorage.getItem('look_prefs')) } catch { return null } }, [])
  const [query, setQuery] = useState(prefs?.query || '')
  const [rooms, setRooms] = useState(prefs?.rooms || 0)
  const [price, setPrice] = useState(prefs?.price || 0)
  // asked once on the first visit, unless the visitor came by a link to one tour
  const [setup, setSetup] = useState(!prefs && window.location.hash.length < 2)
  const [showMap, setShowMap] = useState(false)
  const [pin, setPin] = useState(null)
  const [asking, setAsking] = useState(/^\/look\/ask/.test(window.location.pathname))
  const [advising, setAdvising] = useState(null)
  const [graph, setGraph] = useState(() => { try { return JSON.parse(localStorage.getItem('look_graph')) || emptyGraph() } catch { return emptyGraph() } })
  // the feed is ordered by the graph as it was when the client came to the tab, so it does not jump
  const rankGraph = useRef(graph)
  const seen = useRef({ slug: '', at: 0 })
  const feed = useRef(null)

  useEffect(() => { document.title = 'look.immo · by book.immo' }, [])
  useEffect(() => {
    fetch('/api/is24/search')
      .then((response) => response.json())
      .then((data) => setItems((data.listings || []).filter((item) => item.source === 'agency' && item.photos?.length)))
      .catch(() => setItems([]))
  }, [])
  useEffect(() => { localStorage.setItem('look_saved', JSON.stringify(saved)) }, [saved])
  useEffect(() => { localStorage.setItem('look_graph', JSON.stringify(graph)) }, [graph])
  // swiping past a tour within two seconds counts as a skip
  useEffect(() => {
    const before = seen.current
    const left = (items || []).find((one) => one.slug === before.slug)
    if (left && activeSlug !== before.slug && Date.now() - before.at < 2000) setGraph((g) => learn(g, 'skipped', left))
    seen.current = { slug: activeSlug, at: Date.now() }
  }, [activeSlug]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!setup) localStorage.setItem('look_prefs', JSON.stringify({ query, rooms, price })) }, [setup, query, rooms, price])

  // the tour that fills the screen is the one that plays
  useEffect(() => {
    if (tab !== 1 || !items?.length || !feed.current) return undefined
    const wanted = decodeURIComponent(window.location.hash.slice(1))
    const start = wanted ? feed.current.querySelector(`[data-slug="${CSS.escape(wanted)}"]`) : null
    if (start) start.scrollIntoView()
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveSlug(entry.target.dataset.slug) })
    }, { root: feed.current, threshold: 0.6 })
    feed.current.querySelectorAll('.look-reel').forEach((node) => watcher.observe(node))
    return () => watcher.disconnect()
  }, [items, tab, setup, query, rooms, price])

  useEffect(() => { rankGraph.current = graph }, [tab, setup]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (slug) => {
    const item = (items || []).find((one) => one.slug === slug)
    if (item) setGraph((g) => learn(g, saved.includes(slug) ? 'unsaved' : 'saved', item))
    setSaved((list) => (list.includes(slug) ? list.filter((value) => value !== slug) : [...list, slug]))
  }
  const all = items || []
  const filtered = useMemo(() => rank(all.filter((item) => matches(item, { rooms: 0, price, words: query.toLowerCase().split(/\s+/).filter(Boolean) }) && (!rooms || (rooms === 3 ? item.rooms >= 3 : Number(item.rooms) === rooms))), rankGraph.current), [all, query, rooms, price, tab, setup]) // eslint-disable-line react-hooks/exhaustive-deps
  const savedItems = all.filter((item) => saved.includes(item.slug))
  const open = (item) => { setGraph((g) => learn(g, 'opened', item)); setAsking(false); setDetail(item) }
  const dark = tab === 1 && !detail
  const districts = useMemo(() => [...new Set(all.map((item) => item.district).filter(Boolean))].sort(), [all])
  const summary = [query, rooms ? `${rooms}${rooms === 3 ? '+' : ''} ${t.rooms}` : '', price ? `${t.upTo} ${money(price)}` : ''].filter(Boolean).join(' · ') || t.anywhere
  const chip = (on) => ({ border: on ? `1px solid ${INK}` : LINE, background: on ? INK : '#fff', color: on ? '#fff' : INK, borderRadius: 20, padding: '7px 14px', fontFamily: FONT, fontSize: 13, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' })
  const next = (steps, value) => steps[(steps.indexOf(value) + 1) % steps.length]
  const page = { position: 'absolute', inset: 0, overflowY: 'auto', background: CREAM, color: INK, padding: '18px 16px 100px', boxSizing: 'border-box' }
  const wordmark = (size) => <span style={{ fontSize: size, fontWeight: 600, letterSpacing: '-0.5px' }}>look<span style={{ color: ORANGE }}>.</span>immo <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.8, letterSpacing: 0 }}>{t.by}</span></span>

  return (
    <div className="look-stage">
      <style>{`
        html, body, #root { height: 100%; margin: 0; background: ${CREAM}; }
        .look-stage { height: 100dvh; display: flex; align-items: center; justify-content: center; gap: 56px; font-family: ${FONT}; background: ${CREAM}; }
        .look-phone { position: relative; width: 100%; height: 100%; overflow: hidden; background: ${CREAM}; }
        .look-side { display: none; }
        @media (min-width: 700px) {
          .look-phone { height: min(844px, calc(100dvh - 48px)); width: auto; aspect-ratio: 390 / 844; flex-shrink: 0; border-radius: 36px; box-shadow: 0 30px 80px rgba(25,26,32,0.25), 0 0 0 10px ${INK}; }
          .look-side { display: block; max-width: 340px; color: ${INK}; }
        }
        .look-phone *::-webkit-scrollbar { display: none; }
        .look-phone * { scrollbar-width: none; }
        .look-feed { position: absolute; inset: 0; overflow-y: auto; scroll-snap-type: y mandatory; background: ${INK}; }
        .look-reel { position: relative; height: 100%; scroll-snap-align: start; scroll-snap-stop: always; overflow: hidden; background: ${INK}; }
        .look-row { display: flex; gap: 8px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 14px; }
        .look-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 600ms ease; }
        .look-photo.on { opacity: 1; animation: look-zoom ${SLIDE_MS + 800}ms ease-out forwards; }
        .look-photo.look-m1.on { animation-name: look-right; }
        .look-photo.look-m2.on { animation-name: look-out; }
        .look-photo.look-m3.on { animation-name: look-left; }
        .look-sticker { pointer-events: none; transform: rotate(var(--tilt)); animation: look-stick 520ms cubic-bezier(.2,1.6,.4,1) both; }
        .look-burst { position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center; pointer-events: none; animation: look-burst 800ms ease-out both; }
        .look-pop { animation: look-pop 380ms cubic-bezier(.2,1.8,.4,1); }
        .look-rise { animation: look-rise 500ms ease-out both; }
        @keyframes look-right { from { transform: scale(1.14) translateX(-3%); } to { transform: scale(1.14) translateX(3%); } }
        @keyframes look-left { from { transform: scale(1.14) translateX(3%); } to { transform: scale(1.14) translateX(-3%); } }
        @keyframes look-out { from { transform: scale(1.14); } to { transform: scale(1.02); } }
        @keyframes look-stick { from { opacity: 0; transform: rotate(calc(var(--tilt) * -3)) scale(0.4); } to { opacity: 1; transform: rotate(var(--tilt)) scale(1); } }
        @keyframes look-burst { 0% { opacity: 0; transform: scale(0.3); } 30% { opacity: 1; transform: scale(1.1); } 100% { opacity: 0; transform: scale(1.5) translateY(-40px); } }
        @keyframes look-pop { from { transform: scale(0.5); } to { transform: scale(1); } }
        .look-talk { animation: look-talk 260ms ease-in-out infinite alternate; }
        @keyframes look-talk { from { transform: scaleY(1); } to { transform: scaleY(1.9); } }
        @keyframes look-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .look-honest { overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; }
        .look-honest.on { animation: none; }
        .look-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(0,0,0,0.45) 0, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.7) 100%); }
        .look-phone button { -webkit-tap-highlight-color: transparent; }
        .look-phone input { font-family: ${FONT}; font-size: 15px; color: ${INK}; border: ${LINE}; border-radius: 12px; padding: 12px 14px; width: 100%; box-sizing: border-box; background: #fff; outline: none; }
        .look-phone input:focus { border-color: ${INK}; }
        .look-pulse { animation: look-pulse 2.2s ease-out infinite; }
        @keyframes look-pulse { 0% { box-shadow: 0 0 0 0 rgba(255,102,37,0.55); } 70% { box-shadow: 0 0 0 12px rgba(255,102,37,0); } 100% { box-shadow: 0 0 0 0 rgba(255,102,37,0); } }
        @keyframes look-zoom { from { transform: scale(1.02); } to { transform: scale(1.14); } }
        @keyframes look-fill { from { width: 0; } to { width: 100%; } }
      `}</style>

      <div className="look-side">
        <p style={{ fontSize: 34, fontWeight: 600, margin: '0 0 4px', letterSpacing: '-1px' }}>look<span style={{ color: ORANGE }}>.</span>immo</p>
        <p style={{ fontSize: 14, margin: '0 0 28px', color: MUTED }}>{t.by}</p>
        <p style={{ fontSize: 26, fontWeight: 500, lineHeight: 1.25, margin: '0 0 14px', letterSpacing: '-0.5px' }}>{t.aboutTitle}</p>
        <p style={{ fontSize: 15, lineHeight: 1.65, margin: '0 0 20px', color: 'rgba(25,26,32,0.7)' }}>{t.aboutText}</p>
        <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, color: MUTED }}>{t.side}</p>
      </div>

      <div className="look-phone">
        {tab === 0 ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: CREAM, color: INK }}>
            <div style={{ padding: '18px 16px 10px' }}>
              <div style={{ marginBottom: 12 }}>{wordmark(20)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
                <button type="button" aria-label={showMap ? t.list : t.map} onClick={() => { setPin(null); setShowMap(!showMap) }} style={{ width: 46, height: 46, flexShrink: 0, borderRadius: 12, border: showMap ? `1px solid ${INK}` : LINE, background: showMap ? INK : '#fff', color: showMap ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon d={showMap ? LIST : MAP} size={22} /></button>
              </div>
              <div className="look-row" style={{ marginTop: 10, scrollSnapType: 'none' }}>
                <button type="button" style={chip(rooms)} onClick={() => setRooms(next(ROOM_STEPS, rooms))}>{t.roomsLabel}: {rooms ? `${rooms}${rooms === 3 ? '+' : ''}` : t.any}</button>
                <button type="button" style={chip(price)} onClick={() => setPrice(next(PRICE_STEPS, price))}>{price ? `${t.upTo} ${money(price)}` : `${t.upTo}: ${t.any}`}</button>
              </div>
            </div>
            {showMap ? (
              <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
                <Suspense fallback={null}><MapView listings={filtered} activeId={pin?.id} onSelect={setPin} height="100%" /></Suspense>
                {pin ? <div style={{ position: 'absolute', left: 12, right: 12, bottom: 92 }}><Row item={pin} t={t} lang={lang} onOpen={open} /></div> : null}
              </div>
            ) : (
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '4px 16px 100px' }}>
                {items === null ? <p style={{ fontSize: 14, color: MUTED, textAlign: 'center', marginTop: 80 }}>{t.loading}</p> : (
                  <>
                    <p style={{ fontSize: 12, color: MUTED, margin: '0 0 10px' }}>{filtered.length ? t.found(filtered.length) : all.length ? t.nothing : t.empty}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                      {filtered.map((item) => <FlatCard key={item.slug} item={item} t={t} lang={lang} saved={saved.includes(item.slug)} onSave={toggle} onOpen={open} />)}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        ) : null}

        {tab === 1 ? (
          <>
            <div className="look-feed" ref={feed}>
              {!filtered.length ? (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, padding: 24, textAlign: 'center' }}>
                  {items === null ? t.loading : all.length ? t.nothing : t.empty}
                  {all.length ? <button type="button" onClick={() => setSetup(true)} style={{ border: 'none', borderRadius: 4, padding: '12px 22px', background: ORANGE, color: '#fff', fontFamily: FONT, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{t.change}</button> : null}
                </div>
              ) : filtered.map((item) => (
                <Reel key={item.slug} item={item} t={t} lang={lang} active={(filtered.some((one) => one.slug === activeSlug) ? activeSlug : filtered[0].slug) === item.slug && !detail && !asking && !setup && !advising} saved={saved.includes(item.slug)} onSave={() => toggle(item.slug)} onOpen={open} onAdvise={setAdvising}
                  others={all.filter((other) => other.slug !== item.slug && other.district && other.district === item.district).slice(0, 3)} />
              ))}
            </div>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '14px 12px 0 16px', color: '#fff', pointerEvents: 'none' }}>
              <span style={{ textShadow: '0 1px 4px rgba(0,0,0,0.4)', flexShrink: 0 }}>{wordmark(20)}</span>
              <button type="button" onClick={() => setSetup(true)} style={{ pointerEvents: 'auto', minWidth: 0, display: 'flex', alignItems: 'center', gap: 6, border: '1px solid rgba(255,255,255,0.3)', borderRadius: 20, padding: '6px 12px', background: 'rgba(25,26,32,0.5)', backdropFilter: 'blur(10px)', color: '#fff', fontFamily: FONT, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
                <Icon d={TAB_ICONS[0]} size={14} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{summary}</span>
              </button>
            </div>
          </>
        ) : null}

        {tab === 2 ? (
          <div style={page}>
            <div style={{ marginBottom: 16 }}>{wordmark(20)}</div>
            {savedItems.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>{savedItems.map((item) => <FlatCard key={item.slug} item={item} t={t} lang={lang} saved onSave={toggle} onOpen={open} />)}</div>
              : <p style={{ fontSize: 14, lineHeight: 1.6, color: MUTED, textAlign: 'center', marginTop: 120 }}>{t.noSaved}</p>}
          </div>
        ) : null}

        {tab === 3 ? (
          <div style={page}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              {wordmark(20)}
              <button type="button" style={chip(false)} onClick={() => setLang(lang === 'de' ? 'en' : 'de')}>{t.language}</button>
            </div>
            <TasteGraph graph={graph} setGraph={setGraph} lang={lang} />
            <p style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.25, margin: '0 0 10px', letterSpacing: '-0.5px' }}>{t.aboutTitle}</p>
            <p style={{ fontSize: 14, lineHeight: 1.65, margin: '0 0 16px', color: 'rgba(25,26,32,0.7)' }}>{t.aboutText}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 26 }}>
              {t.points.map((point, i) => (
                <div key={point} style={{ background: '#fff', border: LINE, borderRadius: 14, padding: 14 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: ORANGE, margin: '0 0 6px' }}>0{i + 1}</p>
                  <p style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, margin: 0 }}>{point}</p>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 18, fontWeight: 600, margin: '0 0 6px' }}>{t.agenciesTitle}</p>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 14px', color: 'rgba(25,26,32,0.7)' }}>{t.filmText}</p>
            <div style={{ display: 'grid', gap: 8 }}>
              {t.shots.map((shot, i) => {
                const done = shots.includes(i)
                return (
                  <button key={shot} type="button" onClick={() => setShots((list) => (done ? list.filter((value) => value !== i) : [...list, i]))} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', background: '#fff', border: `1px solid ${done ? ORANGE : 'rgba(25,26,32,0.1)'}`, borderRadius: 12, padding: '11px 14px', cursor: 'pointer', fontFamily: FONT, color: INK }}>
                    <span style={{ width: 26, height: 26, borderRadius: 13, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, background: done ? ORANGE : 'rgba(25,26,32,0.06)', color: done ? '#fff' : INK }}>{done ? '✓' : i + 1}</span>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{shot}</span>
                    {done ? <span style={{ fontSize: 12, color: ORANGE }}>{t.filmed}</span> : null}
                  </button>
                )
              })}
            </div>
            <p style={{ fontSize: 12, lineHeight: 1.5, margin: '10px 0 16px', color: MUTED }}>{t.filmNote}</p>
            <a href={`${CLUB}/${lang}/for-agencies`} style={{ display: 'block', textAlign: 'center', border: '1px solid rgba(25,26,32,0.16)', color: INK, textDecoration: 'none', borderRadius: 4, padding: '13px 0', fontSize: 14, fontWeight: 600 }}>{t.agencies}</a>
            <p style={{ fontSize: 12, textAlign: 'center', margin: '16px 0 0', color: MUTED }}>{t.demo}</p>
          </div>
        ) : null}

        {detail ? <Detail item={detail} t={t} lang={lang} saved={saved.includes(detail.slug)} onSave={toggle} onClose={() => setDetail(null)} onAdvise={setAdvising} /> : null}
        {advising ? <Advisor item={advising} items={all} graph={graph} lang={lang} onOpen={(item) => { setAdvising(null); open(item) }} onClose={() => setAdvising(null)} /> : null}

        {asking && items ? <Assistant onAdvise={setAdvising} items={all} graph={graph} setGraph={setGraph} lang={lang} t={t} saved={saved} onSave={(slug) => setSaved((list) => (list.includes(slug) ? list.filter((value) => value !== slug) : [...list, slug]))} onOpen={(item) => { setAsking(false); setDetail(item) }} onClose={() => { setAsking(false); if (/^\/look\/ask/.test(window.location.pathname)) window.history.replaceState(null, '', '/look') }} /> : null}

        {setup ? (
          <div style={{ ...page, zIndex: 8, padding: '18px 20px 24px', display: 'flex', flexDirection: 'column' }}>
            <div>{wordmark(22)}</div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '20px 0' }}>
              <p style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.2, margin: '0 0 8px', letterSpacing: '-0.5px' }}>{t.setupTitle}</p>
              <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 22px', color: 'rgba(25,26,32,0.7)' }}>{t.setupText}</p>
              {[[t.place, [['', t.anywhere], ...districts.map((name) => [name, name])], query, setQuery],
                [t.roomsLabel, ROOM_STEPS.map((n) => [n, n ? `${n}${n === 3 ? '+' : ''}` : t.any]), rooms, setRooms],
                [t.budget, PRICE_STEPS.map((n) => [n, n ? `${t.upTo} ${money(n)}` : t.any]), price, setPrice]].map(([label, options, value, set]) => (
                <div key={label} style={{ marginBottom: 18 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, margin: '0 0 8px', color: MUTED }}>{label}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {options.map(([option, text]) => <button key={text} type="button" style={chip(value === option)} onClick={() => set(option)}>{text}</button>)}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" disabled={!filtered.length} onClick={() => { window.location.hash = ''; setGraph((g) => { const next = learn(g, 'said', null, { rooms, price, districts: districts.filter((name) => query.includes(name)), text: query }); rankGraph.current = next; return next }); setSetup(false) }} style={{ border: 'none', borderRadius: 4, padding: '15px 0', background: ORANGE, color: '#fff', fontFamily: FONT, fontSize: 15, fontWeight: 600, cursor: 'pointer', opacity: filtered.length ? 1 : 0.4 }}>{filtered.length ? t.show(filtered.length) : t.nothing}</button>
            <button type="button" onClick={() => { setQuery(''); setRooms(0); setPrice(0); setSetup(false) }} style={{ border: 'none', background: 'none', padding: '14px 0 0', fontFamily: FONT, fontSize: 13, color: MUTED, cursor: 'pointer' }}>{t.skip}</button>
          </div>
        ) : null}

        {!detail && !asking && !setup ? (
          <nav style={{ position: 'absolute', left: 16, right: 16, bottom: 14, zIndex: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 22px 6px 6px', borderRadius: 34, background: dark ? 'rgba(25,26,32,0.6)' : '#fff', backdropFilter: 'blur(12px)', border: dark ? '1px solid rgba(255,255,255,0.18)' : LINE, boxShadow: '0 8px 24px rgba(25,26,32,0.12)' }}>
              {TAB_ORDER.map((i) => {
                const on = tab === i
                const base = { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', padding: 0 }
                // tours are the heart of the app: a play button that pulses until it is pressed
                if (i === 1) return (
                  <button key={i} type="button" aria-label={t.tabs[i]} onClick={() => setTab(i)} className={on ? '' : 'look-pulse'} style={{ ...base, width: 52, height: 52, borderRadius: 26, background: `linear-gradient(135deg, rgb(255,140,60), ${ORANGE})`, color: '#fff', boxShadow: on ? `0 0 0 3px ${dark ? 'rgba(255,255,255,0.9)' : 'rgba(255,102,37,0.25)'}` : 'none' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
                  </button>
                )
                return (
                  <button key={i} type="button" aria-label={t.tabs[i]} onClick={() => setTab(i)} style={{ ...base, width: 44, height: 52, background: 'none', color: on ? ORANGE : dark ? '#fff' : INK }}>
                    <Icon d={TAB_ICONS[i]} fill={i === 2 && (on || saved.length) ? 'currentColor' : 'none'} size={26} />
                    {on ? <span style={{ position: 'absolute', bottom: 4, width: 5, height: 5, borderRadius: 3, background: ORANGE }} /> : null}
                  </button>
                )
              })}
            </div>
            <button type="button" aria-label={t.ask} onClick={() => setAsking(true)} style={{ width: 56, height: 56, borderRadius: 28, flexShrink: 0, border: dark ? '1px solid rgba(255,255,255,0.18)' : LINE, background: dark ? 'rgba(25,26,32,0.6)' : '#fff', backdropFilter: 'blur(12px)', color: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 8px 24px rgba(25,26,32,0.12)' }}><Icon d={SPARK} size={26} /></button>
          </nav>
        ) : null}
      </div>
    </div>
  )
}
