'use client'

import { motion } from 'framer-motion'

interface PanelProps {
  children: React.ReactNode
  className?: string
  glow?: boolean
  animate?: boolean
  delay?: number
}

export default function GlassPanel({
  children,
  className = '',
  glow = false,
  animate = true,
  delay = 0,
}: PanelProps) {
  const base = `bg-white border border-slate-200 rounded-2xl p-6 shadow-sm ${glow ? 'ring-2 ring-indigo-200' : ''} ${className}`

  if (!animate) {
    return <div className={base}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className={base}
    >
      {children}
    </motion.div>
  )
}
