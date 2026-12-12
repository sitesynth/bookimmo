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
const STEP_ART = ['agreement', 'share', 'candidates', 'viewing', 'invoice']
const thumb = { marginBottom: 18, borderRadius: 12, backgroundColor: 'rgb(244,239,231)' }

const section = { width: '100%', alignSelf: 'stretch', padding: 'clamp(48px, 6vw, 72px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }
const inner = { maxWidth: 1100, margin: '0 auto' }
const card = { borderRadius: 18, border: BORDER, backgroundColor: '#fff', padding: 'clamp(20px, 3vw, 28px)' }

const COPY = {
  en: {
    hero: {
      label: 'For agencies',
      title: 'Verified tenants.', accent: 'Pay only for a signed lease.',
      text: 'Two or three verified candidates per flat. We share only in the leases we close.',
      chips: ['Free listing', 'No contract', 'No exclusivity'],
    },
    partner: 'Become a partner',
    compare: {
      title: 'A portal sells reach.', accent: 'We sell the tenant.',
      text: 'We do not replace the portals. We add a channel that costs nothing until it works.',
      corner: 'Compare', portal: 'Listing portal',
      note: 'Portal figures are our estimate from public data, not an official price list.',
      rows: [
        ['When you pay', 'Upfront: a subscription or a fee per listing', 'Only after a lease is signed with a candidate we introduced'],
        ['How much', 'A fixed monthly amount, often above €1,000 for a mid-sized agency', 'A share of the commission, agreed in writing first'],
        ['If there is no deal', 'You pay anyway', '€0'],
        ['What you get', 'Reach and a flood of unfiltered enquiries', 'Two or three verified candidates per flat'],
        ['Listing your flats', 'Paid', 'Free'],
        ['Commitment', 'Usually a 12-month contract', 'None, stop whenever you like'],
        ['Exclusivity', 'No', 'Not required: your flats stay on the portals'],
      ],
    },
    steps: {
      label: 'How it works',
      title: 'Five steps,', accent: 'no surprises.',
      items: [
        ['01', 'Written agreement first', 'Commission share, data protection and the right to stop, signed before the first candidate.'],
        ['02', 'You share the flat', 'Through our API, a file or e-mail. It stays on the portals; club members see it first.'],
        ['03', 'Two or three verified candidates', 'Each with a complete document pack and confirmed viewing slots. No raw enquiries.'],
        ['04', 'Viewing and contract stay with you', 'You run them exactly as today. We keep the candidate informed and on time.'],
        ['05', 'We invoice after you are paid', 'Only after the lease is signed and the owner has paid your commission.'],
      ],
      fairLabel: 'Why it is fair',
      fairText: 'You keep most of the commission and carry no risk. No prepayment, no subscription, no volume commitment.',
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
        ['Do we have to give you exclusivity?', 'No. Your flats stay on every portal you use today. We only ask to see them early so members can apply first.'],
        ['Who runs the viewing and the contract?', 'You do, exactly as now. We prepare the candidate, confirm the slot and keep them on time.'],
        ['When do you invoice?', 'After the lease is signed and the owner has paid your commission. Never before.'],
        ['What about data protection?', 'Members consent to sharing their pack with the agency they apply to. We sign a data processing agreement with every partner.'],
        ['Can we stop?', 'At any time, with no notice period or penalty. Candidates already in a process are finished properly.'],
        ['How do we send you flats?', 'Through our API, a file export from your CRM or by e-mail. We set it up with you in a short call.'],
      ],
    },
    closing: {
      title: 'Give us one flat.', accent: 'See the candidates.',
      text: 'A twenty-minute call is enough to agree the terms and connect your first listing.',
    },
  },
  de: {
    hero: {
      label: 'Für Agenturen',
      title: 'Geprüfte Mieter.', accent: 'Sie zahlen nur bei unterschriebenem Mietvertrag.',
      text: 'Zwei oder drei geprüfte Bewerber pro Wohnung. Wir verdienen nur an den Mietverträgen mit, die durch uns zustande kommen.',
      chips: ['Kostenlos inserieren', 'Kein Vertrag', 'Keine Exklusivität'],
    },
    partner: 'Partner werden',
    compare: {
      title: 'Ein Portal verkauft Reichweite.', accent: 'Wir liefern den Mieter.',
      text: 'Wir ersetzen die Portale nicht. Wir ergänzen einen Kanal, der nichts kostet, solange er nicht zum Erfolg führt.',
      corner: 'Vergleich', portal: 'Immobilienportal',
      note: 'Die Angaben zu Portalen sind unsere Schätzung auf Basis öffentlicher Daten, keine offizielle Preisliste.',
      rows: [
        ['Wann Sie zahlen', 'Im Voraus: Abonnement oder Gebühr pro Inserat', 'Erst wenn ein Mietvertrag mit einem von uns vorgestellten Bewerber unterschrieben ist'],
        ['Wie viel', 'Ein fester Monatsbetrag, für eine mittelgroße Agentur oft über 1.000 €', 'Ein Anteil an der Provision, vorab schriftlich vereinbart'],
        ['Ohne Abschluss', 'Sie zahlen trotzdem', '0 €'],
        ['Was Sie erhalten', 'Reichweite und eine Flut ungefilterter Anfragen', 'Zwei oder drei geprüfte Bewerber pro Wohnung'],
        ['Wohnungen inserieren', 'Kostenpflichtig', 'Kostenlos'],
        ['Bindung', 'Meist ein Vertrag über 12 Monate', 'Keine, Sie können jederzeit aufhören'],
        ['Exklusivität', 'Nein', 'Nicht erforderlich: Ihre Wohnungen bleiben auf den Portalen'],
      ],
    },
    steps: {
      label: 'So funktioniert es',
      title: 'Fünf Schritte,', accent: 'keine Überraschungen.',
      items: [
        ['01', 'Zuerst die schriftliche Vereinbarung', 'Provisionsanteil, Datenschutz und Ausstiegsrecht, unterschrieben vor dem ersten Bewerber.'],
        ['02', 'Sie teilen die Wohnung', 'Über unsere API, als Datei oder per E-Mail. Sie bleibt auf den Portalen; Clubmitglieder sehen sie zuerst.'],
        ['03', 'Zwei oder drei geprüfte Bewerber', 'Jeweils mit vollständiger Bewerbungsmappe und bestätigten Besichtigungsterminen. Keine ungefilterten Anfragen.'],
        ['04', 'Besichtigung und Vertrag bleiben bei Ihnen', 'Sie führen beides genau wie heute durch. Wir halten den Bewerber informiert und sorgen für Pünktlichkeit.'],
        ['05', 'Rechnung erst, wenn Sie bezahlt wurden', 'Erst nachdem der Mietvertrag unterschrieben ist und der Eigentümer Ihre Provision bezahlt hat.'],
      ],
      fairLabel: 'Warum das fair ist',
      fairText: 'Sie behalten den größten Teil der Provision und tragen kein Risiko. Keine Vorauszahlung, kein Abonnement, keine Mindestabnahme.',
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
        ['Müssen wir Ihnen Exklusivität einräumen?', 'Nein. Ihre Wohnungen bleiben auf allen Portalen, die Sie heute nutzen. Wir bitten nur darum, sie früh zu sehen, damit sich Mitglieder zuerst bewerben können.'],
        ['Wer führt die Besichtigung durch und schließt den Vertrag?', 'Sie, genau wie bisher. Wir bereiten den Bewerber vor, bestätigen den Termin und sorgen für Pünktlichkeit.'],
        ['Wann stellen Sie die Rechnung?', 'Nachdem der Mietvertrag unterschrieben ist und der Eigentümer Ihre Provision bezahlt hat. Nie vorher.'],
        ['Wie steht es um den Datenschutz?', 'Mitglieder willigen ein, dass ihre Mappe an die Agentur weitergegeben wird, bei der sie sich bewerben. Mit jedem Partner schließen wir einen Vertrag zur Auftragsverarbeitung.'],
        ['Können wir aufhören?', 'Jederzeit, ohne Kündigungsfrist und ohne Vertragsstrafe. Bereits laufende Bewerbungen werden ordentlich abgeschlossen.'],
        ['Wie übermitteln wir Ihnen Wohnungen?', 'Über unsere API, als Dateiexport aus Ihrem CRM oder per E-Mail. Wir richten das in einem kurzen Gespräch mit Ihnen ein.'],
      ],
    },
    closing: {
      title: 'Geben Sie uns eine Wohnung.', accent: 'Sehen Sie die Bewerber.',
      text: 'Ein Gespräch von zwanzig Minuten genügt, um die Konditionen zu vereinbaren und Ihr erstes Inserat anzubinden.',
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
          {t.hero.title} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.hero.accent}</span>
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
  return (
    <section style={{ ...section, backgroundColor: CREAM }}>
      <div style={inner}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ '--framer-text-alignment': 'center' }}>
            {t.compare.title} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.compare.accent}</span>
          </h2>
          <p style={{ margin: '14px auto 0', maxWidth: 520, fontFamily: FONT, fontSize: 17, lineHeight: 1.55, color: SOFT, textWrap: 'balance' }}>
            {t.compare.text}
          </p>
        </div>
        <div style={{ borderRadius: 18, border: BORDER, overflow: 'hidden', backgroundColor: '#fff' }}>
          <div className="ag-row ag-head" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.2fr', backgroundColor: CREAM, borderBottom: BORDER }}>
            {['', t.compare.portal, 'book.immo'].map((label, index) => (
              <p key={index} className="framer-text framer-styles-preset-91ry8n" style={{ margin: 0, padding: '14px 20px', color: index === 2 ? ORANGE : INK }}>{label || t.compare.corner}</p>
            ))}
          </div>
          {t.compare.rows.map(([label, portal, club], index) => (
            <div key={label} className="ag-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.2fr', borderTop: index ? BORDER : 'none' }}>
              <p className="framer-text framer-styles-preset-ia5eoh ag-task" style={{ margin: 0, padding: '18px 20px', fontWeight: 600 }}>{label}</p>
              <p className="framer-text framer-styles-preset-ia5eoh ag-cell" data-label={t.compare.portal} style={{ margin: 0, padding: '18px 20px', color: SOFT }}>{portal}</p>
              <p className="framer-text framer-styles-preset-ia5eoh ag-cell ag-cell-win" data-label="book.immo" style={{ margin: 0, padding: '18px 20px', backgroundColor: CREAM }}>{club}</p>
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
          .ag-cell-win { padding: 12px 14px !important; background: rgb(255,248,244) !important; border-radius: 12px; }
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
            {t.steps.title} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.steps.accent}</span>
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

function Pack({ t }) {
  return (
    <section style={{ ...section, backgroundColor: CREAM }}>
      <div className="ag-two" style={{ ...inner, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'clamp(28px, 5vw, 56px)', alignItems: 'center' }}>
        <div>
          <Label>{t.pack.label}</Label>
          <h2 className="framer-text framer-styles-preset-utqn72" style={{ marginTop: 14 }}>
            {t.pack.title} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.pack.accent}</span>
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
          {t.closing.title} <span className="framer-text" style={{ '--framer-text-color': ORANGE_VAR }}>{t.closing.accent}</span>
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
      <SvgSprites />
      <Section0 />
      <Hero t={t} />
      <Comparison t={t} />
      <Steps t={t} />
      <Pack t={t} />
      <Questions t={t} />
      <Closing t={t} />
      <ClubFooter />
      <Variant1 />
    </div>
  )
}
