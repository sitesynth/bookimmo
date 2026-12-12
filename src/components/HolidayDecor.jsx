// The dress of the closing call: baubles to play with, and around Christmas also falling snow
// and a string of lights. The season runs from the end of November to 6 January.
import React, { useRef } from 'react'
import BaubleField from './BaubleField.jsx'
import { useInView } from '../hooks/useInView.js'

export function isHolidaySeason(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()
  return month === 11 || (month === 10 && day >= 25) || (month === 0 && day <= 6)
}

// fixed pseudo-random spread, so the snow looks the same on every render
const spread = (i, n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x) }
const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: `${(spread(i + 1, 1) * 100).toFixed(2)}%`,
  size: `${(3 + spread(i + 1, 2) * 5).toFixed(1)}px`,
  time: `${(8 + spread(i + 1, 3) * 9).toFixed(1)}s`,
  delay: `${(-spread(i + 1, 4) * 17).toFixed(1)}s`,
  drift: `${(spread(i + 1, 5) * 80 - 40).toFixed(0)}px`,
  opacity: (0.45 + spread(i + 1, 6) * 0.5).toFixed(2),
}))

const BULBS = ['#ffe08a', '#7ee2a8', '#fff', '#8fd3ff', '#ffb3c7']

const RED = { light: '#ff8f8f', mid: '#c9142b', dark: '#6d0513' }
const GOLD = { light: '#ffe9ae', mid: '#dca62f', dark: '#7a5408' }
const GREEN = { light: '#8fe0b4', mid: '#137a4a', dark: '#053820' }
const SILVER = { light: '#fff', mid: '#dfe6f2', dark: '#8b98b5' }
const ORANGE = { light: 'rgb(255,196,150)', mid: 'rgb(255,118,46)', dark: 'rgb(170,52,6)' }

// x: where the thread hangs, as a share of the width; small: the same on a phone (absent: not shown there)
const PLACES = [
  { x: 0.06, drop: 70, size: 84, small: 0.09 },
  { x: 0.13, drop: 165, size: 52 },
  { x: 0.2, drop: 52, size: 40 },
  { x: 0.79, drop: 60, size: 34 },
  { x: 0.855, drop: 200, size: 58 },
  { x: 0.935, drop: 92, size: 100, small: 0.91 },
]
const COLOURS = [RED, GOLD, SILVER, SILVER, RED, GREEN]
const FESTIVE = PLACES.map((place, i) => ({ ...place, ...COLOURS[i] }))
const PLAIN = PLACES.map((place) => ({ ...place, ...ORANGE }))

export default function HolidayDecor({ panel }) {
  const root = useRef(null)
  const inView = useInView(root)
  const holiday = isHolidaySeason()

  return (
    <div ref={root} className={`cta-space${inView ? '' : ' cta-still'}`} aria-hidden="true">
      {holiday ? (
        <>
          {FLAKES.map((f, i) => (
            <span key={i} className="xmas-flake" style={{ left: f.left, width: f.size, height: f.size, opacity: f.opacity, animationDuration: f.time, animationDelay: f.delay, '--drift': f.drift }} />
          ))}
          <svg className="xmas-garland" viewBox="0 0 1100 60" preserveAspectRatio="none">
            <path d="M0 6 Q 110 52 220 8 T 440 8 T 660 8 T 880 8 T 1100 8" fill="none" stroke="rgba(30,70,45,0.75)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
          {Array.from({ length: 19 }, (_, i) => {
            const x = (i + 0.5) / 19
            const sag = Math.abs(Math.sin(x * 5 * Math.PI))
            return <span key={i} className="xmas-bulb" style={{ left: `${x * 100}%`, top: 6 + sag * 22, background: BULBS[i % BULBS.length], color: BULBS[i % BULBS.length], animationDelay: `${(i % 5) * -0.45}s` }} />
          })}
        </>
      ) : null}
      <BaubleField balls={holiday ? FESTIVE : PLAIN} panel={panel} />
      <style>{`
        .cta-space { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
        .xmas-flake { position: absolute; top: -12px; border-radius: 50%; background: #fff; animation: xmas-fall linear infinite; }
        @keyframes xmas-fall { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(var(--drift), 680px, 0); } }
        .xmas-garland { position: absolute; top: 0; left: 0; width: 100%; height: 60px; }
        .xmas-bulb { position: absolute; width: 9px; height: 13px; margin-left: -4px; border-radius: 50% 50% 55% 55%; box-shadow: 0 0 12px 3px currentColor; animation: xmas-blink 2.2s ease-in-out infinite; }
        @keyframes xmas-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
        .cta-still .xmas-flake, .cta-still .xmas-bulb { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .xmas-flake { display: none; } .xmas-bulb { animation: none; } }
      `}</style>
    </div>
  )
}
