'use client'

import { useState, useCallback, useEffect } from 'react'

type SoundType = 'hover' | 'click' | 'success' | 'fail' | 'combo' | 'place' | 'tick'

let audioCtx: AudioContext | null = null
let audioEnabled = true
const listeners = new Set<(v: boolean) => void>()

function getCtx(): AudioContext {
  audioCtx ??= new AudioContext()
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.3,
  delay = 0
) {
  try {
    const ctx = getCtx()
    const osc = ctx.createOscillator()
    const gainNode = ctx.createGain()
    osc.connect(gainNode)
    gainNode.connect(ctx.destination)
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay)
    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay)
    gainNode.gain.linearRampToValueAtTime(gain, ctx.currentTime + delay + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration)
    osc.start(ctx.currentTime + delay)
    osc.stop(ctx.currentTime + delay + duration)
  } catch {}
}

function playChord(freqs: number[], duration: number, gain = 0.2) {
  freqs.forEach((f, i) => playTone(f, duration, 'sine', gain, i * 0.06))
}

const SOUNDS: Record<SoundType, () => void> = {
  hover: () => playTone(800, 0.05, 'sine', 0.1),
  click: () => playTone(600, 0.08, 'triangle', 0.15),
  place: () => playTone(880, 0.12, 'sine', 0.2),
  success: () => {
    playChord([523, 659, 784, 1047], 0.5, 0.25)
    setTimeout(() => playTone(1047, 0.3, 'sine', 0.3), 300)
  },
  fail: () => {
    playTone(300, 0.15, 'sawtooth', 0.2)
    setTimeout(() => playTone(250, 0.2, 'sawtooth', 0.15), 150)
  },
  combo: () => {
    playTone(880, 0.1, 'sine', 0.25)
    setTimeout(() => playTone(1100, 0.1, 'sine', 0.25), 100)
    setTimeout(() => playTone(1320, 0.2, 'sine', 0.3), 200)
  },
  tick: () => playTone(440, 0.05, 'square', 0.08),
}

export function useAudio() {
  const [enabled, setEnabled] = useState(audioEnabled)

  useEffect(() => {
    setEnabled(audioEnabled)
    listeners.add(setEnabled)
    return () => { listeners.delete(setEnabled) }
  }, [])

  const play = useCallback((sound: SoundType) => {
    if (!audioEnabled) return
    try { SOUNDS[sound]() } catch {}
  }, [])

  const toggle = useCallback(() => {
    audioEnabled = !audioEnabled
    listeners.forEach((fn) => fn(audioEnabled))
  }, [])

  return { play, toggle, enabled }
}
