import React from 'react'
import { langHref } from '../lib/langHref.js'
import { useLocation } from 'react-router-dom'
import AgencyArt from './AgencyArt.jsx'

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
    memTitle: 'First month free.',
    memAccent: 'No success fee.',
    memText: 'The month starts once your documents are verified. No card needed.',
    verify: 'Start verification',
    founding: 'Founding members',
    foundingText: 'The first 25 members keep the founding price for as long as they stay.',
    plan: [
      ['0 €', 'First month', 'Starts after verification.'],
      ['99 €', 'Then every month', 'Flat fee, cancel any time.'],
      ['0 €', 'Success fee', 'No cut of your rent, ever.'],
      ['It ends', 'When you sign a lease', 'By itself, nothing to cancel.'],
    ],
    agencies: 'For agencies and brokers',
    agTitle: 'Free to list.',
    agTag: 'Free listing',
    agAccent: 'Free leads.',
    agText: 'Put your flat on book.immo first, and members apply with a complete document pack.',
    partner: 'List a flat for free',
    howPartner: 'How partnership works',
    points: [
      ['List it here first', 'It is marked exclusive and shown on top.'],
      ['Members apply', 'Each with a complete document pack.'],
      ['You choose', 'Viewing and lease stay with you.'],
      ['Not let?', 'Put it on the portals as usual. No commitment.'],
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
    memAccent: 'Keine Erfolgsprovision.',
    memText: 'Der Monat beginnt, sobald deine Unterlagen geprüft sind. Ohne Karte.',
    verify: 'Verifizierung starten',
    founding: 'Gründungsmitglieder',
    foundingText: 'Die ersten 25 Mitglieder behalten den Gründungspreis, solange sie dabeibleiben.',
    plan: [
      ['0 €', 'Erster Monat', 'Ab der Verifizierung.'],
      ['99 €', 'Danach monatlich', 'Festpreis, jederzeit kündbar.'],
      ['0 €', 'Erfolgsprovision', 'Nie ein Anteil an deiner Miete.'],
      ['Schluss', 'Mit deinem Mietvertrag', 'Endet von selbst, keine Kündigung.'],
    ],
    agencies: 'Für Agenturen und Makler',
    agTitle: 'Inserat gratis.',
    agTag: 'Gratis inserieren',
    agAccent: 'Leads gratis.',
    agText: 'Stell deine Wohnung zuerst bei book.immo ein, und Mitglieder bewerben sich mit vollständiger Mappe.',
    partner: 'Kostenlos inserieren',
    howPartner: 'So läuft die Partnerschaft',
    points: [
      ['Zuerst hier inserieren', 'Mit Exklusiv-Zeichen ganz oben.'],
      ['Mitglieder bewerben sich', 'Jeweils mit vollständiger Mappe.'],
      ['Du wählst aus', 'Besichtigung und Mietvertrag bleiben bei dir.'],
      ['Nicht vermietet?', 'Dann wie gewohnt auf die Portale. Keine Bindung.'],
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
          .club-head { grid-template-columns: 1fr 1fr !important; background: rgb(248,246,241) !important; }
          .club-head p { padding: 12px 14px !important; font-size: 12px !important; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(25,26,32,0.55) !important; }
          .club-head p:first-child { display: none; }
          .club-head p:last-child { color: rgb(255,102,37) !important; background: rgb(255,248,244); }
          .club-row { grid-template-columns: 1fr 1fr !important; }
          .club-task { grid-column: 1 / -1; padding: 14px 14px 6px !important; font-size: 15px !important; line-height: 1.35 !important; }
          .club-cell { padding: 4px 14px 14px !important; font-size: 13.5px !important; line-height: 1.45 !important; }
          .club-cell-win { padding-top: 10px !important; margin: 0 8px 8px 0 !important; border-radius: 10px; }
        }
      `}</style>
    </section>
  )
}

function Membership({ t }) {
  return (
    <section id="membership" style={{ ...section, backgroundColor: 'rgb(255,248,244)' }}>
      <div className="club-mem" style={inner}>
        <div style={{ textAlign: 'center' }}>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center' }}>
            {t.memTitle} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.memAccent}</span>
          </h2>
          <p className="framer-text framer-styles-preset-14npl34" style={{ '--framer-text-alignment': 'center', marginTop: 16 }}>{t.memText}</p>
        </div>
        <ol className="club-mem-plan">
          {t.plan.map(([value, label, note]) => (
            <li key={label}>
              <strong>{value}</strong>
              <p className="framer-text framer-styles-preset-ia5eoh" style={{ fontWeight: 600 }}>{label}</p>
              <p className="framer-text framer-styles-preset-ia5eoh" style={{ color: 'rgba(25,26,32,0.62)' }}>{note}</p>
            </li>
          ))}
        </ol>
        <div className="club-mem-founding">
          <div>
            <p className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, color: 'rgb(255,102,37)' }}>{t.founding}</p>
            <p className="framer-text framer-styles-preset-14npl34" style={{ marginTop: 6 }}>{t.foundingText}</p>
          </div>
          <Button href={langHref('sign-up')}>{t.verify}</Button>
        </div>
      </div>
      <style>{`
        .club-mem-plan { list-style: none; margin: 36px 0 12px; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        .club-mem-plan li { background: #fff; border: ${BORDER}; border-radius: 16px; padding: 24px 20px; display: flex; flex-direction: column; gap: 6px; }
        .club-mem-plan strong { font: 600 clamp(28px, 3.2vw, 40px)/1.1 "Lexend", sans-serif; letter-spacing: -0.02em; color: rgb(255,102,37); margin-bottom: 10px; }
        .club-mem-plan p { margin: 0; }
        .club-mem-founding { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; background: #fff; border: ${BORDER}; border-radius: 16px; padding: 20px; }
        .club-mem-founding p { margin: 0; }
        @media (max-width: 900px) { .club-mem-plan { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 420px) { .club-mem-plan { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
    </section>
  )
}

function Agencies({ t }) {
  return (
    <section id="agencies" style={{ ...section, backgroundColor: '#fff' }}>
      <div className="club-ag" style={inner}>
        <div className="club-ag-top">
          <div>
            <p className="framer-text framer-styles-preset-91ry8n" style={{ margin: '0 0 16px', color: 'rgb(255,102,37)' }}>{t.agencies}</p>
            <h2 className="framer-text framer-styles-preset-utqn72">
              {t.agTitle}<br />
              <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.agAccent}</span>
            </h2>
            <p className="framer-text framer-styles-preset-14npl34" style={{ marginTop: 20, maxWidth: 460 }}>{t.agText}</p>
            <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Button href={langHref('agent-sign-up')}>{t.partner}</Button>
              <Button href={langHref('for-agencies')} light>{t.howPartner}</Button>
              <a href="mailto:hello@book.immo" className="framer-text framer-styles-preset-ia5eoh" style={{ alignSelf: 'center', textDecoration: 'underline', textUnderlineOffset: 4 }}>hello@book.immo</a>
            </div>
          </div>
          <AgencyArt name="onTop" label={t.agTag} style={{ maxWidth: 460, justifySelf: 'center' }} />
        </div>
        <ol className="club-ag-steps">
          {t.points.map(([label, value], index) => (
            <li key={label}>
              <span aria-hidden="true">{index + 1}</span>
              <p className="framer-text framer-styles-preset-ia5eoh" style={{ fontWeight: 600 }}>{label}</p>
              <p className="framer-text framer-styles-preset-ia5eoh" style={{ color: 'rgba(25,26,32,0.62)' }}>{value}</p>
            </li>
          ))}
        </ol>
      </div>
      <style>{`
        .club-ag { border-radius: 24px; background: rgb(255,248,244); padding: clamp(24px, 4vw, 48px); box-sizing: border-box; }
        .club-ag-top { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 40px; align-items: center; }
        .club-ag-steps { list-style: none; margin: 36px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        .club-ag-steps li { background: #fff; border: ${BORDER}; border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 6px; }
        .club-ag-steps li > span { width: 32px; height: 32px; margin-bottom: 6px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgb(255,102,37); color: #fff; font: 700 14px "Lexend", sans-serif; }
        .club-ag-steps p { margin: 0; }
        @media (max-width: 1000px) { .club-ag-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 809px) { .club-ag-top { grid-template-columns: minmax(0, 1fr); } }
        @media (max-width: 520px) { .club-ag-steps { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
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
