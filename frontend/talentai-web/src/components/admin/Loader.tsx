// src/components/admin/Loader.tsx
interface LoaderProps {
  label?: string
  size?: 'small' | 'medium' | 'large'
  fullScreen?: boolean
  className?: string
}

const DOT_SIZE_CLASSES: Record<NonNullable<LoaderProps['size']>, string> = {
  small: 'w-1.5 h-1.5',
  medium: 'w-2.5 h-2.5',
  large: 'w-3.5 h-3.5'
}

export function Loader({
  label = 'Chargement...',
  size = 'medium',
  fullScreen = false,
  className = ''
}: LoaderProps) {
  const dotClass = `${DOT_SIZE_CLASSES[size]} rounded-full bg-indigo-500 dark:bg-indigo-400 animate-bounce`

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'flex flex-col items-center justify-center gap-4',
        fullScreen
          ? 'fixed inset-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm'
          : 'py-12',
        className
      ].filter(Boolean).join(' ')}
    >
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900/30 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-indigo-500 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-2 border-4 border-violet-500/30 dark:border-violet-400/30 rounded-full border-b-transparent animate-spin [animation-duration:1.5s]"></div>
      </div>
      {label && (
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      )}
    </div>
  )
}