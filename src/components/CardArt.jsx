import React from 'react'

const INK = 'rgb(25,26,32)'
const ORANGE = 'rgb(255,102,37)'
const SOFT = 'rgb(255,214,194)'
const LINE = 'rgba(25,26,32,0.14)'

const ART = {
  // streets, homes and a magnifier over one of them
  search: (
    <>
      <path d="M0 96H320M0 44H320M84 0V140M232 0V140" stroke="#fff" strokeWidth="12" />
      <g fill="#fff" stroke={INK} strokeWidth="2">
        <path d="M30 80V66l16-13 16 13v14z" />
        <path d="M254 82V68l16-13 16 13v14z" />
        <path d="M262 32V20l13-10 13 10v12z" />
      </g>
      <circle cx="156" cy="66" r="40" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M135 86V62l21-18 21 18v24z" fill={SOFT} stroke={INK} strokeWidth="2.5" />
      <path d="M150 86V72h12v14" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
      <path d="M186 96l28 26" stroke={ORANGE} strokeWidth="10" />
    </>
  ),
  // a profile sheet that is nearly filled in
  profile: (
    <>
      <rect x="62" y="20" width="196" height="140" rx="12" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="102" cy="60" r="21" fill={SOFT} />
      <circle cx="102" cy="55" r="7.5" fill={INK} />
      <path d="M88 74c2-8 8-11 14-11s12 3 14 11" fill={INK} />
      <path d="M138 52h88M138 68h60" stroke={LINE} strokeWidth="7" />
      <path d="M84 100h152" stroke={LINE} strokeWidth="9" />
      <path d="M84 100h112" stroke={ORANGE} strokeWidth="9" />
      <path d="M84 122h96" stroke={LINE} strokeWidth="7" />
      <circle cx="252" cy="30" r="19" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
      <path d="M243 30l6 6 12-13" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  ),
  // what makes matches better: the place, the budget, the documents
  readiness: (
    <>
      <path d="M26 118h268" stroke={LINE} strokeWidth="3" />
      <path d="M70 110S42 82 42 62a28 28 0 0156 0c0 20-28 48-28 48z" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
      <circle cx="70" cy="62" r="10" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="160" cy="76" r="34" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="160" cy="76" r="25" fill={SOFT} />
      <path d="M172 65c-10-9-24-3-24 11s14 20 24 11M142 72h20M142 81h18" fill="none" stroke={INK} strokeWidth="3.5" />
      <path d="M222 28h38l20 20v62h-58z" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M260 28v20h20" fill="none" stroke={INK} strokeWidth="2.5" />
      <path d="M234 62h34M234 76h34M234 90h20" stroke={LINE} strokeWidth="6" />
    </>
  ),
  // a letter on its way
  applications: (
    <>
      <rect x="36" y="56" width="112" height="72" rx="8" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M38 60l54 38 54-38" fill="none" stroke={INK} strokeWidth="2.5" />
      <path d="M158 96c34 6 50-8 52-30s14-30 32-28" fill="none" stroke={INK} strokeWidth="2.5" strokeDasharray="2 9" />
      <path d="M236 34l60-20-26 56-9-23z" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
      <path d="M261 47l35-33" stroke={INK} strokeWidth="2.5" />
    </>
  ),
}

export default function CardArt({ name, style }) {
  return (
    <svg viewBox="0 0 320 140" aria-hidden="true" preserveAspectRatio="xMidYMid slice" strokeLinecap="round" strokeLinejoin="round"
      style={{ display: 'block', width: '100%', height: 140, marginBottom: 20, borderRadius: 14, backgroundColor: 'rgb(244,239,231)', ...style }}>
      {ART[name]}
    </svg>
  )
}
