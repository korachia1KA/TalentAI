// src/components/admin/UserDetailModal.tsx
import { useState, useEffect } from 'react'
import { adminApi } from '../../api/adminApi'
import { fileApi } from '../../api/fileApi'
import { extraireMessageErreur } from '../../api/client'
import { STATUTS_COMPTE } from '../../types/auth.types'
import type { UserDTO, UserUpdateRequest } from '../../types/admin.types'
import {
    X, Edit2, Save, User, Mail, Phone, Calendar,
    Shield, Briefcase, Building, Camera, Check, AlertCircle
} from 'lucide-react'

interface UserDetailModalProps {
  user: UserDTO | null
  isOpen: boolean
  onClose: () => void
  onUpdate: () => void
}

// Définition des classes de badge pour les rôles
const ROLE_BADGE_CLASSES: Record<string, string> = {
  CANDIDAT: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30',
  RECRUTEUR: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 border border-violet-200 dark:border-violet-800/30',
  ADMINISTRATEUR: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/30'
}

const inputClasses = `
    w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700
    rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white
    focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
    transition-all duration-200 placeholder:text-slate-400 dark:placeholder:text-slate-500
`

const labelClasses = `
    text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider
`

const selectClasses = `
    w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700
    rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white
    focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
    transition-all duration-200
`

