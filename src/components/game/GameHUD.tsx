'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { List, ArrowLeft, Fire } from 'phosphor-react'
import { useGameStore } from '@/lib/store/gameStore'
import XPBar from '@/components/ui/XPBar'
import ComboDisplay from '@/components/ui/ComboDisplay'
import NavDrawer from '@/components/ui/NavDrawer'

interface GameHUDProps {
  readonly showTimer?: boolean
  readonly title?: string
}

export default function GameHUD({ showTimer = false, title = '' }: GameHUDProps) {
  const router = useRouter()
  const { score, streak, timeLeft, goToMenu } = useGameStore()
  const [navOpen, setNavOpen] = useState(false)

  const handleBack = () => {
    goToMenu()
    router.push('/')
  }

  const urgentTime = showTimer && timeLeft <= 10

  return (
    <>
      <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />

      <div className="fixed top-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 px-4 py-2.5">
          {/* Left */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setNavOpen(true)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
              aria-label="Menü"
            >
              <List weight="bold" size={20} />
            </button>
            <button
              onClick={handleBack}
              className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 active:text-slate-900 transition-colors font-medium py-1 px-2 rounded-lg hover:bg-slate-100 active:bg-slate-200"
            >
              <ArrowLeft weight="bold" size={16} />
              <span className="hidden xs:inline">Menü</span>
            </button>
            {title && (
              <span className="hidden sm:block text-xs font-semibold text-slate-400 border-l border-slate-200 pl-2">
                {title}
              </span>
            )}
          </div>

          {/* Center: XP — always visible, compact on mobile */}
          <div className="flex-1 min-w-0 max-w-xs">
            <XPBar compact />
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 shrink-0">
            {streak > 1 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
              >
                <Fire weight="fill" size={14} />
                {streak}
              </motion.div>
            )}

            {showTimer && (
              <div
                className={`text-sm font-mono font-bold tabular-nums px-2.5 py-1 rounded-xl min-w-12 text-center ${
                  urgentTime
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {timeLeft}s
              </div>
            )}

            <div className="bg-indigo-50 text-indigo-700 text-sm font-mono font-bold px-2.5 py-1 rounded-xl min-w-10 text-center">
              {score}
            </div>
          </div>
        </div>

        {/* Combo strip */}
        <div className="flex justify-center pb-0.5">
          <ComboDisplay />
        </div>
      </div>
    </>
  )
}
