// Baubles on elastic threads. Swipe through them, or grab one and throw it at the others.
// Only transforms change, and the loop sleeps as soon as everything hangs still.
import React, { useEffect, useRef } from 'react'

const GRAVITY = 1500
const STIFFNESS = 38 // pull of a stretched thread
const DRAG = 0.55 // air
const BOUNCE = 0.92

export default function BaubleField({ balls, panel }) {
  const nodes = useRef([])
  const threads = useRef([])

  useEffect(() => {
    const host = panel.current
    if (!host) return undefined
    let width = 0
    let height = 0
    let bodies = []
    let frame = 0
    let last = 0
    let visible = true
    let held = null
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, t: 0 }

    function place() {
      width = host.clientWidth
      height = host.clientHeight
      const small = width < 640
      bodies = balls.map((ball, i) => {
        const node = nodes.current[i]
        const thread = threads.current[i]
        const hidden = small && !ball.small
        node.style.display = thread.style.display = hidden ? 'none' : ''
        if (hidden) return null
        const size = small ? 36 : ball.size
        node.style.width = node.style.height = `${size}px`
        const ax = (small ? ball.small : ball.x) * width
        const drop = small ? 44 : ball.drop
        thread.style.left = `${ax}px`
        const r = size / 2
        return { node, thread, ax, r, mass: r * r, rest: drop, x: ax, y: drop + r, vx: 0, vy: 0 }
      }).filter(Boolean)
      bodies.forEach(draw)
    }

    function draw(b) {
      b.node.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`
      const dx = b.x - b.ax
      const dy = b.y
      const length = Math.max(0, Math.hypot(dx, dy) - b.r)
      b.thread.style.transform = `rotate(${Math.atan2(-dx, dy)}rad) scaleY(${length / 100})`
    }

    function collide() {
      for (let i = 0; i < bodies.length; i += 1) {
        for (let j = i + 1; j < bodies.length; j += 1) {
          const a = bodies[i]
          const b = bodies[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const gap = Math.hypot(dx, dy) || 0.01
          const overlap = a.r + b.r - gap
          if (overlap <= 0) continue
          const nx = dx / gap
          const ny = dy / gap
          const wa = a === held ? 0 : 1 / a.mass
          const wb = b === held ? 0 : 1 / b.mass
          if (!wa && !wb) continue
          a.x -= nx * overlap * (wa / (wa + wb))
          a.y -= ny * overlap * (wa / (wa + wb))
          b.x += nx * overlap * (wb / (wa + wb))
          b.y += ny * overlap * (wb / (wa + wb))
          const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (closing >= 0) continue
          const impulse = (-(1 + BOUNCE) * closing) / (wa + wb)
          a.vx -= impulse * wa * nx
          a.vy -= impulse * wa * ny
          b.vx += impulse * wb * nx
          b.vy += impulse * wb * ny
        }
      }
    }

    function advance(dt) {
      for (const b of bodies) {
        if (b === held) continue
        const dx = b.x - b.ax
        const dy = b.y
        const length = Math.hypot(dx, dy) || 1
        // the thread only pulls; at rest it carries the weight at its normal length
        const stretch = length - (b.rest + b.r - GRAVITY / STIFFNESS)
        const pull = stretch > 0 ? STIFFNESS * stretch : 0
        b.vx += (-(dx / length) * pull - DRAG * b.vx) * dt
        b.vy += (GRAVITY - (dy / length) * pull - DRAG * b.vy) * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * BOUNCE }
        if (b.x > width - b.r) { b.x = width - b.r; b.vx = -Math.abs(b.vx) * BOUNCE }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * BOUNCE }
        if (b.y > height - b.r) { b.y = height - b.r; b.vy = -Math.abs(b.vy) * BOUNCE }
      }
      collide()
    }

    function step(time) {
      const dt = Math.min((time - last) / 1000, 0.032)
      last = time
      advance(dt / 2)
      advance(dt / 2)
      bodies.forEach(draw)
      const moving = held || bodies.some((b) => Math.abs(b.vx) + Math.abs(b.vy) > 6 || Math.abs(b.x - b.ax) > 1.5)
      frame = moving && visible ? requestAnimationFrame(step) : 0
    }

    function wake() {
      if (frame || !visible) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }

    function track(event) {
      const box = host.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      const dt = Math.max(event.timeStamp - pointer.t, 8) / 1000
      pointer.vx = (x - pointer.x) / dt
      pointer.vy = (y - pointer.y) / dt
      pointer.x = x
      pointer.y = y
      pointer.t = event.timeStamp
    }

    const under = () => bodies.find((b) => Math.hypot(pointer.x - b.x, pointer.y - b.y) <= b.r)
    const clamp = (v) => Math.max(-2400, Math.min(2400, v))

    function down(event) {
      if (event.target.closest('a, button')) return
      track(event)
      const b = under()
      if (!b) return
      if (event.pointerType === 'touch') {
        // a tap kicks it; dragging a finger still scrolls the page
        b.vx += (Math.random() < 0.5 ? -1 : 1) * 700
        b.vy -= 250
      } else {
        event.preventDefault()
        held = b
        host.setPointerCapture(event.pointerId)
        host.style.cursor = 'grabbing'
      }
      wake()
    }

    function move(event) {
      if (event.pointerType === 'touch') return
      track(event)
      if (held) {
        held.x = Math.max(held.r, Math.min(width - held.r, pointer.x))
        held.y = Math.max(held.r, Math.min(height - held.r, pointer.y))
        held.vx = clamp(pointer.vx)
        held.vy = clamp(pointer.vy)
        wake()
        return
      }
      const b = under()
      host.style.cursor = b ? 'grab' : ''
      if (b && Math.hypot(pointer.vx, pointer.vy) > 120) {
        b.vx = clamp(pointer.vx * 0.9)
        b.vy = clamp(pointer.vy * 0.9)
        wake()
      }
    }

    function up() {
      if (!held) return
      held = null
      host.style.cursor = ''
      wake()
    }

    place()
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bodies.forEach((b, i) => { b.vx = (i % 2 ? -1 : 1) * 140 })
    }
    const resize = new ResizeObserver(() => { if (host.clientWidth !== width || host.clientHeight !== height) { place(); wake() } })
    resize.observe(host)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake() })
    seen.observe(host)
    host.addEventListener('pointerdown', down)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerup', up)
    host.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerup', up)
      host.removeEventListener('pointercancel', up)
    }
  }, [balls, panel])

  return (
    <>
      {balls.map((ball, i) => <span key={`t${i}`} ref={(el) => { threads.current[i] = el }} className="bauble-thread" />)}
      {balls.map((ball, i) => (
        <span key={i} ref={(el) => { nodes.current[i] = el }} className="bauble" style={{ '--light': ball.light, '--mid': ball.mid, '--dark': ball.dark }} />
      ))}
      <style>{`
        .bauble-thread { position: absolute; top: 0; width: 1.5px; height: 100px; margin-left: -0.75px; transform-origin: 50% 0; background: rgba(255,240,215,0.75); }
        .bauble { position: absolute; top: 0; left: 0; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #fff 0%, var(--light) 16%, var(--mid) 52%, var(--dark) 100%); box-shadow: 0 12px 22px rgba(110,30,0,0.3); }
        .bauble::before { content: ''; position: absolute; left: 35%; top: -7px; width: 30%; height: 11px; border-radius: 3px; background: linear-gradient(90deg, #a8791f, #ffe59a 45%, #b9872a); }
      `}</style>
    </>
  )
}
