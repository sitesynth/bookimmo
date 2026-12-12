import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import CabinetLayout from './cabinet/CabinetLayout.jsx'
import CardArt from './CardArt.jsx'
import LiveListingFeed from './listings/LiveListingFeed.jsx'
import { useAuthUser } from '../hooks/useAuthUser.js'
import { useProfile } from '../hooks/useProfile.js'
import { useFavorites } from '../hooks/useFavorites.js'
import { useApplications } from '../hooks/useApplications.js'
import { useSavedSearches } from '../hooks/useSavedSearches.js'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

const COPY = {
  en: {
    welcome: (n) => `Welcome back, ${n}`,
    guestTitle: 'Your home search',
    subtitle: 'New homes, your favorites and your applications in one place.',
    there: 'there',
    eyebrow: 'Overview',
    heading: 'Find a home, apply in one click.',
    lead: 'Search live listings, save your favorites and send applications from one place. The more complete your profile, the better the matches.',
    openSearch: 'Open search',
    improve: 'Complete profile',
    readiness: 'Profile completeness',
    readinessText: 'Matching improves as soon as your city, preferred districts, budget and documents are filled in.',
    saved: 'Saved searches',
    savedHint: 'Kept in your account across sessions.',
    favorites: 'Favorites',
    favoritesHint: 'Shortlisted properties from search.',
    applications: 'Applications',
    drafts: (n) => `${n} draft${n === 1 ? '' : 's'} in progress.`,
    focus: 'Current focus',
    focusHint: 'Used to pre-fill your search location.',
    aTitle1: 'Refine your search',
    aBody1: 'Open the map, narrow down by budget and rooms, and move strong matches into your favorites.',
    aCta1: 'Go to search',
    aTitle2: 'Finish your profile',
    aBody2: 'A complete profile lets us apply on your behalf and tailor the listings you see.',
    aCta2: 'Open profile',
    aTitle3: 'Continue applications',
    aBody3: 'Track every application you have sent and pick up drafts where you left off.',
    aCta3: 'Open applications',
    feedEyebrow: 'Latest matches',
    feedTitle: 'New listings for you',
    feedDesc: 'The newest listings, filtered by the city in your profile when available.',
    feedCta: 'Open full search',
  },
  de: {
    welcome: (n) => `Willkommen zurück, ${n}`,
    guestTitle: 'Deine Wohnungssuche',
    subtitle: 'Neue Wohnungen, Favoriten und Bewerbungen an einem Ort.',
    there: 'du',
    eyebrow: 'Übersicht',
    heading: 'Wohnung finden, mit einem Klick bewerben.',
    lead: 'Durchsuche aktuelle Angebote, speichere Favoriten und sende Bewerbungen von einem Ort aus. Je vollständiger dein Profil, desto besser die Treffer.',
    openSearch: 'Suche öffnen',
    improve: 'Profil vervollständigen',
    readiness: 'Profil vollständig',
    readinessText: 'Die Treffer werden besser, sobald Stadt, Wunschviertel, Budget und Unterlagen ausgefüllt sind.',
    saved: 'Gespeicherte Suchen',
    savedHint: 'In deinem Konto gespeichert, auch für spätere Besuche.',
    favorites: 'Favoriten',
    favoritesHint: 'Vorgemerkte Wohnungen aus der Suche.',
    applications: 'Bewerbungen',
    drafts: (n) => `${n} ${n === 1 ? 'Entwurf' : 'Entwürfe'} in Arbeit.`,
    focus: 'Aktueller Fokus',
    focusHint: 'Wird als Ort für deine Suche vorbelegt.',
    aTitle1: 'Suche verfeinern',
    aBody1: 'Öffne die Karte, grenze nach Budget und Zimmern ein und merke gute Treffer als Favoriten vor.',
    aCta1: 'Zur Suche',
    aTitle2: 'Profil vervollständigen',
    aBody2: 'Mit einem vollständigen Profil können wir uns in deinem Namen bewerben und passendere Angebote zeigen.',
    aCta2: 'Profil öffnen',
    aTitle3: 'Bewerbungen fortsetzen',
    aBody3: 'Behalte alle gesendeten Bewerbungen im Blick und mach bei Entwürfen dort weiter, wo du aufgehört hast.',
    aCta3: 'Bewerbungen öffnen',
    feedEyebrow: 'Neueste Treffer',
    feedTitle: 'Neue Angebote für dich',
    feedDesc: 'Die neuesten Angebote, wenn möglich nach der Stadt aus deinem Profil gefiltert.',
    feedCta: 'Gesamte Suche öffnen',
  },
}

