'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { MathCard } from '@/lib/math/cards'

export type GameMode = 'menu' | 'sorting' | 'numberline' | 'speed' | 'learning'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type GameStatus = 'idle' | 'playing' | 'checking' | 'success' | 'fail' | 'complete'

export interface Stats {
  gamesPlayed: number
  gamesWon: number
  totalXP: number
  level: number
  bestStreak: number
  dailyStreak: number
  lastPlayedDate: string
}

interface GameState {
  // navigation
  mode: GameMode
  difficulty: Difficulty

  // game session
  status: GameStatus
  cards: MathCard[]
  userOrder: MathCard[]
  placedCards: Map<string, number> // cardId -> position on number line
  score: number
  combo: number
  maxCombo: number
  streak: number
  timeLeft: number

  // persistent stats
  stats: Stats

  // actions
  setMode: (mode: GameMode) => void
  setDifficulty: (d: Difficulty) => void
  startGame: (cards: MathCard[]) => void
  setUserOrder: (cards: MathCard[]) => void
  placeCard: (cardId: string, position: number) => void
  checkAnswer: () => boolean
  addCombo: () => void
  resetCombo: () => void
  addXP: (amount: number) => void
  tickTime: () => void
  resetGame: () => void
  goToMenu: () => void
}

const INITIAL_STATS: Stats = {
  gamesPlayed: 0,
  gamesWon: 0,
  totalXP: 0,
  level: 1,
  bestStreak: 0,
  dailyStreak: 0,
  lastPlayedDate: '',
}

function xpForLevel(level: number): number {
  return level * 100
}

function calculateLevel(totalXP: number): number {
  let level = 1
  let required = 0
  while (required + xpForLevel(level) <= totalXP) {
    required += xpForLevel(level)
    level++
  }
  return level
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      mode: 'menu',
      difficulty: 'medium',
      status: 'idle',
      cards: [],
      userOrder: [],
      placedCards: new Map(),
      score: 0,
      combo: 0,
      maxCombo: 0,
      streak: 0,
      timeLeft: 60,
      stats: INITIAL_STATS,

      setMode: (mode) => set({ mode }),
      setDifficulty: (difficulty) => set({ difficulty }),

      startGame: (cards) =>
        set({
          cards,
          userOrder: [...cards],
          placedCards: new Map(),
          status: 'playing',
          score: 0,
          combo: 0,
          maxCombo: 0,
          streak: 0,
          timeLeft: 60,
        }),

      setUserOrder: (cards) => set({ userOrder: cards }),

      placeCard: (cardId, position) => {
        const { placedCards } = get()
        const next = new Map(placedCards)
        next.set(cardId, position)
        set({ placedCards: next })
      },

      checkAnswer: () => {
        const { userOrder } = get()
        let correct = true
        for (let i = 1; i < userOrder.length; i++) {
          if (userOrder[i].value < userOrder[i - 1].value) {
            correct = false
            break
          }
        }
        if (correct) {
          const { addCombo, addXP, stats } = get()
          addCombo()
          const xpGain = 50 + get().combo * 10
          addXP(xpGain)
          const newStreak = get().streak + 1
          set({
            status: 'success',
            score: get().score + 100 + get().combo * 20,
            streak: newStreak,
            stats: {
              ...stats,
              gamesPlayed: stats.gamesPlayed + 1,
              gamesWon: stats.gamesWon + 1,
              bestStreak: Math.max(stats.bestStreak, newStreak),
            },
          })
        } else {
          const { resetCombo, stats } = get()
          resetCombo()
          set({
            status: 'fail',
            streak: 0,
            stats: { ...stats, gamesPlayed: stats.gamesPlayed + 1 },
          })
        }
        return correct
      },

      addCombo: () => {
        const { combo } = get()
        const next = combo + 1
        set({ combo: next, maxCombo: Math.max(next, get().maxCombo) })
      },

      resetCombo: () => set({ combo: 0 }),

      addXP: (amount) => {
        const { stats } = get()
        const newXP = stats.totalXP + amount
        set({
          stats: {
            ...stats,
            totalXP: newXP,
            level: calculateLevel(newXP),
          },
        })
      },

      tickTime: () => {
        const { timeLeft } = get()
        if (timeLeft <= 0) {
          set({ status: 'complete' })
        } else {
          set({ timeLeft: timeLeft - 1 })
        }
      },

      resetGame: () =>
        set({
          status: 'idle',
          cards: [],
          userOrder: [],
          placedCards: new Map(),
          score: 0,
          combo: 0,
          streak: 0,
          timeLeft: 60,
        }),

      goToMenu: () => set({ mode: 'menu', status: 'idle' }),
    }),
    {
      name: 'mathcards-game-store',
      partialize: (state) => ({ stats: state.stats, difficulty: state.difficulty }),
    }
  )
)
