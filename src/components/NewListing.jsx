import React from 'react'
import { useLocation } from 'react-router-dom'
import LiveListingFeed from './listings/LiveListingFeed.jsx'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

const COPY = {
  en: {
    eyebrow: 'New Listing',
    title: 'Fresh properties for your next move.',
    description: 'Explore the latest homes and apartments available across Germany, with clear details and a direct path to every listing.',
    cta: 'Browse live search',
  },
  de: {
    eyebrow: 'Neue Inserate',
    title: 'Frische Angebote für deinen nächsten Umzug.',
    description: 'Entdecke die neuesten Häuser und Wohnungen in ganz Deutschland, mit klaren Details und direktem Weg zu jedem Inserat.',
    cta: 'Zur Wohnungssuche',
  },
}

export default function NewListing() {
  const { pathname } = useLocation()
  const t = readLang(pathname) === 'de' ? COPY.de : COPY.en
  return (
    <section
      className="framer-1bxsx5l"
      id="new-listing"
      style={{
        padding: 'clamp(48px, 6vw, 72px) 24px 48px',
        background: 'linear-gradient(180deg, rgba(255,253,248,0) 0%, rgba(245,241,234,0.72) 100%)',
      }}
    >
      <div style={{ maxWidth: 1320, margin: '0 auto' }}>
        <LiveListingFeed
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
          limit={24}
          carousel
          prioritizeDistinctAddresses
          compact
          ctaLabel={t.cta}
          sourceMode="database-cache"
        />
      </div>
    </section>
  )
}
