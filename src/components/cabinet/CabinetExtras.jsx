// What the short cabinet pages show below their own content: how an application runs, and flats to look at.
import React from 'react'
import { useLocation } from 'react-router-dom'
import LiveListingFeed from '../listings/LiveListingFeed.jsx'

const CARD = { padding: 28, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.9)', border: '1px solid rgba(25,26,32,0.08)', boxShadow: '0 24px 60px rgba(25,26,32,0.06)' }
const FONT = '"Lexend", sans-serif'

const COPY = {
  en: {
    steps: 'How an application runs',
    items: [['Apply', 'Press Apply on a flat. A draft appears here, only you see it.'], ['Send to the club', 'Check your cover letter and documents, then send it.'], ['Your agent', 'An agent we approved gets your profile and documents.'], ['Viewing and answer', 'Each step shows up here: request, viewing, acceptance or rejection.']],
    eyebrow: 'For you', title: 'Flats to apply for', desc: 'The newest listings, chosen by the city and districts in your profile.', cta: 'Open search',
  },
  de: {
    steps: 'So läuft eine Bewerbung',
    items: [['Bewerben', 'Klicke bei einer Wohnung auf Bewerben. Hier entsteht ein Entwurf, den nur du siehst.'], ['An den Club senden', 'Prüfe Anschreiben und Unterlagen und sende die Bewerbung ab.'], ['Dein Agent', 'Ein von uns freigeschalteter Agent bekommt Profil und Unterlagen.'], ['Besichtigung und Antwort', 'Jeder Schritt erscheint hier: Anfrage, Besichtigung, Zusage oder Absage.']],
    eyebrow: 'Für dich', title: 'Wohnungen zum Bewerben', desc: 'Die neuesten Angebote, passend zu Stadt und Stadtteilen in deinem Profil.', cta: 'Suche öffnen',
  },
}

export default function CabinetExtras({ steps = false }) {
  const { pathname } = useLocation()
  const t = /^\/de(\/|$)/.test(pathname) ? COPY.de : COPY.en

  return (
    <>
      {steps ? (
        <section style={CARD}>
          <h2 style={{ margin: '0 0 16px', fontFamily: FONT, fontSize: 20, fontWeight: 600, color: 'rgb(25,26,32)' }}>{t.steps}</h2>
          <style>{`.cab-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; } @media (max-width: 1100px) { .cab-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); } } @media (max-width: 560px) { .cab-steps { grid-template-columns: minmax(0, 1fr); } }`}</style>
          <ol className="cab-steps" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {t.items.map(([title, text], index) => (
              <li key={title} style={{ padding: 16, borderRadius: 16, backgroundColor: 'rgb(248,246,241)', fontFamily: FONT }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: '50%', backgroundColor: 'rgba(255,102,37,0.14)', color: 'rgb(178,62,10)', fontSize: 13, fontWeight: 700 }}>{index + 1}</span>
                <p style={{ margin: '12px 0 6px', fontSize: 15, fontWeight: 600, color: 'rgb(25,26,32)' }}>{title}</p>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'rgba(25,26,32,0.66)' }}>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section style={CARD}>
        <LiveListingFeed eyebrow={t.eyebrow} title={t.title} description={t.desc} ctaLabel={t.cta} limit={6} compact useProfileSeed sourceMode="database-cache" />
      </section>
    </>
  )
}
