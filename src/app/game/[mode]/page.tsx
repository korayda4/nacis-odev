'use client'

import { use, Suspense } from 'react'
import dynamic from 'next/dynamic'
import LoadingScreen from '@/components/ui/LoadingScreen'

const SortingMode = dynamic(() => import('@/components/game/SortingMode'), { ssr: false })
const NumberLineMode = dynamic(() => import('@/components/game/NumberLineMode'), { ssr: false })
const SpeedMode = dynamic(() => import('@/components/game/SpeedMode'), { ssr: false })
const LearningMode = dynamic(() => import('@/components/game/LearningMode'), { ssr: false })
const BattleMode = dynamic(() => import('@/components/game/BattleMode'), { ssr: false })
const TournamentMode = dynamic(() => import('@/components/game/TournamentMode'), { ssr: false })

interface Props {
  params: Promise<Readonly<{ mode: string }>>
}

const MODES: Record<string, React.ComponentType> = {
  sorting: SortingMode,
  numberline: NumberLineMode,
  speed: SpeedMode,
  learning: LearningMode,
  battle: BattleMode,
  tournament: TournamentMode,
}

export default function GamePage({ params }: Props) {
  const { mode } = use(params)
  const ModeComponent = MODES[mode]

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <Suspense fallback={<LoadingScreen />}>
        {ModeComponent ? (
          <ModeComponent />
        ) : (
          <div className="flex items-center justify-center min-h-screen">
            <p className="text-slate-500">Bilinmeyen mod: {mode}</p>
          </div>
        )}
      </Suspense>
    </div>
  )
}
