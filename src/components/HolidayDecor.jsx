// Christmas dress for the closing call: falling snow, a string of lights and baubles that swing.
// It shows from the end of November to 6 January and takes itself down afterwards.
import React from 'react'

export function isHolidaySeason(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()
  return month === 11 || (month === 10 && day >= 25) || (month === 0 && day <= 6)
}

// fixed pseudo-random spread, so the snow looks the same on every render
const spread = (i, n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x) }
const FLAKES = Array.from({ length: 46 }, (_, i) => ({
  left: `${(spread(i + 1, 1) * 100).toFixed(2)}%`,
  size: `${(2 + spread(i + 1, 2) * 6).toFixed(1)}px`,
  time: `${(7 + spread(i + 1, 3) * 9).toFixed(1)}s`,
  delay: `${(-spread(i + 1, 4) * 16).toFixed(1)}s`,
  drift: `${(spread(i + 1, 5) * 80 - 40).toFixed(0)}px`,
  opacity: (0.45 + spread(i + 1, 6) * 0.5).toFixed(2),
}))

const BULBS = ['#ffe08a', '#7ee2a8', '#fff', '#8fd3ff', '#ffb3c7']

export default function HolidayDecor() {
  return (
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

      {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`xmas-ball xmas-ball-${n}`}><i /></span>)}

      <style>{`
        .xmas-flake { position: absolute; top: -12px; border-radius: 50%; background: #fff; box-shadow: 0 0 6px rgba(255,255,255,0.8); animation: xmas-fall linear infinite; }
        @keyframes xmas-fall { from { transform: translate3d(0, 0, 0); top: -12px; } to { transform: translate3d(var(--drift), 0, 0); top: 104%; } }
        .xmas-garland { position: absolute; top: 0; left: 0; width: 100%; height: 60px; }
        .xmas-bulb { position: absolute; width: 9px; height: 13px; margin-left: -4px; border-radius: 50% 50% 55% 55%; box-shadow: 0 0 12px 3px currentColor; animation: xmas-blink 2.2s ease-in-out infinite; }
        @keyframes xmas-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
        /* a bauble hangs on its thread from the top edge and swings around that point */
        .xmas-ball { position: absolute; top: 0; width: var(--size); height: calc(var(--drop) + var(--size)); transform-origin: 50% 0; translate: calc(var(--mx, 0) * var(--depth)) 0; transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1); animation: xmas-swing var(--time) ease-in-out infinite alternate; }
        .xmas-ball::before { content: ''; position: absolute; left: 50%; top: 0; width: 1.5px; height: var(--drop); background: rgba(255,240,215,0.75); }
        .xmas-ball i { position: absolute; left: 0; bottom: 0; width: var(--size); height: var(--size); border-radius: 50%; background: radial-gradient(circle at 32% 28%, #fff 0%, var(--light) 16%, var(--mid) 52%, var(--dark) 100%); box-shadow: 0 18px 34px rgba(110,30,0,0.35), inset -6px -10px 20px rgba(0,0,0,0.22); }
        .xmas-ball i::before { content: ''; position: absolute; left: 50%; top: -7px; width: 30%; height: 11px; margin-left: -15%; border-radius: 3px; background: linear-gradient(90deg, #a8791f, #ffe59a 45%, #b9872a); }
        .xmas-ball i::after { content: '✦'; position: absolute; inset: 0; display: grid; place-items: center; color: rgba(255,255,255,0.75); font-size: calc(var(--size) * 0.36); }
        @keyframes xmas-swing { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
        .xmas-ball-1 { --size: 84px; --drop: 70px; --time: 3.6s; --depth: 60px; left: 7%; --light: #ff8f8f; --mid: #c9142b; --dark: #6d0513; }
        .xmas-ball-2 { --size: 50px; --drop: 168px; --time: 2.9s; --depth: -36px; left: 17%; --light: #ffe9ae; --mid: #dca62f; --dark: #7a5408; }
        .xmas-ball-3 { --size: 104px; --drop: 96px; --time: 4.2s; --depth: 80px; right: 5%; --light: #8fe0b4; --mid: #137a4a; --dark: #053820; }
        .xmas-ball-4 { --size: 58px; --drop: 214px; --time: 3.2s; --depth: -50px; right: 16%; --light: #ff8f8f; --mid: #c9142b; --dark: #6d0513; }
        .xmas-ball-5 { --size: 32px; --drop: 52px; --time: 2.5s; --depth: 24px; right: 25%; --light: #fff; --mid: #dfe6f2; --dark: #8b98b5; }
        @media (max-width: 640px) { .xmas-ball-2, .xmas-ball-4, .xmas-ball-5 { display: none; } .xmas-ball-1, .xmas-ball-3 { --size: 34px; --drop: 34px; } .xmas-ball-1 { left: 4%; } .xmas-ball-3 { right: 4%; } .xmas-ball i::before { top: -5px; height: 8px; } }
        @media (prefers-reduced-motion: reduce) { .xmas-flake { display: none; } .xmas-bulb, .xmas-ball { animation: none; translate: none; } }
      `}</style>
    </>
  )
}
