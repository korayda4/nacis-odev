'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { getCardSet, shuffleCards, checkOrder } from '@/lib/math/cards'
import type { MathCard } from '@/lib/math/cards'
import { useGameStore } from '@/lib/store/gameStore'
import { useAudio } from '@/hooks/useAudio'
import GlassPanel from '@/components/ui/GlassPanel'
import Button from '@/components/ui/Button'
import NavDrawer from '@/components/ui/NavDrawer'
import CardSortingArea from '@/components/ui/CardSortingArea'

type Phase = 'setup' | 'countdown' | 'battle' | 'roundResult' | 'gameOver'
const WINS_NEEDED = 3

export default function BattleMode() {
  const router = useRouter()
  const { difficulty } = useGameStore()
  const { play } = useAudio()
  const [navOpen, setNavOpen] = useState(false)

  const [phase, setPhase] = useState<Phase>('setup')
  const [p1Name, setP1Name] = useState('Oyuncu 1')
  const [p2Name, setP2Name] = useState('Oyuncu 2')
  const [countdown, setCountdown] = useState(3)

  const [p1Placed, setP1Placed] = useState<MathCard[]>([])
  const [p1Pool, setP1Pool] = useState<MathCard[]>([])
  const [p2Placed, setP2Placed] = useState<MathCard[]>([])
  const [p2Pool, setP2Pool] = useState<MathCard[]>([])
  const [totalCards, setTotalCards] = useState(0)

  const [p1Score, setP1Score] = useState(0)
  const [p2Score, setP2Score] = useState(0)
  const [roundWinner, setRoundWinner] = useState<'p1' | 'p2' | null>(null)
  const [p1Blocked, setP1Blocked] = useState(false)
  const [p2Blocked, setP2Blocked] = useState(false)
  const [round, setRound] = useState(1)

  const p1BlockRef = useRef(false)
  const p2BlockRef = useRef(false)

  const dealCards = useCallback(() => {
    const base = shuffleCards(getCardSet(difficulty))
    setTotalCards(base.length)
    setP1Placed([])
    setP1Pool(base.map((c) => ({ ...c, id: `p1-${c.id}` })))
    setP2Placed([])
    setP2Pool(base.map((c) => ({ ...c, id: `p2-${c.id}` })))
  }, [difficulty])

  const startBattle = useCallback(() => {
    dealCards()
    setRoundWinner(null)
    setP1Blocked(false)
    setP2Blocked(false)
    p1BlockRef.current = false
    p2BlockRef.current = false
    setPhase('countdown')
    setCountdown(3)
  }, [dealCards])

  useEffect(() => {
    if (phase !== 'countdown') return
    if (countdown <= 0) { setPhase('battle'); return }
    play('tick')
    const t = setTimeout(() => setCountdown((c) => c - 1), 900)
    return () => clearTimeout(t)
  }, [phase, countdown, play])

  const handleCheck = (player: 'p1' | 'p2') => {
    if (roundWinner) return
    if (player === 'p1' && (p1BlockRef.current || p1Pool.length > 0)) return
    if (player === 'p2' && (p2BlockRef.current || p2Pool.length > 0)) return

    const cards = player === 'p1' ? p1Placed : p2Placed
    const correct = checkOrder(cards)

    if (correct) {
      play('success')
      setRoundWinner(player)
      const newP1 = player === 'p1' ? p1Score + 1 : p1Score
      const newP2 = player === 'p2' ? p2Score + 1 : p2Score
      setP1Score(newP1)
      setP2Score(newP2)
      setTimeout(() => {
        if (newP1 >= WINS_NEEDED || newP2 >= WINS_NEEDED) setPhase('gameOver')
        else setPhase('roundResult')
      }, 1200)
    } else {
      play('fail')
      if (player === 'p1') {
        setP1Blocked(true)
        p1BlockRef.current = true
        setTimeout(() => { setP1Blocked(false); p1BlockRef.current = false }, 1000)
      } else {
        setP2Blocked(true)
        p2BlockRef.current = true
        setTimeout(() => { setP2Blocked(false); p2BlockRef.current = false }, 1000)
      }
    }
  }

  const nextRound = () => { setRound((r) => r + 1); startBattle() }

  if (phase === 'setup') {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4">
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <button onClick={() => setNavOpen(true)} className="fixed top-3 left-3 z-30 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-xl shadow-sm text-slate-500 hover:text-slate-800 transition-all">☰</button>
        <GlassPanel className="w-full max-w-md" glow>
          <div className="text-center mb-6">
            <div className="text-4xl mb-3">⚔️</div>
            <h1 className="text-2xl font-display font-black gradient-text mb-1">1v1 Kapışma</h1>
            <p className="text-slate-400 text-sm">İlk {WINS_NEEDED} turu kazanan galip!</p>
          </div>
          <div className="space-y-3 mb-6">
            <div>
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-wider block mb-1.5">1. Oyuncu</label>
              <input
                value={p1Name}
                onChange={(e) => setP1Name(e.target.value || 'Oyuncu 1')}
                className="w-full border-2 border-indigo-200 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:border-indigo-400 bg-white"
                maxLength={20}
              />
            </div>
            <div className="text-center text-slate-300 font-black text-sm">— VS —</div>
            <div>
              <label className="text-xs font-bold text-rose-500 uppercase tracking-wider block mb-1.5">2. Oyuncu</label>
              <input
                value={p2Name}
                onChange={(e) => setP2Name(e.target.value || 'Oyuncu 2')}
                className="w-full border-2 border-rose-200 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:border-rose-400 bg-white"
                maxLength={20}
              />
            </div>
          </div>
          <Button variant="primary" fullWidth size="lg" onClick={startBattle}>
            ⚔️ Kapışmayı Başlat
          </Button>
          <div className="mt-3 text-center">
            <button onClick={() => router.push('/')} className="text-xs text-slate-400 hover:text-slate-600">
              ← Menüye Dön
            </button>
          </div>
        </GlassPanel>
      </div>
    )
  }

  if (phase === 'countdown') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <button onClick={() => setNavOpen(true)} className="fixed top-3 left-3 z-30 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-xl shadow-sm text-slate-400 hover:text-slate-700 transition-all">☰</button>
        <motion.div
          key={countdown}
          initial={{ scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="text-[100px] sm:text-[140px] font-display font-black gradient-text leading-none">
            {countdown === 0 ? 'BAŞLA!' : countdown}
          </div>
          <p className="text-slate-400 text-lg mt-4">{p1Name} — {p2Name}</p>
        </motion.div>
      </div>
    )
  }

  if (phase === 'roundResult') {
    const winner = roundWinner === 'p1' ? p1Name : p2Name
    const loser = roundWinner === 'p1' ? p2Name : p1Name
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
      >
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <button onClick={() => setNavOpen(true)} className="fixed top-3 left-3 z-30 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-xl shadow-sm text-slate-400 hover:text-slate-700 transition-all">☰</button>
        <GlassPanel className="text-center max-w-sm w-full" glow>
          <div className="text-5xl mb-3">🎯</div>
          <h2 className="text-2xl font-display font-black gradient-text mb-1">{winner} Kazandı!</h2>
          <p className="text-slate-400 text-sm mb-5">Tur {round}</p>
          <div className="flex gap-3 mb-5">
            <div className="flex-1 rounded-2xl p-4 text-center border border-indigo-100 bg-indigo-50/60">
              <div className="text-3xl font-display font-black text-indigo-600">{p1Score}</div>
              <div className="text-xs text-slate-400 mt-0.5">{p1Name}</div>
            </div>
            <div className="self-center text-slate-300 font-black text-sm">—</div>
            <div className="flex-1 rounded-2xl p-4 text-center border border-rose-100 bg-rose-50/60">
              <div className="text-3xl font-display font-black text-rose-500">{p2Score}</div>
              <div className="text-xs text-slate-400 mt-0.5">{p2Name}</div>
            </div>
          </div>
          <p className="text-slate-400 text-xs mb-5">
            {loser} geri dönebilir — {WINS_NEEDED - Math.max(p1Score, p2Score)} tur kaldı
          </p>
          <Button variant="primary" fullWidth onClick={nextRound}>Sonraki Tur →</Button>
        </GlassPanel>
      </motion.div>
    )
  }

  if (phase === 'gameOver') {
    const champion = p1Score >= WINS_NEEDED ? p1Name : p2Name
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
      >
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <button onClick={() => setNavOpen(true)} className="fixed top-3 left-3 z-30 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-xl shadow-sm text-slate-400 hover:text-slate-700 transition-all">☰</button>
        <GlassPanel className="text-center max-w-sm w-full" glow>
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
            className="text-6xl mb-4"
          >
            🏆
          </motion.div>
          <h2 className="text-3xl font-display font-black gradient-text mb-1">Şampiyon!</h2>
          <p className="text-2xl font-display font-black text-slate-800 mb-5">{champion}</p>
          <div className="flex gap-3 mb-6">
            <div className={`flex-1 rounded-2xl p-4 text-center border ${p1Score >= WINS_NEEDED ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-slate-200'}`}>
              <div className={`text-3xl font-display font-black ${p1Score >= WINS_NEEDED ? 'text-indigo-600' : 'text-slate-300'}`}>{p1Score}</div>
              <div className="text-xs text-slate-400">{p1Name}</div>
            </div>
            <div className="self-center text-slate-300 text-xs font-bold">VS</div>
            <div className={`flex-1 rounded-2xl p-4 text-center border ${p2Score >= WINS_NEEDED ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'}`}>
              <div className={`text-3xl font-display font-black ${p2Score >= WINS_NEEDED ? 'text-rose-500' : 'text-slate-300'}`}>{p2Score}</div>
              <div className="text-xs text-slate-400">{p2Name}</div>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="secondary" onClick={() => { setPhase('setup'); setP1Score(0); setP2Score(0); setRound(1) }}>
              Tekrar
            </Button>
            <Button variant="primary" onClick={() => router.push('/')}>Menü</Button>
          </div>
        </GlassPanel>
      </motion.div>
    )
  }

  // ── Battle screen ──────────────────────────────────────────────────────────
  const p1Won = roundWinner === 'p1'
  const p2Won = roundWinner === 'p2'

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col overflow-hidden">
      <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />

      {/* Score HUD */}
      <div className="bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-5 py-2.5 shrink-0">
        <button
          onClick={() => setNavOpen(true)}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          ☰
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">{p1Name}</span>
            <span className="text-2xl font-display font-black text-indigo-600">{p1Score}</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tur {round}</span>
            <span className="text-[10px] text-slate-300">/{WINS_NEEDED} kazanan</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-display font-black text-rose-500">{p2Score}</span>
            <span className="text-xs text-slate-400 font-medium">{p2Name}</span>
          </div>
        </div>
        <div className="w-8" />
      </div>

      {/* Split panels */}
      <div className="flex-1 flex overflow-hidden">
        {/* P1 */}
        <PlayerPanel
          name={p1Name}
          placed={p1Placed}
          pool={p1Pool}
          total={totalCards}
          onPlace={(c) => { setP1Pool(p => p.filter(x => x.id !== c.id)); setP1Placed(p => [...p, c]); play('place') }}
          onRemove={(i) => { const c = p1Placed[i]; setP1Placed(p => p.filter((_, idx) => idx !== i)); setP1Pool(p => [...p, c]) }}
          onCheck={() => handleCheck('p1')}
          blocked={p1Blocked}
          won={p1Won}
          lost={p2Won}
          roundDone={!!roundWinner}
          accent="#6366f1"
        />

        {/* Divider */}
        <div className="w-px bg-slate-200 shrink-0" />

        {/* P2 */}
        <PlayerPanel
          name={p2Name}
          placed={p2Placed}
          pool={p2Pool}
          total={totalCards}
          onPlace={(c) => { setP2Pool(p => p.filter(x => x.id !== c.id)); setP2Placed(p => [...p, c]); play('place') }}
          onRemove={(i) => { const c = p2Placed[i]; setP2Placed(p => p.filter((_, idx) => idx !== i)); setP2Pool(p => [...p, c]) }}
          onCheck={() => handleCheck('p2')}
          blocked={p2Blocked}
          won={p2Won}
          lost={p1Won}
          roundDone={!!roundWinner}
          accent="#f43f5e"
        />
      </div>
    </div>
  )
}

