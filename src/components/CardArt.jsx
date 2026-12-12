import React from 'react'
import { PAPER_G, ORANGE_G, PEACH_G, INK_G, DROP, SOFT_DROP } from './ArtDefs.jsx'

const INK = 'rgba(25,26,32,0.88)'
const ORANGE = 'rgb(255,102,37)'
const SOFT = 'rgb(255,214,194)'
const LINE = 'rgba(25,26,32,0.14)'

const ART = {
  // streets, homes and a magnifier over one of them
  search: (
    <>
      <path d="M0 96H320M0 44H320M84 0V140M232 0V140" stroke="#fff" strokeWidth="12" />
      <g fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="2">
        <path d="M30 80V66l16-13 16 13v14z" />
        <path d="M254 82V68l16-13 16 13v14z" />
        <path d="M262 32V20l13-10 13 10v12z" />
      </g>
      <circle cx="156" cy="66" r="40" fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="4" />
      <path d="M135 86V62l21-18 21 18v24z" fill={PEACH_G} stroke={INK} strokeWidth="2" />
      <path d="M150 86V72h12v14" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
      <path d="M186 96l28 26" stroke={ORANGE} strokeWidth="10" />
    </>
  ),
  // a profile sheet that is nearly filled in
  profile: (
    <>
      <rect x="62" y="20" width="196" height="140" rx="12" fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="2" />
      <circle cx="102" cy="60" r="21" fill={PEACH_G} />
      <circle cx="102" cy="55" r="7.5" fill={INK_G} />
      <path d="M88 74c2-8 8-11 14-11s12 3 14 11" fill={INK_G} />
      <path d="M138 52h88M138 68h60" stroke={LINE} strokeWidth="7" />
      <path d="M84 100h152" stroke={LINE} strokeWidth="9" />
      <path d="M84 100h112" stroke={ORANGE} strokeWidth="9" />
      <path d="M84 122h96" stroke={LINE} strokeWidth="7" />
      <circle cx="252" cy="30" r="19" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
      <path d="M243 30l6 6 12-13" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  ),
  // the application folder: ID, checked certificate, income sheet
  folder: (
    <>
      <path d="M58 128V34a8 8 0 018-8h58l14 16h116a8 8 0 018 8v78z" fill={PEACH_G} stroke={INK} strokeWidth="2" />
      <path d="M92 108V56h56v52" fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="2" />
      <circle cx="120" cy="74" r="9" fill={INK_G} />
      <path d="M106 94c2-8 8-11 14-11s12 3 14 11" fill={INK_G} />
      <path d="M172 108V50h60v58" fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="2" />
      <path d="M183 64h38M183 76h38M183 88h24" stroke={LINE} strokeWidth="6" />
      <path d="M46 94h228l-10 36H56z" fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="2" />
      <path d="M92 112h70" stroke={LINE} strokeWidth="7" />
      <circle cx="262" cy="42" r="21" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
      <path d="M252 42l7 7 13-14" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  ),
  // a letter on its way
  applications: (
    <>
      <rect x="36" y="56" width="112" height="72" rx="8" fill={PAPER_G} filter={DROP} stroke={INK} strokeWidth="2" />
      <path d="M38 60l54 38 54-38" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M158 96c34 6 50-8 52-30s14-30 32-28" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="2 9" />
      <path d="M236 34l60-20-26 56-9-23z" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
      <path d="M261 47l35-33" stroke={INK} strokeWidth="2" />
    </>
  ),
}

export default function CardArt({ name }) {
  return (
    <svg viewBox="0 0 320 140" aria-hidden="true" preserveAspectRatio={name === 'folder' ? 'xMidYMid meet' : 'xMidYMid slice'} strokeLinecap="round" strokeLinejoin="round"
      style={{ display: 'block', width: '100%', height: 140, marginBottom: 20, borderRadius: 14, backgroundColor: 'rgb(244,239,231)' }}>
      {ART[name]}
    </svg>
  )
}

const HOUSE = 'M112 162V82L180 26l68 56v80z'

// Line drawing for the readiness panel: the home gets traced in orange as the profile fills up.
export function ReadinessArt({ percent }) {
  const value = Math.max(0, Math.min(100, Number(percent) || 0))
  return (
    <svg viewBox="0 0 360 176" role="img" aria-label={`${value}%`} fill="none" strokeLinecap="round" strokeLinejoin="round"
      style={{ display: 'block', width: '100%', maxHeight: 220, marginTop: 10 }}>
      <g stroke="rgba(25,26,32,0.28)" strokeWidth="1.5">
        <path d="M8 162h344" />
        <path d="M30 162v-36l28-22 28 22v36M46 162v-18h14v18" />
        <path d="M284 162v-48h46v48M294 126h8M312 126h8M294 142h8M312 142h8" />
        <path d="M266 162v-14M266 148c-9 0-12-8-9-14 2-6 6-12 9-12s7 6 9 12c3 6 0 14-9 14z" />
        <circle cx="306" cy="40" r="14" />
        <path d="M306 14v6M306 60v6M280 40h6M326 40h6M36 44c2-9 16-10 20-2 6-4 16 0 14 8H34c-6 0-5-7 2-6z" />
      </g>
      <path d={HOUSE} stroke="rgba(25,26,32,0.45)" strokeWidth="3" strokeDasharray="3 9" />
      {value > 0 ? <path d={HOUSE} pathLength="100" stroke={ORANGE} strokeWidth="5" strokeDasharray={`${value} 100`} /> : null}
      <circle cx="112" cy="162" r="5" fill={ORANGE_G} filter={SOFT_DROP} />
      <text x="180" y="128" textAnchor="middle" fill={INK_G} style={{ fontFamily: '"Lexend", sans-serif', fontSize: 38, fontWeight: 700 }}>
        {value}%
      </text>
    </svg>
  )
}
