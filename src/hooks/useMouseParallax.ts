'use client'

import { useEffect, useRef, useState } from 'react'

interface MousePos {
  x: number // -1 to 1
  y: number // -1 to 1
  rawX: number
  rawY: number
}

export function useMouseParallax(factor = 1): MousePos {
  const [pos, setPos] = useState<MousePos>({ x: 0, y: 0, rawX: 0, rawY: 0 })
  const rafRef = useRef<number>(0)
  const targetRef = useRef({ x: 0, y: 0 })
  const currentRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      targetRef.current = {
        x: ((e.clientX / window.innerWidth) * 2 - 1) * factor,
        y: -((e.clientY / window.innerHeight) * 2 - 1) * factor,
      }
    }

    const animate = () => {
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.08
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.08

      setPos({
        x: currentRef.current.x,
        y: currentRef.current.y,
        rawX: (targetRef.current.x / factor + 1) / 2,
        rawY: (-targetRef.current.y / factor + 1) / 2,
      })

      rafRef.current = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', handleMove)
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      cancelAnimationFrame(rafRef.current)
    }
  }, [factor])

  return pos
}

export function useCardTilt(intensity = 15) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / (rect.width / 2)
      const dy = (e.clientY - cy) / (rect.height / 2)
      setTilt({ rotateX: -dy * intensity, rotateY: dx * intensity })
    }

    const handleLeave = () => setTilt({ rotateX: 0, rotateY: 0 })

    el.addEventListener('mousemove', handleMove)
    el.addEventListener('mouseleave', handleLeave)

    return () => {
      el.removeEventListener('mousemove', handleMove)
      el.removeEventListener('mouseleave', handleLeave)
    }
  }, [intensity])

  return { ref, tilt }
}
