import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useFavorites } from '../hooks/useFavorites.js'
import { useApplications } from '../hooks/useApplications.js'
import { useIs24Locations } from '../hooks/useIs24Locations.js'
import { useIs24Search } from '../hooks/useIs24Search.js'
import { useProfile } from '../hooks/useProfile.js'
import { useSavedSearches } from '../hooks/useSavedSearches.js'
import { buildListingDetailHref } from '../lib/listingRouting.js'
import { formatPublished, formatRooms } from '../lib/listingLabels.js'
import ExclusiveBadge, { FeaturedBadge } from './listings/ExclusiveBadge.jsx'
import OnlineTimer, { publishedAt } from './listings/OnlineTimer.jsx'
import Pill from './listings/Pill.jsx'
import AuthGateModal from './AuthGateModal.jsx'
import Is24MapView from './maps/Is24MapView.jsx'

const COPY = {
  en: {
    eyebrow: 'Find a home', heading: 'Where are you moving?',
    sub: 'Search by city, district or street, see every home on the map and apply in a click.',
    placeholder: 'City, street', searchNow: 'Search', saveSearch: 'Save search',
    members: 'Members', promoTitle: 'Apply to any home in one click.',
    promoText: 'The club writes to the agency for you. First month free, no card needed.', join: 'Join the club',
    yourProfile: 'Your profile', profileDone: 'Complete. The club can apply for you.',
    profileTodo: 'Complete it so the club can apply for you.', completeProfile: 'Complete profile',
    refine: 'Refine', filters: 'Filters',
    rooms: 'Rooms', any: 'Any', budget: 'Budget', anyBudget: 'Any budget', reset: 'Reset filters',
    upTo: (n) => `Up to €${n.toLocaleString('en-US')}`, over: 'Over €4,000',
    savedEyebrow: 'Saved searches', savedTitle: 'My searches',
    savedEmpty: 'Save the current filters to reuse this search later.',
    loadSearch: 'Load search', currentSearch: 'Current search', deleteSaved: 'Delete saved search',
    homes: 'Homes', found: (n, m) => `${n} found · ${m} on the map`,
    loading: 'Loading homes…', error: 'Could not load homes right now. Please try again in a moment.',
    empty: 'No homes match this search yet. Try a nearby area or a wider budget. Moving somewhere we do not cover? Tell us at hello@book.immo and we will add it.',
    sortBy: 'Sort by', sortNewest: 'Newest first', sortOldest: 'Oldest first', sortCheap: 'Price: low to high', sortExpensive: 'Price: high to low',
    shortNewest: 'Newest', shortOldest: 'Oldest', shortCheap: 'Price', shortExpensive: 'Price',
    pageOf: (a, b) => `Page ${a} of ${b}`, pages: 'Pages', prevPage: 'Previous page', nextPage: 'Next page',
    locale: 'en-US', map: 'Map', expandMap: 'Full-screen map', closeMap: 'Close map',
    locationOnRequest: 'Location on request', priceOnRequest: 'Price on request', recently: 'Recently published',
    details: 'Details', apply: 'Apply', favAdd: 'Save to favorites', favRemove: 'Remove from favorites',
    mySearch: 'My search', selectedAreas: 'Selected areas', roomsLabel: (n) => `${n}+ rooms`,
    anyRooms: 'Any rooms', anyRoomCount: 'Any room count', flexible: 'Flexible budget',
    nSearchUpdated: (l) => `Search updated for ${l}.`, searchUpdated: 'Search query updated.',
    errSave: 'Could not save this search.', guestSearch: 'Search saved on this device. Sign in to keep it everywhere.',
    serverSaveFailed: 'Server save failed, so this search was stored locally.', savedOk: 'Search saved.',
    loaded: (n) => `Loaded saved search: ${n}`, errRemove: 'Could not remove saved search.',
    serverDeleteFailed: 'Server delete failed, local copy was removed.', removedOk: 'Saved search removed.',
    errFav: 'Could not update favorites.', guestFav: 'Saved on this device. Sign in to keep your favorites everywhere.',
    favRemoved: 'Removed from favorites.', favSaved: 'Saved to favorites.',
    errDraft: 'Could not create application draft.', signInApply: 'Sign in to continue your application.',
    draftOk: 'Application draft created. Opening the application wizard.',
  },
  de: {
    eyebrow: 'Wohnung finden', heading: 'Wohin willst du ziehen?',
    sub: 'Suche nach Stadt, Stadtteil oder Straße, sieh alle Wohnungen auf der Karte und bewirb dich mit einem Klick.',
    placeholder: 'Stadt, Straße', searchNow: 'Suchen', saveSearch: 'Suche speichern',
    members: 'Mitglieder', promoTitle: 'Bewirb dich mit einem Klick.',
    promoText: 'Der Club schreibt die Agentur für dich an. Erster Monat gratis, ohne Karte.', join: 'Club beitreten',
    yourProfile: 'Dein Profil', profileDone: 'Vollständig. Der Club kann sich für dich bewerben.',
    profileTodo: 'Vervollständige es, damit sich der Club für dich bewerben kann.', completeProfile: 'Profil vervollständigen',
    refine: 'Verfeinern', filters: 'Filter',
    rooms: 'Zimmer', any: 'Alle', budget: 'Budget', anyBudget: 'Beliebig', reset: 'Filter zurücksetzen',
    upTo: (n) => `Bis €${n.toLocaleString('de-DE')}`, over: 'Über €4.000',
    savedEyebrow: 'Gespeicherte Suchen', savedTitle: 'Meine Suchen',
    savedEmpty: 'Speichere die aktuellen Filter, um diese Suche später wiederzuverwenden.',
    loadSearch: 'Suche laden', currentSearch: 'Aktuelle Suche', deleteSaved: 'Gespeicherte Suche löschen',
    homes: 'Wohnungen', found: (n, m) => `${n} gefunden · ${m} auf der Karte`,
    loading: 'Wohnungen werden geladen…', error: 'Die Angebote konnten nicht geladen werden. Bitte versuche es gleich noch einmal.',
    empty: 'Für diese Suche gibt es noch keine Treffer. Probiere ein Nachbargebiet oder ein höheres Budget. Deine Stadt fehlt? Schreib uns an hello@book.immo.',
    sortBy: 'Sortieren', sortNewest: 'Neueste zuerst', sortOldest: 'Älteste zuerst', sortCheap: 'Preis: aufsteigend', sortExpensive: 'Preis: absteigend',
    shortNewest: 'Neueste', shortOldest: 'Älteste', shortCheap: 'Preis', shortExpensive: 'Preis',
    pageOf: (a, b) => `Seite ${a} von ${b}`, pages: 'Seiten', prevPage: 'Vorherige Seite', nextPage: 'Nächste Seite',
    locale: 'de-DE', map: 'Karte', expandMap: 'Karte im Vollbild', closeMap: 'Karte schließen',
    locationOnRequest: 'Lage auf Anfrage', priceOnRequest: 'Preis auf Anfrage', recently: 'Kürzlich veröffentlicht',
    details: 'Details', apply: 'Bewerben', favAdd: 'Zu Favoriten hinzufügen', favRemove: 'Aus Favoriten entfernen',
    mySearch: 'Meine Suche', selectedAreas: 'Gewählte Gebiete', roomsLabel: (n) => `${n}+ Zimmer`,
    anyRooms: 'Alle Zimmer', anyRoomCount: 'Beliebige Zimmerzahl', flexible: 'Flexibles Budget',
    nSearchUpdated: (l) => `Suche aktualisiert für ${l}.`, searchUpdated: 'Suchanfrage aktualisiert.',
    errSave: 'Die Suche konnte nicht gespeichert werden.', guestSearch: 'Suche auf diesem Gerät gespeichert. Melde dich an, um sie überall zu behalten.',
    serverSaveFailed: 'Speichern auf dem Server fehlgeschlagen, die Suche wurde lokal gespeichert.', savedOk: 'Suche gespeichert.',
    loaded: (n) => `Gespeicherte Suche geladen: ${n}`, errRemove: 'Die gespeicherte Suche konnte nicht entfernt werden.',
    serverDeleteFailed: 'Löschen auf dem Server fehlgeschlagen, die lokale Kopie wurde entfernt.', removedOk: 'Gespeicherte Suche entfernt.',
    errFav: 'Favoriten konnten nicht aktualisiert werden.', guestFav: 'Auf diesem Gerät gespeichert. Melde dich an, um deine Favoriten überall zu behalten.',
    favRemoved: 'Aus Favoriten entfernt.', favSaved: 'Zu Favoriten hinzugefügt.',
    errDraft: 'Der Bewerbungsentwurf konnte nicht erstellt werden.', signInApply: 'Melde dich an, um deine Bewerbung fortzusetzen.',
    draftOk: 'Bewerbungsentwurf erstellt. Der Assistent wird geöffnet.',
  },
}

