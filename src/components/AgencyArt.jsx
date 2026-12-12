import React from 'react'
import { PAPER_G, ORANGE_G, PEACH_G, INK_G, DROP, SOFT_DROP } from './ArtDefs.jsx'

// Line drawings for the partner page, in the same hand as CardArt.
const INK = 'rgba(25,26,32,0.88)'
const ORANGE = 'rgb(255,102,37)'
const SOFT = 'rgb(255,214,194)'
const LINE = 'rgba(25,26,32,0.14)'
const PAPER = { fill: PAPER_G, filter: DROP, stroke: INK, strokeWidth: 2 }
const STROKE = { fill: 'none', stroke: INK, strokeWidth: 2.5 }

const check = (x, y, r = 14) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
    <path d={`M${x - r * 0.45} ${y}l${r * 0.33} ${r * 0.33} ${r * 0.62}-${r * 0.66}`} fill="none" stroke="#fff" strokeWidth="3" />
  </g>
)
const person = (x, y, fill = PEACH_G) => (
  <g>
    <rect x={x} y={y} width="62" height="78" rx="8" {...PAPER} />
    <circle cx={x + 31} cy={y + 28} r="16" fill={fill} />
    <circle cx={x + 31} cy={y + 24} r="6" fill={INK_G} />
    <path d={`M${x + 20} ${y + 40}c2-7 6-9 11-9s9 2 11 9`} fill={INK_G} />
    <path d={`M${x + 14} ${y + 57}h34M${x + 18} ${y + 68}h26`} stroke={LINE} strokeWidth="5" />
  </g>
)
const house = (x, y, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 70V30L40 0l40 30v40z" {...PAPER} />
    <path d="M31 70V46h18v24" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
  </g>
)
const key = (x, y) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx="16" cy="16" r="15" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
    <circle cx="12" cy="16" r="4.5" fill="#fff" />
    <path d="M31 16h44M63 16v13M75 16v9" {...STROKE} strokeWidth="6" />
  </g>
)

