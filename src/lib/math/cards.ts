import { parseValue, getNumberType, getExplanation, getStepByStep, getTypeColor, getTypeLabel } from './parser'

export interface MathCard {
  id: string
  display: string
  value: number
  type: ReturnType<typeof getNumberType>
  typeLabel: string
  typeColor: string
  explanation: string
  steps: string[]
}

// ── Pools ─────────────────────────────────────────────────────────────────────
// Each difficulty has a large pool; getCardSet randomly samples N cards per call.

const POOL_EASY: string[] = [
  // Integers
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '13', '15',
  // Simple fractions
  '1/2', '1/4', '3/4', '1/3', '2/3', '3/5', '4/5', '1/5',
  // Decimals
  '0.25', '0.5', '0.75', '1.5', '2.5', '3.5', '0.2', '0.4', '0.6', '0.8',
  // Perfect square roots
  '√4', '√9', '√16', '√25', '√36',
  // Simple mixed numbers
  '1 1/2', '2 1/4', '1 3/4', '3 1/2',
]

const POOL_MEDIUM: string[] = [
  // Integers (positive + negative)
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '12', '15',
  '-1', '-2', '-3', '-4', '-5',
  // Fractions
  '1/2', '1/4', '3/4', '1/3', '2/3', '3/8', '5/8', '7/8',
  '5/4', '7/4', '11/4', '3/5', '4/5',
  // Negative fractions
  '-1/2', '-1/4', '-3/4',
  // Decimals
  '0.25', '0.5', '0.75', '1.5', '2.5', '4.5',
  '-0.5', '-1.5', '-4.5',
  // Roots (perfect + simple irrational)
  '√4', '√9', '√16', '√25', '√36',
  '√2', '√3', '√5', '√6', '√8',
  // Mixed numbers
  '1 1/2', '2 1/4', '1 3/4', '3 1/2', '2 3/4',
]

const POOL_HARD: string[] = [
  // Integers
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
  '12', '14', '15', '20',
  '-1', '-2', '-3', '-4', '-5', '-6', '-7', '-8',
  // Fractions
  '1/2', '1/4', '3/4', '1/3', '2/3', '3/8', '5/8', '7/8',
  '1/5', '2/5', '3/5', '4/5', '1/6', '5/6',
  '5/4', '7/4', '9/4', '11/4',
  // Negative fractions
  '-1/2', '-1/4', '-3/4', '-2/3', '-3/5',
  // Decimals
  '0.1', '0.25', '0.5', '0.75', '1.5', '2.5', '3.14', '4.5', '14.2',
  '-0.5', '-1.5', '-2.5', '-4.5',
  // Square roots — irrational
  '√2', '√3', '√5', '√6', '√7', '√8',
  '√10', '√11', '√12', '√13', '√15', '√17', '√18', '√19', '√20', '√21',
  '√27', '√30',
  // Square roots — perfect
  '√4', '√9', '√16', '√25', '√36', '√49', '√64',
  // Large irrational roots
  '√50', '√88',
  // Mixed numbers
  '1 1/2', '2 1/4', '1 3/4', '3 1/2', '2 2/3', '3 1/3', '7 1/2',
  '-1 1/2',
]

const SAMPLE_COUNT: Record<string, number> = {
  easy: 7,
  medium: 9,
  hard: 12,
}

// ── Card factory ──────────────────────────────────────────────────────────────

export function createCard(display: string): MathCard {
  const value = parseValue(display)
  const type = getNumberType(display)
  // Hex-encode non-alphanumeric chars to prevent ID collisions (e.g. '-4' vs '√4')
  const safeId = display.replaceAll(/[^a-zA-Z0-9]/g, (c) => `x${(c.codePointAt(0) ?? 0).toString(16)}`)
  return {
    id: `card-${safeId}`,
    display,
    value,
    type,
    typeLabel: getTypeLabel(type),
    typeColor: getTypeColor(type),
    explanation: getExplanation(display),
    steps: getStepByStep(display),
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

function sampleCards(pool: string[], n: number): MathCard[] {
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(n, shuffled.length)).map(createCard)
}

export function getCardSet(difficulty: 'easy' | 'medium' | 'hard'): MathCard[] {
  let pool: string[]
  if (difficulty === 'easy') pool = POOL_EASY
  else if (difficulty === 'medium') pool = POOL_MEDIUM
  else pool = POOL_HARD
  return sampleCards(pool, SAMPLE_COUNT[difficulty])
}

export const ALL_CARDS: MathCard[] = [...new Set([...POOL_EASY, ...POOL_MEDIUM, ...POOL_HARD])].map(createCard)

export function shuffleCards(cards: MathCard[]): MathCard[] {
  const arr = [...cards]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function getSortedCards(cards: MathCard[]): MathCard[] {
  return [...cards].sort((a, b) => a.value - b.value)
}

export function checkOrder(cards: MathCard[]): boolean {
  for (let i = 1; i < cards.length; i++) {
    if (cards[i].value < cards[i - 1].value) return false
  }
  return true
}

export function getNumberLineRange(cards: MathCard[]): { min: number; max: number } {
  const values = cards.map((c) => c.value)
  const min = Math.floor(Math.min(...values)) - 1
  const max = Math.ceil(Math.max(...values)) + 1
  return { min, max }
}
