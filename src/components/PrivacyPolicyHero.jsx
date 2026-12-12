import React from 'react'
import { useLocation } from 'react-router-dom'

const COPY = {
  en: {
    updated: 'Last update: 7/20/26',
    title: 'Privacy Policy',
    body: [
      { h: 'Introduction' },
      'BookImmo (“we,” “us,” or “our”) values the privacy of our website visitors and clients. This Privacy Policy explains what personal information we collect, how we use it, and your rights regarding this information. By using our website, you agree to this policy.',
      '',
      { h: 'Information We Collect' },
      'We collect the following types of data:',
      '',
      { b: 'Personal Information', t: 'Name, email address, and contact details when you fill out forms.' },
      { b: 'Usage Data', t: 'Automatically collected data like IP addresses, browser type, device, and usage patterns through cookies.' },
      '',
      { h: 'How We Use Your Information' },
      'We use the information collected to:',
      '',
      '• Provide and improve our services.',
      '• Communicate with you, respond to inquiries, and send updates about our offerings.',
      '• Analyze site traffic to improve user experience.',
      '',
      { h: 'Cookies' },
      'Cookies are small files stored on your device to track user activity on our website. You can control cookie settings in your browser to accept or decline them.',
      '',
      { h: 'Third-Party Sharing' },
      'We do not sell or share your personal information with third parties except for essential service providers (e.g., hosting services) who help maintain the website. These providers follow strict confidentiality agreements.',
      '',
      { h: 'Security of Your Data' },
      'We take data protection seriously and use appropriate security measures to protect your personal information from unauthorized access, alteration, or disclosure.',
      '',
      { h: 'Your Rights' },
      'You have the right to request access, correction, or deletion of your personal information at any time. Contact us to exercise these rights.',
      '',
      { h: 'Changes to This Policy' },
      'We may update this privacy policy periodically. Any changes will be posted here, and the date of the last update will be indicated.',
      '',
      { h: 'Contact Us' },
      'For any privacy concerns or questions, feel free to reach out at BookImmosupport@gmail.com',
    ],
  },
  de: {
    updated: 'Letzte Aktualisierung: 20.07.2026',
    title: 'Datenschutz\u00ADerklärung',
    body: [
      'Diese Übersetzung dient der Information. Rechtlich verbindlich ist die englische Fassung.',
      '',
      { h: 'Einleitung' },
      'BookImmo („wir“, „uns“ oder „unser“) legt Wert auf den Schutz der Privatsphäre unserer Website-Besucher und Kunden. Diese Datenschutzerklärung erläutert, welche personenbezogenen Daten wir erheben, wie wir sie verwenden und welche Rechte Sie in Bezug auf diese Daten haben. Durch die Nutzung unserer Website erklären Sie sich mit dieser Erklärung einverstanden.',
      '',
      { h: 'Welche Daten wir erheben' },
      'Wir erheben die folgenden Arten von Daten:',
      '',
      { b: 'Personenbezogene Daten', t: 'Name, E-Mail-Adresse und Kontaktdaten, wenn Sie Formulare ausfüllen.' },
      { b: 'Nutzungsdaten', t: 'Automatisch erhobene Daten wie IP-Adressen, Browsertyp, Gerät und Nutzungsmuster mittels Cookies.' },
      '',
      { h: 'Wie wir Ihre Daten verwenden' },
      'Wir verwenden die erhobenen Daten, um:',
      '',
      '• unsere Dienste bereitzustellen und zu verbessern.',
      '• mit Ihnen zu kommunizieren, Anfragen zu beantworten und Neuigkeiten zu unseren Angeboten zu senden.',
      '• den Website-Verkehr zu analysieren, um die Nutzererfahrung zu verbessern.',
      '',
      { h: 'Cookies' },
      'Cookies sind kleine Dateien, die auf Ihrem Gerät gespeichert werden, um die Nutzeraktivität auf unserer Website nachzuverfolgen. Sie können die Cookie-Einstellungen in Ihrem Browser steuern, um Cookies zu akzeptieren oder abzulehnen.',
      '',
      { h: 'Weitergabe an Dritte' },
      'Wir verkaufen Ihre personenbezogenen Daten nicht und geben sie nicht an Dritte weiter, ausgenommen an unverzichtbare Dienstleister (z. B. Hosting-Dienste), die bei der Pflege der Website helfen. Diese Anbieter befolgen strenge Vertraulichkeitsvereinbarungen.',
      '',
      { h: 'Sicherheit Ihrer Daten' },
      'Wir nehmen den Datenschutz ernst und setzen angemessene Sicherheitsmaßnahmen ein, um Ihre personenbezogenen Daten vor unbefugtem Zugriff, unbefugter Veränderung oder Offenlegung zu schützen.',
      '',
      { h: 'Ihre Rechte' },
      'Sie haben das Recht, jederzeit Auskunft über Ihre personenbezogenen Daten sowie deren Berichtigung oder Löschung zu verlangen. Kontaktieren Sie uns, um diese Rechte auszuüben.',
      '',
      { h: 'Änderungen dieser Erklärung' },
      'Wir können diese Datenschutzerklärung von Zeit zu Zeit aktualisieren. Alle Änderungen werden hier veröffentlicht, und das Datum der letzten Aktualisierung wird angegeben.',
      '',
      { h: 'Kontakt' },
      'Bei Anliegen oder Fragen zum Datenschutz erreichen Sie uns unter BookImmosupport@gmail.com',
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
