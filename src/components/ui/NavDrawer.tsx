'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  ArrowsDownUp,
  Minus,
  Lightning,
  Books,
  Sword,
  Trophy,
  SpeakerHigh,
  SpeakerX,
  House,
  X,
} from 'phosphor-react'
import { useGameStore } from '@/lib/store/gameStore'
import { useAudio } from '@/hooks/useAudio'
import type { Difficulty } from '@/lib/store/gameStore'

interface NavDrawerProps {
  isOpen: boolean
  onClose: () => void
}

const getIconComponent = (modeId: string) => {
  const iconMap: Record<string, React.ReactNode> = {
    sorting: <ArrowsDownUp weight="bold" size={20} />,
    numberline: <Minus weight="bold" size={20} />,
    speed: <Lightning weight="bold" size={20} />,
    learning: <Books weight="bold" size={20} />,
    battle: <Sword weight="bold" size={20} />,
    tournament: <Trophy weight="bold" size={20} />,
  }
  return iconMap[modeId] || null
}

const MODES = [
  { id: 'sorting', label: 'Sıralama', color: '#6366f1' },
  { id: 'numberline', label: 'Sayı Doğrusu', color: '#0ea5e9' },
  { id: 'speed', label: 'Hızlı Mod', color: '#f59e0b' },
  { id: 'learning', label: 'Öğrenme', color: '#10b981' },
  { id: 'battle', label: 'Kapışma', color: '#ef4444' },
  { id: 'tournament', label: 'Turnuva', color: '#8b5cf6' },
]

const DIFFICULTIES: { id: Difficulty; label: string; color: string }[] = [
  { id: 'easy', label: 'Kolay', color: 'bg-emerald-500' },
  { id: 'medium', label: 'Orta', color: 'bg-amber-500' },
  { id: 'hard', label: 'Zor', color: 'bg-red-500' },
]

export default function NavDrawer({ isOpen, onClose }: NavDrawerProps) {
  const router = useRouter()
  const { difficulty, setDifficulty } = useGameStore()
  const { toggle, enabled } = useAudio()

  const navigate = (id: string) => {
    onClose()
    router.push(`/game/${id}`)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            key="drawer"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            className="fixed top-0 left-0 h-full w-72 bg-white z-50 shadow-2xl flex flex-col overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-indigo-500 rounded-xl flex items-center justify-center shadow-sm">
                  <span className="font-display font-black text-white text-sm">M</span>
                </div>
                <span className="font-display font-black gradient-text text-lg">Matematiks</span>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X weight="bold" size={18} />
              </button>
            </div>

            {/* Difficulty */}
            <div className="px-5 py-4 border-b border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Zorluk</p>
              <div className="flex gap-1.5">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      difficulty === d.id
                        ? `${d.color} text-white shadow-sm`
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Modes */}
            <div className="px-5 py-4 flex-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Oyun Modları</p>
              <nav className="space-y-1">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => navigate(m.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors text-left group"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: m.color + '18', color: m.color }}
                    >
                      {getIconComponent(m.id)}
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">{m.label}</span>
                    <span className="ml-auto text-slate-300 text-xs group-hover:text-slate-400">→</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Footer actions */}
            <div className="px-5 py-4 border-t border-slate-100 space-y-2">
              <button
                onClick={toggle}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors"
              >
                <span>{enabled ? <SpeakerHigh weight="bold" size={18} /> : <SpeakerX weight="bold" size={18} />}</span>
                <span className="text-sm font-semibold text-slate-600">
                  Ses {enabled ? 'Açık' : 'Kapalı'}
                </span>
                <div
                  className={`ml-auto w-10 h-5 rounded-full transition-colors relative ${
                    enabled ? 'bg-indigo-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
              </button>

              <button
                onClick={() => { onClose(); router.push('/') }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors"
              >
                <House weight="bold" size={18} />
                <span className="text-sm font-semibold text-slate-600">Ana Menü</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
