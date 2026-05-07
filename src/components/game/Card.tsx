'use client'

import { motion } from 'framer-motion'
import type { MathCard } from '@/lib/math/cards'

interface CardProps {
  card: MathCard
  isSelected?: boolean
  isCorrect?: boolean | null
  isPlaced?: boolean
  showExplanation?: boolean
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
}

const sizes = {
  sm: { card: 'w-16 h-20 sm:w-20 sm:h-24', text: 'text-lg sm:text-xl', sub: 'text-[8px] sm:text-[9px]' },
  md: { card: 'w-20 h-24 sm:w-28 sm:h-32', text: 'text-xl sm:text-2xl', sub: 'text-[9px] sm:text-[10px]' },
  lg: { card: 'w-28 h-32 sm:w-36 sm:h-40', text: 'text-2xl sm:text-3xl', sub: 'text-xs' },
}

export default function Card({
  card,
  isSelected = false,
  isCorrect = null,
  isPlaced = false,
  showExplanation = false,
  size = 'md',
  onClick,
  className = '',
  style,
}: CardProps) {
  const sz = sizes[size]

  let borderColor = `${card.typeColor}55`
  if (isCorrect === true) borderColor = '#10b981'
  else if (isCorrect === false) borderColor = '#ef4444'
  else if (isSelected) borderColor = '#6366f1'

  let stateClass = ''
  if (isCorrect === true) stateClass = 'correct'
  else if (isCorrect === false) stateClass = 'incorrect'

  return (
    <motion.div
      whileHover={onClick ? { scale: 1.04, y: -2 } : {}}
      whileTap={onClick ? { scale: 0.97 } : {}}
      transition={{ type: 'spring', stiffness: 350, damping: 22 }}
      onClick={onClick}
      style={{ borderColor, ...style }}
      className={`
        game-card flex flex-col items-center justify-center gap-1.5
        select-none
        ${sz.card}
        ${isPlaced ? 'opacity-40' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${stateClass}
        ${className}
      `}
    >
      {/* Colored top strip */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ background: card.typeColor }}
      />

      {/* Selected ring */}
      {isSelected && (
        <div className="absolute inset-0 rounded-2xl ring-2 ring-indigo-400 ring-offset-1 pointer-events-none" />
      )}

      {/* Main value */}
      <div
        className={`font-mono font-bold ${sz.text} leading-none text-slate-800 z-10`}
      >
        {card.display}
      </div>

      {/* Type badge */}
      <div
        className={`${sz.sub} font-semibold px-2 py-0.5 rounded-full z-10`}
        style={{
          background: card.typeColor + '18',
          color: card.typeColor,
          border: `1px solid ${card.typeColor}33`,
        }}
      >
        {card.typeLabel}
      </div>

      {/* Explanation line (learning mode) */}
      {showExplanation && (
        <div className="absolute bottom-1.5 left-2 right-2 text-center">
          <p className="text-slate-400 text-[8px] leading-tight line-clamp-2">
            {card.explanation}
          </p>
        </div>
      )}

      {/* State indicators */}
      {isCorrect === true && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <polyline points="2,5 4,7 8,3" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </motion.div>
      )}
      {isCorrect === false && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center shadow-sm"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <line x1="3" y1="3" x2="7" y2="7" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="7" y1="3" x2="3" y2="7" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </motion.div>
      )}
    </motion.div>
  )
}
