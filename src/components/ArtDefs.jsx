import React from 'react'

// Shared gradients and shadows for the line drawings, in the style of the pillar icons.
// Mounted once at the app root; kept out of display:none so every page can reference it.
export const PAPER_G = 'url(#bi-paper)'
export const ORANGE_G = 'url(#bi-orange)'
export const PEACH_G = 'url(#bi-peach)'
export const INK_G = 'url(#bi-ink)'
export const DROP = 'url(#bi-drop)'
export const SOFT_DROP = 'url(#bi-soft)'

export default function ArtDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="bi-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f3ede4" />
        </linearGradient>
        <linearGradient id="bi-orange" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9a60" />
          <stop offset="0.5" stopColor="#ff6625" />
          <stop offset="1" stopColor="#d94d17" />
        </linearGradient>
        <linearGradient id="bi-peach" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6f0" />
          <stop offset="1" stopColor="#ffd2ba" />
        </linearGradient>
        <linearGradient id="bi-ink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3c46" />
          <stop offset="1" stopColor="#191a20" />
        </linearGradient>
        <filter id="bi-drop" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#8a3a12" floodOpacity="0.18" />
        </filter>
        <filter id="bi-soft" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#8a3a12" floodOpacity="0.26" />
        </filter>
      </defs>
    </svg>
  )
}
