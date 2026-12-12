import React from 'react'
import { useLocation } from 'react-router-dom'
import SvgSprites from '../components/SvgSprites.jsx'
import CabinetLayout from '../components/cabinet/CabinetLayout.jsx'
import ProfileShell from '../components/profile/ProfileShell.jsx'

const TITLES = {
  en: { title: 'Profile', subtitle: 'The profile the club uses to apply for you.' },
  de: { title: 'Profil', subtitle: 'Das Profil, mit dem sich der Club für dich bewirbt.' },
}

export default function AccountPage() {
  const { pathname } = useLocation()
  const copy = /^\/de(\/|$)/.test(pathname) ? TITLES.de : TITLES.en
  return (
    <div style={{ minHeight: '100vh', width: 'auto' }}>
      <SvgSprites />
      <CabinetLayout
        title={copy.title}
        subtitle={copy.subtitle}
      >
        <ProfileShell />
      </CabinetLayout>
    </div>
  )
}
