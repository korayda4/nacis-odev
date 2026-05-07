'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/lib/store/gameStore'

function ComboLabel({ combo }: { combo: number }) {
  let text = '✨ HARİKA!'
  if (combo >= 10) text = '🔥 İNANILMAZ!'
  else if (combo >= 7) text = '⚡ MÜKEMMEL!'
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-xs text-slate-500 mt-1"
    >
      {text}
    </motion.div>
  )
}

export default function ComboDisplay() {
  const combo = useGameStore((s) => s.combo)

  if (combo < 2) return null

  let bg = 'bg-gradient-to-r from-indigo-500 to-violet-500'
  if (combo >= 10) bg = 'bg-gradient-to-r from-pink-500 to-purple-500'
  else if (combo >= 5) bg = 'bg-gradient-to-r from-amber-400 to-orange-500'

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={combo}
        initial={{ scale: 0.5, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: -8 }}
        transition={{ type: 'spring', stiffness: 500, damping: 22 }}
        className="flex flex-col items-center"
      >
        <div className={`${bg} px-4 py-1 rounded-full shadow-md`}>
          <span className="font-display font-black text-white text-sm tracking-widest">
            {combo}× COMBO
          </span>
        </div>
        {combo >= 5 && (
          <ComboLabel combo={combo} />
        )}
      </motion.div>
    </AnimatePresence>
  )
}
