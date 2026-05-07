'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getCardSet, getSortedCards, getNumberLineRange } from '@/lib/math/cards'
import type { MathCard } from '@/lib/math/cards'
import { useGameStore } from '@/lib/store/gameStore'
import GameHUD from './GameHUD'
import Button from '@/components/ui/Button'
import GlassPanel from '@/components/ui/GlassPanel'

type View = 'grid' | 'detail' | 'numberline'

const VIEW_LABELS: Record<View, string> = {
  grid: '📋 Kartlar',
  detail: '🔍 Detay',
  numberline: '📐 Sayı Doğrusu',
}

export default function LearningMode() {
  const { difficulty, startGame, goToMenu } = useGameStore()
  const [cards, setCards] = useState<MathCard[]>([])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [view, setView] = useState<View>('grid')

  const initGame = useCallback(() => {
    const sorted = getSortedCards(getCardSet(difficulty))
    setCards(sorted)
    startGame(sorted)
  }, [difficulty, startGame])

  useEffect(() => { initGame() }, [initGame])

  const selected = cards[selectedIdx]
  const range = cards.length ? getNumberLineRange(cards) : { min: -5, max: 15 }

  const valueToPct = (val: number) => {
    const span = range.max - range.min
    return Math.max(0, Math.min(100, ((val - range.min) / span) * 100))
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col pt-20 pb-10 px-4">
      <GameHUD title="Öğrenme Modu" />

      <div className="max-w-4xl mx-auto w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-display font-black gradient-text mb-1">Öğrenme Modu</h1>
          <p className="text-slate-400 text-sm">Sayıları keşfet ve karşılaştır</p>
        </div>

        {/* Tab bar */}
        <div className="flex justify-center gap-1.5 mb-6 bg-white border border-slate-200 rounded-2xl p-1.5 max-w-sm mx-auto shadow-sm">
          {(Object.keys(VIEW_LABELS) as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                view === v
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {view === 'grid' && (
            <motion.div
              key="grid"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {cards.map((card, i) => (
                  <motion.button
                    key={card.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => { setSelectedIdx(i); setView('detail') }}
                    className="game-card p-4 text-left hover:scale-[1.03] active:scale-[0.97] transition-transform"
                    style={{ borderColor: card.typeColor + '55' }}
                  >
                    <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ background: card.typeColor }} />
                    <div className="text-center mt-1">
                      <div className="text-2xl font-mono font-bold text-slate-800 mb-1">{card.display}</div>
                      <div
                        className="text-[10px] font-semibold mb-2 px-2 py-0.5 rounded-full inline-block"
                        style={{ background: card.typeColor + '18', color: card.typeColor }}
                      >
                        {card.typeLabel}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">≈ {card.value.toFixed(3)}</div>
                    </div>
                    <div className="absolute bottom-1.5 left-2 text-[10px] text-slate-300 font-mono">#{i + 1}</div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'detail' && selected && (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
            >
              <div className="grid md:grid-cols-2 gap-5">
                {/* Left: card detail */}
                <GlassPanel>
                  <div className="text-center mb-5">
                    <div
                      className="text-6xl font-mono font-black mb-3 text-slate-800"
                    >
                      {selected.display}
                    </div>
                    <span
                      className="text-sm font-semibold px-3 py-1 rounded-full"
                      style={{ background: selected.typeColor + '18', color: selected.typeColor }}
                    >
                      {selected.typeLabel}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-3">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">Açıklama</div>
                    <div className="text-slate-700 text-sm">{selected.explanation}</div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">Adım Adım</div>
                    <ol className="space-y-1.5">
                      {selected.steps.map((step, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="flex gap-2 text-sm text-slate-600"
                        >
                          <span className="text-indigo-500 font-mono font-bold shrink-0">{i + 1}.</span>
                          {step}
                        </motion.li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-center">
                      <div className="text-xs text-slate-400 mb-1">Ondalık Değer</div>
                      <div className="text-base font-mono text-indigo-600 font-bold">
                        {selected.value.toFixed(6).replace(/\.?0+$/, '')}
                      </div>
                    </div>
                    <div className="bg-violet-50 border border-violet-100 p-3 rounded-xl text-center">
                      <div className="text-xs text-slate-400 mb-1">Sıralama</div>
                      <div className="text-base font-mono text-violet-600 font-bold">
                        #{selectedIdx + 1}/{cards.length}
                      </div>
                    </div>
                  </div>
                </GlassPanel>

                {/* Right: list + compare */}
                <div className="space-y-4">
                  <GlassPanel>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-3">Tüm Kartlar</div>
                    <div className="space-y-0.5 max-h-60 overflow-y-auto">
                      {cards.map((card, i) => (
                        <motion.button
                          key={card.id}
                          onClick={() => setSelectedIdx(i)}
                          whileHover={{ x: 3 }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            i === selectedIdx
                              ? 'bg-indigo-50 text-indigo-700 font-semibold'
                              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-slate-300 font-mono text-xs w-4 shrink-0">{i + 1}</span>
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: card.typeColor }} />
                          <span className="font-mono">{card.display}</span>
                          <span className="text-slate-400 text-xs ml-auto font-mono">
                            {card.value.toFixed(3)}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </GlassPanel>

                  {(selectedIdx > 0 || selectedIdx < cards.length - 1) && (
                    <GlassPanel>
                      <div className="text-xs text-slate-400 uppercase tracking-wider mb-3">Komşu Karşılaştırma</div>
                      <div className="space-y-2">
                        {selectedIdx > 0 && (
                          <CompareRow left={cards[selectedIdx - 1]} right={selected} />
                        )}
                        {selectedIdx < cards.length - 1 && (
                          <CompareRow left={selected} right={cards[selectedIdx + 1]} />
                        )}
                      </div>
                    </GlassPanel>
                  )}
                </div>
              </div>

              <div className="flex justify-center gap-3 mt-5">
                <Button variant="secondary" disabled={selectedIdx === 0} onClick={() => setSelectedIdx((i) => i - 1)}>
                  ← Önceki
                </Button>
                <Button variant="secondary" disabled={selectedIdx === cards.length - 1} onClick={() => setSelectedIdx((i) => i + 1)}>
                  Sonraki →
                </Button>
              </div>
            </motion.div>
          )}

          {view === 'numberline' && (
            <motion.div
              key="numberline"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
            >
              <GlassPanel>
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-6">Sayı Doğrusu Görünümü</div>
                <div className="relative py-16 mx-4">
                  <div
                    className="relative h-1.5 rounded-full"
                    style={{ background: 'linear-gradient(90deg, #c7d2fe, #ddd6fe, #c7d2fe)' }}
                  >
                    {cards.map((card, i) => {
                      const pct = valueToPct(card.value)
                      const above = i % 2 === 0
                      return (
                        <motion.div
                          key={card.id}
                          initial={{ opacity: 0, y: above ? -16 : 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.07 }}
                          className="absolute -translate-x-1/2 flex flex-col items-center cursor-pointer"
                          style={{ left: `${pct}%`, bottom: above ? '100%' : undefined, top: above ? undefined : '100%' }}
                          onClick={() => { setSelectedIdx(i); setView('detail') }}
                        >
                          {above && (
                            <>
                              <div
                                className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg border mb-1 whitespace-nowrap hover:scale-105 transition-transform"
                                style={{ background: card.typeColor + '18', borderColor: card.typeColor + '44', color: card.typeColor }}
                              >
                                {card.display}
                              </div>
                              <div className="h-3 w-px" style={{ background: card.typeColor + '66' }} />
                            </>
                          )}
                          <div className="w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm" style={{ background: card.typeColor }} />
                          {!above && (
                            <>
                              <div className="h-3 w-px" style={{ background: card.typeColor + '66' }} />
                              <div
                                className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg border mt-1 whitespace-nowrap hover:scale-105 transition-transform"
                                style={{ background: card.typeColor + '18', borderColor: card.typeColor + '44', color: card.typeColor }}
                              >
                                {card.display}
                              </div>
                            </>
                          )}
                        </motion.div>
                      )
                    })}

                    {/* Integer ticks */}
                    {Array.from({ length: range.max - range.min + 1 }, (_, i) => range.min + i)
                      .filter((v) => Number.isInteger(v))
                      .map((v) => (
                        <div
                          key={v}
                          className="absolute -translate-x-1/2"
                          style={{ left: `${valueToPct(v)}%` }}
                        >
                          <div className="w-px h-3 bg-slate-300 absolute top-1/2 -translate-y-1/2" />
                          <span className="text-[8px] text-slate-400 font-mono absolute top-5 -translate-x-1/2 select-none">
                            {v}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="flex justify-between text-xs text-slate-400 font-mono mt-2">
                  <span>← {range.min}</span>
                  <span>{range.max} →</span>
                </div>
              </GlassPanel>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-center mt-7">
          <Button variant="ghost" onClick={goToMenu}>← Menüye Dön</Button>
        </div>
      </div>
    </div>
  )
}

function CompareRow({ left, right }: { left: MathCard; right: MathCard }) {
  return (
    <div className="flex items-center gap-2 text-sm bg-slate-50 rounded-xl px-3 py-2">
      <span className="font-mono text-slate-600 font-semibold">{left.display}</span>
      <span className="text-slate-400 text-xs">&lt;</span>
      <span className="font-mono text-slate-600 font-semibold">{right.display}</span>
      <span className="text-slate-400 text-xs ml-auto">
        {left.value.toFixed(3)} &lt; {right.value.toFixed(3)}
      </span>
    </div>
  )
}
