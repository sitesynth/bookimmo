import React from 'react'
import AuthForm from './AuthForm.jsx'
import { useAuthCopy } from './authCopy.js'

const COPY = {
  en: { title: 'Forgot Password' },
  de: { title: 'Passwort vergessen' },
}

export default function ForgotPasswordPageDetails() {
  const { lang, panel } = useAuthCopy()
  const t = lang === 'de' ? COPY.de : COPY.en

  return (
    <>
      <section className="framer-dgqqae" name="Page Details"><div className="framer-y2tlx3 hidden-1dnfy4t hidden-1j0ihj0" name="PROPERTIES IN THE AREA" style={{}}><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" width="4628" height="6383" sizes="(min-width: 1200px) min(max(50vw, 1px), 800px), (min-width: 810px) and (max-width: 1199px) min(max(50vw, 1px), 800px), (max-width: 809px) min(max(50vw, 1px), 800px)" srcSet="/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 742w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 1484w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 2969w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 4628w" src="/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg" alt={panel.backgroundAlt} style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "cover"}} /></div><div className="framer-1hjdulr" name="Texts, Image"><div className="framer-11pcpnx" name="Texts"><div className="framer-166k0u6" style={{transform: "none"}}><h2 style={{'--font-selector': "R0Y7QnJpY29sYWdlIEdyb3Rlc3F1ZS01MDA=", '--framer-font-family': "\"Bricolage Grotesque\", \"Bricolage Grotesque Placeholder\", sans-serif", '--framer-font-size': "40px", '--framer-font-weight': "500", '--framer-letter-spacing': "-2px", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">{panel.titleTop}{' '}<span style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}} className="framer-text"><br className="framer-text" /></span>{panel.titleBottom}</h2></div><div className="framer-13hsurj" style={{transform: "none"}}><p style={{'--font-selector': "R0Y7TGV4ZW5kLXJlZ3VsYXI=", '--framer-font-family': "\"Lexend\", \"Lexend Placeholder\", sans-serif", '--framer-line-height': "1.5em", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">{panel.text}</p></div></div><div className="framer-71irun" name="Dashboard Image"><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" sizes="(min-width: 1200px) 800px, (min-width: 810px) and (max-width: 1199px) 800px, (max-width: 809px) 800px" srcSet="/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 512w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 1024w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 2048w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 3532w" src="/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png" alt={panel.dashboardAlt} style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "fill"}} /></div></div></div></div><div className="framer-s1oq7r" name="Form" style={{}}><div className="framer-ul8kj3" name="Form"><div className="framer-17zpath" style={{}}><h4 className="framer-text framer-styles-preset-r6sbcj" style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}}>{t.title}</h4></div><div className="framer-1b06t42" name="Form"><div className="framer-18urh4a" name="Form"><AuthForm mode="reset" /></div></div></div></div></section>
    </>
  )
}
