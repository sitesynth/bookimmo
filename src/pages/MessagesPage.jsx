import React from 'react'
import { useLocation } from 'react-router-dom'
import SvgSprites from '../components/SvgSprites.jsx'
import CabinetLayout from '../components/cabinet/CabinetLayout.jsx'
import AgentLayout from '../components/agent/AgentLayout.jsx'
import Inbox from '../components/messages/Inbox.jsx'
import { useAuthUser } from '../hooks/useAuthUser.js'

const COPY = {
  en: { title: 'Messages', subtitle: 'Write to the club and to the agent handling your application.', agent: 'Write with your applicants.', guest: 'Log in to see your messages.' },
  de: { title: 'Nachrichten', subtitle: 'Schreib dem Club und dem Agenten, der deine Bewerbung betreut.', agent: 'Schreiben Sie mit Ihren Bewerbern.', guest: 'Melde dich an, um deine Nachrichten zu sehen.' },
}

export default function MessagesPage() {
  const { pathname, search } = useLocation()
  const lang = /^\/de(\/|$)/.test(pathname) ? 'de' : 'en'
  const t = COPY[lang]
  const { user, loading, isAuthenticated } = useAuthUser()
  const inbox = isAuthenticated ? <Inbox lang={lang} agent={user?.role === 'agent'} initial={new URLSearchParams(search).get('thread') || ''} /> : null

  if (user?.role === 'agent') {
    return (
      <AgentLayout>
        <h1 style={{ margin: '0 0 6px', fontSize: 28, fontWeight: 600 }}>{t.title}</h1>
        <p style={{ margin: '0 0 20px', color: 'rgba(25,26,32,0.62)' }}>{t.agent}</p>
        {inbox}
      </AgentLayout>
    )
  }

  return (
    <div style={{ minHeight: '100vh', width: 'auto' }}>
      <SvgSprites />
      <CabinetLayout title={t.title} subtitle={loading || isAuthenticated ? t.subtitle : t.guest}>
        {inbox}
      </CabinetLayout>
    </div>
  )
}
