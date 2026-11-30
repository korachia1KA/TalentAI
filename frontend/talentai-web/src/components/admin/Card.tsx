// src/components/admin/Card.tsx
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  tab?: string
  className?: string
  variant?: 'default' | 'outlined' | 'elevated'
  padding?: 'none' | 'small' | 'medium' | 'large'
}

const VARIANT_CLASSES: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-white dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 shadow-sm',
  outlined: 'bg-white dark:bg-slate-800/90 border-2 border-slate-200 dark:border-slate-700',
  elevated: 'bg-white dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50'
}

const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: 'p-0',
  small: 'p-4',
  medium: 'p-6',
  large: 'p-8'
}

export function Card({
  children,
  tab,
  className = '',
  variant = 'default',
  padding = 'medium'
}: CardProps) {
  return (
    <div
      className={[
        'relative rounded-2xl transition-all duration-300 hover:shadow-lg',
        VARIANT_CLASSES[variant],
        className
      ].filter(Boolean).join(' ')}
    >
      {tab && (
        <div className="absolute -top-3 left-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium text-white bg-gradient-to-r from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
            {tab}
          </span>
        </div>
      )}
      <div className={PADDING_CLASSES[padding]}>
        {children}
      </div>
    </div>
  )
}