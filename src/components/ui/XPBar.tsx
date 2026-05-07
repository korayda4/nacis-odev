'use client'

import { motion } from 'framer-motion'
import { useGameStore } from '@/lib/store/gameStore'

function xpForLevel(level: number): number {
  return level * 100
}

function xpInCurrentLevel(totalXP: number, level: number): number {
  let consumed = 0
  for (let l = 1; l < level; l++) consumed += xpForLevel(l)
  return totalXP - consumed
}

interface XPBarProps {
  compact?: boolean
}

export default function XPBar({ compact = false }: XPBarProps) {
  const stats = useGameStore((s) => s.stats)
  const { level, totalXP } = stats
  const needed = xpForLevel(level)
  const current = xpInCurrentLevel(totalXP, level)
  const pct = Math.min(100, (current / needed) * 100)

  return (
    <div className="flex items-center gap-2">
      <div className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full text-xs font-bold font-display min-w-10 text-center shrink-0">
        Lv.{level}
      </div>
      <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden min-w-12">
        <motion.div
          className="xp-bar-fill h-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </div>
      {!compact && (
        <span className="text-xs text-slate-400 whitespace-nowrap hidden sm:inline">
          {current}/{needed}
        </span>
      )}
    </div>
  )
}
