// src/pages/ProfilePage.tsx
import { useState, useEffect, useRef, type ChangeEvent } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { profileApi } from '@/api/profileApi'
import { fileApi } from '@/api/fileApi'
import { UserDTO, UpdateProfileRequest } from '@/types/profile.types'
import { Role } from '@/types/auth.types'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const { notifier } = useToast()
  
  // États
  const [profile, setProfile] = useState<UserDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  
  // États du formulaire
  const [formData, setFormData] = useState<UpdateProfileRequest>({
    bio: '',
    website: '',
    localisation: '',
    disponibilite: '',
    niveauEtude: '',
    niveauExperience: '',
    competences: '',
    poste: '',
    entrepriseNom: '',
    entrepriseDescription: '',
    niveauAcces: '',
    departement: ''
  })

  // Ref pour les inputs de fichiers
  const photoProfilInputRef = useRef<HTMLInputElement>(null)
  const photoCouvertureInputRef = useRef<HTMLInputElement>(null)
  
  // États pour les photos
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)

  // Charger le profil
  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const data = await profileApi.getMyProfile()
      setProfile(data)
      // Remplir le formulaire avec les données existantes
      setFormData({
        bio: data.bio || '',
        website: data.website || '',
        localisation: data.localisation || '',
        disponibilite: data.disponibilite || '',
        niveauEtude: data.niveauEtude || '',
        niveauExperience: data.niveauExperience || '',
        competences: data.competences || '',
        poste: data.poste || '',
        entrepriseNom: data.entrepriseNom || '',
        entrepriseDescription: data.entrepriseDescription || '',
        niveauAcces: data.niveauAcces || '',
        departement: data.departement || ''
      })
    } catch (error) {
      notifier('erreur', 'Erreur lors du chargement du profil')
    } finally {
      setLoading(false)
    }
  }

  // Gérer les changements du formulaire
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // Sauvegarder les modifications
  const handleSave = async () => {
    try {
      setUpdating(true)
      const updated = await profileApi.updateProfile(formData)
      setProfile(updated)
      setIsEditing(false)
      notifier('succes', 'Profil mis à jour avec succès')
    } catch (error) {
      notifier('erreur', 'Erreur lors de la mise à jour du profil')
    } finally {
      setUpdating(false)
    }
  }

  // Upload photo de profil
  const handlePhotoProfilUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Vérifications
    if (!file.type.startsWith('image/')) {
      notifier('erreur', 'Veuillez sélectionner une image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notifier('erreur', 'L\'image ne doit pas dépasser 5 Mo')
      return
    }

    try {
      setUploadingPhoto(true)
      const updated = await profileApi.updateProfilePhoto(file)
      setProfile(updated)
      notifier('succes', 'Photo de profil mise à jour')
    } catch (error) {
      notifier('erreur', 'Erreur lors de l\'upload de la photo')
    } finally {
      setUploadingPhoto(false)
      if (photoProfilInputRef.current) {
        photoProfilInputRef.current.value = ''
      }
    }
  }

  // Upload photo de couverture
  const handlePhotoCouvertureUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      notifier('erreur', 'Veuillez sélectionner une image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notifier('erreur', 'L\'image ne doit pas dépasser 5 Mo')
      return
    }

    try {
      setUploadingCover(true)
      const updated = await profileApi.updateCoverPhoto(file)
      setProfile(updated)
      notifier('succes', 'Photo de couverture mise à jour')
    } catch (error) {
      notifier('erreur', 'Erreur lors de l\'upload de la photo de couverture')
    } finally {
      setUploadingCover(false)
      if (photoCouvertureInputRef.current) {
        photoCouvertureInputRef.current.value = ''
      }
    }
  }

  // Supprimer photo de profil
  const handleDeletePhotoProfil = async () => {
    if (!confirm('Voulez-vous vraiment supprimer votre photo de profil ?')) return
    try {
      const updated = await profileApi.deleteProfilePhoto()
      setProfile(updated)
      notifier('succes', 'Photo de profil supprimée')
    } catch (error) {
      notifier('erreur', 'Erreur lors de la suppression')
    }
  }

  // Supprimer photo de couverture
  const handleDeletePhotoCouverture = async () => {
    if (!confirm('Voulez-vous vraiment supprimer votre photo de couverture ?')) return
    try {
      const updated = await profileApi.deleteCoverPhoto()
      setProfile(updated)
      notifier('succes', 'Photo de couverture supprimée')
    } catch (error) {
      notifier('erreur', 'Erreur lors de la suppression')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500 dark:text-gray-400">Chargement du profil...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-12 text-red-600 dark:text-red-400">
        Impossible de charger le profil
      </div>
    )
  }

  const isCandidat = profile.role === 'CANDIDAT'
  const isRecruteur = profile.role === 'RECRUTEUR'
  const isAdmin = profile.role === 'ADMINISTRATEUR'

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* En-tête */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mon Profil</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Gérez vos informations personnelles
        </p>
      </div>

      {/* Bannière avec photo de couverture */}
      <div className="relative mb-6 rounded-2xl overflow-hidden bg-gray-200 dark:bg-gray-700 h-48 md:h-56">
        {profile.photoCouvertureUrl ? (
          <img
            src={profile.photoCouvertureUrl}
            alt="Photo de couverture"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-blue-400 to-purple-500 dark:from-blue-600 dark:to-purple-700">
            <span className="text-white text-lg font-medium opacity-70">
              {profile.nom} {profile.prenom}
            </span>
          </div>
        )}
        
        {/* Bouton upload couverture */}
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button
            onClick={() => photoCouvertureInputRef.current?.click()}
            disabled={uploadingCover}
            className="px-3 py-1.5 bg-black/50 hover:bg-black/70 text-white text-sm rounded-lg backdrop-blur-sm transition-colors disabled:opacity-50"
          >
            {uploadingCover ? 'Upload...' : '📷 Changer couverture'}
          </button>
          {profile.photoCouvertureUrl && (
            <button
              onClick={handleDeletePhotoCouverture}
              className="px-3 py-1.5 bg-red-500/50 hover:bg-red-500/70 text-white text-sm rounded-lg backdrop-blur-sm transition-colors"
            >
              ✕
            </button>
          )}
          <input
            ref={photoCouvertureInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoCouvertureUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Section photo de profil */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-14 mb-6 relative z-10">
        <div className="relative">
          <div className="w-28 h-28 rounded-full border-4 border-white dark:border-gray-800 overflow-hidden bg-gray-300 dark:bg-gray-600 flex-shrink-0">
            {profile.photoProfilUrl ? (
              <img
                src={profile.photoProfilUrl}
                alt="Photo de profil"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-blue-500 text-white text-4xl font-bold">
                {profile.prenom?.[0]}{profile.nom?.[0]}
              </div>
            )}
          </div>
          
          {/* Badge de statut */}
          {profile.estActif ? (
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
          ) : (
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-white dark:border-gray-800" />
          )}
        </div>

        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {profile.prenom} {profile.nom}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{profile.email}</p>
          <div className="flex flex-wrap gap-2 mt-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
              {profile.role}
            </span>
            {profile.estActif ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                Actif
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                Inactif
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => photoProfilInputRef.current?.click()}
            disabled={uploadingPhoto}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
          >
            {uploadingPhoto ? 'Upload...' : '📸 Changer photo'}
          </button>
          {profile.photoProfilUrl && !profile.photoProfilUrl.includes('ui-avatars.com') && (
            <button
              onClick={handleDeletePhotoProfil}
              className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
            >
              ✕
            </button>
          )}
          <input
            ref={photoProfilInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoProfilUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Contenu du profil */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Mode visualisation */}
        {!isEditing ? (
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Informations personnelles
              </h3>
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
              >
                ✏️ Modifier
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bio */}
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Bio</label>
                <p className="text-gray-900 dark:text-white mt-1">{profile.bio || '—'}</p>
              </div>

              {/* Localisation */}
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Localisation</label>
                <p className="text-gray-900 dark:text-white mt-1">{profile.localisation || '—'}</p>
              </div>

              {/* Site web */}
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Site web</label>
                <p className="text-gray-900 dark:text-white mt-1">
                  {profile.website ? (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      {profile.website}
                    </a>
                  ) : '—'}
                </p>
              </div>

              {/* Disponibilité */}
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Disponibilité</label>
                <p className="text-gray-900 dark:text-white mt-1">{profile.disponibilite || '—'}</p>
              </div>

              {/* Téléphone */}
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Téléphone</label>
                <p className="text-gray-900 dark:text-white mt-1">{profile.telephone || '—'}</p>
              </div>

              {/* Champs selon le rôle */}
              {isCandidat && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Niveau d'étude</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.niveauEtude || '—'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Niveau d'expérience</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.niveauExperience || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Compétences</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.competences || '—'}</p>
                  </div>
                </>
              )}

              {isRecruteur && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Poste</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.poste || '—'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Entreprise</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.entrepriseNom || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Description de l'entreprise</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.entrepriseDescription || '—'}</p>
                  </div>
                </>
              )}

              {isAdmin && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Niveau d'accès</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.niveauAcces || '—'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Département</label>
                    <p className="text-gray-900 dark:text-white mt-1">{profile.departement || '—'}</p>
                  </div>
                </>
              )}

              {/* Date d'inscription */}
              <div className="col-span-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Membre depuis</label>
                <p className="text-gray-900 dark:text-white mt-1">
                  {profile.dateInscription ? new Date(profile.dateInscription).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }) : '—'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Mode édition
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Modifier mes informations
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={updating}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
                >
                  {updating ? 'Sauvegarde...' : '💾 Sauvegarder'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bio */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Parlez de vous..."
                />
              </div>

              {/* Localisation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Localisation</label>
                <input
                  type="text"
                  name="localisation"
                  value={formData.localisation}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ville, Pays"
                />
              </div>

              {/* Site web */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Site web</label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://..."
                />
              </div>

              {/* Disponibilité */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Disponibilité</label>
                <select
                  name="disponibilite"
                  value={formData.disponibilite}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner</option>
                  <option value="IMMEDIATE">Immédiate</option>
                  <option value="NOTICE_1_MONTH">Préavis 1 mois</option>
                  <option value="NOTICE_3_MONTHS">Préavis 3 mois</option>
                  <option value="NOT_AVAILABLE">Non disponible</option>
                </select>
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Téléphone</label>
                <input
                  type="tel"
                  name="telephone"
                  value={profile.telephone || ''}
                  onChange={(e) => {
                    // Mettre à jour le téléphone
                    const updated = { ...profile, telephone: e.target.value }
                    setProfile(updated)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0600000000"
                />
              </div>

              {/* Champs selon le rôle */}
              {isCandidat && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Niveau d'étude</label>
                    <select
                      name="niveauEtude"
                      value={formData.niveauEtude}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Sélectionner</option>
                      <option value="BAC">BAC</option>
                      <option value="BAC_PLUS_2">BAC+2</option>
                      <option value="LICENCE">Licence</option>
                      <option value="MASTER">Master</option>
                      <option value="DOCTORAT">Doctorat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Niveau d'expérience</label>
                    <select
                      name="niveauExperience"
                      value={formData.niveauExperience}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Sélectionner</option>
                      <option value="DEBUTANT">Débutant</option>
                      <option value="JUNIOR">Junior</option>
                      <option value="CONFIRME">Confirmé</option>
                      <option value="SENIOR">Senior</option>
                      <option value="EXPERT">Expert</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Compétences</label>
                    <textarea
                      name="competences"
                      value={formData.competences}
                      onChange={handleInputChange}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Séparez vos compétences par des virgules"
                    />
                  </div>
                </>
              )}

              {isRecruteur && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Poste</label>
                    <input
                      type="text"
                      name="poste"
                      value={formData.poste}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Votre poste"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Entreprise</label>
                    <input
                      type="text"
                      name="entrepriseNom"
                      value={formData.entrepriseNom}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Nom de l'entreprise"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description de l'entreprise</label>
                    <textarea
                      name="entrepriseDescription"
                      value={formData.entrepriseDescription}
                      onChange={handleInputChange}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Description de votre entreprise"
                    />
                  </div>
                </>
              )}

              {isAdmin && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Niveau d'accès</label>
                    <select
                      name="niveauAcces"
                      value={formData.niveauAcces}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="REGULAR">Regular</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Département</label>
                    <input
                      type="text"
                      name="departement"
                      value={formData.departement}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Département"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}