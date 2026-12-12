// English for a German listing, fetched in the background: { original: translation }.
// The page shows the German text until it arrives, and keeps it if there is no translator.
import { useEffect, useState } from 'react'
import { apiRequest } from '../lib/api.js'

const NONE = {}

export function useTranslation(property, lang) {
  const [done, setDone] = useState({ id: '', strings: NONE })
  const [busy, setBusy] = useState(false)
  const id = property?.id || ''
  const source = property?.source || ''
  // an agency's flat comes with its English already written
  const own = property?.translations

  useEffect(() => {
    setBusy(false)
    if (!id || own || lang === 'de') return undefined
    let alive = true
    async function load() {
      const { available } = await apiRequest('/api/translate')
      if (!available || !alive) return
      setBusy(true)
      const data = await apiRequest('/api/translate', { method: 'POST', body: JSON.stringify({ source, id, lang: 'en' }) })
      if (alive) setDone({ id, strings: data.strings || NONE })
    }
    load().catch(() => {}).finally(() => { if (alive) setBusy(false) })
    return () => { alive = false }
  }, [id, source, lang, own])

  if (own) return { strings: lang === 'de' ? NONE : own, busy: false }
  return { strings: lang !== 'de' && done.id === id ? done.strings : NONE, busy }
}
