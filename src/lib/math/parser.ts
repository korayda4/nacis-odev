export type NumberType = 'sqrt' | 'fraction' | 'mixed' | 'decimal' | 'integer' | 'negative'

export interface ParsedNumber {
  raw: string
  value: number
  type: NumberType
  explanation: string
  stepByStep: string[]
}

export function parseValue(input: string): number {
  const s = input.trim()

  // √n
  const sqrtMatch = s.match(/^√(\d+(?:\.\d+)?)$/)
  if (sqrtMatch) return Math.sqrt(parseFloat(sqrtMatch[1]))

  // Mixed: "7 1/2" or "-3 2/5"
  const mixedMatch = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/)
  if (mixedMatch) {
    const whole = parseInt(mixedMatch[1])
    const num = parseInt(mixedMatch[2])
    const den = parseInt(mixedMatch[3])
    const sign = whole < 0 ? -1 : 1
    return whole + sign * (num / den)
  }

  // Fraction: "7/8" or "-1/3"
  const fracMatch = s.match(/^(-?\d+)\/(\d+)$/)
  if (fracMatch) return parseInt(fracMatch[1]) / parseInt(fracMatch[2])

  // Regular number
  const n = parseFloat(s)
  if (!isNaN(n)) return n

  throw new Error(`Parse failed: "${input}"`)
}

export function getNumberType(input: string): NumberType {
  const s = input.trim()
  if (s.startsWith('√')) return 'sqrt'
  if (/^-?\d+\s+\d+\/\d+$/.test(s)) return 'mixed'
  if (/^-?\d+\/\d+$/.test(s)) return 'fraction'
  const n = parseFloat(s)
  if (!isNaN(n)) {
    if (n < 0) return 'negative'
    if (Number.isInteger(n)) return 'integer'
    return 'decimal'
  }
  return 'decimal'
}

export function getExplanation(input: string): string {
  const s = input.trim()
  const val = parseValue(s)

  const sqrtMatch = s.match(/^√(\d+(?:\.\d+)?)$/)
  if (sqrtMatch) {
    const n = parseFloat(sqrtMatch[1])
    if (Number.isInteger(val)) return `${s} = ${val} (tam kare)`
    return `${s} ≈ ${val.toFixed(4)} (irrasyonel)`
  }

  const mixedMatch = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/)
  if (mixedMatch) {
    const whole = parseInt(mixedMatch[1])
    const num = parseInt(mixedMatch[2])
    const den = parseInt(mixedMatch[3])
    return `${s} = ${whole} + ${num}/${den} = ${val.toFixed(4)}`
  }

  const fracMatch = s.match(/^(-?\d+)\/(\d+)$/)
  if (fracMatch) {
    return `${s} = ${val.toFixed(4)} (kesir → ondalık)`
  }

  const n = parseFloat(s)
  if (Number.isInteger(n)) {
    if (n < 0) return `${s} (negatif tam sayı)`
    return `${s} (tam sayı)`
  }
  return `${s} (ondalık sayı)`
}

export function getStepByStep(input: string): string[] {
  const s = input.trim()
  const val = parseValue(s)

  const sqrtMatch = s.match(/^√(\d+(?:\.\d+)?)$/)
  if (sqrtMatch) {
    const n = parseFloat(sqrtMatch[1])
    const steps = [`${s} sayısı kareköklü bir sayıdır`]
    if (Number.isInteger(val)) {
      steps.push(`${val}² = ${n} olduğu için ${s} = ${val}`)
      steps.push(`Bu bir rasyonel sayıdır`)
    } else {
      steps.push(`${n} tam kare değildir`)
      steps.push(`${s} ≈ ${val.toFixed(6)}`)
      steps.push(`Bu bir irrasyonel sayıdır`)
    }
    return steps
  }

  const mixedMatch = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/)
  if (mixedMatch) {
    const whole = parseInt(mixedMatch[1])
    const num = parseInt(mixedMatch[2])
    const den = parseInt(mixedMatch[3])
    return [
      `${s} bir karışık kesirdir`,
      `Tam kısım: ${whole}, Kesir: ${num}/${den}`,
      `${whole} + (${num} ÷ ${den}) = ${whole} + ${(num / den).toFixed(4)}`,
      `Sonuç: ${val.toFixed(4)}`,
    ]
  }

  const fracMatch = s.match(/^(-?\d+)\/(\d+)$/)
  if (fracMatch) {
    const num = parseInt(fracMatch[1])
    const den = parseInt(fracMatch[2])
    return [
      `${s} bir kesir sayısıdır`,
      `Pay: ${num}, Payda: ${den}`,
      `${num} ÷ ${den} = ${val.toFixed(4)}`,
    ]
  }

  const n = parseFloat(s)
  if (Number.isInteger(n)) {
    return [
      `${s} bir tam sayıdır`,
      n < 0 ? `Sayı doğrusunda sıfırın solunda yer alır` : `Sayı doğrusunda sıfırın sağında yer alır`,
    ]
  }

  return [
    `${s} bir ondalık sayıdır`,
    `Sayı doğrusundaki değeri: ${val}`,
  ]
}

export function normalizeValue(input: string): number {
  return parseValue(input)
}

export function formatValue(value: number, precision = 4): string {
  if (Number.isInteger(value)) return value.toString()
  return value.toFixed(precision).replace(/\.?0+$/, '')
}

export function getTypeColor(type: NumberType): string {
  const colors: Record<NumberType, string> = {
    sqrt: '#7c3aed',
    fraction: '#00d4ff',
    mixed: '#f59e0b',
    decimal: '#10b981',
    integer: '#ec4899',
    negative: '#ef4444',
  }
  return colors[type]
}

export function getTypeLabel(type: NumberType): string {
  const labels: Record<NumberType, string> = {
    sqrt: 'Karekök',
    fraction: 'Kesir',
    mixed: 'Karışık',
    decimal: 'Ondalık',
    integer: 'Tam Sayı',
    negative: 'Negatif',
  }
  return labels[type]
}
