// The listing's own texts. On English pages they are translated by themselves once the translator is set up.
import React, { useEffect, useState } from 'react'
import { apiRequest } from '../../lib/api.js'

const FONT = '"Lexend", sans-serif'
const INK = 'rgb(25,26,32)'
const NOTE = { margin: 0, fontFamily: FONT, fontSize: 12, color: 'rgba(25,26,32,0.5)' }

export default function Description({ sections, source, id, lang, heading, title }) {
  const [translated, setTranslated] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setTranslated(null); setBusy(false)
    if (lang === 'de') return undefined
    let alive = true
    async function load() {
      const { available } = await apiRequest('/api/translate')
      if (!available || !alive) return
      setBusy(true)
      const data = await apiRequest('/api/translate', { method: 'POST', body: JSON.stringify({ source, id, lang: 'en' }) })
      if (alive) setTranslated({ id, sections: data.sections })
    }
    // without a translation the German text simply stays
    load().catch(() => {}).finally(() => { if (alive) setBusy(false) })
    return () => { alive = false }
  }, [source, id, lang])

  const shown = translated?.id === id ? translated.sections : null

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontFamily: FONT, fontSize: 20, fontWeight: 600, color: INK }}>{heading}</h2>
        {busy ? <p style={NOTE}>Translating…</p> : null}
      </div>
      {(shown || sections).map((section, index) => (
        <div key={`${section.title}-${index}`} style={{ marginTop: index ? 20 : 0 }}>
          {section.title && section.title !== heading && section.title !== title ? <h3 style={{ margin: '0 0 8px', fontFamily: FONT, fontSize: 16, fontWeight: 600, color: INK }}>{section.title}</h3> : null}
          <p style={{ margin: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontFamily: FONT, fontSize: 14, lineHeight: 1.75, color: 'rgba(25,26,32,0.74)' }}>{section.text}</p>
        </div>
      ))}
      {shown ? <p style={{ ...NOTE, marginTop: 16 }}>Machine translation. The German text is what counts.</p> : null}
    </>
  )
}
