// A slowly moving row of cards. It can also be swiped or scrolled by hand, stops under the pointer
// or keyboard focus, and stays still for people who ask for reduced motion.
import React, { useEffect, useRef } from 'react'

const SPEED = 28 // px per second

export default function ListingCarousel({ items, renderItem }) {
  const track = useRef(null)
  const hover = useRef(false)
  const focus = useRef(false)
  const touchedAt = useRef(0)
  const loops = items.length > 3

  useEffect(() => {
    const el = track.current
    if (!el || !loops || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    let last = performance.now()
    let position = el.scrollLeft
    // measured once and on resize, not on every frame
    let copy = 0
    const measure = () => { copy = el.children[items.length]?.offsetLeft - el.children[0]?.offsetLeft }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)

    function step(time) {
      const dt = Math.min(time - last, 100)
      last = time
      // someone else moved the row: carry on from there
      if (Math.abs(el.scrollLeft - position) > 2) position = el.scrollLeft
      if (!hover.current && !focus.current && time - touchedAt.current > 2500) {
        position += (SPEED * dt) / 1000
        // the second copy starts here; jumping back by one copy is invisible
        if (copy > 0 && position >= copy) position -= copy
        el.scrollLeft = position
      }
      frame = requestAnimationFrame(step)
    }

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(step) }
    })
    seen.observe(el)
    return () => { cancelAnimationFrame(frame); seen.disconnect(); resize.disconnect() }
  }, [items.length, loops])

  const touch = () => { touchedAt.current = performance.now() }

  return (
    <div
      ref={track}
      className={loops ? 'listing-carousel listing-carousel-fade' : 'listing-carousel'}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') hover.current = true }}
      onPointerLeave={() => { hover.current = false }}
      onFocus={() => { focus.current = true }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) focus.current = false }}
      onTouchStart={touch}
      onTouchMove={touch}
      onTouchEnd={touch}
      onWheel={touch}
    >
      {(loops ? [...items, ...items] : items).map((item, index) => {
        const clone = index >= items.length
        return (
          <div key={`${index}-${item.source}-${item.id}`} className="listing-slide" aria-hidden={clone || undefined}>
            {renderItem(item, clone)}
          </div>
        )
      })}
      <style>{`
        .listing-carousel { position: relative; display: flex; gap: 18px; overflow-x: auto; padding: 10px 4px 34px; scrollbar-width: none; }
        .listing-carousel::-webkit-scrollbar { display: none; }
        /* the cards fade out at both sides instead of being cut off */
        .listing-carousel-fade { -webkit-mask-image: linear-gradient(90deg, transparent, #000 clamp(24px, 9%, 120px), #000 calc(100% - clamp(24px, 9%, 120px)), transparent); mask-image: linear-gradient(90deg, transparent, #000 clamp(24px, 9%, 120px), #000 calc(100% - clamp(24px, 9%, 120px)), transparent); }
        .listing-slide { flex: 0 0 min(340px, 82vw); display: flex; }
        .listing-slide > article { flex: 1; }
        .listing-slide > article.listing-fresh { box-shadow: 0 0 0 4px rgba(255,102,37,0.18), 0 14px 30px rgba(255,102,37,0.2) !important; }
      `}</style>
    </div>
  )
}
