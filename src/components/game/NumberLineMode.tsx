'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/lib/store/gameStore'
import { getCardSet, shuffleCards, getNumberLineRange } from '@/lib/math/cards'
import type { MathCard } from '@/lib/math/cards'
import GameHUD from './GameHUD'
import ParticleExplosion from './ParticleExplosion'
import Button from '@/components/ui/Button'
import GlassPanel from '@/components/ui/GlassPanel'
import { useAudio } from '@/hooks/useAudio'

interface PlacedCard {
  card: MathCard
  pct: number
  correct: boolean
}

const TOLERANCE = 8

export default function NumberLineMode() {
  const { difficulty, startGame, goToMenu, addXP } = useGameStore()
  const [allCards, setAllCards] = useState<MathCard[]>([])
  const [remaining, setRemaining] = useState<MathCard[]>([])
  const [placed, setPlaced] = useState<PlacedCard[]>([])
  const [selected, setSelected] = useState<MathCard | null>(null)
  const [range, setRange] = useState({ min: -5, max: 15 })
  const [localScore, setLocalScore] = useState(0)
  const [feedback, setFeedback] = useState<{ x: number; y: number; active: boolean } | null>(null)
  const [showComplete, setShowComplete] = useState(false)
  const [totalCorrect, setTotalCorrect] = useState(0)
  const lineRef = useRef<HTMLDivElement>(null)
  const { play } = useAudio()

  const initGame = useCallback(() => {
    const cards = getCardSet(difficulty)
    const shuffled = shuffleCards(cards)
    const r = getNumberLineRange(shuffled)
    setAllCards(shuffled)
    setRemaining(shuffled)
    setPlaced([])
    setSelected(null)
    setRange(r)
    setLocalScore(0)
    setShowComplete(false)
    setTotalCorrect(0)
    startGame(shuffled)
  }, [difficulty, startGame])

  useEffect(() => { initGame() }, [initGame])

  const valueToPct = (val: number) => {
    const span = range.max - range.min
    return ((val - range.min) / span) * 100
  }

  const handleLineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selected || !lineRef.current) return
    const rect = lineRef.current.getBoundingClientRect()
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
    const correctPct = valueToPct(selected.value)
    const diff = Math.abs(pct - correctPct)
    const correct = diff <= TOLERANCE

    const newPlaced: PlacedCard = {
      card: selected,
      pct: correct ? correctPct : pct,
      correct,
    }

    setPlaced((p) => [...p, newPlaced])
    setRemaining((r) => r.filter((c) => c.id !== selected.id))
    setSelected(null)

    if (correct) {
      play('success')
      addXP(30)
      setLocalScore((s) => s + 50)
      setTotalCorrect((t) => t + 1)
      setFeedback({ x: e.clientX, y: e.clientY, active: true })
      setTimeout(() => setFeedback(null), 800)
    } else {
      play('fail')
    }

    if (remaining.length === 1) {
      setTimeout(() => setShowComplete(true), 700)
    }
  }

  const ticks = useCallback(() => {
    const span = range.max - range.min
    const step = Math.max(1, Math.ceil(span / 10))
    const result: number[] = []
    for (let v = Math.ceil(range.min); v <= Math.floor(range.max); v += step) {
      result.push(v)
    }
    return result
  }, [range])

  if (showComplete) {
    return (
      <CompleteScreen
        total={allCards.length}
        correct={totalCorrect}
        score={localScore}
        onRetry={initGame}
        onMenu={goToMenu}
      />
    )
  }

  const progressCount = placed.length
  const totalCards = allCards.length

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col pt-20 pb-8 px-4 relative">
      <GameHUD title="Sayı Doğrusu Modu" />

      {feedback && (
        <ParticleExplosion
          x={feedback.x}
          y={feedback.y}
          active={feedback.active}
          onComplete={() => setFeedback(null)}
          count={15}
        />
      )}

      <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 sm:gap-5 pt-2">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-display font-black gradient-text mb-1">Sayı Doğrusu</h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            {selected
              ? `"${selected.display}" → doğru konuma tıkla`
              : 'Yerleştirmek için bir kart seç'}
          </p>
        </div>

        {/* Score + progress */}
        <div className="flex items-center justify-center gap-4">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2 text-center">
            <div className="text-xl font-bold text-indigo-600">{localScore}</div>
            <div className="text-xs text-slate-400">Puan</div>
          </div>
          <div className="flex gap-1 flex-wrap max-w-xs justify-center">
            {allCards.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < progressCount ? 'bg-indigo-400' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          <div className="text-xs text-slate-400 shrink-0">{totalCards - progressCount} kaldı</div>
        </div>

        {/* Card selection grid */}
        <div className="flex flex-wrap gap-2.5">
          <AnimatePresence mode="popLayout">
            {remaining.map((card) => (
              <motion.div
                key={card.id}
                layout
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 25 }}
                onClick={() => { setSelected(card); play('click') }}
              >
                <div
                  className={`game-card w-17 h-20 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform ${
                    selected?.id === card.id ? 'ring-2 ring-indigo-400 ring-offset-2 scale-[1.06]' : 'hover:scale-[1.04]'
                  }`}
                  style={{ borderColor: selected?.id === card.id ? '#6366f1' : card.typeColor + '55' }}
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
                    style={{ background: card.typeColor }}
                  />
                  <span className="text-base font-mono font-bold text-slate-800 z-10">{card.display}</span>
                  <span
                    className="text-[8px] font-semibold px-1.5 py-0.5 rounded-full z-10"
                    style={{ background: card.typeColor + '18', color: card.typeColor }}
                  >
                    {card.typeLabel}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {remaining.length === 0 && (
            <p className="text-slate-400 text-sm w-full text-center py-3">Tüm kartlar yerleştirildi!</p>
          )}
        </div>

        {/* Number line */}
        <div
          className={`w-full bg-white border-2 rounded-2xl p-4 sm:p-6 shadow-sm transition-all duration-200 ${
            selected
              ? 'border-indigo-300 cursor-crosshair shadow-indigo-100'
              : 'border-slate-200 cursor-default'
          }`}
          onClick={handleLineClick}
        >
          <div className="relative py-10 mx-3 sm:mx-5">
            <div
              ref={lineRef}
              className="relative h-2 rounded-full"
              style={{
                background: selected
                  ? 'linear-gradient(90deg, #6366f1, #8b5cf6)'
                  : 'linear-gradient(90deg, #c7d2fe, #ddd6fe)',
                boxShadow: selected ? '0 0 0 4px rgba(99,102,241,0.12)' : undefined,
              }}
            >
              {/* Arrows */}
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-8 border-transparent border-r-indigo-300" />
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-l-8 border-transparent border-l-indigo-300" />

              {/* Ticks */}
              {ticks().map((v) => (
                <div
                  key={v}
                  className="absolute top-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${valueToPct(v)}%` }}
                >
                  <div className="w-px h-3 bg-slate-300 -translate-y-1/2" />
                  <span className="text-[9px] text-slate-400 font-mono mt-4 -translate-y-full whitespace-nowrap select-none">
                    {v}
                  </span>
                </div>
              ))}

              {/* Placed cards */}
              <AnimatePresence>
                {placed.map(({ card, pct, correct: isCorrect }, idx) => (
                  <motion.div
                    key={card.id}
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className="absolute -translate-x-1/2 flex flex-col items-center pointer-events-none"
                    style={{
                      left: `${pct}%`,
                      bottom: idx % 2 === 0 ? '120%' : undefined,
                      top: idx % 2 === 0 ? undefined : '120%',
                    }}
                  >
                    {idx % 2 === 0 && (
                      <>
                        <div
                          className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg border mb-1 whitespace-nowrap"
                          style={{
                            background: isCorrect ? '#ecfdf5' : '#fef2f2',
                            borderColor: isCorrect ? '#6ee7b7' : '#fca5a5',
                            color: isCorrect ? '#059669' : '#dc2626',
                          }}
                        >
                          {card.display}
                        </div>
                        <div className="w-px h-3" style={{ background: isCorrect ? '#6ee7b7' : '#fca5a5' }} />
                      </>
                    )}
                    <div
                      className="w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm"
                      style={{ background: isCorrect ? '#10b981' : '#ef4444' }}
                    />
                    {idx % 2 !== 0 && (
                      <>
                        <div className="w-px h-3" style={{ background: isCorrect ? '#6ee7b7' : '#fca5a5' }} />
                        <div
                          className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg border mt-1 whitespace-nowrap"
                          style={{
                            background: isCorrect ? '#ecfdf5' : '#fef2f2',
                            borderColor: isCorrect ? '#6ee7b7' : '#fca5a5',
                            color: isCorrect ? '#059669' : '#dc2626',
                          }}
                        >
                          {card.display}
                        </div>
                      </>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Progress summary */}
          <div className="flex justify-center gap-5 text-sm text-slate-500">
            <span className="text-emerald-600 font-medium">
              ✓ {placed.filter((p) => p.correct).length} doğru
            </span>
            <span className="text-red-500">
              ✗ {placed.filter((p) => !p.correct).length} yanlış
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center pb-2">
          {selected && (
            <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
              İptal
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={initGame}>
            Yeniden Başla
          </Button>
        </div>
      </div>
    </div>
  )
}

function CompleteScreen({
  total,
  correct,
  score,
  onRetry,
  onMenu,
}: {
  total: number
  correct: number
  score: number
  onRetry: () => void
  onMenu: () => void
}) {
  const pct = Math.round((correct / total) * 100)
  let emoji = '💪'
  if (pct >= 90) emoji = '🏆'
  else if (pct >= 70) emoji = '⭐'
  else if (pct >= 50) emoji = '👍'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
    >
      <GlassPanel className="text-center max-w-sm w-full" glow>
        <div className="text-5xl mb-3">{emoji}</div>
        <h2 className="text-2xl font-display font-black gradient-text mb-1">Tamamlandı!</h2>
        <p className="text-slate-400 text-sm mb-6">Sayı doğrusu modu bitti</p>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: 'Doğru', value: correct, color: 'text-emerald-600' },
            { label: 'Toplam', value: total, color: 'text-slate-700' },
            { label: 'Başarı', value: `${pct}%`, color: 'text-indigo-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-slate-400">{label}</div>
            </div>
          ))}
        </div>

        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-6">
          <div className="text-3xl font-display font-black text-indigo-600">{score}</div>
          <div className="text-slate-400 text-sm">Puan</div>
        </div>

        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={onMenu}>Menü</Button>
          <Button variant="primary" onClick={onRetry}>Tekrar Oyna</Button>
        </div>
      </GlassPanel>
    </motion.div>
  )
}
