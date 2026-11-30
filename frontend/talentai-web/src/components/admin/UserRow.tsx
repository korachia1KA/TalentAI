// src/components/admin/UserRow.tsx
import { useState } from 'react'
import type { UserDTO } from '../../types/admin.types'
import {
  Eye, Trash2, Mail, Phone,
  Calendar, Shield, Check, X,
  Briefcase, Building, User as UserIcon
} from 'lucide-react'

interface UserRowProps {
  user: UserDTO
  onView: (user: UserDTO) => void
  onDelete: (user: UserDTO) => void
  photoUrl?: string  // ✅ AJOUT
}

// ✅ Classes de badge par rôle
const ROLE_BADGE_CLASSES: Record<string, string> = {
  CANDIDAT: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30',
  RECRUTEUR: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 border border-violet-200 dark:border-violet-800/30',
  ADMINISTRATEUR: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/30'
}

// ✅ Classes de badge par statut
const STATUT_BADGE_CLASSES: Record<string, string> = {
  EN_ATTENTE_VERIFICATION: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30',
  ACTIF: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30',
  INACTIF: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-600/30',
  SUSPENDU: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/30',
  VERROUILLE_TENTATIVES: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800/30'
}

export function UserRow({ user, onView, onDelete, photoUrl }: UserRowProps) {
  const [imageError, setImageError] = useState(false)

  const getInitials = () => {
    return `${user.prenom?.[0] || ''}${user.nom?.[0] || ''}`.toUpperCase()
  }

  // ✅ Couleur de l'avatar selon le rôle
  const getAvatarColor = () => {
    const colors: Record<string, string> = {
      CANDIDAT: 'from-amber-500 to-orange-600',
      RECRUTEUR: 'from-violet-500 to-purple-600',
      ADMINISTRATEUR: 'from-indigo-500 to-violet-600'
    }
    return colors[user.role] || 'from-slate-500 to-slate-600'
  }

  const formatDate = (date: string | undefined | null) => {
    if (!date) return '—'
    try {
      return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    } catch {
      return '—'
    }
  }

  const roleBadge = ROLE_BADGE_CLASSES[user.role] || 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
  const statutBadge = STATUT_BADGE_CLASSES[user.statut] || 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'

  return (
    <tr className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors duration-150">
      {/* ✅ AVATAR + NOM */}
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 flex-shrink-0 rounded-xl bg-gradient-to-br ${getAvatarColor()} flex items-center justify-center text-white text-sm font-bold shadow-lg overflow-hidden`}>
            {/* ✅ Photo de profil ou initiales */}
            {photoUrl && !imageError ? (
              <img
                src={photoUrl}
                alt={`${user.prenom} ${user.nom}`}
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <span>{getInitials() || 'U'}</span>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {user.prenom} {user.nom}
              </span>
              {user.estActif ? (
                <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
              ) : (
                <X className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
              )}
            </div>
            {user.role === 'CANDIDAT' && user.titre && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                <UserIcon className="w-3 h-3" />
                {user.titre}
              </p>
            )}
            {user.role === 'RECRUTEUR' && user.poste && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                <Briefcase className="w-3 h-3" />
                {user.poste}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* ✅ EMAIL */}
      <td className="px-4 py-4">
        <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
          <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <span className="truncate max-w-[200px]">{user.email}</span>
        </div>
      </td>

      {/* ✅ RÔLE */}
      <td className="px-4 py-4">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${roleBadge}`}>
          <Shield className="w-3 h-3" />
          {user.role}
        </span>
      </td>

      {/* ✅ STATUT */}
      <td className="px-4 py-4">
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statutBadge}`}>
          {user.statut.replace('_', ' ')}
        </span>
      </td>

      {/* ✅ ÉTAT ACTIF */}
      <td className="px-4 py-4">
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
          user.estActif
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30'
            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/30'
        }`}>
          {user.estActif ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          {user.estActif ? 'Actif' : 'Inactif'}
        </span>
      </td>

      {/* ✅ DATE D'INSCRIPTION */}
      <td className="px-4 py-4">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(user.dateInscription)}
        </div>
      </td>

      {/* ✅ ACTIONS */}
      <td className="px-4 py-4">
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={() => onView(user)}
            className="p-2 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
            title="Voir les détails"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(user)}
            className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            title="Supprimer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  )
}