function PlayerPanel({
  name, placed, pool, total, onPlace, onRemove, onCheck, blocked, won, lost, roundDone, accent,
}: {
  name: string
  placed: MathCard[]
  pool: MathCard[]
  total: number
  onPlace: (c: MathCard) => void
  onRemove: (i: number) => void
  onCheck: () => void
  blocked: boolean
  won: boolean
  lost: boolean
  roundDone: boolean
  accent: string
}) {
  const canCheck = pool.length === 0 && placed.length > 0 && !roundDone
  const done = pool.length === 0 && placed.length > 0

  return (
    <div className={`flex-1 flex flex-col min-w-0 transition-all duration-500 ${lost && !won ? 'opacity-60' : ''}`}>
      {/* Player header */}
      <div className="flex items-center gap-2.5 px-3 sm:px-4 py-2.5 border-b border-slate-100 bg-white shrink-0">
        <div className="w-1 h-7 rounded-full shrink-0" style={{ background: accent }} />
        <span className="font-display font-black text-slate-800 text-sm sm:text-base truncate flex-1">{name}</span>
        <AnimatePresence>
          {won && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0"
            >
              ✓ Kazandı!
            </motion.span>
          )}
          {done && !roundDone && !won && (
            <span className="text-[10px] font-bold text-indigo-500 animate-pulse shrink-0">
              Hazır →
            </span>
          )}
        </AnimatePresence>
      </div>

      {/* Sorting area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        <CardSortingArea
          placed={placed}
          pool={pool}
          onPlace={onPlace}
          onRemove={onRemove}
          disabled={roundDone || blocked}
          compact
        />
      </div>

      {/* Check button */}
      <div className="p-3 border-t border-slate-100 bg-white shrink-0">
        <motion.button
          whileTap={canCheck ? { scale: 0.96 } : {}}
          onClick={onCheck}
          disabled={!canCheck}
          className={`w-full py-3 rounded-xl font-display font-black text-sm sm:text-base text-white transition-all ${
            blocked
              ? 'bg-red-100 text-red-400 cursor-not-allowed'
              : won
                ? 'bg-emerald-500 cursor-default'
                : !canCheck
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'active:scale-[0.97]'
          }`}
          style={canCheck && !won && !blocked ? { background: accent } : undefined}
        >
          {blocked ? '✗ Yanlış! Bekle...' : won ? '✓ Kazandın!' : !canCheck ? 'Kartları sırala...' : '✓ KONTROL'}
        </motion.button>
      </div>
    </div>
  )
}
