import React from 'react'
import { useLocation } from 'react-router-dom'
import { readLang } from './authCopy.js'

const COPY = {
  en: { message: "Oops! We couldn't find that page :(", home: 'Go back home' },
  de: { message: 'Hoppla! Diese Seite haben wir nicht gefunden :(', home: 'Zur Startseite' },
}

export default function _404_404Section() {
  const { pathname } = useLocation()
  const t = readLang(pathname) === 'de' ? COPY.de : COPY.en

  return (
    <>
      <section className="framer-mk6y3" id="hero" name="404 Section"><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" width="1024" height="1024" sizes="(min-width: 1200px) 100vw, (min-width: 810px) and (max-width: 1199px) 100vw, (max-width: 809px) 100vw" srcSet="/assets/images/NnWHDoUZAz2xJzmnhaWWD03gzY0.png 512w,/assets/images/NnWHDoUZAz2xJzmnhaWWD03gzY0.png 1024w" src="/assets/images/NnWHDoUZAz2xJzmnhaWWD03gzY0.png" alt="" style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "cover"}} /></div><div className="framer-zpyrx9" name="Hero Text &amp; Button Stack"><div className="ssr-variant hidden-1uexqhe"><div className="framer-s020rt" style={{}}><h1 style={{'--font-selector': "R0Y7QnJpY29sYWdlIEdyb3Rlc3F1ZS01MDA=", '--framer-font-family': "\"Bricolage Grotesque\", \"Bricolage Grotesque Placeholder\", sans-serif", '--framer-font-size': "200px", '--framer-font-weight': "500", '--framer-letter-spacing': "-5px", '--framer-line-height': "0.9em", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">404</h1></div></div><div className="ssr-variant hidden-akrjhq hidden-1fubwms"><div className="framer-s020rt" style={{}}><h1 style={{'--font-selector': "R0Y7QnJpY29sYWdlIEdyb3Rlc3F1ZS01MDA=", '--framer-font-family': "\"Bricolage Grotesque\", \"Bricolage Grotesque Placeholder\", sans-serif", '--framer-font-size': "160px", '--framer-font-weight': "500", '--framer-letter-spacing': "-5px", '--framer-line-height': "0.9em", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">404</h1></div></div><div className="framer-da93w1" name="Hero Button" style={{}}><div className="framer-w4x3m6" style={{}}><p className="framer-text framer-styles-preset-1fpjbqc" style={{'--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}}>{t.message}</p></div><a className="framer-12em8co framer-1wk5s6j" name="Button Copy 2" href="./"><div className="framer-vfzi15" style={{transform: "none"}}><p className="framer-text framer-styles-preset-ia5eoh" style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}}>{t.home}</p></div></a></div></div></section>
    </>
  )
}
