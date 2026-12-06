import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

interface ConfettiProps {
  /** true — сыпать конфетти (после выпадения бойца). */
  active: boolean
}

const colors = ['#8ab4ff', '#ffd166', '#ff6b6b', '#8ef5a8', '#d9a7ff']

export function Confetti({ active }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!active || prefersReducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const drawing = canvas.getContext('2d')
    if (!drawing) return

    const dpr = window.devicePixelRatio || 1
    const resize = () => {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      drawing.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.6,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      vy: 2 + Math.random() * 3,
      vx: -1.5 + Math.random() * 3,
      rotation: Math.random() * Math.PI,
      spin: -0.15 + Math.random() * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)] ?? '#ffffff',
    }))

    let frame = 0
    let requestId = 0

    const tick = () => {
      frame += 1
      drawing.clearRect(0, 0, window.innerWidth, window.innerHeight)
      pieces.forEach((piece) => {
        piece.y += piece.vy
        piece.x += piece.vx + Math.sin(frame / 30 + piece.rotation) * 0.6
        piece.rotation += piece.spin
        drawing.save()
        drawing.translate(piece.x, piece.y)
        drawing.rotate(piece.rotation)
        drawing.fillStyle = piece.color
        drawing.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h)
        drawing.restore()
      })
      requestId = requestAnimationFrame(tick)
      if (frame > 420) cancelAnimationFrame(requestId)
    }
    requestId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(requestId)
      window.removeEventListener('resize', resize)
    }
  }, [active, prefersReducedMotion])

  if (!active) return null
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  )
}
