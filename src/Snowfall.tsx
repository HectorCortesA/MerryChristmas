/* import { useEffect, useRef } from 'react'

type Flake = {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  opacity: number
}

// Full-viewport canvas of falling snow; never intercepts pointer events.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let frame = 0
    let last = performance.now()

    const makeFlake = (y?: number): Flake => {
      const depth = Math.random()
      return {
        x: Math.random() * width,
        y: y ?? Math.random() * height,
        r: 0.8 + depth * 3.2,
        speed: 25 + depth * 70,
        drift: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + depth * 0.6,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(260, (width * height) / 6500))
      flakes = Array.from({ length: count }, () => makeFlake())
    }

    const draw = (time: number) => {
      const dt = Math.min((time - last) / 1000, 0.05)
      last = time
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#fff'

      for (const f of flakes) {
        if (!reduceMotion) {
          f.y += f.speed * dt
          f.phase += dt * 0.9
          if (f.y - f.r > height) {
            Object.assign(f, makeFlake(-f.r * 2))
          }
        }
        const x = f.x + Math.sin(f.phase) * f.drift
        ctx.globalAlpha = f.opacity
        ctx.beginPath()
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (!reduceMotion) frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  )
}

*/
import { useEffect, useRef } from 'react'

type Flake = {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  opacity: number
}

type Shard = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
  maxLife: number
  opacity: number
}

type Ring = {
  x: number
  y: number
  r: number
  life: number
  opacity: number
}

// Extra hit slop around a flake: flakes are tiny and moving, so be generous.
const HIT_SLOP_MOUSE = 36
const HIT_SLOP_TOUCH = 48
const RING_LIFE = 0.5
const RING_GROWTH = 38
const FLASH_LIFE = 0.25
const GRAVITY = 160

// Full-viewport canvas of falling snow. It never intercepts pointer events:
// taps are observed on the window, so a flake near the pointer bursts while
// the click still reaches whatever is underneath.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let shards: Shard[] = []
    let rings: Ring[] = []
    let frame = 0
    let last = performance.now()

    const makeFlake = (y?: number): Flake => {
      const depth = Math.random()
      return {
        x: Math.random() * width,
        y: y ?? Math.random() * height,
        r: 0.8 + depth * 3.2,
        speed: 25 + depth * 70,
        drift: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + depth * 0.6,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(260, (width * height) / 6500))
      flakes = Array.from({ length: count }, () => makeFlake())
    }

    const flakeX = (f: Flake) => f.x + Math.sin(f.phase) * f.drift

    const explode = (f: Flake) => {
      const x = flakeX(f)
      const count = 16 + Math.round(f.r * 2)
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4
        const speed = 110 + Math.random() * 170
        const maxLife = 0.75 + Math.random() * 0.45
        shards.push({
          x,
          y: f.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          r: 1.4 + Math.random() * 2.2,
          life: maxLife,
          maxLife,
          opacity: 1,
        })
      }
      rings.push({ x, y: f.y, r: f.r + 2, life: RING_LIFE, opacity: 1 })
      // The burst flake is replaced by a new one falling from the top.
      Object.assign(f, makeFlake(-f.r * 2))
    }

    const onPointerDown = (e: PointerEvent) => {
      const slop = e.pointerType === 'touch' ? HIT_SLOP_TOUCH : HIT_SLOP_MOUSE
      let hit: Flake | null = null
      let best = Infinity
      for (const f of flakes) {
        const d = Math.hypot(flakeX(f) - e.clientX, f.y - e.clientY)
        if (d <= f.r + slop && d < best) {
          best = d
          hit = f
        }
      }
      if (!hit) return
      explode(hit)
      if (reduceMotion) {
        // No running loop: skip the burst and just redraw without the flake.
        shards = []
        rings = []
        draw(performance.now())
      }
    }

    const draw = (time: number) => {
      const dt = Math.min((time - last) / 1000, 0.05)
      last = time
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#fff'

      for (const f of flakes) {
        if (!reduceMotion) {
          f.y += f.speed * dt
          f.phase += dt * 0.9
          if (f.y - f.r > height) {
            Object.assign(f, makeFlake(-f.r * 2))
          }
        }
        const x = f.x + Math.sin(f.phase) * f.drift
        ctx.globalAlpha = f.opacity
        ctx.beginPath()
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // Burst rings: a quick expanding halo where the flake popped.
      ctx.strokeStyle = '#fff'
      rings = rings.filter((ring) => (ring.life -= dt) > 0)
      for (const ring of rings) {
        const t = 1 - ring.life / RING_LIFE
        const grow = 1 - (1 - t) ** 3
        // Bright flash at the center for the first instant.
        const flash = 1 - Math.min(1, (RING_LIFE - ring.life) / FLASH_LIFE)
        if (flash > 0) {
          const glow = ctx.createRadialGradient(ring.x, ring.y, 0, ring.x, ring.y, 26)
          glow.addColorStop(0, `rgba(255,255,255,${0.9 * flash})`)
          glow.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.globalAlpha = 1
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(ring.x, ring.y, 26, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#fff'
        }
        ctx.globalAlpha = ring.opacity * (1 - t)
        ctx.lineWidth = 2.5 * (1 - t) + 0.5
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, ring.r + RING_GROWTH * grow, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Shards: fly outward, slow down, fall a little and fade.
      ctx.shadowColor = 'rgba(255,255,255,0.9)'
      ctx.shadowBlur = 6
      shards = shards.filter((s) => (s.life -= dt) > 0)
      for (const s of shards) {
        s.vx *= 1 - 2.2 * dt
        s.vy = s.vy * (1 - 2.2 * dt) + GRAVITY * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        const t = s.life / s.maxLife
        ctx.globalAlpha = s.opacity * t
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r * (0.6 + 0.4 * t), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1

      if (!reduceMotion) frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  )
}
