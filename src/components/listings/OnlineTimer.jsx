import React, { useSyncExternalStore } from 'react'

// One clock for every card on the page.
const listeners = new Set()
let now = Date.now()
let timer = null
function subscribe(listener) {
  listeners.add(listener)
  if (!timer) {
    now = Date.now()
    timer = setInterval(() => { now = Date.now(); listeners.forEach((call) => call()) }, 1000)
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size) { clearInterval(timer); timer = null }
  }
}

// The portals say "vor 9 Minuten" or "vor 2 Stunden" at the moment we read them. From that moment
// we know roughly when the listing went online and can count on. Older listings have no timer.
export function publishedAt(published, seenAt) {
  const ago = /^vor (\d+|einer|einem) (Sekunde|Minute|Stunde)/i.exec(String(published || ''))
  const seen = new Date(seenAt || '').getTime()
  if (!ago || !seen) return 0
  const n = /^\d+$/.test(ago[1]) ? Number(ago[1]) : 1
  return seen - n * { sekunde: 1000, minute: 60000, stunde: 3600000 }[ago[2].toLowerCase()]
}

const two = (value) => String(value).padStart(2, '0')

export default function OnlineTimer({ since, lang }) {
  const time = useSyncExternalStore(subscribe, () => now)
  const total = Math.max(0, Math.floor((time - since) / 1000))
  const days = Math.floor(total / 86400)
  const clock = `${two(Math.floor(total / 3600) % 24)}:${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`
  const label = lang === 'de' ? 'online seit' : 'online for'

  return (
    <span role="timer" aria-live="off" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, borderRadius: 999, padding: '6px 12px 6px 10px', border: '1px solid rgb(255,102,37)', backgroundColor: 'rgba(255,102,37,0.12)', color: 'rgb(178,62,10)', fontFamily: '"Lexend", sans-serif', fontSize: 12, whiteSpace: 'nowrap' }}>
      <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: 'rgb(255,102,37)', opacity: total % 2 ? 0.35 : 1, transition: 'opacity 0.6s ease' }} />
      {label}
      <b style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{days ? `${days}${lang === 'de' ? ' T ' : ' d '}` : ''}{clock}</b>
    </span>
  )
}