const ART = {
  // hero: candidates, the signed lease, the handover
  journey: {
    box: '0 0 760 160',
    body: (
      <>
        <path d="M20 140h720" stroke={LINE} strokeWidth="3" />
        {person(34, 50)}
        {person(106, 38)}
        {person(178, 50)}
        {check(168, 38)}
        <path d="M258 90c24-22 46-22 70 0" {...STROKE} strokeDasharray="2 9" />
        <rect x="338" y="26" width="92" height="114" rx="8" {...PAPER} />
        <path d="M354 50h60M354 66h60M354 82h40" stroke={LINE} strokeWidth="6" />
        <path d="M356 116c8-14 14-14 14-4s6 8 12-4 10 8 16 4 8-4 14-2" {...STROKE} />
        {check(430, 28)}
        <path d="M446 90c24-22 46-22 70 0" {...STROKE} strokeDasharray="2 9" />
        {key(528, 76)}
        {house(636, 62, 1.1)}
      </>
    ),
  },
  agreement: {
    body: (
      <>
        <rect x="100" y="16" width="96" height="120" rx="8" {...PAPER} />
        <path d="M116 40h62M116 56h62M116 72h40" stroke={LINE} strokeWidth="6" />
        <path d="M118 102c8-14 14-14 14-4s6 8 12-4 10 8 18 2" {...STROKE} />
        <path d="M208 54l30 10v20c0 20-14 30-30 36-16-6-30-16-30-36V64z" fill={PEACH_G} stroke={INK} strokeWidth="2" />
        <path d="M196 86l9 9 16-18" {...STROKE} strokeWidth="4" />
      </>
    ),
  },
  share: {
    body: (
      <>
        {house(40, 30)}
        <path d="M134 66h56M178 54l14 12-14 12" {...STROKE} />
        <rect x="206" y="22" width="76" height="52" rx="7" {...PAPER} />
        <rect x="216" y="32" width="24" height="18" rx="3" fill={PEACH_G} />
        <path d="M248 36h24M248 48h16M216 62h56" stroke={LINE} strokeWidth="5" />
        <rect x="222" y="82" width="76" height="46" rx="7" {...PAPER} />
        <circle cx="240" cy="105" r="10" fill={ORANGE_G} filter={SOFT_DROP} />
        <path d="M258 99h28M258 111h18" stroke={LINE} strokeWidth="5" />
      </>
    ),
  },
  candidates: {
    body: (
      <>
        {person(52, 40)}
        {person(128, 26)}
        {person(204, 40)}
        {check(110, 40, 13)}
        {check(190, 26, 13)}
        {check(266, 40, 13)}
      </>
    ),
  },
  viewing: {
    body: (
      <>
        <path d="M70 128V24h66v104" fill={PEACH_G} stroke={INK} strokeWidth="2" />
        <circle cx="122" cy="80" r="5" fill={INK_G} />
        <path d="M48 128h110" {...STROKE} />
        <rect x="176" y="34" width="104" height="88" rx="9" {...PAPER} />
        <path d="M176 58h104M200 24v18M256 24v18" {...STROKE} />
        <path d="M194 74h16M220 74h16M246 74h16M194 96h16M246 96h16" stroke={LINE} strokeWidth="8" />
        <rect x="216" y="86" width="24" height="20" rx="4" fill={ORANGE_G} filter={SOFT_DROP} />
      </>
    ),
  },
  invoice: {
    body: (
      <>
        <path d="M108 18h104v112l-13-9-13 9-13-9-13 9-13-9-13 9-13-9-13 9z" {...PAPER} />
        <path d="M126 44h68M126 60h68M126 76h40" stroke={LINE} strokeWidth="6" />
        <circle cx="214" cy="96" r="27" fill={PEACH_G} stroke={INK} strokeWidth="2" />
        <path d="M224 86c-8-7-20-3-20 10s12 17 20 10M198 93h16M198 101h14" {...STROKE} strokeWidth="3.5" />
        {check(108, 24)}
      </>
    ),
  },
  fair: {
    body: (
      <>
        <path d="M160 28v96M124 126h72M88 40h144" {...STROKE} />
        <circle cx="160" cy="30" r="8" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2" />
        <path d="M88 40l-26 50M88 40l26 50M232 40l-26 50M232 40l26 50" {...STROKE} />
        <path d="M58 90h60c-4 16-16 22-30 22s-26-6-30-22z" fill={PEACH_G} stroke={INK} strokeWidth="2" />
        <path d="M202 90h60c-4 16-16 22-30 22s-26-6-30-22z" {...PAPER} />
      </>
    ),
  },
  // home page: your flat sits above the other listings, and people come to it
  onTop: {
    box: '0 0 420 300',
    // the tag says what listing costs the agency, not what the flat costs
    body: (label) => (
      <>
        <path d="M24 286h372" stroke={LINE} strokeWidth="3" />
        {[196, 240].map((y) => (
          <g key={y}>
            <rect x="96" y={y} width="228" height="36" rx="9" {...PAPER} />
            <rect x="106" y={y + 8} width="26" height="20" rx="4" fill="rgba(25,26,32,0.08)" />
            <path d={`M146 ${y + 13}h104M146 ${y + 24}h64`} stroke={LINE} strokeWidth="5" />
          </g>
        ))}
        <rect x="70" y="54" width="280" height="118" rx="14" fill={PEACH_G} filter={DROP} stroke={INK} strokeWidth="2.5" />
        {house(94, 74)}
        <path d="M200 92h116M200 112h88" stroke={INK} strokeOpacity="0.22" strokeWidth="7" />
        <rect x="200" y="130" width="124" height="26" rx="6" fill={ORANGE_G} stroke={INK} strokeWidth="2" />
        <text x="262" y="148" textAnchor="middle" fontFamily="Lexend, sans-serif" fontSize="13" fontWeight="700" fill="#fff">{label}</text>
        <circle cx="346" cy="54" r="30" fill={ORANGE_G} filter={SOFT_DROP} stroke={INK} strokeWidth="2.5" />
        <path d="M346 39l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3-9.3-4.9-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z" fill="#fff" />
        <path d="M46 46l10 10M36 74h13M74 26l3 13" {...STROKE} />
      </>
    ),
  },
  // closing: keys change hands in front of a home
  keys: {
    body: (
      <>
        <path d="M20 128h280" stroke={LINE} strokeWidth="3" />
        {house(48, 58)}
        {key(160, 68)}
        {check(262, 46, 18)}
      </>
    ),
  },
}

export default function AgencyArt({ name, style, label }) {
  const art = ART[name]
  return (
    <svg viewBox={art.box || '0 0 320 140'} aria-hidden="true" strokeLinecap="round" strokeLinejoin="round"
      style={{ display: 'block', width: '100%', height: 'auto', ...style }}>
      {typeof art.body === 'function' ? art.body(label) : art.body}
    </svg>
  )
}