function getCopy(lang) {
  return COPY[lang] || COPY.en
}

function getBedroomOptions(t) {
  return [
    { label: t.any, min: '', max: '' },
    { label: '2+', min: '2', max: '' },
    { label: '3+', min: '3', max: '' },
    { label: '4+', min: '4', max: '' },
  ]
}

function getPriceOptions(t) {
  return [
    { label: t.anyBudget, min: null, max: null },
    { label: t.upTo(1000), min: null, max: 1000 },
    { label: `€${(1000).toLocaleString(t.locale)}–${(1500).toLocaleString(t.locale)}`, min: 1000, max: 1500 },
    { label: `€${(1500).toLocaleString(t.locale)}–${(2500).toLocaleString(t.locale)}`, min: 1500, max: 2500 },
    { label: `€${(2500).toLocaleString(t.locale)}–${(4000).toLocaleString(t.locale)}`, min: 2500, max: 4000 },
    { label: t.over, min: 4000, max: null },
  ]
}

const DEFAULT_GEOCODES = []
const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || ''

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

function sanitizeSavedSearchFilters(filters) {
  return {
    text: filters.text || '',
    geocodes: Array.isArray(filters.geocodes) && filters.geocodes.length ? filters.geocodes : [...DEFAULT_GEOCODES],
    roomsMin: filters.roomsMin || '',
    roomsMax: filters.roomsMax || '',
    priceMin: filters.priceMin ?? null,
    priceMax: filters.priceMax ?? null,
    priceLabel: filters.priceLabel || '',
    page: 1,
  }
}

function buildSearchLabel(filters, selectedLocations = [], t) {
  const locationLabel = selectedLocations[0]?.label
    || (filters.text ? filters.text.trim() : '')
    || t.mySearch
  const roomsLabel = filters.roomsMin ? t.roomsLabel(filters.roomsMin) : t.anyRooms
  const budgetLabel = filters.priceLabel || t.flexible
  return `${locationLabel} · ${roomsLabel}`
    .replace(/\s+/g, ' ')
    .trim() || budgetLabel
}

function buildSearchSummary(filters, selectedLocations = [], t) {
  const locationLabel = selectedLocations.length
    ? selectedLocations.map((item) => item.label).slice(0, 2).join(', ')
    : (filters.text || t.selectedAreas)
  const roomsLabel = filters.roomsMin ? t.roomsLabel(filters.roomsMin) : t.anyRoomCount
  const budgetLabel = filters.priceLabel || t.anyBudget
  return `${locationLabel} · ${roomsLabel} · ${budgetLabel}`
}

function buildWorkspaceHeading(filters, selectedLocations = [], t) {
  if (selectedLocations.length) {
    return selectedLocations.map((item) => item.label).slice(0, 2).join(' + ')
  }

  if (filters.text?.trim()) {
    return filters.text.trim()
  }

  return t.heading
}

