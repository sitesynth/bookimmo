import React from 'react'
import AuthForm from './AuthForm.jsx'
import { useAuthCopy } from './authCopy.js'

const COPY = {
  en: { title: 'Update Password' },
  de: { title: 'Passwort ändern' },
}

export default function UpdatePasswordPageDetails() {
  const { lang, panel } = useAuthCopy()
  const t = lang === 'de' ? COPY.de : COPY.en

  return (
    <>
      <section className="framer-1krwkq3" name="Page Details"><div className="framer-vehq7n hidden-j9lp3u hidden-r0u04m" name="PROPERTIES IN THE AREA" style={{}}><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" width="4628" height="6383" sizes="(min-width: 1200px) min(max(50vw, 1px), 800px), (min-width: 810px) and (max-width: 1199px) min(max(50vw, 1px), 800px), (max-width: 809px) min(max(50vw, 1px), 800px)" srcSet="/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 742w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 1484w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 2969w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 4628w" src="/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg" alt={panel.backgroundAlt} style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "cover"}} /></div><div className="framer-17dacc8" name="Texts, Image"><div className="framer-cspmuo" name="Texts"><div className="framer-13on67u" style={{transform: "none"}}><h2 style={{'--font-selector': "R0Y7QnJpY29sYWdlIEdyb3Rlc3F1ZS01MDA=", '--framer-font-family': "\"Bricolage Grotesque\", \"Bricolage Grotesque Placeholder\", sans-serif", '--framer-font-size': "40px", '--framer-font-weight': "500", '--framer-letter-spacing': "-2px", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">{panel.titleTop}{' '}<span style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}} className="framer-text"><br className="framer-text" /></span>{panel.titleBottom}</h2></div><div className="framer-19n3806" style={{transform: "none"}}><p style={{'--font-selector': "R0Y7TGV4ZW5kLXJlZ3VsYXI=", '--framer-font-family': "\"Lexend\", \"Lexend Placeholder\", sans-serif", '--framer-line-height': "1.5em", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">{panel.text}</p></div></div><div className="framer-m9lj3p" name="Dashboard Image"><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" sizes="(min-width: 1200px) 800px, (min-width: 810px) and (max-width: 1199px) 800px, (max-width: 809px) 800px" srcSet="/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 512w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 1024w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 2048w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 3532w" src="/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png" alt={panel.dashboardAlt} style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "fill"}} /></div></div></div></div><div className="framer-1x2wo46" name="Form" style={{}}><div className="framer-17iwzme" name="Form"><div className="framer-qpakmb" style={{}}><h4 className="framer-text framer-styles-preset-r6sbcj" style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}}>{t.title}</h4></div><div className="framer-17ilwiq" name="Form"><div className="framer-nzli75" name="Form"><AuthForm mode="update" /></div></div></div></div></section>
    </>
  )
}
