import React from 'react'
import { useLocation } from 'react-router-dom'

const COPY = {
  en: {
    updated: 'Last update: 13 December 2026',
    title: 'Privacy Policy',
    body: [
      { h: 'Who is responsible' },
      'The controller for your personal data is Digihub OÜ, Tartu mnt 65, 10115 Tallinn, Estonia, registry code 14274043, represented by board member Michael Aprossine (“BookImmo”, “we”). Contact for all privacy questions: hello@book.immo',
      '',
      { h: 'What we collect' },
      { b: 'Account', t: 'Email address, password (stored only as a hash), preferred language and login sessions.' },
      { b: 'Profile and search', t: 'Name, phone number, current city and address, move-in date, budget, preferred districts, household (adults, children, pets, shared flat) and what you write about yourself.' },
      { b: 'Work and income', t: 'Occupation, employment status and monthly net household income.' },
      { b: 'Application documents', t: 'SCHUFA or other credit report, proof of income, identity document, proof of rent payments and references. Documents you upload are stored encrypted on our server in the European Union, only with your consent. Only you and the verified agent handling an application you sent can open them, uploads, downloads and deletions are logged, and you can delete each file at any time. We use them only for your applications.' },
      { b: 'Applications', t: 'The flats you save or apply for, cover letters, messages you write to agents, agencies and us and files you attach to them (stored encrypted), viewing dates and the status of each application.' },
      { b: 'Forms', t: 'What you enter in contact, newsletter and waiting list forms, and the details agencies give when they register.' },
      { b: 'Technical data', t: 'IP address, country, browser and device data and server logs.' },
      '',
      'Your ID may show data you do not need to share for a flat search. You may black out such details, for example the access number and serial number.',
      '',
      { h: 'Why we use it and on what legal basis' },
      '• To run your account, search for flats, prepare and send your applications and handle your membership: performance of a contract or steps before it (Art. 6(1)(b) GDPR).',
      '• To send newsletters: your consent (Art. 6(1)(a) GDPR), which you can withdraw at any time.',
      '• To keep the service secure, prevent abuse and defend legal claims: our legitimate interests (Art. 6(1)(f) GDPR).',
      '• To meet accounting and tax duties: legal obligation (Art. 6(1)(c) GDPR).',
      '',
      'You are not obliged to give us data. Without the data needed for an application, we cannot apply for you.',
      '',
      { h: 'Who receives your data' },
      { b: 'Agencies and landlords', t: 'When we apply for a flat on your behalf, we send them your application: your profile, cover letter and the documents needed for that flat. They then decide on their own responsibility how to use it. If a partner agency has connected its broker software (for example Propstack or onOffice) to the club, your name, email address, phone number, move-in date and cover letter are entered there automatically when you send an application for one of its properties. Documents are not transferred this way.' },
      { b: 'Property portals', t: 'Where a listing can only be answered through its portal, your message and contact details go through that portal.' },
      { b: 'Service providers', t: 'Vercel (website hosting), Supabase (database and accounts), our application servers, Resend (emails), Mapbox (maps), OpenRouter and the model providers behind it (machine translation of listing descriptions, without your data), Komoot Photon (street suggestions from OpenStreetMap: the letters you type and your city, sent by our server) and Google (Gemini, to draft cover letters from your profile and the listing).' },
      { b: 'External content', t: 'Fonts and some images are loaded from Google Fonts and Framer. Your browser sends them your IP address when it loads them.' },
      '',
      'We do not sell your personal data. We disclose it to authorities only where the law requires it.',
      '',
      { h: 'Transfers outside the European Economic Area' },
      'Some providers are based in the United States or may process data outside the European Economic Area. Such transfers rely on an adequacy decision (the EU-US Data Privacy Framework) or on the European Commission’s standard contractual clauses (Art. 45 and 46 GDPR).',
      '',
      { h: 'How long we keep it' },
      '• Account, profile and documents: as long as your account exists. After you delete it or ask us to, we erase them within 30 days.',
      '• Applications and related messages: 12 months after the application is closed, to answer questions and defend legal claims.',
      '• Newsletter and waiting list entries: until you unsubscribe or withdraw.',
      '• Login sessions: 14 days.',
      '• Invoices and accounting records: 7 years, as required by Estonian accounting law.',
      '',
      'Agencies and landlords keep the data they receive according to their own policies.',
      '',
      { h: 'Cookies and local storage' },
      'We set one cookie that keeps you logged in and one that remembers that you have seen the cookie notice. Saved flats, saved searches and application drafts may also be stored in your browser’s local storage. Both are needed for functions you ask for. We do not use advertising or analytics cookies.',
      '',
      { h: 'Artificial intelligence' },
      'We use AI to draft cover letters from your profile and the listing. The decision whether to rent or sell to you is made by the landlord or agency, not by us.',
      '',
      { h: 'Security' },
      'Connections are encrypted, passwords are stored only as hashes and access to personal data is limited to people who need it.',
      '',
      { h: 'Your rights' },
      'You have the right to access, correct and erase your data, to restrict its processing, to receive it in a portable format and to object to processing based on legitimate interests. You can withdraw a consent at any time with effect for the future. Write to hello@book.immo',
      '',
      'You may also complain to a supervisory authority, for example the Estonian Data Protection Inspectorate (Andmekaitse Inspektsioon, aki.ee) or the authority where you live.',
      '',
      { h: 'Changes to this policy' },
      'We may update this privacy policy. Changes are posted here together with the date of the last update.',
    ],
  },
  de: {
    updated: 'Letzte Aktualisierung: 13.12.2026',
    title: 'Datenschutz\u00ADerklärung',
    body: [
      { h: 'Verantwortlicher' },
      'Verantwortlich für die Verarbeitung Ihrer personenbezogenen Daten ist die Digihub OÜ, Tartu mnt 65, 10115 Tallinn, Estland, Registrierungscode 14274043, vertreten durch das Vorstandsmitglied Michael Aprossine („BookImmo“, „wir“). Kontakt für alle Fragen zum Datenschutz: hello@book.immo',
      '',
      { h: 'Welche Daten wir erheben' },
      { b: 'Konto', t: 'E-Mail-Adresse, Passwort (nur als Hashwert gespeichert), bevorzugte Sprache und Anmeldesitzungen.' },
      { b: 'Profil und Suche', t: 'Name, Telefonnummer, aktueller Wohnort und Anschrift, Einzugstermin, Budget, bevorzugte Stadtteile, Haushalt (Erwachsene, Kinder, Haustiere, Wohngemeinschaft) und Ihre Angaben über sich selbst.' },
      { b: 'Beruf und Einkommen', t: 'Beruf, Beschäftigungsstatus und monatliches Haushaltsnettoeinkommen.' },
      { b: 'Bewerbungsunterlagen', t: 'SCHUFA oder andere Bonitätsauskunft, Einkommensnachweis, Ausweisdokument, Nachweis über Mietzahlungen und Referenzen. Hochgeladene Unterlagen speichern wir nur mit Ihrer Einwilligung und verschlüsselt auf unserem Server in der Europäischen Union. Öffnen können sie nur Sie und die geprüfte Person, die eine von Ihnen gesendete Bewerbung betreut. Hochladen, Herunterladen und Löschen werden protokolliert, und Sie können jede Datei jederzeit löschen. Wir verwenden sie ausschließlich für Ihre Bewerbungen.' },
      { b: 'Bewerbungen', t: 'Gemerkte und beworbene Wohnungen, Anschreiben, Ihre Nachrichten an Agenten, Agenturen und uns samt angehängten Dateien (verschlüsselt gespeichert), Besichtigungstermine und der Stand jeder Bewerbung.' },
      { b: 'Formulare', t: 'Ihre Eingaben in Kontakt-, Newsletter- und Wartelistenformularen sowie die Angaben von Agenturen bei der Registrierung.' },
      { b: 'Technische Daten', t: 'IP-Adresse, Land, Browser- und Gerätedaten und Serverprotokolle.' },
      '',
      'Ihr Ausweis kann Angaben enthalten, die für die Wohnungssuche nicht nötig sind. Sie dürfen diese schwärzen, etwa die Zugangsnummer und die Seriennummer.',
      '',
      { h: 'Zwecke und Rechtsgrundlagen' },
      '• Führung Ihres Kontos, Wohnungssuche, Erstellung und Versand Ihrer Bewerbungen und Verwaltung Ihrer Mitgliedschaft: Vertragserfüllung oder vorvertragliche Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO).',
      '• Versand von Newslettern: Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie jederzeit widerrufen können.',
      '• Sicherheit des Dienstes, Missbrauchsabwehr und Verteidigung von Rechtsansprüchen: unsere berechtigten Interessen (Art. 6 Abs. 1 lit. f DSGVO).',
      '• Erfüllung buchhalterischer und steuerlicher Pflichten: rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c DSGVO).',
      '',
      'Sie sind nicht verpflichtet, uns Daten bereitzustellen. Ohne die für eine Bewerbung nötigen Daten können wir uns nicht für Sie bewerben.',
      '',
      { h: 'Empfänger Ihrer Daten' },
      { b: 'Agenturen und Vermieter', t: 'Wenn wir uns in Ihrem Namen auf eine Wohnung bewerben, übermitteln wir ihnen Ihre Bewerbung: Profil, Anschreiben und die für diese Wohnung nötigen Unterlagen. Über die weitere Verwendung entscheiden sie in eigener Verantwortung. Hat eine Partneragentur ihre Maklersoftware (zum Beispiel Propstack oder onOffice) mit dem Club verbunden, werden Name, E-Mail-Adresse, Telefonnummer, Einzugsdatum und Anschreiben dort automatisch eingetragen, sobald Sie sich auf eines ihrer Objekte bewerben. Unterlagen werden auf diesem Weg nicht übertragen.' },
      { b: 'Immobilienportale', t: 'Wenn ein Inserat nur über das jeweilige Portal beantwortet werden kann, werden Ihre Nachricht und Kontaktdaten über dieses Portal übermittelt.' },
      { b: 'Dienstleister', t: 'Vercel (Hosting der Website), Supabase (Datenbank und Konten), unsere Anwendungsserver, Resend (E-Mails), Mapbox (Karten), OpenRouter und die dahinter stehenden Modellanbieter (maschinelle Übersetzung von Angebotstexten, ohne Ihre Daten), Komoot Photon (Straßenvorschläge aus OpenStreetMap: die eingegebenen Buchstaben und Ihre Stadt, gesendet von unserem Server) und Google (Gemini, zum Entwurf von Anschreiben aus Ihrem Profil und dem Inserat).' },
      { b: 'Externe Inhalte', t: 'Schriftarten und einige Bilder werden von Google Fonts und Framer geladen. Beim Laden übermittelt Ihr Browser diesen Anbietern Ihre IP-Adresse.' },
      '',
      'Wir verkaufen Ihre personenbezogenen Daten nicht. An Behörden geben wir sie nur weiter, soweit das Gesetz es verlangt.',
      '',
      { h: 'Übermittlung in Länder außerhalb des Europäischen Wirtschaftsraums' },
      'Einige Dienstleister haben ihren Sitz in den USA oder können Daten außerhalb des Europäischen Wirtschaftsraums verarbeiten. Solche Übermittlungen stützen sich auf einen Angemessenheitsbeschluss (EU-US Data Privacy Framework) oder auf die Standardvertragsklauseln der Europäischen Kommission (Art. 45 und 46 DSGVO).',
      '',
      { h: 'Speicherdauer' },
      '• Konto, Profil und Unterlagen: solange Ihr Konto besteht. Nach Löschung des Kontos oder auf Ihr Verlangen löschen wir sie innerhalb von 30 Tagen.',
      '• Bewerbungen und zugehörige Nachrichten: 12 Monate nach Abschluss der Bewerbung, um Rückfragen zu beantworten und Rechtsansprüche abzuwehren.',
      '• Newsletter- und Wartelisteneinträge: bis zur Abmeldung oder zum Widerruf.',
      '• Anmeldesitzungen: 14 Tage.',
      '• Rechnungen und Buchhaltungsunterlagen: 7 Jahre, wie es das estnische Buchführungsgesetz verlangt.',
      '',
      'Agenturen und Vermieter speichern die erhaltenen Daten nach ihren eigenen Regelungen.',
      '',
      { h: 'Cookies und lokaler Speicher' },
      'Wir setzen ein Cookie, das Sie angemeldet hält, und eines, das sich merkt, dass Sie den Cookie-Hinweis gesehen haben. Gemerkte Wohnungen, gespeicherte Suchen und Bewerbungsentwürfe können außerdem im lokalen Speicher Ihres Browsers liegen. Beides ist für von Ihnen gewünschte Funktionen erforderlich. Werbe- oder Analyse-Cookies verwenden wir nicht.',
      '',
      { h: 'Künstliche Intelligenz' },
      'Wir nutzen KI, um aus Ihrem Profil und dem Inserat Anschreiben zu entwerfen. Ob an Sie vermietet oder verkauft wird, entscheidet der Vermieter oder die Agentur, nicht wir.',
      '',
      { h: 'Sicherheit' },
      'Die Verbindungen sind verschlüsselt, Passwörter werden nur als Hashwert gespeichert und Zugriff auf personenbezogene Daten haben nur Personen, die ihn benötigen.',
      '',
      { h: 'Ihre Rechte' },
      'Sie haben das Recht auf Auskunft, Berichtigung und Löschung Ihrer Daten, auf Einschränkung der Verarbeitung, auf Datenübertragbarkeit und auf Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen. Eine Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen. Schreiben Sie an hello@book.immo',
      '',
      'Sie können sich auch bei einer Aufsichtsbehörde beschweren, etwa bei der estnischen Datenschutzbehörde (Andmekaitse Inspektsioon, aki.ee) oder der Behörde an Ihrem Wohnort.',
      '',
      { h: 'Änderungen dieser Erklärung' },
      'Wir können diese Datenschutzerklärung aktualisieren. Änderungen werden hier mit dem Datum der letzten Aktualisierung veröffentlicht.',
    ],
  },
}

