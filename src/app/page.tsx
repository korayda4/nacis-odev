'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  ArrowsDownUp,
  Minus,
  Lightning,
  Books,
  Sword,
  Trophy,
  List,
  ChartBar,
  SpeakerHigh,
  SpeakerX,
  X,
} from 'phosphor-react'
import { useGameStore } from '@/lib/store/gameStore'
import type { Difficulty, Stats } from '@/lib/store/gameStore'
import Button from '@/components/ui/Button'
import XPBar from '@/components/ui/XPBar'
import LoadingScreen from '@/components/ui/LoadingScreen'
import NavDrawer from '@/components/ui/NavDrawer'
import { useAudio } from '@/hooks/useAudio'

const getIconComponent = (modeId: string) => {
  const iconMap: Record<string, React.ReactNode> = {
    sorting: <ArrowsDownUp weight="bold" size={24} />,
    numberline: <Minus weight="bold" size={24} />,
    speed: <Lightning weight="bold" size={24} />,
    learning: <Books weight="bold" size={24} />,
    battle: <Sword weight="bold" size={24} />,
    tournament: <Trophy weight="bold" size={24} />,
  }
  return iconMap[modeId] || null
}

const MODES = [
  {
    id: 'sorting',
    title: 'Sıralama',
    subtitle: 'Küçükten büyüğe diz',
    description: 'Kartları sürükleyerek doğru sıraya koy. 5 turu tamamla.',
    color: '#6366f1',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    badge: 'Klasik',
    badgeBg: 'bg-indigo-100 text-indigo-600',
  },
  {
    id: 'numberline',
    icon: '―',
    title: 'Sayı Doğrusu',
    subtitle: 'Doğru konuma yerleştir',
    description: 'Kartı sayı doğrusunda doğru yere tıkla. Hassasiyet önemli!',
    color: '#0ea5e9',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    badge: 'Strateji',
    badgeBg: 'bg-sky-100 text-sky-600',
  },
  {
    id: 'speed',
    icon: '⚡',
    title: 'Hızlı Mod',
    subtitle: 'Süreye karşı oyna',
    description: '60 saniyede olabildiğince çok sıralama yap!',
    color: '#f59e0b',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badge: 'Rekabet',
    badgeBg: 'bg-amber-100 text-amber-600',
  },
  {
    id: 'learning',
    icon: '📚',
    title: 'Öğrenme',
    subtitle: 'Keşfet ve anla',
    description: 'Her sayının ne olduğunu öğren. Adım adım açıklamalar.',
    color: '#10b981',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    badge: 'Eğitim',
    badgeBg: 'bg-emerald-100 text-emerald-600',
  },
  {
    id: 'battle',
    icon: '⚔️',
    title: 'Kapışma',
    subtitle: '1v1 Akıllı Tahta',
    description: 'İki oyuncu aynı anda yarışır. İlk doğru sıralamayı bulan kazanır!',
    color: '#ef4444',
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: '1v1',
    badgeBg: 'bg-red-100 text-red-600',
  },
  {
    id: 'tournament',
    icon: '🏆',
    title: 'Turnuva',
    subtitle: 'Sınıf Şampiyonluğu',
    description: 'İsim gir, turnuva braketi oluştur, sınıf şampiyonunu belirle!',
    color: '#8b5cf6',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    badge: 'Sınıf',
    badgeBg: 'bg-violet-100 text-violet-600',
  },
]

const DIFFICULTIES: { id: Difficulty; label: string; desc: string; active: string }[] = [
  { id: 'easy', label: 'Kolay', desc: '8 kart', active: 'bg-emerald-500 text-white' },
  { id: 'medium', label: 'Orta', desc: '10 kart', active: 'bg-amber-500 text-white' },
  { id: 'hard', label: 'Zor', desc: '16 kart', active: 'bg-red-500 text-white' },
]

