import React, { useEffect, useState } from 'react'
import { langHref } from '../lib/langHref.js'
import { useLocation } from 'react-router-dom'
import { useFramerAppear } from '../hooks/useFramerAppear.js'
import SvgSprites from '../components/SvgSprites.jsx'
import Section0 from '../components/Section0.jsx'
import ClubFooter from '../components/ClubFooter.jsx'
import CardArt from '../components/CardArt.jsx'
import AgencyArt from '../components/AgencyArt.jsx'
import Variant1 from '../components/Variant1.jsx'

// Partner page for agencies. Same Framer presets as the homepage so type and colours match.

const ORANGE_VAR = "var(--token-5c28b080-63a4-416d-b638-2f3867ab529e, rgb(255, 102, 37))"
const ORANGE = 'rgb(255,102,37)'
const INK = 'rgb(25,26,32)'
const SOFT = 'rgba(25,26,32,0.62)'
const BORDER = '1px solid rgba(25,26,32,0.08)'
const CREAM = 'rgb(255,248,244)'
const FONT = '"Lexend", sans-serif'
const STEP_ART = ['agreement', 'share', 'candidates', 'viewing', 'keys']
const thumb = { marginBottom: 18, borderRadius: 12, backgroundColor: 'rgb(244,239,231)' }

