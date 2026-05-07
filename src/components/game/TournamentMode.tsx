'use client'

import { Fragment, useState, useCallback, useEffect, useRef } from 'react'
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

// ─── Types ────────────────────────────────────────────────────────────────────

interface Match {
  p1: string
  p2: string
  winner?: string
}

type Phase =
  | 'entry'
  | 'bracket'
  | 'matchIntro'
  | 'battle'
  | 'tiebreak'
  | 'matchResult'
  | 'champion'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function shuffleArr<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildBracket(names: string[]): Match[][] {
  const rounds: Match[][] = []
  let seeds = shuffleArr(names)
  while (seeds.length > 1) {
    const pairs: Match[] = []
    for (let i = 0; i < seeds.length; i += 2) {
      pairs.push({ p1: seeds[i], p2: seeds[i + 1] })
    }
    rounds.push(pairs)
    seeds = pairs.map((p) => p.winner ?? '?')
  }
  return rounds
}

function roundLabel(ri: number, total: number): string {
  if (ri === total - 1) return 'Final'
  if (ri === total - 2) return 'Yarı Final'
  if (ri === total - 3) return 'Çeyrek Final'
  return `${Math.pow(2, total - ri)}lü Tur`
}

function countCorrectPrefix(placed: MathCard[]): number {
  let count = 0
  for (let i = 0; i < placed.length; i++) {
    if (i === 0 || placed[i].value >= placed[i - 1].value) count++
    else break
  }
  return count
}

// ─── Confetti ────────────────────────────────────────────────────────────────

const CONFETTI_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6', '#0ea5e9', '#fbbf24']

function Confetti() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {Array.from({ length: 36 }, (_, i) => (
        <motion.div
          key={i}
          initial={{ x: `${10 + Math.random() * 80}vw`, y: '110vh', rotate: 0, opacity: 1, scale: 0.8 + Math.random() * 0.6 }}
          animate={{ y: `-${15 + Math.random() * 20}vh`, rotate: 360 * (Math.random() > 0.5 ? 1 : -1), opacity: 0 }}
          transition={{ duration: 1.4 + Math.random() * 0.8, delay: i * 0.04, ease: 'easeOut' }}
          className="absolute w-3 h-3 rounded-sm"
          style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }}
        />
      ))}
    </div>
  )
}

// ─── BracketView ──────────────────────────────────────────────────────────────

const MATCH_H = 68
const GAP_0 = 10
const UNIT = MATCH_H + GAP_0

