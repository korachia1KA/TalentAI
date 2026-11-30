// src/context/ToastContext.tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { 
    FaCheckCircle, 
    FaTimesCircle, 
    FaInfoCircle, 
    FaExclamationTriangle,
    FaTimes
} from 'react-icons/fa'
import './ToastContext.css'

type ToastType = 'succes' | 'erreur' | 'info' | 'warning'

interface Toast {
  id: string
  type: ToastType
  message: string
  duration?: number
}

interface ToastContextValue {
  notifier: (type: ToastType, message: string, duration?: number) => void
  success: (message: string, duration?: number) => void
  error: (message: string, duration?: number) => void
  info: (message: string, duration?: number) => void
  warning: (message: string, duration?: number) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

// Configuration des couleurs par type
const TOAST_CONFIG = {
    succes: {
        bg: 'bg-emerald-50 dark:bg-emerald-950/80',
        border: 'border-emerald-200 dark:border-emerald-800',
        text: 'text-emerald-800 dark:text-emerald-200',
        icon: FaCheckCircle,
        iconColor: 'text-emerald-500 dark:text-emerald-400',
        progressColor: 'bg-emerald-500',
        shadow: 'shadow-emerald-500/20',
        label: 'Succès'
    },
    erreur: {
        bg: 'bg-red-50 dark:bg-red-950/80',
        border: 'border-red-200 dark:border-red-800',
        text: 'text-red-800 dark:text-red-200',
        icon: FaTimesCircle,
        iconColor: 'text-red-500 dark:text-red-400',
        progressColor: 'bg-red-500',
        shadow: 'shadow-red-500/20',
        label: 'Erreur'
    },
    warning: {
        bg: 'bg-amber-50 dark:bg-amber-950/80',
        border: 'border-amber-200 dark:border-amber-800',
        text: 'text-amber-800 dark:text-amber-200',
        icon: FaExclamationTriangle,
        iconColor: 'text-amber-500 dark:text-amber-400',
        progressColor: 'bg-amber-500',
        shadow: 'shadow-amber-500/20',
        label: 'Attention'
    },
    info: {
        bg: 'bg-blue-50 dark:bg-blue-950/80',
        border: 'border-blue-200 dark:border-blue-800',
        text: 'text-blue-800 dark:text-blue-200',
        icon: FaInfoCircle,
        iconColor: 'text-blue-500 dark:text-blue-400',
        progressColor: 'bg-blue-500',
        shadow: 'shadow-blue-500/20',
        label: 'Information'
    }
} as const

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const notifier = useCallback((type: ToastType, message: string, duration: number = 5000) => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, type, message, duration }])
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)
  }, [])

  const fermer = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Méthodes helpers
  const success = useCallback((message: string, duration?: number) => {
    notifier('succes', message, duration)
  }, [notifier])

  const error = useCallback((message: string, duration?: number) => {
    notifier('erreur', message, duration)
  }, [notifier])

  const info = useCallback((message: string, duration?: number) => {
    notifier('info', message, duration)
  }, [notifier])

  const warning = useCallback((message: string, duration?: number) => {
    notifier('warning', message, duration)
  }, [notifier])

  const value = {
    notifier,
    success,
    error,
    info,
    warning
  }

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack">
        {toasts.map((toast) => {
          const config = TOAST_CONFIG[toast.type]
          const Icon = config.icon
          const progressDuration = toast.duration || 5000

          return (
            <div
              key={toast.id}
              className={`toast ${config.bg} ${config.border} ${config.shadow}`}
              role="alert"
              aria-live="polite"
            >
              {/* Barre de progression */}
              <div 
                className={`toast__progress ${config.progressColor}`}
                style={{ animationDuration: `${progressDuration}ms` }}
              />
              
              {/* Contenu principal */}
              <div className="toast__content">
                {/* Icône */}
                <div className={`toast__icon-wrapper ${config.iconColor}`}>
                  <Icon className="toast__icon" />
                </div>
                
                {/* Message */}
                <div className="toast__message-wrapper">
                  <span className={`toast__label ${config.text}`}>
                    {config.label}
                  </span>
                  <span className={`toast__message ${config.text}`}>
                    {toast.message}
                  </span>
                </div>
                
                {/* Bouton fermer */}
                <button
                  onClick={() => fermer(toast.id)}
                  className={`toast__close ${config.text} hover:bg-white/20 dark:hover:bg-white/10`}
                  aria-label="Fermer la notification"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast doit etre utilise a l\'interieur de ToastProvider')
  }
  return ctx
}