const section = { width: '100%', alignSelf: 'stretch', padding: 'clamp(48px, 6vw, 72px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }
const inner = { maxWidth: 1100, margin: '0 auto' }
const card = { borderRadius: 18, border: BORDER, backgroundColor: '#fff', padding: 'clamp(20px, 3vw, 28px)' }

const COPY = {
  en: {
    hero: {
      label: 'For agencies and brokers',
      title: 'Portals charge for every listing.', accent: 'With us listing is free.',
      text: 'Put a flat on book.immo first. It is marked exclusive and shown on top, and club members apply with a complete document pack. Listing and leads cost you nothing; a success fee applies only when a lease is signed.',
      chips: ['Free listing', 'Free leads', 'Exclusives on top'],
    },
    partner: 'List a flat for free',
    compare: {
      title: 'A portal charges for reach.', accent: 'We earn only when you let.',
      text: 'Give us a head start on a flat. If it is let through the club, you never pay a portal for it.',
      corner: 'Compare', portal: 'Listing portal',
      note: 'Portal figures are our estimate from public data, not an official price list.',
      rows: [
        ['Listing a flat', 'Paid: a subscription or a fee per listing', 'Free'],
        ['Leads', 'Included in what you pay', 'Free'],
        ['Top placement', 'A paid upgrade', 'Free for every exclusive'],
        ['What you get', 'Reach and a flood of unfiltered enquiries', 'Verified club members with a complete document pack'],
        ['Commitment', 'Usually a 12-month contract', 'None, stop whenever you like'],
        ['If the flat is let', 'You have paid for the listing anyway', 'It never needs a portal'],
        ['Success fee', 'None, you pay up front', 'Only on a signed lease, from your commission'],
      ],
    },
    steps: {
      label: 'How it works',
      title: 'Five steps,', accent: 'nothing up front.',
      items: [
        ['01', 'Register for free', 'As an agency or a self-employed broker. No sign-up fee, no subscription, no fixed term.'],
        ['02', 'Your flat goes to us first', 'Paste the exposé or upload the PDF in your workspace. We fill in the listing, you check it, add photos and publish.'],
        ['03', 'Marked exclusive, shown on top', 'Members see it first in search, on the map and in their alerts, and apply with a complete pack.'],
        ['04', 'Viewing and contract stay with you', 'You run them exactly as today. We keep the candidate informed and on time.'],
        ['05', 'Let? Then no portal is needed', 'If a lease comes from the club, the flat never reaches a portal. If not, list it there afterwards as usual.'],
      ],
      fairLabel: 'How we earn',
      fairText: 'Listing and leads cost nothing. When a club member signs a lease, we receive a success fee out of your commission. The tenant pays none of it.',
    },
    crm: {
      label: 'CRM integration',
      title: 'Your CRM stays.', accent: 'Your properties appear here by themselves.',
      text: 'Propstack, onOffice and FlowFact. We are connecting the first agencies now, free of charge.',
      items: [
        ['01', 'Connect once', 'Enter the access data of your CRM in your workspace. We help.'],
        ['02', 'Properties arrive', 'New properties and changes come in automatically.'],
        ['03', 'Applications go back', 'Applicants appear in your CRM, next to the property they want.'],
        ['04', 'Let means gone', 'A property you take off disappears from our site too.'],
      ],
      button: 'Register and connect your CRM',
    },
    pack: {
      label: 'A verified candidate',
      title: 'The pack you chase for a week,', accent: 'complete on day one.',
      text: 'Every member is checked by the club before applying anywhere. You get the full pack with the first message, shared with the candidate’s consent.',
      rows: [
        ['Identity', 'Passport or ID, residence status where relevant'],
        ['Income', 'Pay slips or contract, checked against the rent'],
        ['Credit', 'Schufa or an equivalent report from the home country'],
        ['Profile', 'Household, move-in date, pets, smoking, employer'],
        ['Letter', 'A short introduction in your language, written for this flat'],
        ['Viewing', 'Confirmed slots within the next days'],
      ],
    },
    faq: {
      title: 'Questions agencies ask',
      items: [
        ['What does it cost?', 'Listing, top placement and every lead are free. A success fee is due only when a club member signs a lease, out of your commission.'],
        ['What does exclusive mean?', 'The flat is on book.immo first. If it is not let through the club, you put it on the portals afterwards as usual.'],
        ['Can self-employed brokers join?', 'Yes. Agencies and self-employed brokers register the same way.'],
        ['Who runs the viewing and the contract?', 'You do, exactly as now. We prepare the candidate, confirm the slot and keep them on time.'],
        ['What about data protection?', 'Members consent to sharing their pack with the agency they apply to.'],
        ['How do we send you a flat?', 'In your workspace: paste the exposé text or a link, or upload the PDF. We read it into a listing, you check it, add photos and publish.'],
      ],
    },
    closing: {
      title: 'Give us one flat first.', accent: 'See who applies.',
      text: 'Listing costs nothing. If the club finds the tenant, you save the portal.',
    },
  },
  de: {
    hero: {
      label: 'Für Agenturen und Makler',
      title: 'Portale kosten pro Inserat.', accent: 'Bei uns ist das Inserat kostenlos.',
      text: 'Stellen Sie eine Wohnung zuerst bei book.immo ein. Sie steht mit Exklusiv-Zeichen ganz oben, Clubmitglieder bewerben sich mit vollständiger Mappe. Inserat und Leads kosten Sie nichts, eine Erfolgsvergütung fällt nur bei unterschriebenem Mietvertrag an.',
      chips: ['Kostenlos inserieren', 'Kostenlose Leads', 'Exklusiv ganz oben'],
    },
    partner: 'Kostenlos inserieren',
    compare: {
      title: 'Ein Portal kassiert für Reichweite.', accent: 'Wir verdienen nur, wenn Sie vermieten.',
      text: 'Geben Sie uns einen Vorsprung bei einer Wohnung. Wird sie über den Club vermietet, zahlen Sie für sie kein Portal.',
      corner: 'Vergleich', portal: 'Immobilienportal',
      note: 'Die Angaben zu Portalen sind unsere Schätzung auf Basis öffentlicher Daten, keine offizielle Preisliste.',
      rows: [
        ['Wohnung inserieren', 'Kostenpflichtig: Abonnement oder Gebühr pro Inserat', 'Kostenlos'],
        ['Leads', 'Im Preis enthalten', 'Kostenlos'],
        ['Platz ganz oben', 'Kostenpflichtiges Upgrade', 'Kostenlos für jede Exklusiv-Wohnung'],
        ['Was Sie erhalten', 'Reichweite und eine Flut ungefilterter Anfragen', 'Geprüfte Clubmitglieder mit vollständiger Mappe'],
        ['Bindung', 'Meist ein Vertrag über 12 Monate', 'Keine, Sie können jederzeit aufhören'],
        ['Wenn die Wohnung vermietet ist', 'Das Inserat ist trotzdem bezahlt', 'Sie braucht kein Portal mehr'],
        ['Erfolgsvergütung', 'Keine, Sie zahlen im Voraus', 'Nur bei unterschriebenem Mietvertrag, aus Ihrer Provision'],
      ],
    },
    steps: {
      label: 'So funktioniert es',
      title: 'Fünf Schritte,', accent: 'nichts im Voraus.',
      items: [
        ['01', 'Kostenlos registrieren', 'Als Agentur oder selbstständiger Makler. Keine Anmeldegebühr, kein Abonnement, keine Laufzeit.'],
        ['02', 'Die Wohnung zuerst bei uns', 'Fügen Sie das Exposé ein oder laden Sie das PDF hoch. Wir füllen das Inserat aus, Sie prüfen es, fügen Fotos hinzu und veröffentlichen.'],
        ['03', 'Exklusiv markiert, ganz oben', 'Mitglieder sehen sie zuerst in der Suche, auf der Karte und in ihren Alerts und bewerben sich mit vollständiger Mappe.'],
        ['04', 'Besichtigung und Vertrag bleiben bei Ihnen', 'Sie führen beides genau wie heute durch. Wir halten den Bewerber informiert und sorgen für Pünktlichkeit.'],
        ['05', 'Vermietet? Dann braucht es kein Portal', 'Kommt der Mietvertrag über den Club zustande, geht die Wohnung nie auf ein Portal. Sonst inserieren Sie sie danach wie gewohnt.'],
      ],
      fairLabel: 'Woran wir verdienen',
      fairText: 'Inserat und Leads kosten nichts. Unterschreibt ein Clubmitglied den Mietvertrag, erhalten wir eine Erfolgsvergütung aus Ihrer Provision. Der Mieter zahlt davon nichts.',
    },
    crm: {
      label: 'CRM-Anbindung',
      title: 'Ihr CRM bleibt.', accent: 'Ihre Objekte erscheinen hier von selbst.',
      text: 'Propstack, onOffice und FlowFact. Wir binden gerade die ersten Agenturen an, kostenlos.',
      items: [
        ['01', 'Einmal verbinden', 'Zugangsdaten Ihres CRM im Arbeitsbereich eintragen. Wir helfen dabei.'],
        ['02', 'Objekte kommen an', 'Neue Objekte und Änderungen kommen automatisch.'],
        ['03', 'Bewerbungen gehen zurück', 'Bewerber erscheinen in Ihrem CRM, beim gewünschten Objekt.'],
        ['04', 'Vermietet heißt weg', 'Was Sie herausnehmen, verschwindet auch von unserer Seite.'],
      ],
      button: 'Registrieren und CRM verbinden',
    },
    pack: {
      label: 'Ein geprüfter Bewerber',
      title: 'Unterlagen, denen Sie sonst eine Woche nachlaufen,', accent: 'vollständig am ersten Tag.',
      text: 'Jedes Mitglied wird vom Club geprüft, bevor es sich bewirbt. Sie erhalten die vollständige Mappe mit der ersten Nachricht, geteilt mit Einwilligung des Bewerbers.',
      rows: [
        ['Identität', 'Reisepass oder Ausweis, gegebenenfalls Aufenthaltsstatus'],
        ['Einkommen', 'Gehaltsabrechnungen oder Arbeitsvertrag, mit der Miete abgeglichen'],
        ['Bonität', 'Schufa oder eine vergleichbare Auskunft aus dem Herkunftsland'],
        ['Profil', 'Haushalt, Einzugsdatum, Haustiere, Rauchen, Arbeitgeber'],
        ['Anschreiben', 'Eine kurze Vorstellung in Ihrer Sprache, für diese Wohnung geschrieben'],
        ['Besichtigung', 'Bestätigte Termine in den nächsten Tagen'],
      ],
    },
    faq: {
      title: 'Fragen von Agenturen',
      items: [
        ['Was kostet es?', 'Inserat, Platz ganz oben und jeder Lead sind kostenlos. Eine Erfolgsvergütung fällt nur an, wenn ein Clubmitglied den Mietvertrag unterschreibt, aus Ihrer Provision.'],
        ['Was bedeutet exklusiv?', 'Die Wohnung steht zuerst bei book.immo. Wird sie nicht über den Club vermietet, inserieren Sie sie danach wie gewohnt auf den Portalen.'],
        ['Können auch selbstständige Makler mitmachen?', 'Ja. Agenturen und selbstständige Makler registrieren sich auf dieselbe Weise.'],
        ['Wer führt die Besichtigung durch und schließt den Vertrag?', 'Sie, genau wie bisher. Wir bereiten den Bewerber vor, bestätigen den Termin und sorgen für Pünktlichkeit.'],
        ['Wie steht es um den Datenschutz?', 'Mitglieder willigen ein, dass ihre Mappe an die Agentur weitergegeben wird, bei der sie sich bewerben.'],
        ['Wie schicken wir Ihnen eine Wohnung?', 'In Ihrem Arbeitsbereich: Exposé-Text oder Link einfügen oder das PDF hochladen. Wir machen daraus ein Inserat, Sie prüfen es, fügen Fotos hinzu und veröffentlichen.'],
      ],
    },
    closing: {
      title: 'Geben Sie uns zuerst eine Wohnung.', accent: 'Sehen Sie, wer sich bewirbt.',
      text: 'Das Inserat kostet nichts. Findet der Club den Mieter, sparen Sie sich das Portal.',
    },
  },
}

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

function Button({ href, children, tone = 'dark' }) {
  const palette = {
    orange: { bg: ORANGE, color: '#fff', shadow: '0 10px 24px rgba(255,102,37,0.28)' },
    dark: { bg: INK, color: 'rgb(245,245,245)', shadow: 'none' },
    light: { bg: 'rgb(245,245,245)', color: INK, shadow: 'none' },
  }[tone]
  return (
    <a
      href={href}
      className={tone === 'light' ? 'btn-shine on-light' : 'btn-shine'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        padding: '0 26px',
        borderRadius: 4,
        backgroundColor: palette.bg,
        color: palette.color,
        boxShadow: palette.shadow,
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: 600,
        textDecoration: 'none',
      }}
    >
      {children}
    </a>
  )
}

