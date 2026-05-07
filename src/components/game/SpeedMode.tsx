'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { getCardSet, shuffleCards, checkOrder } from '@/lib/math/cards'
import type { MathCard } from '@/lib/math/cards'
import { useGameStore } from '@/lib/store/gameStore'
import GameHUD from './GameHUD'
import ParticleExplosion from './ParticleExplosion'
import Button from '@/components/ui/Button'
import GlassPanel from '@/components/ui/GlassPanel'
import CardSortingArea from '@/components/ui/CardSortingArea'
import { useAudio } from '@/hooks/useAudio'

type Phase = 'countdown' | 'playing' | 'result'

export default function SpeedMode() {
  const { difficulty, startGame, goToMenu, addXP, addCombo, resetCombo } = useGameStore()
  const [phase, setPhase] = useState<Phase>('countdown')
  const [countdown, setCountdown] = useState(3)
  const [timeLeft, setTimeLeft] = useState(60)
  const [allCards, setAllCards] = useState<MathCard[]>([])
  const [roundPlaced, setRoundPlaced] = useState<MathCard[]>([])
  const [roundPool, setRoundPool] = useState<MathCard[]>([])
  const [localScore, setLocalScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null)
  const [feedback, setFeedback] = useState<{ x: number; y: number; active: boolean } | null>(null)
  const { play } = useAudio()
  const timerRef = useRef<ReturnType<typeof setInterval>>(null)
  const checkBtnRef = useRef<HTMLButtonElement>(null)

  const cardCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6

  const newRound = useCallback((cards: MathCard[]) => {
    const picked = shuffleCards(cards).slice(0, cardCount)
    setRoundPlaced([])
    setRoundPool(shuffleCards(picked))
  }, [cardCount])

  const beginGame = useCallback(() => {
    const cards = getCardSet(difficulty)
    const shuffled = shuffleCards(cards)
    setAllCards(shuffled)
    setLocalScore(0)
    setCombo(0)
    setMaxCombo(0)
    setCorrect(0)
    setTotal(0)
    startGame(shuffled)
    newRound(shuffled)
    setPhase('playing')
    setTimeLeft(60)
  }, [difficulty, startGame, newRound])

  // Countdown
  useEffect(() => {
    if (phase !== 'countdown') return
    if (countdown <= 0) { beginGame(); return }
    play('tick')
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, countdown, beginGame, play])

  // Timer
  useEffect(() => {
    if (phase !== 'playing') return
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); setPhase('result'); return 0 }
        if (t <= 10) play('tick')
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [phase, play])

  const handlePlace = (card: MathCard) => {
    if (phase !== 'playing') return
    setRoundPool((p) => p.filter((c) => c.id !== card.id))
    setRoundPlaced((p) => [...p, card])
    play('place')
  }

  const handleRemove = (index: number) => {
    if (phase !== 'playing') return
    const card = roundPlaced[index]
    setRoundPlaced((p) => p.filter((_, i) => i !== index))
    setRoundPool((p) => [...p, card])
  }

  const handleClear = () => {
    if (phase !== 'playing') return
    const all = [...roundPlaced, ...roundPool]
    setRoundPlaced([])
    setRoundPool(shuffleCards(all))
  }

  const handleCheck = () => {
    if (roundPool.length > 0) return
    const isCorrect = checkOrder(roundPlaced)
    const rect = checkBtnRef.current?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const y = rect ? rect.top : window.innerHeight / 2

    setTotal((t) => t + 1)

    if (isCorrect) {
      const newCombo = combo + 1
      setCombo(newCombo)
      setMaxCombo((m) => Math.max(m, newCombo))
      setCorrect((c) => c + 1)
      setLocalScore((s) => s + 10 + newCombo * 5)
      addXP(20)
      addCombo()
      play('success')
      setFlash('correct')
      setFeedback({ x, y, active: true })
      setTimeout(() => setFlash(null), 300)
    } else {
      setCombo(0)
      resetCombo()
      play('fail')
      setFlash('wrong')
      setTimeout(() => setFlash(null), 300)
    }

    setTimeout(() => { newRound(allCards) }, 380)
  }

  if (phase === 'countdown') {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center">
        <motion.div
          key={countdown}
          initial={{ scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          className="text-center px-4"
        >
          <div className="text-[96px] sm:text-[120px] font-display font-black gradient-text leading-none">
            {countdown === 0 ? 'BAŞLA!' : countdown}
          </div>
          <p className="text-slate-400 mt-4 text-lg">Hazır ol...</p>
        </motion.div>
      </div>
    )
  }

  if (phase === 'result') {
    return (
      <ResultScreen
        score={localScore}
        correct={correct}
        total={total}
        maxCombo={maxCombo}
        onRetry={() => { setCountdown(3); setPhase('countdown') }}
        onMenu={goToMenu}
      />
    )
  }

  const urgentTime = timeLeft <= 10
  const canCheck = roundPool.length === 0 && roundPlaced.length > 0

  return (
    <div
      className="min-h-screen bg-[#f1f5f9] flex flex-col pt-20 pb-8 px-4 relative transition-colors duration-150"
      style={flash === 'correct'
        ? { background: 'linear-gradient(135deg, #ecfdf5, #f0fdf4)' }
        : flash === 'wrong'
          ? { background: 'linear-gradient(135deg, #fef2f2, #fff1f1)' }
          : undefined}
    >
      <GameHUD title="Hızlı Mod" showTimer />

      {feedback && (
        <ParticleExplosion
          x={feedback.x}
          y={feedback.y}
          active={feedback.active}
          onComplete={() => setFeedback(null)}
          count={18}
        />
      )}

      <div className="flex-1 flex flex-col items-center justify-start pt-2 max-w-3xl mx-auto w-full gap-3 sm:gap-4">
        {/* Timer bar */}
        <div className="w-full">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Süre</span>
            <span className={urgentTime ? 'text-red-500 font-bold' : ''}>{timeLeft}s</span>
          </div>
          <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${(timeLeft / 60) * 100}%` }}
              transition={{ duration: 0.4 }}
              className="h-full rounded-full"
              style={{
                background: urgentTime
                  ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                  : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              }}
            />
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 sm:gap-5">
          <StatBadge label="Puan" value={localScore} color="text-indigo-600" />
          <StatBadge label="Doğru" value={correct} color="text-emerald-600" />
          {combo > 1 && (
            <motion.div
              key={combo}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500 }}
            >
              <StatBadge label="Combo" value={`${combo}×`} color="text-amber-500" />
            </motion.div>
          )}
        </div>

        {/* Cards */}
        <div className="w-full bg-white border border-slate-200 rounded-3xl px-4 pt-4 pb-3 sm:p-5 shadow-sm">
          <p className="text-center text-slate-400 text-xs mb-3">
            Tıklayarak küçükten büyüğe sırala
          </p>
          <CardSortingArea
            placed={roundPlaced}
            pool={roundPool}
            onPlace={handlePlace}
            onRemove={handleRemove}
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 items-center">
          <Button variant="ghost" size="sm" onClick={handleClear} disabled={roundPlaced.length === 0}>
            ↺ Temizle
          </Button>
          <motion.button
            ref={checkBtnRef}
            whileHover={canCheck ? { scale: 1.04 } : {}}
            whileTap={canCheck ? { scale: 0.95 } : {}}
            onClick={handleCheck}
            disabled={!canCheck}
            className={`px-10 py-4 rounded-2xl font-display font-black text-lg text-white shadow-md transition-all ${
              !canCheck
                ? 'bg-slate-300 cursor-not-allowed'
                : urgentTime
                  ? 'bg-red-500 hover:bg-red-600 shadow-red-200 animate-pulse'
                  : 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-200'
            }`}
          >
            ✓ KONTROL
          </motion.button>
        </div>
      </div>
    </div>
  )
}

function StatBadge({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div className="text-center bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm min-w-16">
      <div className={`text-xl font-display font-black ${color}`}>{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  )
}

function ResultScreen({
  score, correct, total, maxCombo, onRetry, onMenu,
}: {
  score: number; correct: number; total: number; maxCombo: number; onRetry: () => void; onMenu: () => void
}) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0
  let grade = 'D'; let gradeColor = 'text-red-500'
  if (pct >= 90) { grade = 'S'; gradeColor = 'text-amber-500' }
  else if (pct >= 80) { grade = 'A'; gradeColor = 'text-indigo-500' }
  else if (pct >= 60) { grade = 'B'; gradeColor = 'text-emerald-500' }
  else if (pct >= 40) { grade = 'C'; gradeColor = 'text-violet-500' }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
    >
      <GlassPanel className="text-center max-w-md w-full" glow>
        <div className={`text-7xl font-display font-black mb-2 ${gradeColor}`}>{grade}</div>
        <h2 className="text-2xl font-display font-black gradient-text mb-6">Süre Doldu!</h2>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { label: 'Puan', value: score, color: 'text-indigo-600' },
            { label: 'Başarı', value: `${pct}%`, color: 'text-slate-700' },
            { label: 'Doğru', value: `${correct}/${total}`, color: 'text-emerald-600' },
            { label: 'Max Combo', value: `${maxCombo}×`, color: 'text-amber-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-slate-400">{label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={onMenu}>Menü</Button>
          <Button variant="primary" onClick={onRetry}>Tekrar Oyna</Button>
        </div>
      </GlassPanel>
    </motion.div>
  )
}