function StatCard({ label, value, accent = 'rgb(248,246,241)', hint }) {
  return (
    <div style={{
      padding: 22,
      borderRadius: 24,
      backgroundColor: accent,
      border: '1px solid rgba(25,26,32,0.08)',
    }}>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.52)' }}>
        {label}
      </p>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 34, fontWeight: 700, color: 'rgb(25,26,32)', marginTop: 8 }}>
        {value}
      </p>
      {hint ? (
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, lineHeight: 1.55, color: 'rgba(25,26,32,0.62)', marginTop: 10 }}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function ActionCard({ art, title, body, to, cta }) {
  return (
    <article style={{
      display: 'flex',
      flexDirection: 'column',
      padding: 24,
      borderRadius: 24,
      backgroundColor: 'white',
      border: '1px solid rgba(25,26,32,0.08)',
      boxShadow: '0 18px 48px rgba(25,26,32,0.06)',
    }}>
      <CardArt name={art} />
      <h3 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 22, color: 'rgb(25,26,32)' }}>
        {title}
      </h3>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.65, color: 'rgba(25,26,32,0.66)', marginTop: 12, marginBottom: 24 }}>
        {body}
      </p>
      <Link
        to={to}
        style={{
          display: 'inline-flex',
          marginTop: 'auto',
          alignSelf: 'flex-start',
          padding: '12px 22px',
          borderRadius: 4,
          textDecoration: 'none',
          backgroundColor: 'rgb(25,26,32)',
          color: 'rgb(245,245,245)',
          fontFamily: '"Lexend", sans-serif',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        {cta}
      </Link>
    </article>
  )
}

export default function DashboardHomeMain() {
  const location = useLocation()
  const lang = readLang(location.pathname)
  const { user, isAuthenticated } = useAuthUser()
  const { completionPercent, profile } = useProfile()
  const { favoriteCount } = useFavorites()
  const { applicationCount, draftCount } = useApplications()
  const { savedSearches = [] } = useSavedSearches()
  const t = COPY[lang] || COPY.en
  const firstName = profile?.firstName?.trim() || user?.email?.split('@')[0] || t.there

  return (
    <CabinetLayout
      title={isAuthenticated ? t.welcome(firstName) : t.guestTitle}
      subtitle={t.subtitle}
    >
      <section style={{
        padding: 28,
        borderRadius: 28,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(250,246,239,0.96) 100%)',
        border: '1px solid rgba(25,26,32,0.08)',
        boxShadow: '0 24px 60px rgba(25,26,32,0.08)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 20,
        alignItems: 'start',
      }}>
        <div>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(25,26,32,0.5)' }}>
            {t.eyebrow}
          </p>
          <h2 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 48, lineHeight: 1.02, color: 'rgb(25,26,32)', marginTop: 10 }}>
            {t.heading}
          </h2>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 16, lineHeight: 1.65, color: 'rgba(25,26,32,0.66)', marginTop: 14, maxWidth: 760 }}>
            {t.lead}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
            <Link
              to={`/${lang}/search`}
              style={{
                display: 'inline-flex',
                padding: '14px 22px',
                borderRadius: 4,
                textDecoration: 'none',
                backgroundColor: 'rgb(25,26,32)',
                color: 'rgb(245,245,245)',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {t.openSearch}
            </Link>
            <Link
              to={`/${lang}/account`}
              style={{
                display: 'inline-flex',
                padding: '14px 22px',
                borderRadius: 4,
                textDecoration: 'none',
                border: '1px solid rgba(25,26,32,0.12)',
                backgroundColor: 'white',
                color: 'rgb(25,26,32)',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {t.improve}
            </Link>
          </div>
        </div>

        <div style={{
          padding: 22,
          borderRadius: 24,
          backgroundColor: 'rgb(25,26,32)',
          color: 'rgb(245,245,245)',
        }}>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.7 }}>
            {t.readiness}
          </p>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 56, fontWeight: 700, marginTop: 10 }}>
            {completionPercent}%
          </p>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, lineHeight: 1.65, opacity: 0.82, marginTop: 10 }}>
            {t.readinessText}
          </p>
          <CardArt name="readiness" style={{ marginTop: 18, marginBottom: 0 }} />
        </div>
      </section>

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16,
      }}>
        <StatCard label={t.saved} value={String(savedSearches.length)} hint={t.savedHint} />
        <StatCard label={t.favorites} value={String(favoriteCount)} hint={t.favoritesHint} />
        <StatCard label={t.applications} value={String(applicationCount)} hint={t.drafts(draftCount)} />
        <StatCard label={t.focus} value={profile?.currentCity?.trim() || '–'} accent="rgb(244,239,231)" hint={t.focusHint} />
      </section>

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 16,
      }}>
        <ActionCard
          art="search"
          title={t.aTitle1}
          body={t.aBody1}
          to={`/${lang}/search`}
          cta={t.aCta1}
        />
        <ActionCard
          art="profile"
          title={t.aTitle2}
          body={t.aBody2}
          to={`/${lang}/account`}
          cta={t.aCta2}
        />
        <ActionCard
          art="applications"
          title={t.aTitle3}
          body={t.aBody3}
          to={`/${lang}/applications`}
          cta={t.aCta3}
        />
      </section>

      <section style={{
        padding: 28,
        borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.9)',
        border: '1px solid rgba(25,26,32,0.08)',
        boxShadow: '0 24px 60px rgba(25,26,32,0.06)',
      }}>
        <LiveListingFeed
          eyebrow={t.feedEyebrow}
          title={t.feedTitle}
          description={t.feedDesc}
          limit={3}
          compact
          useProfileSeed
          ctaLabel={t.feedCta}
          sourceMode="database-cache"
        />
      </section>
    </CabinetLayout>
  )
}
