'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { MathCard } from '@/lib/math/cards'

interface CardSortingAreaProps {
  placed: MathCard[]
  pool: MathCard[]
  onPlace: (card: MathCard) => void
  onRemove: (index: number) => void
  disabled?: boolean
  compact?: boolean
  checkedWrong?: Set<string> | null
}

export default function CardSortingArea({
  placed,
  pool,
  onPlace,
  onRemove,
  disabled = false,
  compact = false,
  checkedWrong = null,
}: CardSortingAreaProps) {
  const cardW = compact ? 56 : 68
  const cardH = compact ? 66 : 80
  const textCls = compact ? 'text-sm' : 'text-base sm:text-lg'
  const tagCls = compact ? 'text-[7px]' : 'text-[9px]'
  const numCls = compact ? 'text-[7px]' : 'text-[9px]'

  const borderColor = (card: MathCard, inPlaced: boolean) => {
    if (!inPlaced) return card.typeColor + '55'
    if (checkedWrong === null) return card.typeColor + '88'
    if (checkedWrong.has(card.id)) return '#fca5a5'
    return '#6ee7b7'
  }

  const bgColor = (card: MathCard, inPlaced: boolean) => {
    if (!inPlaced || checkedWrong === null) return 'white'
    if (checkedWrong.has(card.id)) return '#fef2f2'
    return '#f0fdf4'
  }

  const isAllPlaced = pool.length === 0 && placed.length > 0

  return (
    <div className="flex flex-col gap-2.5">
      {/* Placed order */}
      <div
        className={`min-h-[88px] rounded-2xl border-2 border-dashed p-2.5 flex flex-wrap gap-2 items-start transition-all duration-200 ${
          isAllPlaced
            ? 'border-indigo-300 bg-indigo-50/50'
            : placed.length > 0
              ? 'border-slate-300 bg-slate-50/60'
              : 'border-slate-200 bg-slate-50/40'
        }`}
      >
        {placed.length === 0 && (
          <div className="w-full flex items-center justify-center h-14">
            <span className="text-slate-300 text-xs">Kartlara tıkla, soldan sağa sırala</span>
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {placed.map((card, i) => (
            <motion.div
              key={card.id}
              layout
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="flex flex-col items-center gap-0.5"
            >
              <button
                onClick={() => !disabled && onRemove(i)}
                disabled={disabled}
                className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition-all ${
                  disabled ? 'cursor-default' : 'cursor-pointer active:scale-[0.93] hover:brightness-95'
                }`}
                style={{
                  width: cardW,
                  height: cardH,
                  borderColor: borderColor(card, true),
                  background: bgColor(card, true),
                }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
                  style={{ background: card.typeColor }}
                />
                {!disabled && checkedWrong === null && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-slate-200 hover:bg-red-100 rounded-full flex items-center justify-center text-[7px] text-slate-500 hover:text-red-400 z-10 transition-colors">
                    ✕
                  </span>
                )}
                <span className={`${textCls} font-mono font-bold text-slate-800 z-10`}>
                  {card.display}
                </span>
                <span
                  className={`${tagCls} px-1.5 py-0.5 rounded-full font-semibold z-10 mt-0.5`}
                  style={{ background: card.typeColor + '18', color: card.typeColor }}
                >
                  {card.typeLabel}
                </span>
              </button>
              <span className={`${numCls} font-mono text-indigo-400 font-bold`}>{i + 1}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Direction hint */}
      <div className="flex items-center gap-2 px-0.5">
        <span className="text-[9px] text-slate-300 font-mono shrink-0">← Küçük</span>
        <div
          className="flex-1 h-px"
          style={{ background: 'linear-gradient(90deg, #e2e8f0, #c7d2fe, #e2e8f0)' }}
        />
        <span className="text-[9px] text-slate-300 font-mono shrink-0">Büyük →</span>
      </div>

      {/* Pool */}
      <div className="flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {pool.map((card) => (
            <motion.button
              key={card.id}
              layout
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              onClick={() => !disabled && onPlace(card)}
              disabled={disabled}
              className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition-all ${
                disabled
                  ? 'opacity-40 cursor-not-allowed'
                  : 'cursor-pointer hover:scale-105 active:scale-[0.93] hover:border-indigo-300 hover:shadow-sm'
              }`}
              style={{
                width: cardW,
                height: cardH,
                borderColor: borderColor(card, false),
                background: 'white',
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
                style={{ background: card.typeColor }}
              />
              <span className={`${textCls} font-mono font-bold text-slate-800 z-10`}>
                {card.display}
              </span>
              <span
                className={`${tagCls} px-1.5 py-0.5 rounded-full font-semibold z-10 mt-0.5`}
                style={{ background: card.typeColor + '18', color: card.typeColor }}
              >
                {card.typeLabel}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
        {pool.length === 0 && placed.length > 0 && (
          <p className="text-indigo-400 text-xs font-semibold w-full text-center py-1">
            Tüm kartlar yerleştirildi — KONTROL&apos;e bas!
          </p>
        )}
      </div>
    </div>
  )
}