function BracketView({
  bracket,
  currentRound,
  currentMatch,
}: {
  bracket: Match[][]
  currentRound: number
  currentMatch: number
}) {
  if (!bracket.length) return null
  const totalRounds = bracket.length
  const totalH = bracket[0].length * UNIT - GAP_0

  return (
    <div className="overflow-x-auto pb-2 -mx-1 px-1">
      <div className="flex items-start gap-1.5 min-w-max">
        {bracket.map((round, ri) => (
          <Fragment key={ri}>
            <div className="flex flex-col gap-2 items-center">
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap px-1">
                {roundLabel(ri, totalRounds)}
              </div>
              <div className="flex flex-col justify-around" style={{ height: totalH, width: 152 }}>
                {round.map((match, mi) => {
                  const isCurrent = ri === currentRound && mi === currentMatch
                  const isDone = !!match.winner
                  return (
                    <motion.div
                      key={mi}
                      initial={false}
                      animate={isCurrent ? { scale: 1.02 } : { scale: 1 }}
                      className={`rounded-xl overflow-hidden border-2 transition-colors duration-300 ${
                        isCurrent
                          ? 'border-indigo-400 shadow-lg shadow-indigo-100/60 ring-2 ring-indigo-200'
                          : isDone
                            ? 'border-slate-200'
                            : 'border-dashed border-slate-200 opacity-60'
                      }`}
                    >
                      {(['p1', 'p2'] as const).map((slot, pi) => {
                        const name = match[slot]
                        const isWinner = !!name && match.winner === name
                        const isLoser = !!name && !!match.winner && match.winner !== name
                        return (
                          <div
                            key={slot}
                            className={`px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 ${
                              pi === 0 ? 'border-b border-slate-100' : ''
                            } ${
                              isWinner
                                ? 'bg-emerald-50 text-emerald-700'
                                : isLoser
                                  ? 'bg-slate-50 text-slate-400'
                                  : 'bg-white text-slate-600'
                            }`}
                          >
                            {isWinner && <span className="w-3 h-3 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[7px] shrink-0">✓</span>}
                            {isLoser && <span className="w-3 h-3 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 text-[7px] shrink-0">✗</span>}
                            {!isWinner && !isLoser && <span className="w-3 h-3 rounded-full border border-slate-200 shrink-0" />}
                            <span className={`truncate ${isLoser ? 'line-through opacity-60' : ''}`}>{name || '···'}</span>
                          </div>
                        )
                      })}
                      {isCurrent && !isDone && (
                        <div className="bg-indigo-500 px-2 py-0.5 text-[9px] text-white font-bold text-center tracking-wide">▶ OYNUYOR</div>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            </div>
            {ri < totalRounds - 1 && (
              <div
                className="flex flex-col justify-around shrink-0"
                style={{ height: totalH + 24, marginTop: 24, width: 20 }}
              >
                {Array.from({ length: Math.ceil(round.length / 2) }, (_, i) => (
                  <div key={i} className="flex items-center justify-center">
                    <svg width="20" height="2">
                      <line x1="0" y1="1" x2="20" y2="1" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3,2" />
                    </svg>
                  </div>
                ))}
              </div>
            )}
          </Fragment>
        ))}
        {bracket[bracket.length - 1]?.[0]?.winner && (
          <div className="flex flex-col gap-2 items-center">
            <div className="text-[9px] font-black text-amber-500 uppercase tracking-widest whitespace-nowrap px-1">🏆 Şampiyon</div>
            <div className="flex flex-col justify-around" style={{ height: totalH, width: 152 }}>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-xl border-2 border-amber-300 bg-amber-50 overflow-hidden shadow-md shadow-amber-100"
              >
                <div className="px-2.5 py-3 text-sm font-black text-amber-700 text-center">
                  {bracket[bracket.length - 1][0].winner}
                </div>
                <div className="bg-amber-400 px-2 py-0.5 text-[9px] text-white font-black text-center tracking-wide">ŞAMPİYON</div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── TiebreakScreen ───────────────────────────────────────────────────────────

const DICE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

function TiebreakScreen({
  p1,
  p2,
  winner,
  onContinue,
}: {
  p1: string
  p2: string
  winner: string
  onContinue: () => void
}) {
  const [frame, setFrame] = useState(0)
  const [done, setDone] = useState(false)
  const [finalFrame] = useState(() => Math.floor(Math.random() * 6))

  useEffect(() => {
    let delay = 70
    let count = 0

    const roll = () => {
      setFrame((f) => (f + 1) % 6)
      count++
      if (count >= 34) {
        setFrame(finalFrame)
        setTimeout(() => setDone(true), 250)
        return
      }
      delay = Math.min(delay * 1.12, 480)
      setTimeout(roll, delay)
    }

    const t = setTimeout(roll, 70)
    return () => clearTimeout(t)
  }, [finalFrame])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
    >
      <GlassPanel className="text-center max-w-md w-full" glow>
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          className="text-6xl mb-3"
        >
          🎲
        </motion.div>

        <div className="inline-block bg-orange-100 text-orange-600 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2">
          Beraberlik — Şans Belirliyor!
        </div>

        <h2 className="text-2xl font-display font-black text-slate-800 mb-1">Eşit Skor!</h2>
        <p className="text-slate-400 text-sm mb-5">
          Her iki oyuncu da eşit performans gösterdi. Kazanan tamamen şansa bağlı olarak seçilecek.
        </p>

        {/* Dice */}
        <div className="flex items-center justify-center mb-6">
          <motion.div
            animate={
              done
                ? { scale: [1, 1.4, 1], transition: { duration: 0.4 } }
                : { rotate: [0, 12, -12, 0], transition: { duration: 0.18, repeat: Infinity } }
            }
            className="text-8xl select-none"
          >
            {DICE[done ? finalFrame : frame]}
          </motion.div>
        </div>

        {/* Players */}
        <div className="flex items-stretch gap-3 mb-5">
          <motion.div
            animate={
              done
                ? winner === p1
                  ? { scale: 1.04, transition: { delay: 0.25, type: 'spring', stiffness: 300 } }
                  : { opacity: 0.4 }
                : {}
            }
            className={`flex-1 rounded-2xl px-4 py-4 text-center border-2 transition-colors ${
              done && winner === p1
                ? 'bg-amber-50 border-amber-400 shadow-lg shadow-amber-100'
                : 'bg-indigo-50 border-indigo-200'
            }`}
          >
            <div className="text-2xl mb-1">{done && winner === p1 ? '🏆' : '🎯'}</div>
            <div className="text-sm font-display font-black text-indigo-700 truncate">{p1}</div>
            {done && winner === p1 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="text-amber-600 text-[11px] font-bold mt-1"
              >
                Şans seçti ✨
              </motion.div>
            )}
          </motion.div>

          <div className="flex flex-col items-center justify-center shrink-0 px-1">
            <span className="text-slate-300 font-black text-xs">VS</span>
          </div>

          <motion.div
            animate={
              done
                ? winner === p2
                  ? { scale: 1.04, transition: { delay: 0.25, type: 'spring', stiffness: 300 } }
                  : { opacity: 0.4 }
                : {}
            }
            className={`flex-1 rounded-2xl px-4 py-4 text-center border-2 transition-colors ${
              done && winner === p2
                ? 'bg-amber-50 border-amber-400 shadow-lg shadow-amber-100'
                : 'bg-rose-50 border-rose-200'
            }`}
          >
            <div className="text-2xl mb-1">{done && winner === p2 ? '🏆' : '🎯'}</div>
            <div className="text-sm font-display font-black text-rose-600 truncate">{p2}</div>
            {done && winner === p2 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="text-amber-600 text-[11px] font-bold mt-1"
              >
                Şans seçti ✨
              </motion.div>
            )}
          </motion.div>
        </div>

        {!done ? (
          <p className="text-slate-400 text-sm animate-pulse py-2">Zar atılıyor...</p>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
              <p className="text-amber-700 text-sm font-bold">
                🎲 Şans <span className="font-black">{winner}</span>&apos;ı seçti — tura devam!
              </p>
              <p className="text-amber-500 text-xs mt-1">Bu sonuç tamamen rastgele belirlendi</p>
            </div>
            <Button variant="primary" fullWidth onClick={onContinue}>
              Sonucu Gör →
            </Button>
          </motion.div>
        )}
      </GlassPanel>
    </motion.div>
  )
}

// ─── PlayerPanel ─────────────────────────────────────────────────────────────

interface PlayerPanelProps {
  player: string
  color: 'indigo' | 'rose'
  placed: MathCard[]
  pool: MathCard[]
  done: boolean
  correct: boolean
  bounce: boolean
  urgent: boolean
  onPlace: (c: MathCard) => void
  onRemove: (i: number) => void
  onCheck: () => void
  onClear: () => void
}

function PlayerPanel({
  player,
  color,
  placed,
  pool,
  done,
  correct,
  bounce,
  urgent,
  onPlace,
  onRemove,
  onCheck,
  onClear,
}: PlayerPanelProps) {
  const canCheck = pool.length === 0 && placed.length > 0
  const borderCls = color === 'indigo' ? 'border-indigo-300' : 'border-rose-300'
  const bgCls = color === 'indigo' ? 'bg-indigo-500' : 'bg-rose-500'
  const textCls = color === 'indigo' ? 'text-indigo-700' : 'text-rose-600'
  const badgeBg = color === 'indigo' ? 'bg-indigo-50 border-indigo-200' : 'bg-rose-50 border-rose-200'

  return (
    <div className={`flex-1 flex flex-col gap-2 border-2 rounded-2xl p-2 overflow-hidden ${done ? (correct ? 'border-emerald-300 bg-emerald-50/30' : 'border-red-300 bg-red-50/20') : borderCls + ' bg-white'}`}>
      <div className={`flex items-center gap-2 rounded-xl px-3 py-1.5 border ${badgeBg}`}>
        <div className={`w-2 h-2 rounded-full ${bgCls} shrink-0`} />
        <span className={`text-xs font-display font-black truncate ${textCls}`}>{player}</span>
        {done && (
          <span className={`ml-auto text-xs font-bold shrink-0 ${correct ? 'text-emerald-600' : 'text-red-500'}`}>
            {correct ? '✓ Bitti!' : '✗ Yanlış'}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <CardSortingArea
          placed={placed}
          pool={pool}
          onPlace={onPlace}
          onRemove={onRemove}
          disabled={done}
          compact
        />
      </div>

      {!done ? (
        <div className="flex gap-1.5 mt-auto pt-1">
          <button
            onClick={onClear}
            disabled={placed.length === 0}
            className="flex-none px-3 py-2 rounded-xl text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ↺
          </button>
          <motion.button
            animate={bounce ? { x: [-3, 3, -3, 0] } : {}}
            whileTap={canCheck ? { scale: 0.95 } : {}}
            onClick={onCheck}
            className={`flex-1 py-2 rounded-xl font-display font-black text-sm text-white transition-all ${
              !canCheck
                ? 'bg-slate-300 cursor-not-allowed'
                : urgent
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : bgCls + ' hover:opacity-90'
            }`}
          >
            ✓ KONTROL
          </motion.button>
        </div>
      ) : (
        <div className={`text-center text-xs font-bold py-2 rounded-xl ${correct ? 'text-emerald-600 bg-emerald-100' : 'text-red-500 bg-red-50'}`}>
          {correct ? '✓ Doğru sıralama!' : '✗ Sıralama yanlış'}
        </div>
      )}
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const MATCH_TIME = 120

export default function TournamentMode() {
  const router = useRouter()
  const { difficulty } = useGameStore()
  const { play } = useAudio()
  const [navOpen, setNavOpen] = useState(false)

  // Tournament structure
  const [phase, setPhase] = useState<Phase>('entry')
  const [nameInput, setNameInput] = useState('')
  const [names, setNames] = useState<string[]>([])
  const [bracket, setBracket] = useState<Match[][]>([])
  const [currentRound, setCurrentRound] = useState(0)
  const [currentMatch, setCurrentMatch] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)

  // Battle state
  const [baseCards, setBaseCards] = useState<MathCard[]>([])
  const [p1Placed, setP1Placed] = useState<MathCard[]>([])
  const [p1Pool, setP1Pool] = useState<MathCard[]>([])
  const [p2Placed, setP2Placed] = useState<MathCard[]>([])
  const [p2Pool, setP2Pool] = useState<MathCard[]>([])
  const [p1Done, setP1Done] = useState(false)
  const [p2Done, setP2Done] = useState(false)
  const [p1Correct, setP1Correct] = useState(false)
  const [p2Correct, setP2Correct] = useState(false)
  const [p1FinishMs, setP1FinishMs] = useState(0)
  const [p2FinishMs, setP2FinishMs] = useState(0)
  const [bounce1, setBounce1] = useState(false)
  const [bounce2, setBounce2] = useState(false)
  const [timeLeft, setTimeLeft] = useState(MATCH_TIME)
  const [tieWinner, setTieWinner] = useState<string | null>(null)
  const [wasTiebreak, setWasTiebreak] = useState(false)

  const timerRef = useRef<ReturnType<typeof setInterval>>(null)

  // Refs — stale-closure safe
  const matchRef = useRef<Match | null>(null)
  const currentRoundRef = useRef(0)
  const currentMatchRef = useRef(0)
  const bracketRef = useRef<Match[][]>([])
  const baseCardsRef = useRef<MathCard[]>([])
  const p1DoneRef = useRef(false)
  const p2DoneRef = useRef(false)
  const p1PlacedRef = useRef<MathCard[]>([])
  const p2PlacedRef = useRef<MathCard[]>([])
  const p1CorrectRef = useRef(false)
  const p2CorrectRef = useRef(false)
  const p1FinishMsRef = useRef(0)
  const p2FinishMsRef = useRef(0)

  // Sync refs
  useEffect(() => { matchRef.current = bracket[currentRound]?.[currentMatch] ?? null }, [bracket, currentRound, currentMatch])
  useEffect(() => { currentRoundRef.current = currentRound }, [currentRound])
  useEffect(() => { currentMatchRef.current = currentMatch }, [currentMatch])
  useEffect(() => { bracketRef.current = bracket }, [bracket])
  useEffect(() => { baseCardsRef.current = baseCards }, [baseCards])
  useEffect(() => { p1DoneRef.current = p1Done }, [p1Done])
  useEffect(() => { p2DoneRef.current = p2Done }, [p2Done])
  useEffect(() => { p1PlacedRef.current = p1Placed }, [p1Placed])
  useEffect(() => { p2PlacedRef.current = p2Placed }, [p2Placed])
  useEffect(() => { p1CorrectRef.current = p1Correct }, [p1Correct])
  useEffect(() => { p2CorrectRef.current = p2Correct }, [p2Correct])
  useEffect(() => { p1FinishMsRef.current = p1FinishMs }, [p1FinishMs])
  useEffect(() => { p2FinishMsRef.current = p2FinishMs }, [p2FinishMs])

  const match = bracket[currentRound]?.[currentMatch]

  // ── Resolve ─────────────────────────────────────────────────────────────────

  const resolveSimultaneous = useCallback(() => {
    const m = matchRef.current
    const ri = currentRoundRef.current
    const mi = currentMatchRef.current
    const brkt = bracketRef.current
    if (!m) return

    const p1c = p1CorrectRef.current
    const p2c = p2CorrectRef.current
    const ms1 = p1FinishMsRef.current
    const ms2 = p2FinishMsRef.current

    let winner: string | null = null

    if (p1c && p2c) {
      if (ms1 === 0 && ms2 === 0) winner = null
      else if (ms1 === 0) winner = m.p2
      else if (ms2 === 0) winner = m.p1
      else winner = ms1 <= ms2 ? m.p1 : m.p2
    } else if (p1c) {
      winner = m.p1
    } else if (p2c) {
      winner = m.p2
    } else {
      const s1 = countCorrectPrefix(p1PlacedRef.current)
      const s2 = countCorrectPrefix(p2PlacedRef.current)
      if (s1 > s2) winner = m.p1
      else if (s2 > s1) winner = m.p2
      else winner = null
    }

    if (winner === null) {
      const lucky = Math.random() < 0.5 ? m.p1 : m.p2
      setTieWinner(lucky)
      setWasTiebreak(true)
      setPhase('tiebreak')
      return
    }

    const finalWinner = winner
    play('success')
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 2000)

    setBracket((prev) => {
      const next = prev.map((r) => r.map((mx) => ({ ...mx })))
      next[ri][mi].winner = finalWinner
      if (ri + 1 < brkt.length) {
        const nm = Math.floor(mi / 2)
        const slot: 'p1' | 'p2' = mi % 2 === 0 ? 'p1' : 'p2'
        next[ri + 1][nm][slot] = finalWinner
      }
      return next
    })
    setPhase('matchResult')
  }, [play])

  // ── Timer ────────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'battle') return
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!)
          if (!p1DoneRef.current) {
            const placed = p1PlacedRef.current
            const correct = placed.length === baseCardsRef.current.length && checkOrder(placed)
            p1CorrectRef.current = correct
            p1DoneRef.current = true
            setP1Correct(correct)
            setP1Done(true)
          }
          if (!p2DoneRef.current) {
            const placed = p2PlacedRef.current
            const correct = placed.length === baseCardsRef.current.length && checkOrder(placed)
            p2CorrectRef.current = correct
            p2DoneRef.current = true
            setP2Correct(correct)
            setP2Done(true)
          }
          setTimeout(resolveSimultaneous, 700)
          return 0
        }
        if (t <= 10) play('tick')
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [phase, play, resolveSimultaneous])

  // ── Check handlers ────────────────────────────────────────────────────────────

  const handleP1Check = useCallback(() => {
    if (p1Done) return
    if (p1Pool.length > 0) {
      setBounce1(true)
      setTimeout(() => setBounce1(false), 400)
      return
    }
    const correct = p1Placed.length === baseCards.length && checkOrder(p1Placed)
    const ms = Date.now()
    play(correct ? 'success' : 'fail')
    p1CorrectRef.current = correct
    p1FinishMsRef.current = ms
    p1DoneRef.current = true
    setP1Correct(correct)
    setP1FinishMs(ms)
    setP1Done(true)
    if (p2DoneRef.current) {
      clearInterval(timerRef.current!)
      setTimeout(resolveSimultaneous, 700)
    }
  }, [p1Done, p1Pool, p1Placed, baseCards, play, resolveSimultaneous])

  const handleP2Check = useCallback(() => {
    if (p2Done) return
    if (p2Pool.length > 0) {
      setBounce2(true)
      setTimeout(() => setBounce2(false), 400)
      return
    }
    const correct = p2Placed.length === baseCards.length && checkOrder(p2Placed)
    const ms = Date.now()
    play(correct ? 'success' : 'fail')
    p2CorrectRef.current = correct
    p2FinishMsRef.current = ms
    p2DoneRef.current = true
    setP2Correct(correct)
    setP2FinishMs(ms)
    setP2Done(true)
    if (p1DoneRef.current) {
      clearInterval(timerRef.current!)
      setTimeout(resolveSimultaneous, 700)
    }
  }, [p2Done, p2Pool, p2Placed, baseCards, play, resolveSimultaneous])

  // ── Match helpers ─────────────────────────────────────────────────────────────

  const startMatch = () => {
    setWasTiebreak(false)
    setTieWinner(null)
    setPhase('matchIntro')
  }

  const startBattle = useCallback(() => {
    const cards = getCardSet(difficulty)
    baseCardsRef.current = cards
    setBaseCards(cards)

    const pool1 = shuffleCards([...cards])
    const pool2 = shuffleCards([...cards])

    p1PlacedRef.current = []
    p2PlacedRef.current = []
    p1DoneRef.current = false
    p2DoneRef.current = false
    p1CorrectRef.current = false
    p2CorrectRef.current = false
    p1FinishMsRef.current = 0
    p2FinishMsRef.current = 0

    setP1Placed([])
    setP1Pool(pool1)
    setP2Placed([])
    setP2Pool(pool2)
    setP1Done(false)
    setP2Done(false)
    setP1Correct(false)
    setP2Correct(false)
    setP1FinishMs(0)
    setP2FinishMs(0)
    setTimeLeft(MATCH_TIME)
    setPhase('battle')
  }, [difficulty])

  // ── Advance bracket ───────────────────────────────────────────────────────────

  const advanceToNext = () => {
    const nextMi = currentMatch + 1
    if (nextMi < bracket[currentRound].length) {
      setCurrentMatch(nextMi)
    } else if (currentRound + 1 < bracket.length) {
      setCurrentRound((r) => r + 1)
      setCurrentMatch(0)
    } else {
      setPhase('champion')
      return
    }
    setPhase('bracket')
  }

  const addName = () => {
    const t = nameInput.trim()
    if (!t || names.includes(t) || names.length >= 16) return
    setNames((n) => [...n, t])
    setNameInput('')
  }

  const removeName = (n: string) => setNames((ns) => ns.filter((x) => x !== n))

  const startTournament = () => {
    if (names.length < 2 || names.length % 2 !== 0) return
    setBracket(buildBracket(names))
    setCurrentRound(0)
    setCurrentMatch(0)
    setPhase('bracket')
  }

  const champion = bracket[bracket.length - 1]?.[0]?.winner

  // ══ RENDERS ══════════════════════════════════════════════════════════════════

  // ── Entry ─────────────────────────────────────────────────────────────────────

  if (phase === 'entry') {
    const canStart = names.length >= 2 && names.length % 2 === 0
    const rounds = names.length >= 2 ? Math.ceil(Math.log2(names.length)) : 0
    const matchCount = names.length - 1

    return (
      <div className="min-h-screen bg-[#f1f5f9] flex flex-col items-center justify-center p-4">
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🏆</div>
            <h1 className="text-3xl font-display font-black gradient-text mb-1">Turnuva</h1>
            <p className="text-slate-400 text-sm">Katılımcıları ekle — aynı anda 1v1 kapış, şampiyon belirle</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Katılımcılar ({names.length}/16)</p>
            <div className="flex gap-2 mb-4">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addName()}
                className="flex-1 border-2 border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:border-indigo-400 text-sm bg-slate-50"
                placeholder="Öğrenci adı..."
                maxLength={20}
              />
              <button
                onClick={addName}
                disabled={!nameInput.trim() || names.length >= 16}
                className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors text-sm"
              >
                + Ekle
              </button>
            </div>
            <AnimatePresence>
              {names.length > 0 ? (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-wrap gap-2">
                  {names.map((name, i) => (
                    <motion.div
                      key={name}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 rounded-full px-3 py-1.5 group transition-colors"
                    >
                      <span className="text-[10px] font-mono text-slate-400">{i + 1}</span>
                      <span className="text-sm font-semibold text-slate-700">{name}</span>
                      <button
                        onClick={() => removeName(name)}
                        className="w-4 h-4 flex items-center justify-center rounded-full text-slate-400 hover:bg-red-100 hover:text-red-500 transition-colors text-[10px] ml-0.5"
                      >
                        ✕
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className="text-slate-300 text-sm text-center py-4">Henüz katılımcı yok</p>
              )}
            </AnimatePresence>
          </div>

          {names.length >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl border p-3 mb-4 flex items-center gap-3 ${canStart ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}
            >
              <span className="text-xl">{canStart ? '✅' : '⚠️'}</span>
              <div className="flex-1">
                {canStart ? (
                  <p className="text-sm font-semibold text-emerald-700">{names.length} katılımcı — {rounds} tur, {matchCount} maç</p>
                ) : (
                  <p className="text-sm font-semibold text-amber-700">
                    Çift sayıda katılımcı gerekli — {names.length % 2 !== 0 ? '1 tane daha ekle' : 'en az 2 kişi'}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          <Button variant="primary" fullWidth size="lg" onClick={startTournament} disabled={!canStart}>
            🏆 Turnuvayı Başlat
          </Button>
          <div className="mt-3 text-center">
            <button onClick={() => router.push('/')} className="text-xs text-slate-400 hover:text-slate-600 transition-colors">
              ← Menüye Dön
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // ── Bracket ────────────────────────────────────────────────────────────────────

  if (phase === 'bracket') {
    const current = bracket[currentRound]?.[currentMatch]
    const completedMatches = bracket.flat().filter((m) => m.winner).length
    const totalMatches = bracket.flat().length

    return (
      <div className="min-h-screen bg-[#f1f5f9] flex flex-col pt-4 pb-10 px-4">
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <div className="max-w-3xl mx-auto w-full flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <button onClick={() => setNavOpen(true)} className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white transition-colors">☰</button>
            <div className="text-center">
              <h1 className="text-xl font-display font-black gradient-text">Turnuva Braketi</h1>
              <p className="text-slate-400 text-xs">{completedMatches}/{totalMatches} maç tamamlandı</p>
            </div>
            <div className="w-9" />
          </div>

          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${(completedMatches / totalMatches) * 100}%` }}
              className="h-full bg-indigo-500 rounded-full"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm overflow-hidden">
            <BracketView bracket={bracket} currentRound={currentRound} currentMatch={currentMatch} />
          </div>

          {current && !current.winner && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4"
            >
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-2 text-center">Sıradaki Maç</p>
              <div className="flex items-center justify-center gap-4">
                <span className="text-lg font-display font-black text-indigo-700">{current.p1}</span>
                <span className="text-slate-300 font-black text-sm px-2 py-1 bg-slate-100 rounded-lg">VS</span>
                <span className="text-lg font-display font-black text-rose-600">{current.p2}</span>
              </div>
            </motion.div>
          )}

          <Button variant="primary" size="lg" onClick={startMatch} className="self-center px-10">
            ⚔️ Maçı Başlat
          </Button>
        </div>
      </div>
    )
  }

  // ── Match Intro ────────────────────────────────────────────────────────────────

  if (phase === 'matchIntro' && match) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4"
      >
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <button onClick={() => setNavOpen(true)} className="fixed top-3 left-3 z-30 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-xl shadow-sm text-slate-400 hover:text-slate-700 transition-all">☰</button>
        <GlassPanel className="text-center max-w-sm w-full" glow>
          <div className="text-4xl mb-4">⚔️</div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">1v1 Maç</p>
          <div className="flex items-center gap-3 mb-5 justify-center">
            <div className="flex-1 bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-3 text-center">
              <div className="text-lg font-display font-black text-indigo-700 truncate">{match.p1}</div>
            </div>
            <span className="text-slate-300 font-black text-sm shrink-0">VS</span>
            <div className="flex-1 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-center">
              <div className="text-lg font-display font-black text-rose-600 truncate">{match.p2}</div>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-5 text-left space-y-1.5">
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span className="text-indigo-400">⏱</span> İkisi de aynı anda başlar — 120 saniye
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span className="text-emerald-400">✓</span> Tüm kartları doğru sıralayan hemen kazanır
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span className="text-amber-400">⏰</span> Süre bitince en çok doğru kart sıralaması olan kazanır
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span className="text-orange-400">🎲</span> Beraberlikte şans belirler!
            </p>
          </div>
          <Button variant="primary" fullWidth onClick={startBattle}>
            ⚔️ Başlat!
          </Button>
        </GlassPanel>
      </motion.div>
    )
  }

  // ── Battle ─────────────────────────────────────────────────────────────────────

  if (phase === 'battle' && match) {
    const urgent = timeLeft <= 10

    return (
      <div className="min-h-screen bg-[#f1f5f9] flex flex-col pt-3 pb-4 px-3 gap-3">
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />

        {/* Timer header */}
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <button onClick={() => setNavOpen(true)} className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 transition-colors shrink-0">☰</button>
          <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${(timeLeft / MATCH_TIME) * 100}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full"
              style={{
                background: urgent
                  ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                  : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              }}
            />
          </div>
          <span className={`text-sm font-mono font-black min-w-8 tabular-nums text-right ${urgent ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
            {timeLeft}s
          </span>
        </div>

        {/* Split screen */}
        <div className="flex gap-2 flex-1" style={{ minHeight: 0 }}>
          <PlayerPanel
            player={match.p1}
            color="indigo"
            placed={p1Placed}
            pool={p1Pool}
            done={p1Done}
            correct={p1Correct}
            bounce={bounce1}
            urgent={urgent}
            onPlace={(c) => { setP1Pool((p) => p.filter((x) => x.id !== c.id)); setP1Placed((p) => [...p, c]) }}
            onRemove={(i) => { const c = p1Placed[i]; setP1Placed((p) => p.filter((_, idx) => idx !== i)); setP1Pool((p) => [...p, c]) }}
            onCheck={handleP1Check}
            onClear={() => { const all = [...p1Placed, ...p1Pool]; setP1Placed([]); setP1Pool(shuffleCards(all)) }}
          />

          {/* Divider */}
          <div className="flex flex-col items-center justify-center gap-1 shrink-0 w-5">
            <div className="flex-1 w-px bg-slate-200" />
            <span className="text-[9px] font-black text-slate-300 rotate-0">VS</span>
            <div className="flex-1 w-px bg-slate-200" />
          </div>

          <PlayerPanel
            player={match.p2}
            color="rose"
            placed={p2Placed}
            pool={p2Pool}
            done={p2Done}
            correct={p2Correct}
            bounce={bounce2}
            urgent={urgent}
            onPlace={(c) => { setP2Pool((p) => p.filter((x) => x.id !== c.id)); setP2Placed((p) => [...p, c]) }}
            onRemove={(i) => { const c = p2Placed[i]; setP2Placed((p) => p.filter((_, idx) => idx !== i)); setP2Pool((p) => [...p, c]) }}
            onCheck={handleP2Check}
            onClear={() => { const all = [...p2Placed, ...p2Pool]; setP2Placed([]); setP2Pool(shuffleCards(all)) }}
          />
        </div>
      </div>
    )
  }

  // ── Tiebreak ───────────────────────────────────────────────────────────────────

  if (phase === 'tiebreak' && match && tieWinner) {
    return (
      <>
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <TiebreakScreen
          p1={match.p1}
          p2={match.p2}
          winner={tieWinner}
          onContinue={() => {
            const ri = currentRound
            const mi = currentMatch
            const lucky = tieWinner
            play('success')
            setShowConfetti(true)
            setTimeout(() => setShowConfetti(false), 2000)
            setBracket((prev) => {
              const next = prev.map((r) => r.map((mx) => ({ ...mx })))
              next[ri][mi].winner = lucky
              if (ri + 1 < bracket.length) {
                const nm = Math.floor(mi / 2)
                const slot: 'p1' | 'p2' = mi % 2 === 0 ? 'p1' : 'p2'
                next[ri + 1][nm][slot] = lucky
              }
              return next
            })
            setPhase('matchResult')
          }}
        />
      </>
    )
  }

  // ── Match Result ───────────────────────────────────────────────────────────────

  if (phase === 'matchResult' && match) {
    const isLast = currentRound === bracket.length - 1 && currentMatch === bracket[currentRound].length - 1
    const s1 = countCorrectPrefix(p1Placed)
    const s2 = countCorrectPrefix(p2Placed)

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-[#f1f5f9] flex flex-col items-center justify-center p-4 gap-5"
      >
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <button onClick={() => setNavOpen(true)} className="fixed top-3 left-3 z-30 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-xl shadow-sm text-slate-400 hover:text-slate-700 transition-all">☰</button>
        {showConfetti && <Confetti />}

        <GlassPanel className="text-center max-w-sm w-full" glow>
          <motion.div
            initial={{ scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 14 }}
            className="text-5xl mb-3"
          >
            {isLast ? '🏆' : wasTiebreak ? '🎲' : '🎯'}
          </motion.div>

          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Maç Sonucu</p>
          {wasTiebreak && (
            <div className="inline-block bg-orange-100 text-orange-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider mb-1">
              Şans Seçimi
            </div>
          )}

          <motion.h2
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.12, type: 'spring', stiffness: 260, damping: 16 }}
            className="text-2xl font-display font-black gradient-text mb-5"
          >
            {match.winner} Kazandı!
          </motion.h2>

          <div className="grid grid-cols-2 gap-3 mb-5">
            {([
              { name: match.p1, correct: p1Correct, score: s1 },
              { name: match.p2, correct: p2Correct, score: s2 },
            ]).map(({ name, correct, score }, idx) => (
              <motion.div
                key={name}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className={`rounded-xl p-3 border ${
                  match.winner === name
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-red-50/50 border-red-100'
                }`}
              >
                <div className="text-xs font-bold text-slate-600 truncate mb-1">{name}</div>
                <div className={`text-xl font-display font-black ${match.winner === name ? 'text-emerald-600' : 'text-red-400'}`}>
                  {correct ? '✓' : `${score}/${baseCards.length}`}
                </div>
                <div className={`text-[10px] font-bold mt-0.5 ${match.winner === name ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {match.winner === name
                    ? wasTiebreak ? '🎲 Şans seçti' : 'Tur Devam'
                    : 'Elendi'}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Button variant="primary" fullWidth onClick={advanceToNext}>
              {isLast ? '🏆 Şampiyon →' : 'Brakete Dön →'}
            </Button>
          </motion.div>
        </GlassPanel>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm w-full max-w-3xl"
        >
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Güncel Braket</p>
          <BracketView bracket={bracket} currentRound={currentRound} currentMatch={currentMatch} />
        </motion.div>
      </motion.div>
    )
  }

  // ── Champion ───────────────────────────────────────────────────────────────────

  if (phase === 'champion') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-[#f1f5f9] flex flex-col items-center justify-center p-4 gap-5"
      >
        <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />
        <Confetti />

        <GlassPanel className="text-center max-w-sm w-full" glow>
          <motion.div
            initial={{ scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
            className="text-7xl mb-4"
          >
            🏆
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-2">Turnuva Şampiyonu</p>
          </motion.div>

          <motion.h2
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.35, type: 'spring', stiffness: 240, damping: 14 }}
            className="text-3xl font-display font-black gradient-text mb-1"
          >
            {champion}
          </motion.h2>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-slate-400 text-sm mb-6">
            {names.length} kişilik turnuvanın galibi!
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-3 justify-center"
          >
            <Button variant="ghost" onClick={() => { setPhase('entry'); setNames([]); setBracket([]) }}>
              Yeni Turnuva
            </Button>
            <Button variant="secondary" onClick={() => { setBracket(buildBracket(names)); setCurrentRound(0); setCurrentMatch(0); setPhase('bracket') }}>
              Tekrar Oyna
            </Button>
            <Button variant="primary" onClick={() => router.push('/')}>Menü</Button>
          </motion.div>
        </GlassPanel>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm w-full max-w-3xl"
        >
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Final Braket</p>
          <BracketView bracket={bracket} currentRound={currentRound} currentMatch={currentMatch} />
        </motion.div>
      </motion.div>
    )
  }

  return null
}
