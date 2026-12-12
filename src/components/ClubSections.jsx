import React from 'react'
import { langHref } from '../lib/langHref.js'
import { useLocation } from 'react-router-dom'

// Club content blocks that had no counterpart in the Framer template.
// Typography reuses the Framer presets so headings and copy match the rest of the page.

const ORANGE_VAR = "var(--token-5c28b080-63a4-416d-b638-2f3867ab529e, rgb(255, 102, 37))"
const INK = 'rgb(25,26,32)'
const BORDER = '1px solid rgba(25,26,32,0.08)'

const section = { width: '100%', padding: 'clamp(48px, 6vw, 72px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }
const inner = { maxWidth: 1200, margin: '0 auto' }

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

const COPY = {
  en: {
    cmpTitle: 'On your own.',
    cmpAccent: 'Or in the club.',
    cmpText: 'Portals collect ads. The club does the work.',
    task: 'Task', alone: 'On your own', inClub: 'In the club',
    comparison: [
      ['Find agencies and listings', 'Several portals and agency sites, different in every city', 'Partner agencies and portal listings in one place'],
      ['Write in the local language', 'You need the language or a translator', "The AI writes each letter in the agency's language"],
      ['Collect the right documents', 'Unclear what is needed, and it differs per agency', 'A complete pack, checked by us, ready for every agency'],
      ['Apply', 'About an hour per flat', 'Minutes, automatically, for every matching flat'],
      ['Follow the conversation', 'E-mail, portal messengers, phone', 'One inbox with statuses'],
      ['See a flat before the crowd', 'Only what is already on the portals', 'Partner exclusives before they go public'],
    ],
    memTitle: 'Free for the first month.',
    memAccent: 'No success fee, ever.',
    memText: 'Your free month starts once your documents are verified, no card required. After that the club runs on a flat monthly membership that ends the day you sign a lease. We never take a cut of your rent or a fee for finding you a flat.',
    verify: 'Start verification',
    founding: 'Founding members',
    foundingText: 'The first 25 verified members lock in the founding price for as long as they stay.',
    rows: [
      ['Month 1', 'Free, starts after verification'],
      ['Then', 'Flat monthly membership, cancel any time'],
      ['Success fee', 'None. Nothing depends on signing'],
      ['Ends', 'Automatically when you sign a lease'],
    ],
    agencies: 'For agencies',
    agTitle: 'Pay only when a lease is signed.',
    agText: 'Portals charge you every month whether a flat rents or not. The club brings you verified tenants and shares only in the deals it actually closes. Viewings and contracts stay with you, as always.',
    partner: 'Become a partner agency',
    howPartner: 'How partnership works',
    points: [
      ['Listing', 'Free. Your flats stay on the portals too, we ask for no exclusivity.'],
      ['You pay', 'Only after a lease is signed with a candidate we brought, and only after the owner has paid your commission.'],
      ['You receive', 'Two or three verified candidates per flat with a complete document pack, not a hundred raw enquiries.'],
      ['Commitment', 'No contract, no minimum volume. Stop whenever you like.'],
    ],
  },
  de: {
    cmpTitle: 'Alleine.',
    cmpAccent: 'Oder im Club.',
    cmpText: 'Portale sammeln Anzeigen. Der Club macht die Arbeit.',
    task: 'Aufgabe', alone: 'Alleine', inClub: 'Im Club',
    comparison: [
      ['Agenturen und Inserate finden', 'Mehrere Portale und Agenturseiten, in jeder Stadt andere', 'Partneragenturen und Portalinserate an einem Ort'],
      ['In der Landessprache schreiben', 'Du brauchst die Sprache oder jemanden zum Übersetzen', 'Die KI schreibt jedes Anschreiben in der Sprache der Agentur'],
      ['Die richtigen Unterlagen sammeln', 'Unklar, was nötig ist, und jede Agentur will etwas anderes', 'Eine vollständige Mappe, von uns geprüft, bereit für jede Agentur'],
      ['Bewerben', 'Etwa eine Stunde pro Wohnung', 'Minuten, automatisch, für jede passende Wohnung'],
      ['Den Überblick behalten', 'E-Mail, Portal-Postfächer, Telefon', 'Ein Posteingang mit Status'],
      ['Eine Wohnung vor allen anderen sehen', 'Nur, was schon auf den Portalen steht', 'Partner-Exklusivangebote, bevor sie öffentlich sind'],
    ],
    memTitle: 'Erster Monat gratis.',
    memAccent: 'Nie eine Erfolgsprovision.',
    memText: 'Dein Gratismonat beginnt, sobald deine Unterlagen verifiziert sind, ohne Karte. Danach läuft der Club als monatliche Mitgliedschaft zum Festpreis, die an dem Tag endet, an dem du einen Mietvertrag unterschreibst. Wir nehmen nie einen Anteil an deiner Miete oder eine Gebühr dafür, dass wir dir eine Wohnung finden.',
    verify: 'Verifizierung starten',
    founding: 'Gründungsmitglieder',
    foundingText: 'Die ersten 25 verifizierten Mitglieder sichern sich den Gründungspreis, solange sie dabeibleiben.',
    rows: [
      ['Monat 1', 'Gratis, ab der Verifizierung'],
      ['Danach', 'Monatlicher Festpreis, jederzeit kündbar'],
      ['Erfolgsprovision', 'Keine. Nichts hängt am Vertrag'],
      ['Ende', 'Automatisch mit deinem Mietvertrag'],
    ],
    agencies: 'Für Agenturen',
    agTitle: 'Zahle erst, wenn ein Mietvertrag steht.',
    agText: 'Portale kassieren jeden Monat, ob eine Wohnung vermietet wird oder nicht. Der Club bringt dir verifizierte Mieter und verdient nur an Abschlüssen, die wirklich zustande kommen. Besichtigungen und Verträge bleiben wie immer bei dir.',
    partner: 'Partneragentur werden',
    howPartner: 'So läuft die Partnerschaft',
    points: [
      ['Inserieren', 'Kostenlos. Deine Wohnungen bleiben auch auf den Portalen, wir verlangen keine Exklusivität.'],
      ['Du zahlst', 'Erst, wenn ein Mietvertrag mit einem von uns vermittelten Bewerber unterschrieben ist und der Eigentümer deine Provision bezahlt hat.'],
      ['Du bekommst', 'Zwei oder drei verifizierte Bewerber pro Wohnung mit vollständiger Unterlagenmappe statt hundert ungeprüfter Anfragen.'],
      ['Bindung', 'Kein Vertrag, kein Mindestvolumen. Du kannst jederzeit aufhören.'],
    ],
  },
}

function Button({ href, children, light = false }) {
  return (
    <a
      href={href}
      className={light ? 'btn-shine on-light' : 'btn-shine'}
      style={{
        display: 'inline-block',
        padding: '12px 16px',
        borderRadius: 4,
        backgroundColor: light ? 'rgb(245,245,245)' : INK,
        color: light ? INK : 'rgb(245,245,245)',
        fontFamily: '"Lexend", sans-serif',
        fontSize: 14,
        fontWeight: 500,
        textDecoration: 'none',
      }}
    >
      {children}
    </a>
  )
}

function Comparison({ t }) {
  return (
    <section style={section}>
      <div style={inner}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center' }}>
            {t.cmpTitle} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.cmpAccent}</span>
          </h2>
          <p className="framer-text framer-styles-preset-14npl34" style={{ '--framer-text-alignment': 'center', marginTop: 16 }}>
            {t.cmpText}
          </p>
        </div>
        <div className="club-table" style={{ borderRadius: 16, border: BORDER, overflow: 'hidden', backgroundColor: '#fff' }}>
          <div className="club-row club-head" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1fr', backgroundColor: INK }}>
            {[t.task, t.alone, t.inClub].map((label) => (
              <p key={label} className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, padding: '14px 20px', color: 'rgb(245,245,245)' }}>{label}</p>
            ))}
          </div>
          {t.comparison.map(([task, alone, club], index) => (
            <div key={task} className="club-row" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1fr', borderTop: index ? BORDER : 'none' }}>
              <p className="framer-text framer-styles-preset-ia5eoh club-task" style={{ margin: 0, padding: '18px 20px', fontWeight: 600 }}>{task}</p>
              <p className="framer-text framer-styles-preset-ia5eoh club-cell" data-label={t.alone} style={{ margin: 0, padding: '18px 20px', color: 'rgba(25,26,32,0.62)' }}>{alone}</p>
              <p className="framer-text framer-styles-preset-ia5eoh club-cell club-cell-win" data-label={t.inClub} style={{ margin: 0, padding: '18px 20px', backgroundColor: 'rgb(255,248,244)' }}>{club}</p>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 809px) {
          .club-head { display: none !important; }
          .club-row { grid-template-columns: minmax(0, 1fr) !important; padding: 18px 18px 16px; gap: 10px; }
          .club-task { padding: 0 !important; font-size: 17px !important; }
          .club-cell { padding: 0 !important; background: transparent !important; }
          .club-cell::before {
            content: attr(data-label);
            display: block;
            margin-bottom: 4px;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: rgba(25,26,32,0.45);
          }
          .club-cell-win { padding: 12px 14px !important; background: rgb(255,248,244) !important; border-radius: 12px; }
          .club-cell-win::before { color: rgb(255,102,37); }
        }
      `}</style>
    </section>
  )
}

function Membership({ t }) {
  return (
    <section id="membership" style={{ ...section, backgroundColor: 'rgb(255,248,244)' }}>
      <div className="club-two" style={{ ...inner, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 48, alignItems: 'center' }}>
        <div>
          <h2 className="framer-text framer-styles-preset-utqn72">
            {t.memTitle} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.memAccent}</span>
          </h2>
          <p className="framer-text framer-styles-preset-14npl34" style={{ marginTop: 20 }}>
            {t.memText}
          </p>
          <div style={{ marginTop: 28 }}>
            <Button href={langHref('sign-up')}>{t.verify}</Button>
          </div>
        </div>
        <div style={{ borderRadius: 16, border: BORDER, backgroundColor: '#fff', padding: 28 }}>
          <p className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, color: 'rgb(255,102,37)' }}>{t.founding}</p>
          <p className="framer-text framer-styles-preset-14npl34" style={{ marginTop: 12, fontWeight: 500 }}>
            {t.foundingText}
          </p>
          {t.rows.map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderTop: BORDER, marginTop: 16, paddingTop: 16 }}>
              <span className="framer-text framer-styles-preset-ia5eoh" style={{ color: 'rgba(25,26,32,0.55)' }}>{label}</span>
              <span className="framer-text framer-styles-preset-ia5eoh" style={{ fontWeight: 600, textAlign: 'right' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media (max-width: 809px) { .club-two { grid-template-columns: minmax(0, 1fr) !important; } }`}</style>
    </section>
  )
}

