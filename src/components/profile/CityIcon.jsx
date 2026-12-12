// One landmark per city, drawn like the houses in the footer: ink outline, peach fill, orange accents.
import React from 'react'

const P = '#ffe0cc' // peach
const W = '#fff8f2' // cream
const O = 'rgb(255,102,37)'
const ground = <path d="M3 52h66" />

const ART = {
  // Brandenburg Gate with the quadriga
  Berlin: (
    <>
      {[10, 20.5, 31, 42, 52.5].map((x) => <rect key={x} x={x} y="27" width="5.500" height="25" fill={W} />)}
      <rect x="7" y="20" width="54" height="7" fill={P} />
      <path d="M25 20v-5h22v5" fill={P} />
      <path d="M30 15c0-4 3-6 6-6s6 2 6 6z" fill={O} />
      <path d="M36 9V4M36 4h6l-2 2 2 2h-6" />
    </>
  ),
  // Frauenkirche: the long steep roof and the two towers with their round "Welsche Haube" caps
  'München': (
    <>
      <path d="M5 52V39h32v13" fill={W} />
      <path d="M5 39l7-17h19l6 17z" fill={O} />
      <path d="M11 52v-7a2 2 0 014 0v7m6 0v-7a2 2 0 014 0v7" />
      {[37, 53].map((x) => (
        <g key={x}>
          <rect x={x} y="23" width="12" height="29" fill={W} />
          <rect x={x + 1.5} y="17" width="9" height="6" fill={W} />
          <path d={`M${x + 0.5} 17c0-4 2-5 3-6 .8-.8 1-2 1-3h3c0 1 .2 2.200 1 3 1 1 3 2 3 6z`} fill={P} />
          <path d={`M${x + 6} 8V3`} />
          <circle cx={x + 6} cy="29" r="2" />
          <path d={`M${x + 6} 36v6`} />
        </g>
      ))}
      <path d="M49 52V40h4v12" fill={P} />
    </>
  ),
  // bank towers on the Main
  'Frankfurt am Main': (
    <>
      <rect x="10" y="30" width="14" height="22" fill={W} />
      <path d="M28 52V16l14 6v30z" fill={P} />
      <path d="M33 17V6" />
      <rect x="46" y="24" width="15" height="28" fill={W} />
      <path d="M49 30h9m-9 6h9m-9 6h9M14 36h6m-6 6h6" stroke={O} />
      <path d="M31 28l8 2m-8 6l8 1m-8 7h8" />
    </>
  ),
  // Elbphilharmonie: glass waves on the old warehouse
  Hamburg: (
    <>
      <rect x="12" y="33" width="48" height="16" fill={P} />
      <path d="M12 33V17c6 8 12 8 16 0 4 9 11 9 15-6 4 11 11 12 17 6v16z" fill={W} />
      <path d="M19 41h4m9 0h4m9 0h4" stroke={O} strokeWidth="3" />
      <path d="M6 55c4-3 8-3 12 0s8 3 12 0 8-3 12 0 8 3 12 0 8-3 12 0" stroke={O} />
    </>
  ),
  // the cathedral
  'Köln': (
    <>
      <path d="M29 52V30l7-8 7 8v22" fill={P} />
      {[14, 43].map((x) => (
        <g key={x}>
          <rect x={x} y="28" width="15" height="24" fill={W} />
          <path d={`M${x} 28l7.5-22 7.500 22z`} fill={W} />
          <path d={`M${x + 7.5} 6V2M${x + 7.5} 34v10`} />
        </g>
      ))}
      <path d="M33 52v-9a3 3 0 016 0v9" fill={O} />
      <circle cx="36" cy="32" r="2.500" fill={W} />
    </>
  ),
}

export default function CityIcon({ city }) {
  return (
    <svg width="72" height="58" viewBox="0 0 72 58" fill="none" stroke="rgb(25,26,32)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ maxWidth: '100%' }}>
      {ART[city] || <path d="M16 52V30l20-16 20 16v22z" fill={P} />}
      {city === 'Hamburg' ? null : ground}
    </svg>
  )
}
