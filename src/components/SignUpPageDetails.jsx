import React from 'react'
import AuthForm from './AuthForm.jsx'
import { useAuthCopy } from './authCopy.js'

const COPY = {
  en: { title: 'Sign Up', agentTitle: 'Agent Sign Up', login: 'Already have an account? Log in', agentLogin: 'Already have an agent account? Log in' },
  de: { title: 'Registrieren', agentTitle: 'Registrierung für Agenturen', login: 'Du hast schon ein Konto? Anmelden', agentLogin: 'Sie haben schon ein Agenturkonto? Anmelden' },
}

export default function SignUpPageDetails({ portal = 'client' }) {
  const { lang, panel } = useAuthCopy(portal)
  const t = lang === 'de' ? COPY.de : COPY.en

  const formColumnStyle = portal === 'agent'
    ? {
        minHeight: '100vh',
        height: 'auto',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        overflow: 'visible',
        boxSizing: 'border-box',
      }
    : {}

  const formShellStyle = portal === 'agent'
    ? {
        minHeight: '100vh',
        height: 'auto',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        overflow: 'visible',
        padding: '34px 40px 44px',
        boxSizing: 'border-box',
      }
    : {}

  return (
    <>
      <section className="framer-1pacash" name="Page Details" style={portal === 'agent' ? { minHeight: '100vh', height: 'auto', overflow: 'visible', alignItems: 'stretch' } : {}}><div className="framer-m6q4gx hidden-25whtu hidden-h698z3" name="PROPERTIES IN THE AREA" style={{}}><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" width="4628" height="6383" sizes="(min-width: 1200px) min(max(50vw, 1px), 800px), (min-width: 810px) and (max-width: 1199px) min(max(50vw, 1px), 800px), (max-width: 809px) min(max(50vw, 1px), 800px)" srcSet="/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 742w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 1484w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 2969w,/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg 4628w" src="/assets/images/INUjmEBNd03EBC1itr8j3dgp6Pc.jpg" alt={panel.backgroundAlt} style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "cover"}} /></div><div className="framer-uqjfl2" name="Texts, Image"><div className="framer-mp71uk" name="Texts"><div className="framer-dcxs18" style={{transform: "none"}}><h2 style={{'--font-selector': "R0Y7QnJpY29sYWdlIEdyოტesque-500", '--framer-font-family': "\"Bricolage Grotesque\", \"Bricolage Grotesque Placeholder\", sans-serif", '--framer-font-size': "40px", '--framer-font-weight': "500", '--framer-letter-spacing': "-2px", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">{panel.titleTop}<span style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}} className="framer-text"><br className="framer-text" /></span>{panel.titleBottom}</h2></div><div className="framer-c21rzd" style={{transform: "none"}}><p style={{'--font-selector': "R0Y7TGV4ZW5kLXJlZ3VsYXI=", '--framer-font-family': "\"Lexend\", \"Lexend Placeholder\", sans-serif", '--framer-line-height': "1.5em", '--framer-text-color': "var(--token-8162f168-ed62-49f3-b338-425fedfa1e6f, rgb(245, 245, 245))"}} className="framer-text">{panel.text}</p></div></div><div className="framer-m4gxd2" name="Dashboard Image"><div style={{position: "absolute", borderRadius: "inherit", top: "0", right: "0", bottom: "0", left: "0"}}><img decoding="async" sizes="(min-width: 1200px) 800px, (min-width: 810px) 800px, (max-width: 809px) 800px" srcSet="/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 512w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 1024w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 2048w,/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png 3532w" src="/assets/images/riqyDNDd7M0L5FHNG2upM8ZmHjk.png" alt={panel.dashboardAlt} style={{display: "block", width: "100%", height: "100%", borderRadius: "inherit", objectPosition: "center", objectFit: "fill"}} /></div></div></div></div><div className="framer-ydefto" name="Form" style={formColumnStyle}><div className="framer-1cdyt13" name="Form" style={formShellStyle}><div className="framer-a6skdv" name="Logo"><div className="framer-yd0pru-container"><a className="framer-mnKiU framer-1qimhvi framer-v-1qimhvi framer-10mvgml" data-framer-appear-id="appear-216" style={{height: "100%", width: "100%"}} href="./"><div style={{imageRendering: "pixelated", flexShrink: "0", fill: "rgba(0,0,0,1)", color: "rgba(0,0,0,1)"}} className="framer-1h5i29g" aria-hidden="true"><div className="svgContainer" style={{width: "100%", height: "100%", aspectRatio: "inherit"}}><svg style={{width: "100%", height: "100%"}} viewBox="0 0 158 25"><use href="#svg-1511956643_7697"></use></svg></div></div></a></div></div><div className="framer-bfbekv" style={{}}><h4 className="framer-text framer-styles-preset-r6sbcj" style={{'--framer-text-color': "var(--token-3991cae2-fa00-4648-803b-711c24c1718d, rgb(25, 26, 32))"}}>{portal === 'agent' ? t.agentTitle : t.title}</h4></div><div className="framer-h41lad" name="Form"><AuthForm mode="signup" portal={portal} /><div className="framer-sk7dz1" name="Create account &amp; Forgot password"><div className="framer-1jiagj2" style={{transform: "none"}}><p className="framer-text framer-styles-preset-ia5eoh"><a className="framer-text framer-styles-preset-kik3y8" href={portal === 'agent' ? './agent-log-in' : './log-in'}>{portal === 'agent' ? t.agentLogin : t.login}</a></p></div></div></div></div></div></section>
    </>
  )
}
