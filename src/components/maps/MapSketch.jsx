import React from 'react'

// A pale, symbolic street map (Google-Maps-like greys) used as a preview or placeholder behind the real map.
export default function MapSketch({ style }) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', ...style }}>
      <rect width="400" height="240" fill="#eceef1" />
      <path d="M0 150c40-10 70 10 110 0s70-40 120-34 80 30 170 18v26c-80 12-120-12-168-18s-72 26-120 36S30 172 0 178z" fill="#d6e3ee" />
      <path d="M262 18h70v52h-70zM30 196h78v44H30z" fill="#dfeadd" />
      <g stroke="#ffffff" strokeLinecap="round" fill="none">
        <path d="M0 52h400M0 214h400M96 0v240M318 0v240" strokeWidth="9" />
        <path d="M0 102h400M206 0v240M30 0l120 240M260 240L400 110" strokeWidth="5" />
        <path d="M0 24h400M0 78h260M150 130h250M0 190h400M54 0v240M150 0v130M250 0v100M368 0v240M290 130v110" strokeWidth="2.5" />
      </g>
      <g stroke="#f6d9a8" strokeLinecap="round" fill="none" strokeWidth="9">
        <path d="M0 52h400" />
      </g>
      <g fill="#ffffff" stroke="rgba(25,26,32,0.12)" strokeWidth="1">
        <circle cx="130" cy="88" r="6" />
        <circle cx="236" cy="70" r="6" />
        <circle cx="280" cy="168" r="6" />
        <circle cx="76" cy="122" r="6" />
      </g>
      <g fill="#ff6625">
        <circle cx="130" cy="88" r="3" />
        <circle cx="236" cy="70" r="3" />
        <circle cx="280" cy="168" r="3" />
        <circle cx="76" cy="122" r="3" />
      </g>
    </svg>
  )
}
