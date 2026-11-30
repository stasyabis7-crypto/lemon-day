import { useEffect, useRef } from 'react'
import { CONFETTI_DURATION, createConfetti, drawConfetti, prepareConfettiSprites } from './confettiMotion'

export default function LemonConfetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let cancelled = false
    let frame = 0
    let width = 0, height = 0
    let particles = createConfetti(0, 0)
    const seed = Date.now()
    const resize = () => {
      width = canvas.clientWidth; height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      particles = createConfetti(width, height, seed)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    const sprites = prepareConfettiSprites()
    const start = performance.now() + 180
    const tick = (now: number) => {
      if (cancelled) return
      const time = (now - start) / 1000
      drawConfetti(ctx, particles, sprites, time, width, height)
      if (time < CONFETTI_DURATION) frame = window.requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, width, height)
    }
    frame = window.requestAnimationFrame(tick)
    return () => { cancelled = true; window.cancelAnimationFrame(frame); observer.disconnect() }
  }, [])
  return <canvas ref={ref} className="celebration-burst" aria-hidden="true" />
}