function SortMenu({ value, onChange, t }) {
  const [open, setOpen] = useState(false)
  const options = [['newest', t.sortNewest], ['oldest', t.sortOldest], ['price_asc', t.sortCheap], ['price_desc', t.sortExpensive]]
  const text = { fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgb(25,26,32)', cursor: 'pointer' }

  return (
    <div
      style={{ position: 'relative', flexShrink: 0 }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t.sortBy}
        // Safari does not focus buttons on click, and without focus the menu could not close on blur
        onClick={(event) => { event.currentTarget.focus(); setOpen((current) => !current) }}
        style={{ ...text, display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 12px', borderRadius: 4, border: '1px solid rgba(25,26,32,0.16)', background: '#fff', fontWeight: 600, whiteSpace: 'nowrap' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={value === 'price_asc' ? 'M12 20V4M12 4l-6 6M12 4l6 6' : value === 'price_desc' ? 'M12 4v16M12 20l-6-6M12 20l6-6' : 'M7 4v16M7 20l-3.5-3.5M7 20l3.5-3.5M17 20V4M17 4l-3.5 3.5M17 4l3.5 3.5'} /></svg>
        {{ newest: t.shortNewest, oldest: t.shortOldest, price_asc: t.shortCheap, price_desc: t.shortExpensive }[value]}
      </button>
      {open ? (
        <div style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 20, minWidth: '100%', padding: 6, borderRadius: 8, border: '1px solid rgba(25,26,32,0.1)', background: '#fff', boxShadow: '0 18px 42px rgba(25,26,32,0.14)' }}>
          {options.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === value}
              onClick={(event) => { event.currentTarget.focus(); onChange(key); setOpen(false) }}
              style={{ ...text, display: 'block', width: '100%', textAlign: 'left', whiteSpace: 'nowrap', padding: '11px 12px', border: 'none', borderRadius: 4, background: key === value ? 'rgba(255,102,37,0.1)' : 'transparent', color: key === value ? 'rgb(255,102,37)' : text.color, fontWeight: key === value ? 600 : 400 }}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// 1 … 4 5 6 … 235
function pageList(current, last) {
  const pages = [...new Set([1, current - 1, current, current + 1, last])].filter((n) => n >= 1 && n <= last).sort((a, b) => a - b)
  return pages.flatMap((n, i) => (i && n - pages[i - 1] > 1 ? [`gap-${n}`, n] : [n]))
}

function Pagination({ current, last, onPage, t }) {
  const button = (active, disabled) => ({ minWidth: 40, height: 40, padding: '0 8px', borderRadius: 4, border: `1px solid ${active ? 'rgb(25,26,32)' : 'rgba(25,26,32,0.12)'}`, background: active ? 'rgb(25,26,32)' : '#fff', color: active ? '#fff' : 'rgb(25,26,32)', opacity: disabled ? 0.35 : 1, fontFamily: '"Lexend", sans-serif', fontSize: 14, cursor: disabled ? 'default' : 'pointer' })
  return (
    <nav aria-label={t.pages} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 24 }}>
      <button type="button" aria-label={t.prevPage} disabled={current <= 1} onClick={() => onPage(current - 1)} style={button(false, current <= 1)}>‹</button>
      {pageList(current, last).map((item) => (typeof item === 'number' ? (
        <button key={item} type="button" aria-current={item === current ? 'page' : undefined} onClick={() => onPage(item)} style={button(item === current, false)}>{item}</button>
      ) : (
        <span key={item} style={{ color: 'rgba(25,26,32,0.45)' }}>…</span>
      )))}
      <button type="button" aria-label={t.nextPage} disabled={current >= last} onClick={() => onPage(current + 1)} style={button(false, current >= last)}>›</button>
    </nav>
  )
}

function PagerCompact({ current, last, onPage, t }) {
  const arrow = (disabled) => ({ width: 32, height: 32, borderRadius: 4, border: '1px solid rgba(25,26,32,0.12)', background: '#fff', color: 'rgb(25,26,32)', opacity: disabled ? 0.35 : 1, fontSize: 16, lineHeight: 1, cursor: disabled ? 'default' : 'pointer', padding: 0 })
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <button type="button" aria-label={t.prevPage} disabled={current <= 1} onClick={() => onPage(current - 1)} style={arrow(current <= 1)}>‹</button>
      <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.72)', whiteSpace: 'nowrap' }}>{t.pageOf(current, last)}</span>
      <button type="button" aria-label={t.nextPage} disabled={current >= last} onClick={() => onPage(current + 1)} style={arrow(current >= last)}>›</button>
    </span>
  )
}

function buildListingPreviewBadges(property, lang) {
  return [
    ['rooms', formatRooms(property, lang)],
    ['area', property.areaLabel],
    ['district', property.district || property.postcode],
  ].filter(([, text]) => text)
}

function findMatchingLocationOption(query, options = [], fallbackOptions = []) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null

  return [...options, ...fallbackOptions].find((item) => {
    const label = String(item?.label || '').toLowerCase()
    const id = String(item?.id || '').toLowerCase()
    return label === normalized || label.includes(normalized) || id === normalized
  }) || null
}

function SearchWorkspaceCard({ children, style, className }) {
  return (
    <section
      className={className}
      style={{
        padding: 24,
        borderRadius: 16,
        backgroundColor: 'white',
        border: '1px solid rgba(25,26,32,0.08)',
        boxShadow: '0 1px 0 rgba(25,26,32,0.04)',
        ...style,
      }}
    >
      {children}
    </section>
  )
}