function Label({ children, center = false, color = ORANGE }) {
  return (
    <p className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, color, textAlign: center ? 'center' : 'left' }}>
      {children}
    </p>
  )
}

function Hero({ t }) {
  return (
    <section className="ag-hero" style={{ ...section, paddingTop: 'clamp(124px, 14vw, 156px)', paddingBottom: 'clamp(40px, 6vw, 64px)', textAlign: 'center' }}>
      <div style={{ ...inner, maxWidth: 820 }}>
        <Label center>{t.hero.label}</Label>
        <h1 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center', marginTop: 16 }}>
          {t.hero.title} <span className="framer-text ag-accent" style={{ '--framer-text-color': ORANGE_VAR }}>{t.hero.accent}</span>
        </h1>
        <p style={{ margin: '20px auto 0', maxWidth: 560, fontFamily: FONT, fontSize: 'clamp(17px, 2vw, 19px)', lineHeight: 1.55, color: SOFT, textWrap: 'balance' }}>
          {t.hero.text}
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 }}>
          {t.hero.chips.map((chip) => (
            <span key={chip} style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500, color: INK, padding: '7px 14px', borderRadius: 999, backgroundColor: CREAM, border: '1px solid rgba(255,102,37,0.18)' }}>
              {chip}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 30 }}>
          <Button href={langHref('agent-sign-up')} tone="orange">{t.partner}</Button>
          <Button href="mailto:hello@book.immo" tone="light">hello@book.immo</Button>
        </div>
        <AgencyArt name="journey" style={{ marginTop: 44 }} />
      </div>
    </section>
  )
}

