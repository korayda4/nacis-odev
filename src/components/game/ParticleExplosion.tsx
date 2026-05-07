'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Particle {
  id: number
  x: number
  y: number
  color: string
  tx: number
  ty: number
  size: number
}

interface ParticleExplosionProps {
  x: number
  y: number
  active: boolean
  onComplete?: () => void
  count?: number
}

const COLORS = ['#00d4ff', '#7c3aed', '#ec4899', '#10b981', '#f59e0b', '#ffffff']

export default function ParticleExplosion({
  x,
  y,
  active,
  onComplete,
  count = 20,
}: ParticleExplosionProps) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    if (!active) return

    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5
      const distance = 40 + Math.random() * 80
      return {
        id: i,
        x,
        y,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance,
        size: 4 + Math.random() * 6,
      }
    })

    setParticles(newParticles)
    const timer = setTimeout(() => {
      setParticles([])
      onComplete?.()
    }, 800)

    return () => clearTimeout(timer)
  }, [active, x, y, count, onComplete])

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: p.x, y: p.y, opacity: 1, scale: 1 }}
            animate={{
              x: p.x + p.tx,
              y: p.y + p.ty,
              opacity: 0,
              scale: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              background: p.color,
              boxShadow: `0 0 6px ${p.color}`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

// Ring burst effect for big success
export function RingBurst({ x, y, active }: { x: number; y: number; active: boolean }) {
  if (!active) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          initial={{ x: x - 40, y: y - 40, width: 80, height: 80, opacity: 0.8, scale: 0.5 }}
          animate={{ scale: 3 + i, opacity: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            borderRadius: '50%',
            border: '2px solid #00d4ff',
            transform: 'translate(0, 0)',
          }}
        />
      ))}
    </div>
  )
}