export default function Home() {
  const router = useRouter()
  const { difficulty, setDifficulty, stats } = useGameStore()
  const [loading, setLoading] = useState(true)
  const [showStats, setShowStats] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const { toggle: toggleAudio, enabled: audioEnabled } = useAudio()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(t)
  }, [])

  if (loading) return <LoadingScreen />

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <NavDrawer isOpen={navOpen} onClose={() => setNavOpen(false)} />

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setNavOpen(true)}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 active:bg-slate-200 transition-colors"
              aria-label="Menü"
            >
              <List weight="bold" size={20} />
            </button>
            <div className="hidden xs:flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-500 rounded-xl flex items-center justify-center shadow-sm shadow-indigo-200">
                <span className="font-display font-black text-white text-sm">M</span>
              </div>
              <div>
                <div className="font-display font-black text-sm gradient-text leading-tight">Matematiks</div>
                <div className="text-slate-400 text-[10px]">Sayılar Dünyası</div>
              </div>
            </div>
          </div>

          {/* XP bar — always visible */}
          <div className="flex-1 min-w-0 max-w-xs">
            <XPBar />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowStats(true)}
              className="text-xs text-slate-500 hover:text-slate-700 active:text-slate-900 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 transition-colors px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5"
            >
              <span className="hidden sm:inline"><ChartBar weight="bold" size={16} /></span>
              İstatistik
            </button>
            <button
              onClick={toggleAudio}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
              title={audioEnabled ? 'Sesi kapat' : 'Sesi aç'}
            >
              {audioEnabled ? <SpeakerHigh weight="bold" size={18} /> : <SpeakerX weight="bold" size={18} />}
            </button>
          </div>
        </div>
      </motion.header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-block bg-indigo-50 border border-indigo-200 text-indigo-600 text-xs font-semibold px-4 py-1.5 rounded-full mb-3">
            ✦ 8. Sınıf Matematik Oyunu
          </div>
          <h1 className="text-4xl sm:text-6xl font-display font-black mb-3 leading-none">
            <span className="gradient-text">Matema</span>
            <span className="text-slate-800">tiks</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-sm sm:max-w-md mx-auto leading-relaxed">
            Naciyenur Şahinkaya tarafından tasarlandı!
          </p>
        </motion.div>

        {/* Difficulty */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex flex-wrap justify-center gap-2 mb-6"
        >
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border active:scale-95 ${
                difficulty === d.id
                  ? `${d.active} border-transparent shadow-sm`
                  : 'text-slate-500 border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {d.label}
              <span className={`ml-1.5 text-xs ${difficulty === d.id ? 'opacity-70' : 'text-slate-400'}`}>
                {d.desc}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Mode grid */}
        <div className="mode-grid">
          {MODES.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.07, type: 'spring', stiffness: 220 }}
            >
              <button
                onClick={() => router.push(`/game/${mode.id}`)}
                className={`mode-card w-full p-5 sm:p-6 text-left ${mode.bg} border ${mode.border} active:scale-[0.98]`}
              >
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0"
                    style={{ background: mode.color + '22', color: mode.color }}
                  >
                    {getIconComponent(mode.id)}
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ${mode.badgeBg}`}>
                    {mode.badge}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-display font-black text-slate-800 mb-0.5">{mode.title}</h3>
                <p className="text-slate-500 text-xs mb-2">{mode.subtitle}</p>
                <p className="text-slate-400 text-xs leading-relaxed">{mode.description}</p>

                <div className="mt-3 sm:mt-4 flex items-center gap-1 text-xs font-semibold" style={{ color: mode.color }}>
                  <span>Oyna</span>
                  <motion.span
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    →
                  </motion.span>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-8">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 bg-indigo-500 rounded-xl flex items-center justify-center shadow-sm">
                  <span className="font-display font-black text-white text-base">M</span>
                </div>
                <span className="font-display font-black gradient-text text-xl">Matematiks</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                8. Sınıf Matematik oyunu. Sayıları keşfet, karşılaştır, sırala.
              </p>
            </div>

            {/* Modes */}
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Oyun Modları</h4>
              <ul className="space-y-2">
                {MODES.map((m) => (
                  <li key={m.id}>
                    <button
                      onClick={() => router.push(`/game/${m.id}`)}
                      className="text-slate-500 text-xs hover:text-indigo-600 transition-colors flex items-center gap-1.5"
                    >
                      <span style={{ color: m.color }}>{getIconComponent(m.id)}</span>
                      {m.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Topics */}
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Konu Başlıkları</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                {['Kareköklü Sayılar', 'Kesirler', 'Ondalıklı Sayılar', 'Tam Sayılar', 'Karma Sayılar', 'Sayı Doğrusu'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <span className="w-1 h-1 bg-indigo-300 rounded-full shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-[11px] text-slate-300">
              8. Sınıf Matematik · Sayı Sistemleri · Karşılaştırma
            </p>
            <p className="text-[11px] text-slate-300">
              Rexiva © 2026
            </p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showStats && <StatsModal stats={stats} onClose={() => setShowStats(false)} />}
      </AnimatePresence>
    </div>
  )
}

function StatsModal({ stats, onClose }: { stats: Stats; onClose: () => void }) {
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl"
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-display font-black gradient-text">İstatistikler</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
          >
            <X weight="bold" size={18} />
          </button>
        </div>

        <XPBar />

        <div className="grid grid-cols-2 gap-2.5 mt-5">
          {[
            { label: 'Oynanan', value: stats.gamesPlayed, color: 'text-indigo-600' },
            { label: 'Kazanılan', value: stats.gamesWon, color: 'text-emerald-600' },
            { label: 'Kazanma %', value: `${winRate}%`, color: 'text-amber-600' },
            { label: 'En İyi Seri', value: stats.bestStreak, color: 'text-pink-600' },
            { label: 'Toplam XP', value: stats.totalXP, color: 'text-violet-600' },
            { label: 'Seviye', value: `Lv.${stats.level}`, color: 'text-indigo-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center">
              <div className={`text-xl font-display font-bold ${color}`}>{value}</div>
              <div className="text-slate-400 text-xs">{label}</div>
            </div>
          ))}
        </div>

        <Button variant="primary" fullWidth className="mt-5" onClick={onClose}>
          Kapat
        </Button>
      </motion.div>
    </motion.div>
  )
}