function Agencies({ t }) {
  const light = { '--framer-text-color': 'rgb(245,245,245)' }
  return (
    <section id="agencies" style={{ ...section, backgroundColor: INK }}>
      <div className="club-two" style={{ ...inner, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 48, alignItems: 'start' }}>
        <div>
          <p className="framer-text framer-styles-preset-91ry8n" style={{ margin: '0 0 16px', color: 'rgb(255,102,37)' }}>{t.agencies}</p>
          <h2 className="framer-text framer-styles-preset-utqn72" style={light}>
            {t.agTitle}
          </h2>
          <p className="framer-text framer-styles-preset-14npl34" style={{ ...light, marginTop: 20, opacity: 0.78 }}>
            {t.agText}
          </p>
          <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Button href={langHref('agent-sign-up')} light>{t.partner}</Button>
            <Button href={langHref('for-agencies')}>{t.howPartner}</Button>
            <a href="mailto:hello@book.immo" className="framer-text framer-styles-preset-ia5eoh" style={{ ...light, alignSelf: 'center', textDecoration: 'underline', textUnderlineOffset: 4 }}>hello@book.immo</a>
          </div>
        </div>
        <div style={{ borderRadius: 16, border: '1px solid rgba(255,255,255,0.14)', padding: 28 }}>
          {t.points.map(([label, value], index) => (
            <div key={label} style={{ borderTop: index ? '1px solid rgba(255,255,255,0.12)' : 'none', paddingTop: index ? 18 : 0, marginTop: index ? 18 : 0 }}>
              <p className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, color: 'rgba(245,245,245,0.56)' }}>{label}</p>
              <p className="framer-text framer-styles-preset-ia5eoh" style={{ ...light, marginTop: 8 }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function ClubSections() {
  const { pathname } = useLocation()
  const t = readLang(pathname) === 'de' ? COPY.de : COPY.en
  return (
    <>
      <Comparison t={t} />
      <Membership t={t} />
      <Agencies t={t} />
    </>
  )
}