export function UserDetailModal({ user, isOpen, onClose, onUpdate }: UserDetailModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState<UserUpdateRequest>({})

  // ✅ État pour la photo de profil
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [loadingPhoto, setLoadingPhoto] = useState(false)
  const [imageError, setImageError] = useState(false)

  // ✅ Charger la photo quand l'utilisateur change
  useEffect(() => {
    const chargerPhoto = async () => {
      if (!user?.photoProfilFileId) {
        setPhotoUrl(null)
        setImageError(false)
        return
      }

      setLoadingPhoto(true)
      try {
        const url = await fileApi.getFileHttpUrl(user.photoProfilFileId)
        setPhotoUrl(url)
        setImageError(false)
      } catch (err) {
        console.error('❌ Erreur chargement photo:', err)
        setPhotoUrl(null)
      } finally {
        setLoadingPhoto(false)
      }
    }

    chargerPhoto()
  }, [user?.id, user?.photoProfilFileId])

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        telephone: user.telephone,
        statut: user.statut,
        estActif: user.estActif,
        role: user.role,
        photoProfilUrl: user.photoProfilUrl,
        poste: user.poste,
        entrepriseNom: user.entrepriseNom
      })
    }
    setEditMode(false)
    setError(null)
    setImageError(false)
  }, [user])

  if (!isOpen || !user) return null

  const handleToggleActive = async () => {
    setLoading(true)
    try {
      if (user.estActif) {
        await adminApi.deactivateUser(user.id)
      } else {
        await adminApi.activateUser(user.id)
      }
      onUpdate()
      onClose()
    } catch (err) {
      setError(extraireMessageErreur(err))
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    setError(null)
    try {
      await adminApi.updateUser(user.id, formData)
      onUpdate()
      setEditMode(false)
      onClose()
    } catch (err) {
      setError(extraireMessageErreur(err))
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof UserUpdateRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getInitials = () => {
    return `${user.prenom?.[0] || ''}${user.nom?.[0] || ''}`.toUpperCase()
  }

  const getRoleColor = () => {
    const colors: Record<string, string> = {
      CANDIDAT: 'from-amber-500 to-orange-600',
      RECRUTEUR: 'from-violet-500 to-purple-600',
      ADMINISTRATEUR: 'from-indigo-500 to-violet-600'
    }
    return colors[user.role] || 'from-slate-500 to-slate-600'
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-shrink-0 px-6 py-4 border-b border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800/50">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-500" />
            Détails de l'utilisateur
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl p-4 text-red-700 dark:text-red-300 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* ✅ Profil avec PHOTO */}
          <div className="flex items-start gap-5 pb-5 border-b border-slate-200/60 dark:border-slate-700/60">
            <div className={`w-20 h-20 flex-shrink-0 rounded-2xl bg-gradient-to-br ${getRoleColor()} flex items-center justify-center text-white text-2xl font-bold shadow-lg overflow-hidden ring-4 ring-white dark:ring-slate-800`}>
              {/* ✅ Photo de profil ou initiales */}
              {loadingPhoto ? (
                <div className="w-full h-full bg-slate-200 dark:bg-slate-700 animate-pulse" />
              ) : photoUrl && !imageError ? (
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
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  {user.prenom} {user.nom}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
                  user.estActif
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-600/30'
                }`}>
                  {user.estActif ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  {user.estActif ? 'Actif' : 'Inactif'}
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                <Mail className="w-3.5 h-3.5" />
                {user.email}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${ROLE_BADGE_CLASSES[user.role] || 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
                  {user.role}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600/30">
                  {user.statut.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Informations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className={labelClasses}>Email</label>
              {editMode ? (
                <input
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  type="email"
                  className={inputClasses}
                  placeholder="email@exemple.com"
                />
              ) : (
                <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {user.email}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClasses}>Téléphone</label>
              {editMode ? (
                <input
                  value={formData.telephone || ''}
                  onChange={(e) => handleInputChange('telephone', e.target.value)}
                  className={inputClasses}
                  placeholder="+33 6 12 34 56 78"
                />
              ) : (
                <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {user.telephone || 'Non renseigné'}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClasses}>Date d'inscription</label>
              <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                {new Date(user.dateInscription).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClasses}>Dernière connexion</label>
              <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                {user.dateDerniereConnexion ?
                  new Date(user.dateDerniereConnexion).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : 'Jamais connecté'}
              </span>
            </div>

            {user.role === 'CANDIDAT' && (
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className={labelClasses}>Photo de profil</label>
                {editMode ? (
                  <input
                    value={formData.photoProfilUrl || ''}
                    onChange={(e) => handleInputChange('photoProfilUrl', e.target.value)}
                    placeholder="URL de la photo"
                    className={inputClasses}
                  />
                ) : (
                  <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Camera className="w-4 h-4 text-slate-400" />
                    {user.photoProfilFileId ? 'Photo disponible' : 'Non spécifiée'}
                  </span>
                )}
              </div>
            )}

            {user.role === 'RECRUTEUR' && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClasses}>Poste</label>
                  {editMode ? (
                    <input
                      value={formData.poste || ''}
                      onChange={(e) => handleInputChange('poste', e.target.value)}
                      className={inputClasses}
                      placeholder="Responsable RH"
                    />
                  ) : (
                    <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400" />
                      {user.poste || 'Non spécifié'}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClasses}>Entreprise</label>
                  {editMode ? (
                    <input
                      value={formData.entrepriseNom || ''}
                      onChange={(e) => handleInputChange('entrepriseNom', e.target.value)}
                      className={inputClasses}
                      placeholder="Nom de l'entreprise"
                    />
                  ) : (
                    <span className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Building className="w-4 h-4 text-slate-400" />
                      {user.entrepriseNom || 'Non spécifiée'}
                    </span>
                  )}
                </div>
              </>
            )}

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelClasses}>Statut du compte</label>
              {editMode ? (
                <select
                  value={formData.statut || ''}
                  onChange={(e) => handleInputChange('statut', e.target.value)}
                  className={selectClasses}
                >
                  {Object.values(STATUTS_COMPTE).map((statut) => (
                    <option key={statut} value={statut}>{statut.replace('_', ' ')}</option>
                  ))}
                </select>
              ) : (
                <span className="text-sm text-slate-900 dark:text-white">{user.statut.replace('_', ' ')}</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-800/50">
          <button
            className={`w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-white rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              user.estActif
                ? 'bg-red-600 hover:bg-red-700 shadow-red-500/25'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25'
            }`}
            onClick={handleToggleActive}
            disabled={loading}
          >
            {user.estActif ? (
              <>
                <X className="w-4 h-4" />
                Désactiver
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                Activer
              </>
            )}
          </button>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {editMode ? (
              <>
                <button
                  className="flex-1 sm:flex-none px-4 py-2.5 text-sm font-medium rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  onClick={() => setEditMode(false)}
                >
                  Annuler
                </button>
                <button
                  className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  onClick={handleSave}
                  disabled={loading}
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
              </>
            ) : (
              <>
                <button
                  className="flex-1 sm:flex-none px-4 py-2.5 text-sm font-medium rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  onClick={onClose}
                >
                  Fermer
                </button>
                <button
                  className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center gap-2"
                  onClick={() => setEditMode(true)}
                >
                  <Edit2 className="w-4 h-4" />
                  Modifier
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}