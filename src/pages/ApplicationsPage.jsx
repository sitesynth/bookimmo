import React from 'react'
import { useLocation } from 'react-router-dom'
import SvgSprites from '../components/SvgSprites.jsx'
import CabinetLayout from '../components/cabinet/CabinetLayout.jsx'
import CabinetExtras from '../components/cabinet/CabinetExtras.jsx'
import ApplicationsShell from '../components/applications/ApplicationsShell.jsx'

const TITLES = {
  en: { title: 'Applications', subtitle: 'Your applications, replies from agencies and what is still missing.' },
  de: { title: 'Bewerbungen', subtitle: 'Deine Bewerbungen, Antworten der Agenturen und was noch fehlt.' },
}

export default function ApplicationsPage() {
  const { pathname } = useLocation()
  const copy = /^\/de(\/|$)/.test(pathname) ? TITLES.de : TITLES.en
  return (
    <div style={{ minHeight: '100vh', width: 'auto' }}>
      <SvgSprites />
      <CabinetLayout
        title={copy.title}
        subtitle={copy.subtitle}
      >
        <ApplicationsShell />
        <CabinetExtras steps />
      </CabinetLayout>
    </div>
  )
}