function Comparison({ t }) {
  // stronger lines and a filled club column: on cream the pale table disappeared
  const line = '1px solid rgba(25,26,32,0.12)'
  const winCell = { margin: 0, padding: '18px 20px', backgroundColor: 'rgb(255,236,226)', borderLeft: `2px solid ${ORANGE}`, fontWeight: 600 }
  return (
    <section style={{ ...section, backgroundColor: CREAM }}>
      <div style={inner}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center' }}>
            {t.compare.title} <span className="framer-text ag-accent" style={{ '--framer-text-color': ORANGE_VAR }}>{t.compare.accent}</span>
          </h2>
          <p style={{ margin: '14px auto 0', maxWidth: 520, fontFamily: FONT, fontSize: 17, lineHeight: 1.55, color: SOFT, textWrap: 'balance' }}>
            {t.compare.text}
          </p>
        </div>
        <div style={{ borderRadius: 18, border: '1px solid rgba(25,26,32,0.16)', overflow: 'hidden', backgroundColor: '#fff', boxShadow: '0 24px 60px rgba(25,26,32,0.1)' }}>
          <div className="ag-row ag-head" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.2fr', borderBottom: line }}>
            {['', t.compare.portal, 'book.immo'].map((label, index) => (
              <p key={index} className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, padding: '16px 20px', color: index === 2 ? '#fff' : INK, backgroundColor: index === 2 ? ORANGE : 'rgb(243,240,237)', ...(index === 2 ? { '--framer-text-color': '#fff' } : null) }}>{label || t.compare.corner}</p>
            ))}
          </div>
          {t.compare.rows.map(([label, portal, club], index) => (
            <div key={label} className="ag-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.2fr', borderTop: index ? line : 'none' }}>
              <p className="framer-text framer-styles-preset-ia5eoh ag-task" style={{ margin: 0, padding: '18px 20px', fontWeight: 600 }}>{label}</p>
              <p className="framer-text framer-styles-preset-ia5eoh ag-cell" data-label={t.compare.portal} style={{ margin: 0, padding: '18px 20px', color: 'rgba(25,26,32,0.66)' }}>{portal}</p>
              <p className="framer-text framer-styles-preset-ia5eoh ag-cell ag-cell-win" data-label="book.immo" style={winCell}>{club}</p>
            </div>
          ))}
        </div>
        <p style={{ margin: '14px 0 0', fontFamily: FONT, fontSize: 13, lineHeight: 1.5, color: SOFT, textAlign: 'center' }}>
          {t.compare.note}
        </p>
      </div>
      <style>{`
        @media (max-width: 809px) {
          .ag-head { display: none !important; }
          .ag-row { grid-template-columns: minmax(0, 1fr) !important; padding: 18px 18px 16px; gap: 10px; }
          .ag-task { padding: 0 !important; font-size: 17px !important; }
          .ag-cell { padding: 0 !important; background: transparent !important; }
          .ag-cell::before {
            content: attr(data-label);
            display: block;
            margin-bottom: 4px;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: rgba(25,26,32,0.45);
          }
          .ag-cell-win { padding: 12px 14px !important; background: rgb(255,236,226) !important; border-left: 0 !important; border-radius: 12px; }
          .ag-cell-win::before { color: rgb(255,102,37); }
        }
      `}</style>
    </section>
  )
}

