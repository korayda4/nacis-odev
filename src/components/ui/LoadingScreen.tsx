'use client'

import { motion } from 'framer-motion'

const SYMBOLS = ['√2', '7/8', '4.5', '√49', '-3']

export default function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 bg-[#f1f5f9] z-50 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-7"
      >
        {/* Logo */}
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-200">
            <span className="text-4xl font-display font-black text-white">M</span>
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
            className="absolute -inset-2 rounded-3xl border-2 border-indigo-200"
          />
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-display font-black gradient-text">Matematiks</h1>
          <p className="text-slate-400 text-sm mt-1">Yükleniyor...</p>
        </div>

        <div className="w-48 h-0.5 bg-slate-200 rounded-full overflow-hidden">
          <div className="loading-bar h-full" />
        </div>

        {SYMBOLS.map((sym, i) => (
          <motion.div
            key={sym}
            className="absolute text-slate-200 text-sm font-mono font-bold select-none"
            style={{ left: `${15 + i * 17}%`, top: `${22 + (i % 3) * 18}%` }}
            animate={{ y: [0, -12, 0], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2.5 + i * 0.4, repeat: Infinity, delay: i * 0.3 }}
          >
            {sym}
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
