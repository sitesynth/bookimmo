import React from 'react'
import { useLocation } from 'react-router-dom'

const COPY = {
  en: {
    updated: 'Last update: 7/20/26',
    title: 'Terms & Condition',
    body: [
      { h: 'Introduction' },
      'Welcome to BookImmo. By accessing and using this website, you agree to comply with and be bound by the following terms and conditions. If you disagree with any part of these terms, please do not use our website.',
      '',
      { h: 'Use of Website' },
      'You agree to use the website only for lawful purposes. Any unauthorized use of this website may give rise to a claim for damages and/or be a criminal offense.',
      '',
      { h: 'Intellectual Property' },
      'All content on BookImmo, including but not limited to text, images, and logos, is owned by BookImmo or its licensors. You may not reproduce, distribute, or commercially exploit any content without prior written permission.',
      '',
      { h: 'User Accounts' },
      'When creating an account, you agree to provide accurate information. You are responsible for maintaining the confidentiality of your account details.',
      '',
      { h: 'Third-Party Links' },
      'BookImmo may contain links to third-party websites. We are not responsible for the content or privacy practices of these sites.',
      '',
      { h: 'Limitation of Liability' },
      'We strive to keep the information on BookImmo accurate, but we make no warranties or representations of its accuracy or completeness. BookImmo will not be liable for any direct, indirect, or consequential losses arising from the use of this website.',
      '',
      { h: 'Termination' },
      'We reserve the right to terminate or suspend your access to BookImmo at our sole discretion, without notice or liability, for any reason.',
      '',
      { h: 'Changes to Terms' },
      'We may update these terms periodically. It is your responsibility to review the terms regularly to ensure you are aware of any changes.',
      '',
      { h: 'Contact Us' },
      'If you have any questions or concerns regarding these terms, please contact us at BookImmosupport@gmail.com',
    ],
  },
  de: {
    updated: 'Letzte Aktualisierung: 20.07.2026',
    title: 'Allgemeine Geschäfts\u00ADbedingungen',
    body: [
      'Diese Übersetzung dient der Information. Rechtlich verbindlich ist die englische Fassung.',
      '',
      { h: 'Einleitung' },
      'Willkommen bei BookImmo. Durch den Zugriff auf diese Website und deren Nutzung erklären Sie sich damit einverstanden, die folgenden Geschäftsbedingungen einzuhalten und an sie gebunden zu sein. Wenn Sie mit einem Teil dieser Bedingungen nicht einverstanden sind, nutzen Sie unsere Website bitte nicht.',
      '',
      { h: 'Nutzung der Website' },
      'Sie erklären sich damit einverstanden, die Website ausschließlich zu rechtmäßigen Zwecken zu nutzen. Jede unbefugte Nutzung dieser Website kann Schadensersatzansprüche begründen und/oder eine Straftat darstellen.',
      '',
      { h: 'Geistiges Eigentum' },
      'Sämtliche Inhalte auf BookImmo, einschließlich, aber nicht beschränkt auf Texte, Bilder und Logos, sind Eigentum von BookImmo oder seinen Lizenzgebern. Ohne vorherige schriftliche Genehmigung dürfen Sie keine Inhalte vervielfältigen, verbreiten oder kommerziell verwerten.',
      '',
      { h: 'Benutzerkonten' },
      'Bei der Erstellung eines Kontos erklären Sie sich damit einverstanden, zutreffende Angaben zu machen. Sie sind dafür verantwortlich, die Vertraulichkeit Ihrer Kontodaten zu wahren.',
      '',
      { h: 'Links zu Websites Dritter' },
      'BookImmo kann Links zu Websites Dritter enthalten. Für die Inhalte oder die Datenschutzpraktiken dieser Websites sind wir nicht verantwortlich.',
      '',
      { h: 'Haftungsbeschränkung' },
      'Wir sind bemüht, die Informationen auf BookImmo korrekt zu halten, geben jedoch keine Gewährleistungen oder Zusicherungen hinsichtlich ihrer Richtigkeit oder Vollständigkeit. BookImmo haftet nicht für unmittelbare, mittelbare oder Folgeschäden, die aus der Nutzung dieser Website entstehen.',
      '',
      { h: 'Beendigung' },
      'Wir behalten uns das Recht vor, Ihren Zugang zu BookImmo nach unserem alleinigen Ermessen ohne Vorankündigung und ohne Haftung aus beliebigem Grund zu beenden oder zu sperren.',
      '',
      { h: 'Änderungen der Bedingungen' },
      'Wir können diese Bedingungen von Zeit zu Zeit aktualisieren. Es liegt in Ihrer Verantwortung, die Bedingungen regelmäßig zu prüfen, um sicherzustellen, dass Ihnen etwaige Änderungen bekannt sind.',
      '',
      { h: 'Kontakt' },
      'Wenn Sie Fragen oder Anliegen zu diesen Bedingungen haben, kontaktieren Sie uns bitte unter BookImmosupport@gmail.com',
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

export default function TermsOfServiceHero() {
  const { pathname } = useLocation()
  const t = /^\/de(\/|$)/.test(pathname) ? COPY.de : COPY.en

  return (
    <>
      <section className="framer-1n4wucw" name="Hero"><div className="framer-192emlq" data-framer-appear-id="192emlq" name="Hero Texts" style={{}}><div className="framer-zg4ci3" style={{transform: "none"}}></div><div className="framer-wg1okc" style={{transform: "none"}}><p className="framer-text framer-styles-preset-14npl34" style={{'--framer-text-alignment': "center", '--framer-text-color': "rgba(25, 26, 32, 0.5)"}}>{t.updated}</p><h2 className="framer-text framer-styles-preset-utqn72">{t.title}</h2></div></div><div className="framer-397knp" data-framer-appear-id="397knp" name="Body" style={{}}><div className="framer-1er21j4" style={{transform: "none"}}>{t.body.map(renderBlock)}</div></div></section>
    </>
  )
}
