'use client'

import { motion } from 'framer-motion'
import { useAudio } from '@/hooks/useAudio'

interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
  fullWidth?: boolean
}

const variants = {
  primary:
    'bg-indigo-500 text-white hover:bg-indigo-600 shadow-sm hover:shadow-indigo-200 hover:shadow-md',
  secondary:
    'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 shadow-sm',
  ghost: 'text-slate-500 hover:text-slate-800 hover:bg-slate-100',
  danger:
    'bg-red-500 text-white hover:bg-red-600 shadow-sm hover:shadow-red-200 hover:shadow-md',
  success:
    'bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm hover:shadow-emerald-200 hover:shadow-md',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-2xl',
}

export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  fullWidth = false,
}: ButtonProps) {
  const { play } = useAudio()

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.03 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      onClick={() => {
        if (disabled) return
        play('click')
        onClick?.()
      }}
      disabled={disabled}
      className={`
        font-semibold tracking-wide transition-all duration-150 cursor-pointer
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {children}
    </motion.button>
  )
}