// Rooms and budget in the search bar: a button in the site's style with its own list.
function FilterMenu({ label, value, options }) {
  const [open, setOpen] = useState(false)
  const text = { fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgb(25,26,32)', cursor: 'pointer' }

  return (
    <div className="sm-menu" style={{ position: 'relative', flexShrink: 0 }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}>
      <button type="button" aria-haspopup="true" aria-expanded={open}
        // Safari does not focus buttons on click, and without focus the menu could not close on blur
        onClick={(event) => { event.currentTarget.focus(); setOpen((current) => !current) }}
        style={{ ...text, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, width: '100%', height: 56, padding: '0 14px', borderRadius: 4, border: value ? '1px solid rgb(25,26,32)' : '1px solid rgba(25,26,32,0.12)', background: '#fff', fontWeight: value ? 600 : 400, whiteSpace: 'nowrap' }}>
        {value || label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d={open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} /></svg>
      </button>
      {open ? (
        <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 20, minWidth: '100%', padding: 6, borderRadius: 8, border: '1px solid rgba(25,26,32,0.1)', background: '#fff', boxShadow: '0 18px 42px rgba(25,26,32,0.14)' }}>
          {options.map((option) => (
            <button key={option.label} type="button" aria-pressed={option.active}
              onClick={(event) => { event.currentTarget.focus(); option.onSelect(); setOpen(false) }}
              style={{ ...text, display: 'block', width: '100%', textAlign: 'left', whiteSpace: 'nowrap', padding: '11px 12px', border: 'none', borderRadius: 4, background: option.active ? 'rgba(255,102,37,0.1)' : 'transparent', color: option.active ? 'rgb(255,102,37)' : text.color, fontWeight: option.active ? 600 : 400 }}>
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function FilterChip({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: active ? '1px solid rgb(25,26,32)' : '1px solid rgba(25,26,32,0.12)',
        borderRadius: 4,
        padding: '10px 16px',
        backgroundColor: active ? 'rgb(25,26,32)' : 'white',
        color: active ? 'rgb(245,245,245)' : 'rgb(25,26,32)',
        fontFamily: '"Lexend", sans-serif',
        fontSize: 13,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}

function normalizePropertyForApplication(property) {
  return {
    id: property.id,
    title: property.title,
    price: property.price,
    address: property.address,
    source: property.source,
    url: property.url,
    externalId: property.externalId || property.id,
  }
}

// A folded map with an eye on it: show or hide the map.
function SavedSearchCard({ item, active, onApply, onDelete, t }) {
  return (
    <article
      style={{
        padding: 16,
        borderRadius: 12,
        border: active ? '1px solid rgb(25,26,32)' : '1px solid rgba(25,26,32,0.08)',
        backgroundColor: active ? 'rgba(25,26,32,0.04)' : 'rgb(248,246,241)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 700, color: 'rgb(25,26,32)' }}>
            {item.name}
          </p>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.58)', marginTop: 4, lineHeight: 1.5 }}>
            {item.summary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          style={{
            border: 'none',
            background: 'transparent',
            color: 'rgba(25,26,32,0.5)',
            cursor: 'pointer',
            fontFamily: '"Lexend", sans-serif',
            fontSize: 18,
            lineHeight: 1,
          }}
          aria-label={t.deleteSaved}
        >
          ×
        </button>
      </div>

      <button
        type="button"
        onClick={() => onApply(item)}
        style={{
          border: 'none',
          borderRadius: 4,
          padding: '12px 22px',
          backgroundColor: active ? 'rgb(25,26,32)' : 'white',
          color: active ? 'rgb(245,245,245)' : 'rgb(25,26,32)',
          fontFamily: '"Lexend", sans-serif',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {active ? t.currentSearch : t.loadSearch}
      </button>
    </article>
  )
}

function ListingCard({
  property,
  onApply,
  onFavorite,
  isFavorite,
  favoriteBusy,
  onPreview,
  compact = false,
  lang,
  t,
  active = false,
}) {
  const badges = buildListingPreviewBadges(property, lang)

  return (
    <article
      className="sm-card"
      onMouseEnter={() => onPreview(property)}
      style={{
        display: 'flex',
        flexDirection: compact ? 'row' : 'column',
        gap: compact ? 16 : 0,
        flexShrink: 0,
        minHeight: compact ? 150 : 0,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: 'white',
        border: active ? '1px solid rgba(255,102,37,0.55)' : '1px solid rgba(25,26,32,0.08)',
        boxShadow: active ? '0 0 0 3px rgba(255,102,37,0.10)' : 'none',
        transition: 'box-shadow 160ms ease, border-color 160ms ease',
      }}
    >
      <div
        className="sm-cardimg"
        style={{
          position: 'relative',
          minWidth: compact ? 200 : 'auto',
          width: compact ? 200 : '100%',
          flexShrink: 0,
          aspectRatio: compact ? 'auto' : '1.6 / 1',
          minHeight: compact ? 170 : 220,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #f7f2e8 0%, #efe7d8 100%)',
        }}
      >
        {property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={property.title}
            style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #f7f2e8 0%, #efe7d8 100%)' }} />
        )}
        {property.exclusive ? <ExclusiveBadge de={lang === 'de'} style={compact ? { top: 8, left: 8 } : null} />
          : property.featured ? <FeaturedBadge de={lang === 'de'} /> : null}
      </div>

      <div className="sm-cardbody" style={{ padding: compact ? '16px 16px 16px 0' : 20, display: 'flex', flexDirection: 'column', gap: compact ? 10 : 12, flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ fontFamily: '"Lexend", sans-serif', fontSize: compact ? 17 : 18, fontWeight: 600, lineHeight: 1.2, color: 'rgb(25,26,32)', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden' }} title={property.title}>
              {property.title}
            </h3>
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.54)', marginTop: 8 }}>
              {property.address || t.locationOnRequest}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onFavorite(property)}
            disabled={favoriteBusy}
            style={{
              width: 40,
              height: 40,
              borderRadius: 4,
              border: 'none',
              backgroundColor: 'rgba(248,246,241,1)',
              color: isFavorite ? 'rgb(255,102,37)' : 'rgb(25,26,32)',
              fontSize: 18,
              cursor: favoriteBusy ? 'default' : 'pointer',
              flexShrink: 0,
            }}
            aria-label={isFavorite ? t.favRemove : t.favAdd}
          >
            {isFavorite ? '★' : '☆'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {publishedAt(property.published, property.seenAt)
            ? <OnlineTimer since={publishedAt(property.published, property.seenAt)} lang={lang} />
            : <Pill icon="time">{formatPublished(property.published, lang) || t.recently}</Pill>}
          {badges.map(([icon, text]) => <Pill key={icon} icon={icon}>{text}</Pill>)}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: compact ? 20 : 22, fontWeight: 700, color: 'rgb(25,26,32)', whiteSpace: 'nowrap' }}>
              {property.priceLabel || t.priceOnRequest}
            </p>
            {property.source === 'agency' && property.realtorLogo ? (
              <img src={property.realtorLogo} alt={property.realtorName} title={property.realtorName} style={{ maxWidth: 110, height: 32, objectFit: 'contain', objectPosition: 'right', minWidth: 0 }} />
            ) : property.source === 'agency' && property.realtorName ? (
              <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, fontWeight: 600, color: 'rgba(25,26,32,0.54)', textAlign: 'right', minWidth: 0 }}>{property.realtorName}</span>
            ) : null}
          </div>
          <div className="sm-cardactions" style={{ display: 'flex', gap: 10 }}>
            <a className="btn-shine on-light"
              href={buildListingDetailHref(lang, property)}
              style={{
                flex: 1,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                textDecoration: 'none',
                borderRadius: 4,
                padding: '12px 14px',
                border: '1px solid rgba(25,26,32,0.12)',
                backgroundColor: 'white',
                color: 'rgb(25,26,32)',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {t.details}
            </a>
            <button className="btn-shine"
              type="button"
              onClick={() => onApply(property)}
              style={{
                flex: 1,
                whiteSpace: 'nowrap',
                border: 'none',
                borderRadius: 4,
                padding: '12px 14px',
                backgroundColor: 'rgb(255,102,37)',
                color: '#fff',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {t.apply}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function SearchMain() {
  const location = useLocation()
  const navigate = useNavigate()
  const lang = readLang(location.pathname)
  const t = getCopy(lang)
  const BEDROOM_OPTIONS = getBedroomOptions(t)
  const PRICE_OPTIONS = getPriceOptions(t)
  const query = new URLSearchParams(location.search)

  const [gateOpen, setGateOpen] = useState(false)
  // Matches the breakpoint where the two columns stack; the map then sits above the list, collapsed.
  const [mapFull, setMapFull] = useState(false)
  const [mapPassed, setMapPassed] = useState(false)
  const mapBoxRef = useRef(null)

  // once the map has scrolled away, a button brings it back
  useEffect(() => {
    const box = mapBoxRef.current
    if (!box) return undefined
    const observer = new IntersectionObserver(([entry]) => setMapPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!mapFull) return undefined
    const onKey = (event) => { if (event.key === 'Escape') setMapFull(false) }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', onKey) }
  }, [mapFull])

  const [guestHref, setGuestHref] = useState(`/${lang}/search`)
  const [uiNotice, setUiNotice] = useState('')
  const [favoriteBusyId, setFavoriteBusyId] = useState('')
  const [locationQuery, setLocationQuery] = useState('')
  const [activeSavedSearchId, setActiveSavedSearchId] = useState('')
  const [profileSeeded, setProfileSeeded] = useState(false)
  const [filters, setFilters] = useState(() => ({
    text: query.get('q') || '',
    geocodes: query.get('geocodes') ? query.get('geocodes').split(',').filter(Boolean) : [...DEFAULT_GEOCODES],
    roomsMin: query.get('roomsMin') || '',
    roomsMax: query.get('roomsMax') || '',
    priceMin: query.get('priceMin') ? Number(query.get('priceMin')) : null,
    priceMax: query.get('priceMax') ? Number(query.get('priceMax')) : null,
    priceLabel: '',
    page: 1,
  }))

  const { items: locationSuggestions, seeds: locationSeeds, loading: locationsLoading } = useIs24Locations(locationQuery)
  const { listings, mapListings, selectedLocations, center, totalResults, numberOfPages, pageNumber, loading, error } = useIs24Search(filters)
  const goToPage = (page) => {
    setFilters((current) => ({ ...current, page }))
    setSelectedListing(null)
    document.querySelector('.sm-results')?.scrollIntoView({ behavior: 'smooth' })
  }
  const { isFavorite, toggleFavorite, isAuthenticated } = useFavorites()
  const { createDraftApplication, applicationCount, draftCount } = useApplications()
  const { profile, completionPercent, loading: profileLoading } = useProfile()
  const { savedSearches, saveSearch, deleteSearch } = useSavedSearches()
  const [selectedListing, setSelectedListing] = useState(null)
  const [geocodedPoints, setGeocodedPoints] = useState({})

  useEffect(() => {
    if (profileLoading || profileSeeded) return

    const hasManualFilters = filters.text || filters.priceMin || filters.priceMax
    if (hasManualFilters) {
      setProfileSeeded(true)
      return
    }

    const homeCity = !profile.currentCountry || profile.currentCountry === 'DE' ? profile.currentCity : ''
    const nextText = [homeCity, profile.preferredDistricts]
      .filter(Boolean)
      .join(', ')
      .trim()

    setFilters((current) => ({
      ...current,
      text: nextText || current.text,
      priceMax: profile.maxBudget ? Number(profile.maxBudget) : current.priceMax,
      priceLabel: profile.maxBudget ? t.upTo(Number(profile.maxBudget)) : current.priceLabel,
      page: 1,
    }))
    setLocationQuery(nextText || '')
    setProfileSeeded(true)
  }, [filters.priceMax, filters.priceMin, filters.text, profile, profileLoading, profileSeeded])

  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN) return undefined

    const candidates = listings
      .filter((listing) => !Number.isFinite(listing.lat) || !Number.isFinite(listing.lon))
      .filter((listing) => !mapListings.some((point) => String(point.id) === String(listing.id) && Number.isFinite(point.lat) && Number.isFinite(point.lon)))
      .filter((listing) => listing.address)
      .filter((listing) => !geocodedPoints[listing.id])
      .slice(0, 12)

    if (!candidates.length) return undefined

    let cancelled = false

    async function geocodeMissingListings() {
      const nextEntries = await Promise.all(
        candidates.map(async (listing) => {
          if (geocodedPoints[listing.id]) {
            return [listing.id, geocodedPoints[listing.id]]
          }

          try {
            const params = new URLSearchParams({
              access_token: MAPBOX_ACCESS_TOKEN,
              limit: '1',
              language: 'de,en',
              country: 'de',
              autocomplete: 'false',
            })

            const response = await fetch(
              `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(listing.address)}.json?${params.toString()}`,
            )

            if (!response.ok) return null
            const payload = await response.json()
            const feature = payload?.features?.[0]
            const lon = feature?.center?.[0]
            const lat = feature?.center?.[1]
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null

            return [listing.id, { lat, lon }]
          } catch {
            return null
          }
        }),
      )

      if (cancelled) return

      const resolved = Object.fromEntries(nextEntries.filter(Boolean))
      if (Object.keys(resolved).length) {
        setGeocodedPoints((current) => ({ ...current, ...resolved }))
      }
    }

    geocodeMissingListings()
    return () => {
      cancelled = true
    }
  }, [geocodedPoints, listings, mapListings])

  const providerMapPoints = useMemo(() => (
    new Map(
      mapListings
        .filter((listing) => Number.isFinite(listing.lat) && Number.isFinite(listing.lon))
        .map((listing) => [String(listing.id), { lat: listing.lat, lon: listing.lon }]),
    )
  ), [mapListings])

  const enrichedListings = useMemo(
    () => listings.map((listing) => (
      providerMapPoints.get(String(listing.id))
        ? { ...listing, ...providerMapPoints.get(String(listing.id)) }
        : geocodedPoints[listing.id]
          ? { ...listing, ...geocodedPoints[listing.id] }
          : listing
    )),
    [geocodedPoints, listings, providerMapPoints],
  )

  const enrichedMapListings = useMemo(() => {
    const merged = new Map()

    mapListings.forEach((listing) => {
      if (!Number.isFinite(listing.lat) || !Number.isFinite(listing.lon)) return
      merged.set(String(listing.id), listing)
    })

    enrichedListings.forEach((listing) => {
      if (!Number.isFinite(listing.lat) || !Number.isFinite(listing.lon)) return
      merged.set(String(listing.id), listing)
    })

    return Array.from(merged.values())
  }, [enrichedListings, mapListings])

  const activeListing = useMemo(() => {
    const targetId = selectedListing?.id || listings[0]?.id
    if (!targetId) return null
    return enrichedListings.find((listing) => String(listing.id) === String(targetId)) || null
  }, [enrichedListings, listings, selectedListing])

  const summary = useMemo(() => {
    const districts = new Set(enrichedListings.map((property) => property.district).filter(Boolean)).size
    return {
      results: totalResults || enrichedListings.length,
      mapped: enrichedMapListings.length,
      areas: districts || selectedLocations.length || locationSeeds.length,
    }
  }, [enrichedListings, enrichedMapListings.length, locationSeeds.length, selectedLocations.length, totalResults])


  const workspaceHeading = useMemo(
    () => buildWorkspaceHeading(filters, selectedLocations, t),
    [filters, selectedLocations, t],
  )

  const shouldShowLocationSuggestions = locationQuery.trim().length > 0
  const visibleLocationChips = shouldShowLocationSuggestions
    ? locationSuggestions
    : selectedLocations

  function toggleLocation(locationOption) {
    setFilters((current) => {
      const geocodes = current.geocodes.includes(locationOption.id)
        ? current.geocodes.filter((id) => id !== locationOption.id)
        : [...current.geocodes, locationOption.id]

      return {
        ...current,
        geocodes,
        page: 1,
      }
    })
  }

  function setBedroom(option) {
    setFilters((current) => ({
      ...current,
      roomsMin: option.min,
      roomsMax: option.max,
      page: 1,
    }))
  }

  function setPrice(range) {
    setFilters((current) => ({
      ...current,
      priceMin: range.min,
      priceMax: range.max,
      priceLabel: range.label,
      page: 1,
    }))
  }

  function applyPrimarySearch() {
    const nextQuery = locationQuery.trim()
    const matchedLocation = findMatchingLocationOption(nextQuery, locationSuggestions, locationSeeds)

    setFilters((current) => ({
      ...current,
      text: nextQuery,
      geocodes: matchedLocation
        ? Array.from(new Set([...current.geocodes, matchedLocation.id]))
        : current.geocodes,
      page: 1,
    }))

    if (nextQuery || matchedLocation) {
      setUiNotice(matchedLocation ? t.nSearchUpdated(matchedLocation.label) : t.searchUpdated)
    }
  }

  function resetFilters() {
    setFilters({
      text: '',
      geocodes: [...DEFAULT_GEOCODES],
      roomsMin: '',
      roomsMax: '',
      priceMin: null,
      priceMax: null,
      priceLabel: '',
      page: 1,
    })
    setLocationQuery('')
    setSelectedListing(null)
    setActiveSavedSearchId('')
  }

  async function saveCurrentSearch() {
    const item = {
      name: buildSearchLabel(filters, selectedLocations, t),
      summary: buildSearchSummary(filters, selectedLocations, t),
      filters: sanitizeSavedSearchFilters(filters),
    }

    const result = await saveSearch({
      searchId: activeSavedSearchId || undefined,
      name: item.name,
      summary: item.summary,
      filters: item.filters,
    })

    if (!result.ok) {
      setUiNotice(result.error || t.errSave)
      return
    }

    if (result.item?.id) {
      setActiveSavedSearchId(result.item.id)
    }

    if (result.requiresAuth) {
      setGuestHref(`/${lang}/search`)
      setGateOpen(true)
      setUiNotice(t.guestSearch)
      return
    }

    setUiNotice(result.fallbackLocal ? t.serverSaveFailed : t.savedOk)
  }

  function applySavedSearch(item) {
    setFilters(sanitizeSavedSearchFilters(item.filters || {}))
    setSelectedListing(null)
    setActiveSavedSearchId(item.id)
    setUiNotice(t.loaded(item.name))
  }

  async function deleteSavedSearch(searchId) {
    const result = await deleteSearch(searchId)

    if (activeSavedSearchId === searchId) {
      setActiveSavedSearchId('')
    }

    if (!result.ok) {
      setUiNotice(result.error || t.errRemove)
      return
    }

    setUiNotice(result.fallbackLocal ? t.serverDeleteFailed : t.removedOk)
  }

  async function handleFavorite(property) {
    setFavoriteBusyId(String(property.id))
    const result = await toggleFavorite(property.id)
    setFavoriteBusyId('')

    if (!result.ok) {
      setUiNotice(result.error || t.errFav)
      return
    }

    if (result.requiresAuth) {
      setGuestHref(`/${lang}/search`)
      setGateOpen(true)
      setUiNotice(result.isFavorite ? t.guestFav : t.favRemoved)
      return
    }

    setUiNotice(result.isFavorite ? t.favSaved : t.favRemoved)
  }

  async function handleApply(property) {
    const result = await createDraftApplication({ property: normalizePropertyForApplication(property) })

    if (!result.ok) {
      setUiNotice(result.error || t.errDraft)
      return
    }

    if (result.requiresAuth) {
      setGuestHref(`/${lang}/search`)
      setGateOpen(true)
      setUiNotice(t.signInApply)
      return
    }

    setUiNotice(t.draftOk)
    setTimeout(() => navigate(`/${lang}/applications?application=${encodeURIComponent(result.id || '')}`), 500)
  }

  // the club offer sits in the list, after the first row of homes
  const featuredListings = enrichedListings.filter((item) => item.featured)
  const otherListings = enrichedListings.filter((item) => !item.featured)
  const card = (property) => (
    <ListingCard
      key={property.id}
      property={property}
      onApply={handleApply}
      onFavorite={handleFavorite}
      isFavorite={isFavorite(property.id)}
      favoriteBusy={favoriteBusyId === String(property.id)}
      onPreview={setSelectedListing}
      lang={lang}
      t={t}
      active={String(property.id) === String(activeListing?.id)}
    />
  )

  const promo = (
    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', padding: '18px 22px', borderRadius: 12, backgroundColor: 'rgba(255,102,37,0.07)', border: '1px solid rgba(255,102,37,0.18)' }}>
      {isAuthenticated ? (
        <>
          <div>
            <p style={{ margin: 0, fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 600, color: 'rgb(25,26,32)' }}>
              {t.yourProfile}: {completionPercent}%
            </p>
            <p style={{ margin: '4px 0 0', fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.64)' }}>
              {completionPercent >= 100 ? t.profileDone : t.profileTodo}
            </p>
          </div>
          {completionPercent < 100 ? (
            <Link to={`/${lang}/account`} className="btn-shine" style={{ display: 'inline-flex', alignItems: 'center', padding: '12px 22px', borderRadius: 4, backgroundColor: 'rgb(255,102,37)', color: '#fff', textDecoration: 'none', fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 600 }}>
              {t.completeProfile}
            </Link>
          ) : null}
        </>
      ) : (
        <>
          <div>
            <p style={{ margin: 0, fontFamily: '"Lexend", sans-serif', fontSize: 15, fontWeight: 600, color: 'rgb(25,26,32)' }}>
              {t.promoTitle}
            </p>
            <p style={{ margin: '4px 0 0', fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.64)' }}>
              {t.promoText}
            </p>
          </div>
          <Link to={`/${lang}/sign-up`} className="btn-shine" style={{ display: 'inline-flex', alignItems: 'center', padding: '12px 22px', borderRadius: 4, backgroundColor: 'rgb(255,102,37)', color: '#fff', textDecoration: 'none', fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 600 }}>
            {t.join}
          </Link>
        </>
      )}
    </div>
  )

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
        <style>{`
          @media (max-width: 1280px) {
            .sm-top, .sm-main { grid-template-columns: minmax(0, 1fr) !important; }
          }
          @media (max-width: 700px) {
            .sm-searchrow { flex-wrap: wrap; }
            .sm-searchinput { flex: 1 1 calc(100% - 132px) !important; }
            .sm-menu { order: 1; min-width: 0; flex: 1 1 calc(50% - 5px) !important; }
            .sm-menu > button { padding: 0 10px !important; font-size: 13px !important; gap: 4px !important; }
            .sm-results { padding: 16px !important; }
            .sm-card .sm-cardimg { aspect-ratio: 1.8 / 1 !important; min-height: 0 !important; }
            .sm-card .sm-cardbody { padding: 16px !important; gap: 10px !important; }
            .sm-card h3 { font-size: 17px !important; }
            .sm-cardactions { width: 100%; }
            .sm-cardactions > * { flex: 1; text-align: center; }
          }
        `}</style>
          <div className="sm-top" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  boxSizing: 'border-box',
                  padding: 16,
                  borderRadius: 12,
                  backgroundColor: 'white',
                  border: '1px solid rgba(25,26,32,0.08)',
                  boxShadow: '0 12px 28px rgba(25,26,32,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div className="sm-searchrow" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div
                    className="sm-searchinput"
                    style={{
                      flex: '1 1 0',
                      minWidth: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '0 12px',
                      height: 56,
                      borderRadius: 8,
                      border: '2px solid rgb(25,26,32)',
                      backgroundColor: '#fff',
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgb(255,102,37)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
                    <input
                      value={locationQuery}
                      onChange={(event) => setLocationQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          applyPrimarySearch()
                        }
                      }}
                      placeholder={t.placeholder}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        fontFamily: '"Lexend", sans-serif',
                        fontSize: 16,
                        fontWeight: 500,
                        color: 'rgb(25,26,32)',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <FilterMenu
                    label={t.rooms}
                    value={filters.roomsMin ? `${filters.roomsMin}+ ${t.rooms}` : ''}
                    options={BEDROOM_OPTIONS.map((option) => ({ label: option.label, active: filters.roomsMin === option.min && filters.roomsMax === option.max, onSelect: () => setBedroom(option) }))}
                  />
                  <FilterMenu
                    label={t.budget}
                    value={filters.priceMin != null || filters.priceMax != null ? filters.priceLabel || t.budget : ''}
                    options={PRICE_OPTIONS.map((option) => ({ label: option.label, active: filters.priceLabel === option.label || (!filters.priceLabel && option.label === t.anyBudget), onSelect: () => setPrice(option) }))}
                  />

                  <button className="btn-shine"
                    type="button"
                    onClick={applyPrimarySearch}
                    aria-label={t.searchNow}
                    title={t.searchNow}
                    style={{
                      height: 56,
                      width: 56,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      border: 'none',
                      borderRadius: 4,
                      padding: 0,
                      backgroundColor: 'rgb(255,102,37)',
                      color: '#fff',
                      fontFamily: '"Lexend", sans-serif',
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
                  </button>

                  <button className="btn-shine on-light"
                    type="button"
                    onClick={saveCurrentSearch}
                    aria-label={t.saveSearch}
                    title={t.saveSearch}
                    style={{
                      height: 56,
                      width: 56,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      border: '1px solid rgba(25,26,32,0.12)',
                      borderRadius: 4,
                      padding: 0,
                      backgroundColor: 'white',
                      color: 'rgb(25,26,32)',
                      fontFamily: '"Lexend", sans-serif',
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 3.5h11a1 1 0 011 1V21l-6.5-4-6.5 4V4.5a1 1 0 011-1z" /></svg>
                  </button>
                </div>

                {visibleLocationChips.length ? (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {visibleLocationChips.map((item) => (
                      <FilterChip key={item.id} active={filters.geocodes.includes(item.id)} onClick={() => toggleLocation(item)}>
                        {item.label}
                      </FilterChip>
                    ))}
                  </div>
                ) : null}

                {filters.text || filters.roomsMin || filters.priceMin != null || filters.priceMax != null ? (
                  <button type="button" onClick={resetFilters}
                    style={{ alignSelf: 'flex-start', border: 'none', padding: 0, background: 'none', color: 'rgba(25,26,32,0.62)', fontFamily: '"Lexend", sans-serif', fontSize: 13, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>
                    {t.reset}
                  </button>
                ) : null}
              </div>


            </div>
          </div>
        </div>

        <div className="sm-main" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
            {savedSearches.length ? (
              <SearchWorkspaceCard style={{ padding: 20 }}>
                <p style={{ margin: '0 0 12px', fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.62)' }}>
                  {t.savedTitle}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                  {savedSearches.map((item) => (
                    <SavedSearchCard
                      key={item.id}
                      item={item}
                      active={item.id === activeSavedSearchId}
                      onApply={applySavedSearch}
                      onDelete={deleteSavedSearch}
                      t={t}
                    />
                  ))}
                </div>
              </SearchWorkspaceCard>
            ) : null}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
              {/* the map comes first, across the full width; the homes follow below it */}
              <div ref={mapBoxRef} style={mapFull
                ? { position: 'fixed', inset: 0, zIndex: 1000, padding: 12, backgroundColor: '#fffdf8' }
                : { position: 'relative', scrollMarginTop: 16 }}>
                <Is24MapView
                  listings={enrichedMapListings}
                  center={center}
                  activeId={activeListing?.id}
                  onSelect={setSelectedListing}
                  onHover={setSelectedListing}
                  height={mapFull ? 'calc(100dvh - 24px)' : 'clamp(240px, 36vw, 460px)'}
                  fullscreen={mapFull}
                />
                <button
                  type="button"
                  onClick={() => setMapFull((full) => !full)}
                  aria-pressed={mapFull}
                  aria-label={mapFull ? t.closeMap : t.expandMap}
                  title={mapFull ? t.closeMap : t.expandMap}
                  style={{ position: 'absolute', top: mapFull ? 26 : 14, right: mapFull ? 26 : 14, zIndex: 3, width: 40, height: 40, display: 'grid', placeItems: 'center', padding: 0, border: '1px solid rgba(25,26,32,0.12)', borderRadius: 4, backgroundColor: '#fff', color: 'rgb(25,26,32)', boxShadow: '0 6px 18px rgba(25,26,32,0.12)', cursor: 'pointer' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={mapFull ? 'M6 6l12 12M18 6L6 18' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} />
                  </svg>
                </button>
              </div>

              <SearchWorkspaceCard className="sm-results" style={{ padding: 24, minHeight: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, alignSelf: 'start' }}>
                  <div style={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <h3 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 22, color: 'rgb(25,26,32)', margin: 0 }}>
                        {t.homes}
                      </h3>
                    <SortMenu
                      value={filters.sort || 'newest'}
                      onChange={(sort) => setFilters((current) => ({ ...current, sort, page: 1 }))}
                      t={t}
                    />
                    </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                        <p style={{ margin: 0, fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.6)' }}>
                          {t.found(summary.results, summary.mapped)}
                        </p>
                        {!loading && !error && numberOfPages > 1 ? (
                          <PagerCompact current={pageNumber} last={numberOfPages} t={t} onPage={goToPage} />
                        ) : null}
                      </div>
                    {uiNotice ? (
                      <div
                        style={{
                          maxWidth: 420,
                          marginTop: 12,
                          padding: '12px 14px',
                          borderRadius: 8,
                          backgroundColor: 'rgb(248,246,241)',
                          color: 'rgb(25,26,32)',
                          fontFamily: '"Lexend", sans-serif',
                          fontSize: 13,
                        }}
                      >
                        {uiNotice}
                      </div>
                    ) : null}
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap: 20,
                    alignItems: 'stretch',
                  }}>
                    {loading ? (
                      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.54)', padding: '20px 0' }}>
                        {t.loading}
                      </p>
                    ) : error ? (
                      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.54)', padding: '20px 0' }}>
                        {t.error}
                      </p>
                    ) : listings.length === 0 ? (
                      <div style={{ borderRadius: 12, padding: 20, backgroundColor: 'rgb(248,246,241)', fontFamily: '"Lexend", sans-serif', color: 'rgba(25,26,32,0.62)', lineHeight: 1.65 }}>
                        {t.empty}
                      </div>
                    ) : (
                      <>
                        {featuredListings.length ? (
                          // the selected ones get a row of their own, so no empty column is left beside them
                          <div style={{ gridColumn: '1 / -1', containerType: 'inline-size' }}>
                            {/* up to three in one row, more in rows of three or two; one per row when narrow */}
                            <style>{`.sm-featured { display: grid; grid-template-columns: repeat(${featuredListings.length <= 3 ? featuredListings.length : featuredListings.length % 3 ? 2 : 3}, minmax(0, 1fr)); gap: 20px; } @container (max-width: 719px) { .sm-featured { grid-template-columns: minmax(0, 1fr); } }`}</style>
                            <div className="sm-featured">{featuredListings.map(card)}</div>
                          </div>
                        ) : null}
                        {otherListings.map((property, index) => (
                          <React.Fragment key={property.id}>
                            {index === (featuredListings.length ? 0 : Math.min(3, otherListings.length - 1)) ? promo : null}
                            {card(property)}
                          </React.Fragment>
                        ))}
                        {otherListings.length ? null : promo}
                      </>
                    )}
                  </div>

                  {!loading && !error && numberOfPages > 1 ? (
                    <Pagination
                      current={pageNumber}
                      last={numberOfPages}
                      t={t}
                      onPage={goToPage}
                    />
                  ) : null}
                </div>
              </SearchWorkspaceCard>

            </div>
          </div>
        </div>
      </div>

      {mapPassed && !mapFull ? (
        <button
          type="button"
          onClick={() => mapBoxRef.current?.scrollIntoView({ behavior: 'smooth' })}
          style={{ position: 'fixed', left: '50%', bottom: 20, transform: 'translateX(-50%)', zIndex: 900, display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', border: 'none', borderRadius: 4, backgroundColor: 'rgb(25,26,32)', color: '#fff', fontFamily: '"Lexend", sans-serif', fontSize: 14, fontWeight: 600, boxShadow: '0 10px 28px rgba(25,26,32,0.28)', cursor: 'pointer' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" /></svg>
          {t.map}
        </button>
      ) : null}

      {gateOpen ? (
        <AuthGateModal guestHref={guestHref} onClose={() => setGateOpen(false)} />
      ) : null}
    </>
  )
}