function Steps({ t }) {
  return (
    <section style={section}>
      <div style={inner}>
        <div style={{ marginBottom: 36 }}>
          <Label>{t.steps.label}</Label>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ marginTop: 14 }}>
            {t.steps.title} <span className="framer-text ag-accent" style={{ '--framer-text-color': ORANGE_VAR }}>{t.steps.accent}</span>
          </h2>
        </div>
        <div className="ag-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
          {t.steps.items.map(([n, title, text], index) => (
            <div key={n} style={card}>
              <AgencyArt name={STEP_ART[index]} style={thumb} />
              <p style={{ margin: 0, fontFamily: FONT, fontSize: 13, fontWeight: 600, letterSpacing: '0.1em', color: ORANGE }}>{n}</p>
              <p style={{ margin: '12px 0 0', fontFamily: FONT, fontSize: 18, fontWeight: 600, lineHeight: 1.3, color: INK }}>{title}</p>
              <p style={{ margin: '8px 0 0', fontFamily: FONT, fontSize: 14.5, lineHeight: 1.55, color: SOFT }}>{text}</p>
            </div>
          ))}
          <div style={{ ...card, backgroundColor: CREAM, border: '1px solid rgba(255,102,37,0.25)' }}>
            <AgencyArt name="fair" style={{ ...thumb, backgroundColor: '#fff' }} />
            <p style={{ margin: 0, fontFamily: FONT, fontSize: 13, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: ORANGE }}>{t.steps.fairLabel}</p>
            <p style={{ margin: '12px 0 0', fontFamily: FONT, fontSize: 17, fontWeight: 500, lineHeight: 1.45, color: INK }}>
              {t.steps.fairText}
            </p>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) { .ag-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
        @media (max-width: 640px) { .ag-grid { grid-template-columns: minmax(0, 1fr) !important; } }
      `}</style>
    </section>
  )
}

// name, file, height at which the three look equally heavy
const CRM_LOGOS = [['Propstack', '/crm/propstack.svg', 26], ['onOffice', '/crm/onoffice.jpeg', 44], ['FlowFact', '/crm/flowfact.png', 28]]

function Integration({ t }) {
  return (
    <section style={{ ...section, backgroundColor: CREAM }}>
      <div style={inner}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Label center>{t.crm.label}</Label>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center', marginTop: 14 }}>
            {t.crm.title} <span className="framer-text ag-accent" style={{ '--framer-text-color': ORANGE_VAR }}>{t.crm.accent}</span>
          </h2>
          <p style={{ margin: '14px auto 0', maxWidth: 620, fontFamily: FONT, fontSize: 17, lineHeight: 1.55, color: SOFT, textWrap: 'balance' }}>{t.crm.text}</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          {CRM_LOGOS.map(([name, src, height]) => (
            <div key={name} style={{ width: 220, height: 80, borderRadius: 18, border: BORDER, backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={src} alt={name} style={{ height, maxWidth: 180, objectFit: 'contain' }} />
            </div>
          ))}
        </div>
        <div className="ag-crm" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 16 }}>
          {t.crm.items.map(([n, title, text]) => (
            <div key={n} style={card}>
              <p style={{ margin: 0, width: 36, height: 36, borderRadius: '50%', backgroundColor: ORANGE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 13, fontWeight: 600 }}>{n}</p>
              <p style={{ margin: '16px 0 0', fontFamily: FONT, fontSize: 18, fontWeight: 600, lineHeight: 1.3, color: INK }}>{title}</p>
              <p style={{ margin: '8px 0 0', fontFamily: FONT, fontSize: 14.5, lineHeight: 1.55, color: SOFT }}>{text}</p>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
          <Button href={langHref('agent-sign-up')} tone="orange">{t.crm.button}</Button>
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) { .ag-crm { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
        @media (max-width: 640px) { .ag-crm { grid-template-columns: minmax(0, 1fr) !important; } }
      `}</style>
    </section>
  )
}

