import React from 'react'
import { useFramerAppear } from '../hooks/useFramerAppear.js'
import SvgSprites from '../components/SvgSprites.jsx'
import Section0 from '../components/Section0.jsx'
import TermsOfServiceHero from '../components/TermsOfServiceHero.jsx'
import ClubFooter from '../components/ClubFooter.jsx'
import Variant1 from '../components/Variant1.jsx'
import { LEGAL_CSS } from '../components/legalCss.js'

export default function TermsOfServicePage() {
  useFramerAppear()
  return (
    <div className="framer-2CYZl framer-77SxD framer-Sscx1 framer-YPkpu framer-1z09nd8 framer-f8vvx framer-HOibb framer-43ZH4 framer-KnW9u framer-rEghC framer-72rtr7" style={{minHeight:'100vh',width:'auto'}}>
      <SvgSprites />
      <style>{LEGAL_CSS}</style>
      <Section0 />
      <TermsOfServiceHero />
      <ClubFooter />
      <Variant1 />
    </div>
  )
}
