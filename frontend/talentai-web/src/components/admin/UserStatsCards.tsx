// src/pages/admin/components/UserStatsCards.tsx
import type { UserStats } from '../../types/admin.types'
import { Users, UserCheck, UserX, UserPlus, Briefcase, GraduationCap, Shield } from 'lucide-react'

interface UserStatsCardsProps {
  stats: UserStats | null
  loading: boolean
}

const StatCard = ({ 
  label, 
  value, 
  icon: Icon, 
  color,
  subtitle 
}: { 
  label: string; 
  value: number | string; 
  icon: any; 
  color: string;
  subtitle?: string;
}) => (
  <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
    <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl`} />
    <div className="relative">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">
            {label}
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
    <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl`} />
  </div>
)

export function UserStatsCards({ stats, loading }: UserStatsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 animate-pulse"
          >
            <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
            <div className="h-3 w-24 bg-slate-100 dark:bg-slate-700/60 rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (!stats) return null

  const items = [
    { value: stats.totalUsers, label: 'Total utilisateurs', icon: Users, color: 'from-indigo-500 to-indigo-600' },
    { value: stats.activeUsers, label: 'Actifs', icon: UserCheck, color: 'from-emerald-500 to-emerald-600' },
    { value: stats.candidats, label: 'Candidats', icon: GraduationCap, color: 'from-amber-500 to-amber-600' },
    { value: stats.recruteurs, label: 'Recruteurs', icon: Briefcase, color: 'from-violet-500 to-violet-600' },
    { value: stats.administrateurs, label: 'Administrateurs', icon: Shield, color: 'from-cyan-500 to-cyan-600' }
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {items.map((item) => (
        <StatCard
          key={item.label}
          label={item.label}
          value={item.value}
          icon={item.icon}
          color={item.color}
        />
      ))}
    </div>
  )
}