const TEXT_STYLE = {'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}

function renderBlock(block, i) {
  return (
    <p key={i} className="framer-text framer-styles-preset-ia5eoh" style={TEXT_STYLE}>
      {block === '' ? <br className="framer-text trailing-break" />
        : typeof block === 'string' ? block
        : block.h ? <strong className="framer-text">{block.h}</strong>
        : <>• <strong className="framer-text">{block.b}</strong>: {block.t}</>}
    </p>
  )
}

export default function PrivacyPolicyHero() {
  const { pathname } = useLocation()
  const t = /^\/de(\/|$)/.test(pathname) ? COPY.de : COPY.en

  return (
    <>
      <section className="framer-ihu88y" name="Hero"><div className="framer-lz1p6t" data-framer-appear-id="lz1p6t" name="Hero Texts" style={{}}><div className="framer-15xvpcw" style={{transform: "none"}}></div><div className="framer-3v9n9p" style={{transform: "none"}}><p className="framer-text framer-styles-preset-14npl34" style={{'--framer-text-alignment': "center", '--framer-text-color': "rgba(25, 26, 32, 0.5)"}}>{t.updated}</p><h2 className="framer-text framer-styles-preset-utqn72">{t.title}</h2></div></div><div className="framer-c20eij" data-framer-appear-id="c20eij" name="Body" style={{}}><div className="framer-1icfqh" style={{transform: "none"}}>{t.body.map(renderBlock)}</div></div></section>
    </>
  )
}
