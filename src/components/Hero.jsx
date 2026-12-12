import React from 'react'
import { useLocation } from 'react-router-dom'
import HomeSearchForm from './HomeSearchForm.jsx'
import HeroTicker from './HeroTicker.jsx'
import HeroPill from './HeroPill.jsx'

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

const COPY = {
  en: { next: 'Your next', home: 'home', city: 'in a new city,', ai: 'by\u00a0AI' },
  de: { next: 'Dein neues', home: 'Zuhause', city: 'in neuer Stadt,', ai: 'per\u00a0KI' },
}

export default function Hero() {
  const { pathname } = useLocation()
  const t = readLang(pathname) === 'de' ? COPY.de : COPY.en
  return (
    <>
      {/* German words are longer: let the headline scale down on phones instead of being cut off */}
      {t === COPY.de ? <style>{`@media (max-width: 809px) { .framer-1oqa2t2 h1 { font-size: clamp(32px, 10.4vw, 52px) !important; } .framer-1oqa2t2 h1 span { font-size: inherit !important; } }`}</style> : null}
      {/* Narrow screens: the animated sign has no room beside the headline, so it sits above it */}
      <style>{`
        @media (max-width: 809px) {
          .framer-1oqa2t2 .framer-1du093q { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 14px !important; }
          .framer-1oqa2t2 .framer-lwwfas { display: block !important; order: -1; position: relative !important; flex: none !important; width: 130px !important; height: 68px !important; }
          .framer-1oqa2t2 .framer-lwwfas .framer-1ctuwx3 { position: absolute !important; inset: 0 !important; width: auto !important; height: auto !important; transform: none !important; }
        }
      `}</style>
      <section className="framer-1oqa2t2" style={{gap: 40, padding: "172px 0 96px"}}><div className="framer-r6linc" data-framer-appear-id="r6linc" style={{}}><div className="framer-bkwk62"><div className="framer-1du093q"><div className="framer-1tvwn6d" style={{transform: "none"}}><h1 className="framer-text framer-styles-preset-lz3mo3" style={{'--framer-text-alignment': "center"}}>{t.next} <span style={{'--framer-text-color': "var(--token-5c28b080-63a4-416d-b638-2f3867ab529e, rgb(255, 102, 37))"}} className="framer-text">{t.home}</span></h1></div><div className="framer-lwwfas hidden-1woyh6i"><div className="framer-1ctuwx3"><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><HeroPill /></div></div></div></div><div className="framer-1nob8pj"><div className="framer-hv0zx2" style={{transform: "none"}}><h1 className="framer-text framer-styles-preset-lz3mo3" style={{'--framer-text-alignment': "center"}}>{t.city} <span style={{'--framer-text-color': "var(--token-5c28b080-63a4-416d-b638-2f3867ab529e, rgb(255, 102, 37))"}} className="framer-text">{t.ai}</span></h1></div></div></div><div className="framer-e74vho" style={{transform: "none", width: "100%", maxWidth: "none"}}><HeroTicker /></div></div><HomeSearchForm /></section>
    </>
  )
}