function Pack({ t }) {
  return (
    <section style={{ ...section, backgroundColor: CREAM }}>
      <div className="ag-two" style={{ ...inner, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'clamp(28px, 5vw, 56px)', alignItems: 'center' }}>
        <div>
          <Label>{t.pack.label}</Label>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ marginTop: 14 }}>
            {t.pack.title} <span className="framer-text ag-accent" style={{ '--framer-text-color': ORANGE_VAR }}>{t.pack.accent}</span>
          </h2>
          <p style={{ margin: '18px 0 0', fontFamily: FONT, fontSize: 17, lineHeight: 1.55, color: SOFT }}>
            {t.pack.text}
          </p>
          <CardArt name="folder" />
        </div>
        <div style={card}>
          {t.pack.rows.map(([label, value], index) => (
            <div key={label} className="ag-pack-row" style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 16, borderTop: index ? BORDER : 'none', paddingTop: index ? 14 : 0, marginTop: index ? 14 : 0 }}>
              <span style={{ fontFamily: FONT, fontSize: 14.5, fontWeight: 600, color: INK }}>{label}</span>
              <span style={{ fontFamily: FONT, fontSize: 14.5, lineHeight: 1.5, color: SOFT }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 809px) {
          .ag-two { grid-template-columns: minmax(0, 1fr) !important; }
          .ag-pack-row { grid-template-columns: minmax(0, 1fr) !important; gap: 2px !important; }
        }
      `}</style>
    </section>
  )
}

function Questions({ t }) {
  const [open, setOpen] = useState(0)
  return (
    <section style={section}>
      <div style={{ ...inner, maxWidth: 820 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center' }}>{t.faq.title}</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {t.faq.items.map(([q, a], index) => {
            const active = open === index
            return (
              <div key={q} style={{ backgroundColor: '#fff', borderRadius: 14, border: active ? '1px solid rgba(255,102,37,0.3)' : BORDER, overflow: 'hidden' }}>
                <button type="button" onClick={() => setOpen(active ? -1 : index)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '18px 22px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                  <span style={{ fontFamily: FONT, fontSize: 16, fontWeight: 600, lineHeight: 1.35, color: active ? ORANGE : INK }}>{q}</span>
                  <span style={{ fontFamily: FONT, fontSize: 22, color: ORANGE, lineHeight: 1, flexShrink: 0 }}>{active ? '−' : '+'}</span>
                </button>
                {active ? <p style={{ margin: 0, padding: '0 22px 20px', fontFamily: FONT, fontSize: 15, lineHeight: 1.6, color: SOFT }}>{a}</p> : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Closing({ t }) {
  return (
    <section style={{ ...section, backgroundColor: CREAM, textAlign: 'center' }}>
      <div style={{ ...inner, maxWidth: 720 }}>
        <AgencyArt name="keys" style={{ maxWidth: 320, margin: '0 auto 20px' }} />
        <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center' }}>
          {t.closing.title} <span className="framer-text ag-accent" style={{ '--framer-text-color': ORANGE_VAR }}>{t.closing.accent}</span>
        </h2>
        <p style={{ margin: '16px auto 0', maxWidth: 460, fontFamily: FONT, fontSize: 17, lineHeight: 1.55, color: SOFT, textWrap: 'balance' }}>
          {t.closing.text}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 28 }}>
          <Button href={langHref('agent-sign-up')} tone="orange">{t.partner}</Button>
          <Button href="mailto:hello@book.immo" tone="light">hello@book.immo</Button>
        </div>
      </div>
    </section>
  )
}

export default function ForAgenciesPage() {
  useFramerAppear()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const t = readLang(pathname) === 'de' ? COPY.de : COPY.en

  return (
    <div
      className="framer-f8vvx framer-HOibb framer-77SxD framer-Sscx1 framer-YPkpu framer-43ZH4 framer-KnW9u framer-rEghC framer-72rtr7"
      style={{ minHeight: '100vh', width: 'auto' }}
    >
      {/* the two sentences of a headline start on their own lines */}
      <style>{'.ag-accent { display: block; } h1, h2 { text-wrap: balance; }'}</style>
      <SvgSprites />
      <Section0 />
      <Hero t={t} />
      <Comparison t={t} />
      <Steps t={t} />
      <Integration t={t} />
      <Pack t={t} />
      <Questions t={t} />
      <Closing t={t} />
      <ClubFooter />
      <Variant1 />
    </div>
  )
}
