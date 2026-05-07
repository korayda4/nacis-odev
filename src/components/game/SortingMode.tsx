'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/lib/store/gameStore'
import { getCardSet, shuffleCards, getSortedCards } from '@/lib/math/cards'
import type { MathCard } from '@/lib/math/cards'
import GameHUD from './GameHUD'
import ParticleExplosion, { RingBurst } from './ParticleExplosion'
import Button from '@/components/ui/Button'
import GlassPanel from '@/components/ui/GlassPanel'
import CardSortingArea from '@/components/ui/CardSortingArea'
import { useAudio } from '@/hooks/useAudio'

const MAX_ROUNDS = 5

interface Feedback {
  active: boolean
  correct: boolean
  x: number
  y: number
}

export default function SortingMode() {
  const { difficulty, startGame, setUserOrder, checkAnswer, goToMenu, score } = useGameStore()

  const [placed, setPlaced] = useState<MathCard[]>([])
  const [pool, setPool] = useState<MathCard[]>([])
  const [allRoundCards, setAllRoundCards] = useState<MathCard[]>([])

  const [checked, setChecked] = useState(false)
  const [wrongCards, setWrongCards] = useState<Set<string>>(new Set())
  const [feedback, setFeedback] = useState<Feedback>({ active: false, correct: false, x: 0, y: 0 })
  const [round, setRound] = useState(1)
  const [showResult, setShowResult] = useState(false)
  const [gameComplete, setGameComplete] = useState(false)
  const { play } = useAudio()
  const checkBtnRef = useRef<HTMLDivElement>(null)

  const initRound = useCallback(() => {
    const shuffled = shuffleCards(getCardSet(difficulty))
    setAllRoundCards(shuffled)
    setPool(shuffled)
    setPlaced([])
    setChecked(false)
    setWrongCards(new Set())
    setShowResult(false)
    startGame(shuffled)
  }, [difficulty, startGame])

  useEffect(() => {
    initRound()
  }, [initRound])

  const handlePlace = (card: MathCard) => {
    if (checked) return
    setPool((p) => p.filter((c) => c.id !== card.id))
    setPlaced((p) => [...p, card])
    play('place')
  }

  const handleRemove = (index: number) => {
    if (checked) return
    const card = placed[index]
    setPlaced((p) => p.filter((_, i) => i !== index))
    setPool((p) => [...p, card])
    play('click')
  }

  const handleShuffle = () => {
    if (checked) return
    const all = [...placed, ...pool]
    setPlaced([])
    setPool(shuffleCards(all))
    play('click')
  }

  const handleCheck = () => {
    if (pool.length > 0) return
    setUserOrder(placed)
    setChecked(true)
    const correct = checkAnswer()

    const rect = checkBtnRef.current?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2

    if (correct) {
      play('success')
      setFeedback({ active: true, correct: true, x, y })
      setTimeout(() => setShowResult(true), 1000)
    } else {
      play('fail')
      setFeedback({ active: true, correct: false, x, y })
      const sorted = getSortedCards(placed)
      const wrong = new Set<string>()
      placed.forEach((card, i) => {
        if (card.id !== sorted[i].id) wrong.add(card.id)
      })
      setWrongCards(wrong)
      setTimeout(() => {
        setChecked(false)
        setWrongCards(new Set())
      }, 1400)
    }
  }

  const handleNext = () => {
    if (round >= MAX_ROUNDS) {
      setGameComplete(true)
    } else {
      setRound((r) => r + 1)
      initRound()
    }
  }

  if (gameComplete) {
    return <GameCompleteScreen score={score} rounds={MAX_ROUNDS} onMenu={goToMenu} />
  }

  if (showResult) {
    return (
      <RoundResultScreen
        score={score}
        round={round}
        maxRounds={MAX_ROUNDS}
        onNext={handleNext}
        onMenu={goToMenu}
      />
    )
  }

  const canCheck = pool.length === 0 && placed.length > 0

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col pt-20 pb-10 px-4 relative">
      <GameHUD title="Sıralama Modu" />

      <ParticleExplosion
        x={feedback.x}
        y={feedback.y}
        active={feedback.active && feedback.correct}
        onComplete={() => setFeedback((f) => ({ ...f, active: false }))}
        count={28}
      />
      <RingBurst x={feedback.x} y={feedback.y} active={feedback.active && feedback.correct} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl mx-auto flex flex-col gap-4"
      >
        {/* Header */}
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-display font-black gradient-text mb-1">
            Küçükten Büyüğe Sırala
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">Kartlara sırayla tıklayarak doğru sıraya diz</p>
        </div>

        {/* Round indicator */}
        <div className="flex justify-center items-center gap-2">
          {Array.from({ length: MAX_ROUNDS }, (_, i) => (
            <motion.div
              key={i}
              animate={{ width: i < round ? 24 : 8 }}
              className={`h-2 rounded-full transition-colors duration-300 ${
                i < round ? 'bg-indigo-400' : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs text-slate-400 ml-1">{round}/{MAX_ROUNDS}</span>
        </div>

        {/* Sorting area */}
        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm">
          <CardSortingArea
            placed={placed}
            pool={pool}
            onPlace={handlePlace}
            onRemove={handleRemove}
            disabled={checked}
            checkedWrong={checked ? wrongCards : null}
          />
        </div>

        {/* Actions */}
        <div ref={checkBtnRef} className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={handleShuffle} disabled={checked}>
            Karıştır
          </Button>
          <Button variant="primary" size="lg" onClick={handleCheck} disabled={!canCheck || checked}>
            ✓ Kontrol Et
          </Button>
        </div>

        {/* Hint */}
        <div className="flex justify-center">
          <HintButton cards={allRoundCards} />
        </div>
      </motion.div>
    </div>
  )
}

function HintButton({ cards }: { cards: MathCard[] }) {
  const [show, setShow] = useState(false)
  return (
    <div className="text-center">
      <button
        onClick={() => setShow((s) => !s)}
        className="text-slate-400 text-xs hover:text-slate-600 active:text-slate-800 transition-colors underline underline-offset-2 py-2"
      >
        {show ? 'İpucunu gizle' : '💡 İpucu göster'}
      </button>
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 bg-indigo-50 border border-indigo-100 p-3 rounded-2xl overflow-hidden"
          >
            <p className="text-xs text-indigo-400 mb-2">Yaklaşık değerler (küçükten büyüğe):</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {getSortedCards(cards).map((c, i) => (
                <span key={c.id} className="text-xs font-mono text-indigo-600 bg-white px-2 py-0.5 rounded-lg border border-indigo-100">
                  {i + 1}. {c.display} ≈ {c.value.toFixed(3)}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function RoundResultScreen({
  score, round, maxRounds, onNext, onMenu,
}: {
  score: number; round: number; maxRounds: number; onNext: () => void; onMenu: () => void
}) {
  const isLast = round >= maxRounds
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
    >
      <GlassPanel className="text-center max-w-sm w-full" glow>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.15 }}
          className="text-5xl mb-4"
        >
          🎉
        </motion.div>
        <h2 className="text-2xl font-display font-black gradient-text mb-1">Harika!</h2>
        <p className="text-slate-400 text-sm mb-6">Tur {round}/{maxRounds} tamamlandı</p>
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-6">
          <div className="text-3xl font-display font-black text-indigo-600">{score}</div>
          <div className="text-slate-400 text-xs mt-1">Toplam Puan</div>
        </div>
        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={onMenu}>Menü</Button>
          <Button variant="primary" onClick={onNext}>
            {isLast ? '🏆 Bitir' : `Tur ${round + 1} →`}
          </Button>
        </div>
      </GlassPanel>
    </motion.div>
  )
}

function GameCompleteScreen({ score, rounds, onMenu }: { score: number; rounds: number; onMenu: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
    >
      <GlassPanel className="text-center max-w-sm w-full" glow>
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
          className="text-6xl mb-4"
        >
          🏆
        </motion.div>
        <h2 className="text-3xl font-display font-black gradient-text mb-2">Tebrikler!</h2>
        <p className="text-slate-400 text-sm mb-6">{rounds} turun tamamını bitirdin</p>
        <div className="bg-linear-to-br from-indigo-50 to-violet-50 border border-indigo-100 rounded-2xl p-5 mb-6">
          <div className="text-4xl font-display font-black text-indigo-600">{score}</div>
          <div className="text-slate-400 text-sm mt-1">Final Puan</div>
        </div>
        <Button variant="primary" fullWidth onClick={onMenu}>← Menüye Dön</Button>
      </GlassPanel>
    </motion.div>
  )
}
