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
