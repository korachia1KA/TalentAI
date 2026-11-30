// src/pages/PreferencesPage.tsx
import { useEffect, useState, useRef, type ChangeEvent } from 'react'
import { notificationApi } from '@/api/notificationApi'
import { extraireMessageErreur } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { useAuth } from '@/context/AuthContext'
import { useProfilePhoto } from '@/context/ProfilePhotoContext'
import { profileApi } from '@/api/profileApi'
import { fileApi } from '@/api/fileApi'
import { useUserInfo } from '@/context/UserInfoContext'
import { entrepriseApi } from '@/api/entrepriseApi'

import type {
  PlageSilenceDTO,
  PreferenceNotificationDTO,
  TypeNotification
} from '@/types/notification.types'
import {
  FaBell,
  FaEnvelope,
  FaDesktop,
  FaMoon,
  FaPlus,
  FaTrashAlt,
  FaClock,
  FaSpinner,
  FaExclamationTriangle,
  FaInfoCircle,
  FaUser,
  FaCog,
  FaSlidersH,
  FaRegBell,
  FaRegEnvelope,
  FaRegMoon,
  FaUserCircle,
  FaShieldAlt,
  FaLock,
  FaSave,
  FaTimes,
  FaEdit,
  FaCamera,
  FaGlobe,
  FaBriefcase,
  FaBuilding,
  FaGraduationCap,
  FaEye,
  FaEyeSlash,
  FaImage,
  FaChevronRight,
  FaCircle,
  FaBan
} from 'react-icons/fa'

// ============================================================
// HELPERS - RÉCUPÉRATION DYNAMIQUE DU RÔLE
// ============================================================
const getUserRole = (): string => {
  try {
    const userStr = localStorage.getItem('talentai_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      return user?.role || 'CANDIDAT';
    }
    return 'CANDIDAT';
  } catch (error) {
    console.error('❌ Erreur récupération role depuis localStorage:', error);
    return 'CANDIDAT';
  }
};

// ============================================================
// COULEURS PAR RÔLE
// ============================================================
const getRoleColors = (role: string) => {
  switch (role) {
    case 'RECRUTEUR':
      return {
        gradientFrom: 'from-violet-500',
        gradientTo: 'to-purple-600',
        gradientHoverFrom: 'hover:from-violet-600',
        gradientHoverTo: 'hover:to-purple-700',
        shadowColor: 'shadow-violet-500/30',
        shadowHover: 'hover:shadow-violet-500/50',
        text: 'text-violet-500',
        textDark: 'dark:text-violet-400',
        ring: 'focus:ring-violet-500/50',
        border: 'focus:border-violet-500',
        groupHoverText: 'group-hover:text-violet-500 dark:group-hover:text-violet-400',
        infoBg: 'from-violet-500/10 via-purple-500/10',
        infoBorder: 'border-violet-200/60 dark:border-violet-500/20',
        heroBlurFrom: 'from-violet-400/20',
        heroBlurTo: 'to-purple-500/20',
        avatarBg: '6366f1',
      };
    case 'ADMINISTRATEUR':
      return {
        gradientFrom: 'from-indigo-500',
        gradientTo: 'to-blue-600',
        gradientHoverFrom: 'hover:from-indigo-600',
        gradientHoverTo: 'hover:to-blue-700',
        shadowColor: 'shadow-indigo-500/30',
        shadowHover: 'hover:shadow-indigo-500/50',
        text: 'text-indigo-500',
        textDark: 'dark:text-indigo-400',
        ring: 'focus:ring-indigo-500/50',
        border: 'focus:border-indigo-500',
        groupHoverText: 'group-hover:text-indigo-500 dark:group-hover:text-indigo-400',
        infoBg: 'from-indigo-500/10 via-blue-500/10',
        infoBorder: 'border-indigo-200/60 dark:border-indigo-500/20',
        heroBlurFrom: 'from-indigo-400/20',
        heroBlurTo: 'to-blue-500/20',
        avatarBg: '4f46e5',
      };
    case 'CANDIDAT':
    default:
      return {
        gradientFrom: 'from-amber-500',
        gradientTo: 'to-orange-600',
        gradientHoverFrom: 'hover:from-amber-600',
        gradientHoverTo: 'hover:to-orange-700',
        shadowColor: 'shadow-amber-500/30',
        shadowHover: 'hover:shadow-amber-500/50',
        text: 'text-amber-500',
        textDark: 'dark:text-amber-400',
        ring: 'focus:ring-amber-500/50',
        border: 'focus:border-amber-500',
        groupHoverText: 'group-hover:text-amber-500 dark:group-hover:text-amber-400',
        infoBg: 'from-amber-500/10 via-orange-500/10',
        infoBorder: 'border-amber-200/60 dark:border-amber-500/20',
        heroBlurFrom: 'from-amber-400/20',
        heroBlurTo: 'to-orange-500/20',
        avatarBg: 'f59e0b',
      };
  }
};

// ============================================================
// TYPES
// ============================================================

type CanalKey = 'canalEmailActif' | 'canalInAppActif'

const CANAL_CONFIG: Record<CanalKey, { label: string; icon: JSX.Element; color: string }> = {
  canalEmailActif: {
    label: 'Email',
    icon: <FaEnvelope className="w-4 h-4" />,
    color: 'text-blue-600 dark:text-blue-400'
  },
  canalInAppActif: {
    label: "Dans l'app",
    icon: <FaDesktop className="w-4 h-4" />,
    color: 'text-amber-600 dark:text-amber-400'
  }
}

const DEFAULT_ICONS: Record<string, JSX.Element> = {
  CONFIRMATION_CANDIDATURE: <FaRegBell className="w-4 h-4" />,
  CHANGEMENT_STATUT_CANDIDATURE: <FaSlidersH className="w-4 h-4" />,
  RESULTAT_ANALYSE_IA_DISPONIBLE: <FaCog className="w-4 h-4" />,
  CONFIRMATION_INSCRIPTION: <FaUser className="w-4 h-4" />,
  VERIFICATION_EMAIL: <FaRegEnvelope className="w-4 h-4" />,
  RESET_MOT_DE_PASSE: <FaRegMoon className="w-4 h-4" />,
  CHANGEMENT_EMAIL: <FaRegEnvelope className="w-4 h-4" />
}

// ============================================================
// 🔒 TYPES DE NOTIFICATIONS ENTIÈREMENT OBLIGATOIRES
// Critiques pour la sécurité du compte.
// Les DEUX canaux sont forcés à ON et ne peuvent PAS être désactivés.
// ============================================================
const TYPES_OBLIGATOIRES: Set<string> = new Set([
  'VERIFICATION_EMAIL',
  'RESET_MOT_DE_PASSE',
  'CHANGEMENT_EMAIL',
  'CONFIRMATION_INSCRIPTION',
])

// ============================================================
// 📧 TYPES DE NOTIFICATIONS QUI N'ARRIVENT QUE PAR EMAIL
// Le canal "in-app" est désactivé pour ces types.
// ============================================================
const TYPES_EMAIL_ONLY: Set<string> = new Set([
  'VERIFICATION_EMAIL',
  'RESET_MOT_DE_PASSE',
  'CHANGEMENT_EMAIL',
])

type TabType = 'account' | 'security' | 'notifications' | 'email' | 'entreprise'

export function PreferencesPage() {
  const { userId } = useAuth()
  const { notifier } = useToast()
  const { refreshPhoto } = useProfilePhoto()

  const [activeTab, setActiveTab] = useState<TabType>('account')
  const { updateUserInfo } = useUserInfo()

  // ✅ Rôle récupéré depuis localStorage
  const role = getUserRole()
  const colors = getRoleColors(role)

  // ============================================================
  // ÉTATS - COMPTE
  // ============================================================
  const [profile, setProfile] = useState<any>(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)

  // ============================================================
  // ÉTATS - PHOTOS
  // ============================================================
  const [photoProfilUrl, setPhotoProfilUrl] = useState<string | null>(null)
  const [photoCouvertureUrl, setPhotoCouvertureUrl] = useState<string | null>(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const photoProfilInputRef = useRef<HTMLInputElement>(null)
  const photoCouvertureInputRef = useRef<HTMLInputElement>(null)

  // ============================================================
  // ÉTATS - ENTREPRISE (RECRUTEUR)
  // ============================================================
  const [entreprise, setEntreprise] = useState<any>(null)
  const [loadingEntreprise, setLoadingEntreprise] = useState(false)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [editingEntreprise, setEditingEntreprise] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const [entrepriseFormData, setEntrepriseFormData] = useState({
    nom: '',
    secteurActivite: '',
    description: '',
    siteWeb: '',
    numeroRegistreCommerce: ''
  })

  // ============================================================
  // ÉTATS - FORMULAIRE
  // ============================================================
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    localisation: '',
    website: '',
    bio: '',
    poste: '',
    entrepriseNom: '',
    entrepriseDescription: '',
    niveauEtude: '',
    niveauExperience: '',
    titre: ''
  })

  // ============================================================
  // ÉTATS - SÉCURITÉ (Mot de passe)
  // ============================================================
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // ============================================================
  // ÉTATS - EMAIL
  // ============================================================
  const [newEmail, setNewEmail] = useState('')
  const [passwordForEmail, setPasswordForEmail] = useState('')
  const [changingEmail, setChangingEmail] = useState(false)

  // ============================================================
  // ÉTATS - NOTIFICATIONS
  // ============================================================
  const [typeLabels, setTypeLabels] = useState<Map<string, string>>(new Map())
  const [preferences, setPreferences] = useState<Map<TypeNotification, PreferenceNotificationDTO> | null>(null)
  const [plages, setPlages] = useState<PlageSilenceDTO[]>([])
  const [loadingNotif, setLoadingNotif] = useState(true)
  const [erreurNotif, setErreurNotif] = useState<string | null>(null)
  const [toggleEnCours, setToggleEnCours] = useState<string | null>(null)
  const [ajoutPlageEnCours, setAjoutPlageEnCours] = useState(false)
  const [suppressionEnCours, setSuppressionEnCours] = useState<string | null>(null)
  const [nouvelleHeureDebut, setNouvelleHeureDebut] = useState('22:00')
  const [nouvelleHeureFin, setNouvelleHeureFin] = useState('07:00')

  // ============================================================
  // DÉTERMINER LE RÔLE
  // ============================================================
  const isCandidat = profile?.role === 'CANDIDAT'
  const isRecruteur = profile?.role === 'RECRUTEUR'
  const isAdmin = profile?.role === 'ADMINISTRATEUR'

  // ============================================================
  // SYNCHRONISATION FORMULAIRE AVEC PROFIL
  // ============================================================
  const syncFormDataWithProfile = (data: any) => {
    setFormData({
      nom: data.nom || '',
      prenom: data.prenom || '',
      telephone: data.telephone || '',
      localisation: data.localisation || '',
      website: data.website || '',
      bio: data.bio || '',
      poste: data.poste || '',
      entrepriseNom: data.entrepriseNom || '',
      entrepriseDescription: data.entrepriseDescription || '',
      niveauEtude: data.niveauEtude || '',
      niveauExperience: data.niveauExperience || '',
      titre: data.titre || ''
    })
  }

  const syncEntrepriseFormData = (data: any) => {
    setEntrepriseFormData({
      nom: data.nom || '',
      secteurActivite: data.secteurActivite || '',
      description: data.description || '',
      siteWeb: data.siteWeb || '',
      numeroRegistreCommerce: data.numeroRegistreCommerce || ''
    })
  }

  // ============================================================
  // CHARGEMENT DES PHOTOS
  // ============================================================
  const loadPhotos = async (profileData: any) => {
    try {
      if (profileData.photoProfilFileId) {
        try {
          const file = await fileApi.getFileHttpUrl(profileData.photoProfilFileId)
          setPhotoProfilUrl(file)
        } catch (error) {
          setPhotoProfilUrl(
            `https://ui-avatars.com/api/?name=${profileData.prenom}+${profileData.nom}&background=${colors.avatarBg}&color=fff&size=128`
          )
        }
      } else {
        setPhotoProfilUrl(
          `https://ui-avatars.com/api/?name=${profileData.prenom}+${profileData.nom}&background=${colors.avatarBg}&color=fff&size=128`
        )
      }

      if (profileData.photoCouvertureFileId) {
        try {
          const file = await fileApi.getFileHttpUrl(profileData.photoCouvertureFileId)
          setPhotoCouvertureUrl(file)
        } catch (error) {
          setPhotoCouvertureUrl(null)
        }
      } else {
        setPhotoCouvertureUrl(null)
      }
    } catch (error) {
      console.error('Erreur lors du chargement des photos:', error)
    }
  }

  const loadEntreprise = async () => {
    try {
      setLoadingEntreprise(true)
      const data = await entrepriseApi.getMyEntreprise()
      setEntreprise(data)
      syncEntrepriseFormData(data)

      if (data.logoUrl) {
        try {
          const url = await fileApi.getFileHttpfUrl(data.logoUrl)
          setLogoUrl(url)
        } catch (error) {
          console.error('Erreur chargement logo:', error)
          setLogoUrl(null)
        }
      } else {
        setLogoUrl(null)
      }
    } catch (error) {
      console.error('Erreur chargement entreprise:', error)
    } finally {
      setLoadingEntreprise(false)
    }
  }

  useEffect(() => {
    const loadProfile = async () => {
      if (!userId) {
        setLoadingProfile(false)
        return
      }

      try {
        setLoadingProfile(true)
        const data = await profileApi.getMyProfile()
        setProfile(data)

        await loadPhotos(data)
        syncFormDataWithProfile(data)

        if (data.role === 'RECRUTEUR') {
          await loadEntreprise()
        }

      } catch (error) {
        console.error('Erreur chargement profil:', error)
        notifier('erreur', 'Erreur lors du chargement du profil')
      } finally {
        setLoadingProfile(false)
      }
    }

    loadProfile()
  }, [userId, notifier])

  useEffect(() => {
    if (activeTab === 'notifications') {
      chargerTypesEtNotifications()
    }
  }, [activeTab])

  const chargerTypesEtNotifications = async () => {
    if (!userId) {
      setLoadingNotif(false)
      return
    }

    setLoadingNotif(true)
    try {
      const labelsData = await notificationApi.getTypesWithLabels()
      const labelsMap = new Map(Object.entries(labelsData))
      setTypeLabels(labelsMap)

      const [prefs, plagesData] = await Promise.all([
        notificationApi.getPreferences(),
        notificationApi.listerPlagesSilence()
      ])

      const map = new Map<TypeNotification, PreferenceNotificationDTO>()
      prefs.forEach((p) => map.set(p.type, p))
      setPreferences(map)
      setPlages(plagesData)

    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreurNotif(message)
      notifier('erreur', message)
    } finally {
      setLoadingNotif(false)
    }
  }

  // ============================================================
  // GESTION PHOTO DE PROFIL - UPLOAD
  // ============================================================
  const handlePhotoProfilUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      notifier('erreur', 'Veuillez sélectionner une image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notifier('erreur', "L'image ne doit pas dépasser 5 Mo")
      return
    }

    try {
      setUploadingPhoto(true)
      const updated = await profileApi.updateProfilePhoto(file)
      setProfile(updated)
      await loadPhotos(updated)
      syncFormDataWithProfile(updated)
      refreshPhoto()
      notifier('succes', 'Photo de profil mise à jour')
    } catch (error: any) {
      console.error('Erreur détaillée upload photo profil:', error)
      notifier('erreur', error.response?.data?.message || "Erreur lors de l'upload")
    } finally {
      setUploadingPhoto(false)
      if (photoProfilInputRef.current) photoProfilInputRef.current.value = ''
    }
  }

  const handlePhotoCouvertureUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      notifier('erreur', 'Veuillez sélectionner une image')
      return
    }

    if (!file.type.startsWith('image/')) {
      notifier('erreur', 'Veuillez sélectionner une image')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      notifier('erreur', "L'image ne doit pas dépasser 5 Mo")
      return
    }

    try {
      setUploadingCover(true)
      const updated = await profileApi.updateCoverPhoto(file)
      setProfile(updated)
      await loadPhotos(updated)
      syncFormDataWithProfile(updated)
      refreshPhoto()
      notifier('succes', 'Photo de couverture mise à jour avec succès')
    } catch (error: any) {
      console.error('Erreur détaillée upload photo couverture:', error)
      notifier('erreur', error.response?.data?.message || "Erreur lors de l'upload de la photo de couverture")
    } finally {
      setUploadingCover(false)
      if (photoCouvertureInputRef.current) {
        photoCouvertureInputRef.current.value = ''
      }
    }
  }

  const handleCoverButtonClick = () => {
    if (photoCouvertureInputRef.current) {
      photoCouvertureInputRef.current.click()
    }
  }

  const handleDeletePhotoProfil = async () => {
    if (!confirm('Voulez-vous vraiment supprimer votre photo de profil ?')) return

    try {
      setUploadingPhoto(true)
      await profileApi.deleteProfilePhoto()
      const freshProfile = await profileApi.getMyProfile()
      setProfile(freshProfile)
      await loadPhotos(freshProfile)
      syncFormDataWithProfile(freshProfile)
      refreshPhoto()
      notifier('succes', 'Photo de profil supprimée')
    } catch (error) {
      console.error('Erreur suppression photo profil:', error)
      notifier('erreur', 'Erreur lors de la suppression de la photo de profil')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleDeletePhotoCouverture = async () => {
    if (!confirm('Voulez-vous vraiment supprimer votre photo de couverture ?')) return

    try {
      setUploadingCover(true)
      await profileApi.deleteCoverPhoto()
      const freshProfile = await profileApi.getMyProfile()
      setProfile(freshProfile)
      await loadPhotos(freshProfile)
      syncFormDataWithProfile(freshProfile)
      refreshPhoto()
      notifier('succes', 'Photo de couverture supprimée')
    } catch (error) {
      console.error('Erreur suppression photo couverture:', error)
      notifier('erreur', 'Erreur lors de la suppression de la photo de couverture')
    } finally {
      setUploadingCover(false)
    }
  }

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      notifier('erreur', 'Veuillez sélectionner une image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notifier('erreur', "L'image ne doit pas dépasser 5 Mo")
      return
    }

    try {
      setUploadingLogo(true)
      const updated = await entrepriseApi.uploadLogo(file)
      setEntreprise(updated)
      setLogoUrl(updated.logoUrl)
      syncEntrepriseFormData(updated)
      notifier('succes', 'Logo de l\'entreprise mis à jour')
    } catch (error: any) {
      console.error('Erreur upload logo:', error)
      notifier('erreur', error.response?.data?.message || "Erreur lors de l'upload du logo")
    } finally {
      setUploadingLogo(false)
      if (logoInputRef.current) logoInputRef.current.value = ''
    }
  }

  const handleDeleteLogo = async () => {
    if (!confirm('Voulez-vous vraiment supprimer le logo de votre entreprise ?')) return

    try {
      setUploadingLogo(true)
      await entrepriseApi.deleteLogo()
      setLogoUrl(null)
      setEntreprise((prev: any) => ({ ...prev, logoUrl: null }))
      notifier('succes', 'Logo supprimé avec succès')
    } catch (error) {
      console.error('Erreur suppression logo:', error)
      notifier('erreur', 'Erreur lors de la suppression du logo')
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSaveProfile = async () => {
    try {
      setLoadingProfile(true)
      const dataToSend = {
        ...formData,
        titre: formData.titre || ''
      }
      const updated = await profileApi.updateProfile(dataToSend)
      setProfile(updated)
      await loadPhotos(updated)
      syncFormDataWithProfile(updated)
      updateUserInfo({
        nom: updated.nom || '',
        prenom: updated.prenom || '',
        email: updated.email || '',
        role: updated.role || '',
        titre: updated.titre || ''
      })
      refreshPhoto()
      setEditingProfile(false)
      notifier('succes', 'Profil mis à jour avec succès')
    } catch (error) {
      console.error('Erreur mise à jour profil:', error)
      notifier('erreur', 'Erreur lors de la mise à jour du profil')
    } finally {
      setLoadingProfile(false)
    }
  }

  const handleEntrepriseChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setEntrepriseFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSaveEntreprise = async () => {
    try {
      setLoadingEntreprise(true)
      const updated = await entrepriseApi.updateMyEntreprise(entrepriseFormData)
      setEntreprise(updated)
      syncEntrepriseFormData(updated)
      setEditingEntreprise(false)
      notifier('succes', 'Informations de l\'entreprise mises à jour')
    } catch (error) {
      console.error('Erreur mise à jour entreprise:', error)
      notifier('erreur', 'Erreur lors de la mise à jour de l\'entreprise')
    } finally {
      setLoadingEntreprise(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentPassword || !newPassword || !confirmPassword) {
      notifier('erreur', 'Tous les champs sont obligatoires')
      return
    }

    if (newPassword.length < 8) {
      notifier('erreur', 'Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    if (newPassword !== confirmPassword) {
      notifier('erreur', 'Les mots de passe ne correspondent pas')
      return
    }

    setChangingPassword(true)
    try {
      await profileApi.changePassword({
        currentPassword,
        newPassword,
        confirmPassword
      })

      notifier('succes', 'Mot de passe changé avec succès')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      const message = extraireMessageErreur(error)
      notifier('erreur', message)
    } finally {
      setChangingPassword(false)
    }
  }

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newEmail || !passwordForEmail) {
      notifier('erreur', 'Tous les champs sont obligatoires')
      return
    }

    if (!newEmail.includes('@')) {
      notifier('erreur', 'Email invalide')
      return
    }

    setChangingEmail(true)
    try {
      await profileApi.changeEmail({
        password: passwordForEmail,
        newEmail: newEmail
      })

      notifier('succes', 'Un email de vérification a été envoyé à ' + newEmail)
      setNewEmail('')
      setPasswordForEmail('')
    } catch (error) {
      const message = extraireMessageErreur(error)
      notifier('erreur', message)
    } finally {
      setChangingEmail(false)
    }
  }

  const getTypeLabel = (type: string): string => {
    return typeLabels.get(type) || type
  }

  const getTypeIcon = (type: string): JSX.Element => {
    return DEFAULT_ICONS[type] || <FaBell className="w-4 h-4" />
  }

  const getCanalValue = (pref: PreferenceNotificationDTO | undefined, canal: CanalKey): boolean => {
    if (!pref) return true
    return pref[canal] ?? true
  }

  async function toggleCanal(type: TypeNotification, canal: CanalKey) {
    if (!preferences) return

    if (TYPES_OBLIGATOIRES.has(type)) {
      notifier('info', 'Ce type de notification est obligatoire et ne peut pas être modifié.')
      return
    }

    if (canal === 'canalInAppActif' && TYPES_EMAIL_ONLY.has(type)) {
      notifier('info', 'Ce type de notification ne peut être reçu que par email.')
      return
    }

    const key = `${type}-${canal}`
    setToggleEnCours(key)

    try {
      const actuel = preferences.get(type) ?? {
        id: '',
        type,
        canalEmailActif: true,
        canalInAppActif: true
      }

      const misAJour = {
        ...actuel,
        [canal]: !actuel[canal]
      }

      if (TYPES_OBLIGATOIRES.has(type)) {
        misAJour.canalEmailActif = true
        misAJour.canalInAppActif = true
      } else if (TYPES_EMAIL_ONLY.has(type)) {
        misAJour.canalInAppActif = false
      }

      const resultat = await notificationApi.mettreAJourPreference({
        type,
        canalEmailActif: misAJour.canalEmailActif,
        canalInAppActif: misAJour.canalInAppActif
      })

      setPreferences((prev) => {
        const next = new Map(prev)
        next.set(type, resultat)
        return next
      })

      notifier('succes', 'Préférence mise à jour avec succès')
    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreurNotif(message)
      notifier('erreur', message)
    } finally {
      setToggleEnCours(null)
    }
  }

  async function ajouterPlage() {
    setAjoutPlageEnCours(true)
    try {
      const nouvelle = await notificationApi.creerPlageSilence({
        heureDebut: nouvelleHeureDebut,
        heureFin: nouvelleHeureFin
      })
      setPlages((prev) => [...prev, nouvelle])
      notifier('succes', 'Plage de silence ajoutée avec succès')
      setNouvelleHeureDebut('22:00')
      setNouvelleHeureFin('07:00')
    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreurNotif(message)
      notifier('erreur', message)
    } finally {
      setAjoutPlageEnCours(false)
    }
  }

  async function supprimerPlage(id?: string) {
    if (!id) return
    setSuppressionEnCours(id)
    try {
      await notificationApi.supprimerPlageSilence(id)
      setPlages((prev) => prev.filter((p) => p.id !== id))
      notifier('succes', 'Plage de silence supprimée')
    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreurNotif(message)
      notifier('erreur', message)
    } finally {
      setSuppressionEnCours(null)
    }
  }

  // ============================================================
  // TABS
  // ============================================================
  const tabs = [
    { id: 'account', label: 'Compte', desc: 'Informations personnelles', icon: <FaUserCircle className="w-5 h-5" /> },
    { id: 'security', label: 'Sécurité', desc: 'Mot de passe et accès', icon: <FaShieldAlt className="w-5 h-5" /> },
    { id: 'notifications', label: 'Notifications', desc: 'Canaux et préférences', icon: <FaBell className="w-5 h-5" /> },
    { id: 'email', label: 'Email', desc: 'Adresse de contact', icon: <FaEnvelope className="w-5 h-5" /> }
  ]

  if (isRecruteur) {
    tabs.splice(1, 0, { id: 'entreprise', label: 'Entreprise', desc: 'Profil de la société', icon: <FaBuilding className="w-5 h-5" /> })
  }

  // ============================================================
  // LOADING
  // ============================================================
  if (loadingProfile && activeTab !== 'notifications') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a0a0f]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colors.gradientFrom} ${colors.gradientTo} flex items-center justify-center shadow-2xl ${colors.shadowColor}`}>
              <FaSpinner className="w-8 h-8 animate-spin text-white" />
            </div>
            <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${colors.gradientFrom} ${colors.gradientTo} blur-2xl opacity-50 animate-pulse`} />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Chargement de vos préférences…</p>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDU PREMIUM
  // ============================================================
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* ===== HEADER ===== */}
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/5 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300 shadow-sm">
            <FaCog className={`w-3 h-3 ${colors.text}`} />
            PARAMÈTRES
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50/80 dark:bg-emerald-500/10 backdrop-blur-xl border border-emerald-200/80 dark:border-emerald-500/20 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shadow-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            Synchronisé
          </span>
        </div>

        {/* ===== LAYOUT : SIDEBAR + CONTENU ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">

          {/* ===== SIDEBAR DE NAVIGATION ===== */}
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <nav className="rounded-2xl bg-white/70 dark:bg-white/[0.03] backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.06] p-2 shadow-xl shadow-slate-900/[0.03] dark:shadow-black/20">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all duration-200 ${
                      isActive
                        ? `bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} shadow-lg ${colors.shadowColor}`
                        : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-white/20 text-white shadow-inner'
                        : `bg-slate-100 dark:bg-white/[0.04] text-slate-500 dark:text-slate-400 ${colors.groupHoverText}`
                    }`}>
                      {tab.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${
                        isActive ? 'text-white' : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {tab.label}
                      </p>
                      <p className={`text-[11px] truncate ${
                        isActive ? 'text-white/70' : 'text-slate-400 dark:text-slate-500'
                      }`}>
                        {tab.desc}
                      </p>
                    </div>
                    <FaChevronRight className={`w-3 h-3 flex-shrink-0 transition-all ${
                      isActive ? 'text-white/70 translate-x-0.5' : 'text-slate-300 dark:text-slate-600'
                    }`} />
                  </button>
                )
              })}
            </nav>

            {/* Card info */}
            <div className={`hidden lg:block mt-4 p-4 rounded-2xl bg-gradient-to-br ${colors.infoBg} to-transparent border ${colors.infoBorder}`}>
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${colors.gradientFrom} ${colors.gradientTo} flex items-center justify-center flex-shrink-0`}>
                  <FaInfoCircle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Besoin d'aide ?</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Toutes vos modifications sont sauvegardées instantanément.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* ===== CONTENU PRINCIPAL ===== */}
          <main className="min-w-0">
            <div className="rounded-2xl bg-white/70 dark:bg-white/[0.03] backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.06] shadow-xl shadow-slate-900/[0.03] dark:shadow-black/20 overflow-hidden">

              {/* ===== TAB 1 : COMPTE ===== */}
              {activeTab === 'account' && (
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Informations du compte</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Vos données publiques et professionnelles</p>
                    </div>
                    <button
                      onClick={() => setEditingProfile(!editingProfile)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg ${
                        editingProfile
                          ? 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.1] shadow-slate-900/5'
                          : `bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white ${colors.shadowColor} ${colors.shadowHover}`
                      }`}
                    >
                      {editingProfile ? (
                        <><FaTimes className="w-4 h-4" /> Annuler</>
                      ) : (
                        <><FaEdit className="w-4 h-4" /> Modifier</>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Hero profil */}
                    <div className="md:col-span-2 relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/[0.06] bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-white/[0.02] dark:via-white/[0.01] dark:to-white/[0.02]">
                      <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${colors.heroBlurFrom} ${colors.heroBlurTo} dark:from-white/[0.02] dark:to-white/[0.02] rounded-full blur-3xl -translate-y-32 translate-x-32`} />
                      <div className="relative p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                        {/* Avatar */}
                        <div className="relative group">
                          <div className={`absolute -inset-1 bg-gradient-to-br ${colors.gradientFrom} ${colors.gradientTo} rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity`} />
                          <div className={`relative w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br ${colors.gradientFrom} ${colors.gradientTo} flex items-center justify-center text-white text-3xl font-bold ring-4 ring-white dark:ring-slate-900`}>
                            {photoProfilUrl && !photoProfilUrl.includes('ui-avatars.com') ? (
                              <img
                                src={photoProfilUrl}
                                alt="Photo de profil"
                                className="w-full h-full object-cover"
                                onError={() => {
                                  setPhotoProfilUrl(
                                    `https://ui-avatars.com/api/?name=${profile?.prenom}+${profile?.nom}&background=${colors.avatarBg}&color=fff&size=128`
                                  )
                                }}
                              />
                            ) : (
                              <span>{profile?.prenom?.[0]}{profile?.nom?.[0]}</span>
                            )}
                          </div>
                          <input ref={photoProfilInputRef} type="file" accept="image/*" onChange={handlePhotoProfilUpload} className="hidden" />
                        </div>

                        {/* Infos */}
                        <div className="flex-1 text-center sm:text-left">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                            {profile?.prenom} {profile?.nom}
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{profile?.email}</p>

                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
                            <button
                              onClick={() => photoProfilInputRef.current?.click()}
                              disabled={uploadingPhoto}
                              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.1] transition-all shadow-sm disabled:opacity-50"
                            >
                              {uploadingPhoto ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaCamera className="w-3.5 h-3.5" />}
                              Changer la photo
                            </button>
                            {profile?.photoProfilFileId && (
                              <button
                                onClick={handleDeletePhotoProfil}
                                disabled={uploadingPhoto}
                                className="inline-flex items-center gap-2 px-3.5 py-2 bg-red-50 dark:bg-red-500/10 border border-red-200/60 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-all disabled:opacity-50"
                              >
                                {uploadingPhoto ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaTrashAlt className="w-3.5 h-3.5" />}
                                Supprimer
                              </button>
                            )}
                            <span className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border ${
                              profile?.emailValide
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/60 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200/60 dark:border-amber-500/20 text-amber-700 dark:text-amber-400'
                            }`}>
                              <FaCircle className="w-2 h-2" />
                              {profile?.emailValide ? 'Email vérifié' : 'Email non vérifié'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Champs - Affichage */}
                    {!editingProfile ? (
                      <>
                        <InfoField icon={<FaUser className="w-4 h-4" />} label="Prénom" value={profile?.prenom} />
                        <InfoField icon={<FaUser className="w-4 h-4" />} label="Nom" value={profile?.nom} />
                        <InfoField icon={<FaEnvelope className="w-4 h-4" />} label="Email" value={profile?.email} />
                        <InfoField icon={<FaGlobe className="w-4 h-4" />} label="Téléphone" value={profile?.telephone} />
                        <InfoField icon={<FaGlobe className="w-4 h-4" />} label="Localisation" value={profile?.localisation} />
                        <InfoField icon={<FaGlobe className="w-4 h-4" />} label="Site web" value={profile?.website} />

                        <div className="md:col-span-2">
                          <InfoField icon={<FaInfoCircle className="w-4 h-4" />} label="Bio" value={profile?.bio} multiline />
                        </div>

                        {isCandidat && (
                          <>
                            <div className="md:col-span-2 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FaGraduationCap className={`w-4 h-4 ${colors.text}`} />
                                Informations professionnelles
                              </h4>
                            </div>
                            <InfoField label="Niveau d'étude" value={profile?.niveauEtude} />
                            <InfoField label="Niveau d'expérience" value={profile?.niveauExperience} />
                            <div className="md:col-span-2">
                              <InfoField label="Titre" value={profile?.titre} />
                            </div>
                          </>
                        )}

                        {isRecruteur && (
                          <>
                            <div className="md:col-span-2 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FaBuilding className="w-4 h-4 text-purple-500" />
                                Informations professionnelles
                              </h4>
                            </div>
                            <InfoField label="Poste" value={profile?.poste} />
                            <InfoField label="Entreprise" value={profile?.entrepriseNom} />
                            <div className="md:col-span-2">
                              <InfoField label="Description entreprise" value={profile?.entrepriseDescription} multiline />
                            </div>
                          </>
                        )}

                        {isAdmin && (
                          <>
                            <div className="md:col-span-2 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FaShieldAlt className="w-4 h-4 text-red-500" />
                                Informations administratives
                              </h4>
                            </div>
                            <InfoField label="Niveau d'accès" value={profile?.niveauAcces} badge />
                            <InfoField label="Département" value={profile?.departement} />
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {/* Formulaire d'édition */}
                        <InputField label="Prénom" name="prenom" value={formData.prenom} onChange={handleProfileChange} />
                        <InputField label="Nom" name="nom" value={formData.nom} onChange={handleProfileChange} />
                        <InputField label="Téléphone" name="telephone" value={formData.telephone} onChange={handleProfileChange} />
                        <InputField label="Localisation" name="localisation" value={formData.localisation} onChange={handleProfileChange} placeholder="ex : Maroc, Casablanca" />
                        <InputField label="Site web" name="website" value={formData.website} onChange={handleProfileChange} type="url" />

                        <div className="md:col-span-2">
                          <TextareaField label="Bio" name="bio" value={formData.bio} onChange={handleProfileChange} placeholder="Parlez de vous..." />
                        </div>

                        {isCandidat && (
                          <>
                            <div className="md:col-span-2 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FaGraduationCap className={`w-4 h-4 ${colors.text}`} />
                                Informations professionnelles
                              </h4>
                            </div>
                            <SelectField label="Niveau d'étude" name="niveauEtude" value={formData.niveauEtude} onChange={handleProfileChange} options={[
                              { value: '', label: 'Sélectionner' },
                              { value: 'BAC', label: 'BAC' },
                              { value: 'BAC_PLUS_2', label: 'BAC+2' },
                              { value: 'LICENCE', label: 'Licence' },
                              { value: 'MASTER', label: 'Master' },
                              { value: 'DOCTORAT', label: 'Doctorat' }
                            ]} />
                            <SelectField label="Niveau d'expérience" name="niveauExperience" value={formData.niveauExperience} onChange={handleProfileChange} options={[
                              { value: '', label: 'Sélectionner' },
                              { value: 'DEBUTANT', label: 'Débutant' },
                              { value: 'JUNIOR', label: 'Junior' },
                              { value: 'CONFIRME', label: 'Confirmé' },
                              { value: 'SENIOR', label: 'Senior' },
                              { value: 'EXPERT', label: 'Expert' }
                            ]} />
                            <div className="md:col-span-2">
                              <TextareaField label="Titre" name="titre" value={formData.titre} onChange={handleProfileChange} placeholder="Titre" rows={2} />
                            </div>
                          </>
                        )}

                        {isRecruteur && (
                          <>
                            <div className="md:col-span-2 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FaBuilding className="w-4 h-4 text-purple-500" />
                                Informations professionnelles
                              </h4>
                            </div>
                            <InputField label="Poste" name="poste" value={formData.poste} onChange={handleProfileChange} placeholder="Votre poste" />
                            <InputField label="Entreprise" name="entrepriseNom" value={formData.entrepriseNom} onChange={handleProfileChange} placeholder="Nom de l'entreprise" />
                            <div className="md:col-span-2">
                              <TextareaField label="Description entreprise" name="entrepriseDescription" value={formData.entrepriseDescription} onChange={handleProfileChange} placeholder="Description de votre entreprise" rows={2} />
                            </div>
                          </>
                        )}

                        <div className="md:col-span-2 flex flex-wrap gap-3 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                          <button
                            onClick={handleSaveProfile}
                            disabled={loadingProfile}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white text-sm font-semibold rounded-xl transition-all shadow-lg ${colors.shadowColor} ${colors.shadowHover} disabled:opacity-50`}
                          >
                            {loadingProfile ? <><FaSpinner className="w-4 h-4 animate-spin" /> Sauvegarde…</> : <><FaSave className="w-4 h-4" /> Sauvegarder</>}
                          </button>
                          <button
                            onClick={() => setEditingProfile(false)}
                            className="px-5 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-all"
                          >
                            Annuler
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* ===== TAB 2 : ENTREPRISE ===== */}
              {activeTab === 'entreprise' && isRecruteur && (
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <FaBuilding className="text-purple-500" />
                        Mon entreprise
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Profil public de votre société</p>
                    </div>
                    <button
                      onClick={() => setEditingEntreprise(!editingEntreprise)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg ${
                        editingEntreprise
                          ? 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.1] shadow-slate-900/5'
                          : `bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white ${colors.shadowColor} ${colors.shadowHover}`
                      }`}
                    >
                      {editingEntreprise ? <><FaTimes className="w-4 h-4" /> Annuler</> : <><FaEdit className="w-4 h-4" /> Modifier</>}
                    </button>
                  </div>

                  {loadingEntreprise ? (
                    <div className="flex items-center justify-center py-16">
                      <FaSpinner className={`w-8 h-8 animate-spin ${colors.text}`} />
                    </div>
                  ) : entreprise ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Hero entreprise */}
                      <div className="md:col-span-2 relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/[0.06] bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-500/[0.03] dark:via-transparent dark:to-pink-500/[0.03]">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-500/20 rounded-full blur-3xl -translate-y-32 translate-x-32" />
                        <div className="relative p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                          <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl blur opacity-40 group-hover:opacity-70 transition-opacity" />
                            <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-white dark:ring-slate-900">
                              {logoUrl ? (
                                <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" onError={() => setLogoUrl(null)} />
                              ) : (
                                <span>{entreprise.nom?.[0] || 'E'}</span>
                              )}
                            </div>
                            <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                          </div>
                          <div className="flex-1 text-center sm:text-left">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{entreprise.nom || 'Entreprise'}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{entreprise.secteurActivite || 'Secteur non renseigné'}</p>
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
                              <button
                                onClick={() => logoInputRef.current?.click()}
                                disabled={uploadingLogo}
                                className="inline-flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.1] transition-all shadow-sm disabled:opacity-50"
                              >
                                {uploadingLogo ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaImage className="w-3.5 h-3.5" />}
                                Changer le logo
                              </button>
                              {logoUrl && (
                                <button
                                  onClick={handleDeleteLogo}
                                  disabled={uploadingLogo}
                                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-red-50 dark:bg-red-500/10 border border-red-200/60 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-all disabled:opacity-50"
                                >
                                  {uploadingLogo ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaTrashAlt className="w-3.5 h-3.5" />}
                                  Supprimer
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {!editingEntreprise ? (
                        <>
                          <InfoField icon={<FaBuilding className="w-4 h-4" />} label="Nom" value={entreprise.nom} />
                          <InfoField icon={<FaBriefcase className="w-4 h-4" />} label="Secteur d'activité" value={entreprise.secteurActivite} />
                          <InfoField icon={<FaGlobe className="w-4 h-4" />} label="Site web" value={entreprise.siteWeb} link />
                          <InfoField icon={<FaShieldAlt className="w-4 h-4" />} label="N° registre de commerce" value={entreprise.numeroRegistreCommerce} />
                          <div className="md:col-span-2">
                            <InfoField icon={<FaInfoCircle className="w-4 h-4" />} label="Description" value={entreprise.description} multiline />
                          </div>
                        </>
                      ) : (
                        <>
                          <InputField label="Nom" name="nom" value={entrepriseFormData.nom} onChange={handleEntrepriseChange} />
                          <InputField label="Secteur d'activité" name="secteurActivite" value={entrepriseFormData.secteurActivite} onChange={handleEntrepriseChange} placeholder="ex : Technologies, Finance…" />
                          <InputField label="Site web" name="siteWeb" value={entrepriseFormData.siteWeb} onChange={handleEntrepriseChange} placeholder="https://monentreprise.com" type="url" />
                          <InputField label="N° registre de commerce" name="numeroRegistreCommerce" value={entrepriseFormData.numeroRegistreCommerce} onChange={handleEntrepriseChange} />
                          <div className="md:col-span-2">
                            <TextareaField label="Description" name="description" value={entrepriseFormData.description} onChange={handleEntrepriseChange} placeholder="Décrivez votre entreprise…" />
                          </div>
                          <div className="md:col-span-2 flex flex-wrap gap-3 pt-4 mt-2 border-t border-slate-200 dark:border-white/[0.06]">
                            <button
                              onClick={handleSaveEntreprise}
                              disabled={loadingEntreprise}
                              className={`inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white text-sm font-semibold rounded-xl transition-all shadow-lg ${colors.shadowColor} ${colors.shadowHover} disabled:opacity-50`}
                            >
                              {loadingEntreprise ? <><FaSpinner className="w-4 h-4 animate-spin" /> Sauvegarde…</> : <><FaSave className="w-4 h-4" /> Sauvegarder</>}
                            </button>
                            <button
                              onClick={() => setEditingEntreprise(false)}
                              className="px-5 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-all"
                            >
                              Annuler
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-16 rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/[0.08]">
                      <FaBuilding className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-500 dark:text-slate-400">Aucune entreprise associée à votre compte.</p>
                    </div>
                  )}
                </div>
              )}

              {/* ===== TAB 3 : SÉCURITÉ ===== */}
              {activeTab === 'security' && (
                <div className="p-6 sm:p-8">
                  <div className="mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Sécurité du compte</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Protégez votre compte avec un mot de passe fort</p>
                  </div>

                  <div className="max-w-lg">
                    <form onSubmit={handleChangePassword} className="space-y-5">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-500/[0.06] dark:to-orange-500/[0.06] border border-amber-200/60 dark:border-amber-500/20">
                        <p className="text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                          <FaInfoCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span>Utilisez au moins 8 caractères avec majuscules, minuscules, chiffres et symboles.</span>
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          Mot de passe actuel
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className={`w-full px-4 py-3 pr-12 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${colors.ring} ${colors.border} transition-all`}
                            placeholder="Entrez votre mot de passe actuel"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                          >
                            {showPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          Nouveau mot de passe
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${colors.ring} ${colors.border} transition-all`}
                          placeholder="Minimum 8 caractères"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          Confirmer le mot de passe
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${colors.ring} ${colors.border} transition-all`}
                          placeholder="Confirmez votre nouveau mot de passe"
                          required
                        />
                        {newPassword && confirmPassword && newPassword !== confirmPassword && (
                          <p className="text-xs text-red-500 mt-2 flex items-center gap-1.5 font-medium">
                            <FaExclamationTriangle className="w-3.5 h-3.5" />
                            Les mots de passe ne correspondent pas
                          </p>
                        )}
                        {newPassword && newPassword.length > 0 && newPassword.length < 8 && (
                          <p className="text-xs text-amber-500 mt-2 flex items-center gap-1.5 font-medium">
                            <FaExclamationTriangle className="w-3.5 h-3.5" />
                            Minimum 8 caractères requis
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={changingPassword}
                        className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white font-semibold rounded-xl transition-all shadow-lg ${colors.shadowColor} ${colors.shadowHover} disabled:opacity-50`}
                      >
                        {changingPassword ? <><FaSpinner className="w-4 h-4 animate-spin" /> Changement en cours…</> : <><FaLock className="w-4 h-4" /> Changer le mot de passe</>}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ===== TAB 4 : NOTIFICATIONS ===== */}
              {activeTab === 'notifications' && (
                <div className="p-6 sm:p-8">
                  {loadingNotif ? (
                    <div className="flex items-center justify-center py-16">
                      <div className="flex flex-col items-center gap-4">
                        <FaSpinner className={`w-10 h-10 animate-spin ${colors.text}`} />
                        <p className="text-sm text-slate-500 dark:text-slate-400">Chargement des préférences…</p>
                      </div>
                    </div>
                  ) : erreurNotif ? (
                    <div className="text-center py-16">
                      <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                        <FaExclamationTriangle className="w-8 h-8 text-red-500" />
                      </div>
                      <p className="text-red-500 font-medium">{erreurNotif}</p>
                      <button onClick={chargerTypesEtNotifications} className={`mt-4 px-5 py-2.5 bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} text-white text-sm font-semibold rounded-xl shadow-lg ${colors.shadowColor}`}>
                        Réessayer
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Canaux */}
                      <div className="lg:col-span-1">
                        <div className="mb-4">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Canaux de notification</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Choisissez comment vous souhaitez être notifié</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-slate-100/80 dark:bg-white/[0.04]">
                              <tr>
                                <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                  Type
                                </th>
                                {Object.values(CANAL_CONFIG).map((canal) => (
                                  <th key={canal.label} className="px-4 py-3 text-center text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    <span className={canal.color}>{canal.icon}</span>
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.04]">
                              {Array.from(typeLabels.keys()).map((type) => {
                                const pref = preferences?.get(type)
                                const isObligatoire = TYPES_OBLIGATOIRES.has(type)
                                const isEmailOnly = TYPES_EMAIL_ONLY.has(type)

                                return (
                                  <tr key={type} className="hover:bg-white/60 dark:hover:bg-white/[0.02] transition-colors">
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-2">
                                        <span className="text-slate-400 dark:text-slate-500">{getTypeIcon(type)}</span>
                                        <div className="flex flex-col min-w-0">
                                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                                            {getTypeLabel(type)}
                                          </span>
                                          {isObligatoire && (
                                            <span className={`text-[10px] font-medium ${colors.text} ${colors.textDark} mt-0.5 inline-flex items-center gap-1`}>
                                              <FaLock className="w-2.5 h-2.5" />
                                              Obligatoire
                                            </span>
                                          )}
                                          {!isObligatoire && isEmailOnly && (
                                            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
                                              Email uniquement
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </td>

                                    {Object.entries(CANAL_CONFIG).map(([canalKey]) => {
                                      const canal = canalKey as CanalKey
                                      const isInApp = canal === 'canalInAppActif'

                                      if (isObligatoire) {
                                        return (
                                          <td key={canal} className="px-4 py-3 text-center">
                                            <span
                                              className={`inline-flex items-center justify-center h-6 w-11 rounded-full bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} shadow-lg ${colors.shadowColor} opacity-60 cursor-not-allowed`}
                                              title="Ce type de notification est obligatoire"
                                            >
                                              <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow-md translate-x-6" />
                                            </span>
                                          </td>
                                        )
                                      }

                                      if (isInApp && isEmailOnly) {
                                        return (
                                          <td key={canal} className="px-4 py-3 text-center">
                                            <span
                                              className="inline-flex items-center justify-center h-6 w-11 rounded-full bg-slate-100 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/[0.08] cursor-not-allowed"
                                              title="Ce type de notification n'arrive que par email"
                                            >
                                              <FaBan className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
                                            </span>
                                          </td>
                                        )
                                      }

                                      const isActive = getCanalValue(pref, canal)
                                      const toggleKey = `${type}-${canal}`
                                      const isLoading = toggleEnCours === toggleKey

                                      return (
                                        <td key={canal} className="px-4 py-3 text-center">
                                          <button
                                            onClick={() => toggleCanal(type, canal)}
                                            disabled={isLoading}
                                            className={`relative inline-flex items-center h-6 w-11 rounded-full transition-all focus:outline-none ${
                                              isActive
                                                ? `bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} shadow-lg ${colors.shadowColor}`
                                                : 'bg-slate-300 dark:bg-white/[0.1]'
                                            } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                          >
                                            {isLoading ? (
                                              <div className="absolute inset-0 flex items-center justify-center">
                                                <FaSpinner className="w-3 h-3 text-white animate-spin" />
                                              </div>
                                            ) : (
                                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform ${
                                                isActive ? 'translate-x-6' : 'translate-x-1'
                                              }`} />
                                            )}
                                          </button>
                                        </td>
                                      )
                                    })}
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Plages */}
                      <div>
                        <div className="mb-4">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <FaMoon className={`w-4 h-4 ${colors.text}`} />
                            Plages de silence
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Ne recevez rien pendant ces horaires</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] p-4">
                          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {plages.length === 0 ? (
                              <div className="text-center py-8">
                                <FaRegMoon className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                                <p className="text-xs text-slate-500 dark:text-slate-400">Aucune plage définie</p>
                              </div>
                            ) : (
                              plages.map((plage) => (
                                <div key={plage.id} className="flex items-center justify-between p-3 bg-white dark:bg-white/[0.04] rounded-xl border border-slate-200/80 dark:border-white/[0.06] hover:shadow-md transition-all">
                                  <div className="flex items-center gap-2.5">
                                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${colors.gradientFrom} ${colors.gradientTo} flex items-center justify-center`}>
                                      <FaClock className="w-3.5 h-3.5 text-white" />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                      {plage.heureDebut} — {plage.heureFin}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => supprimerPlage(plage.id)}
                                    disabled={suppressionEnCours === plage.id}
                                    className="p-2 text-red-500 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-all disabled:opacity-50"
                                  >
                                    {suppressionEnCours === plage.id ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaTrashAlt className="w-4 h-4" />}
                                  </button>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/[0.06]">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Ajouter une plage</p>
                            <div className="flex gap-2">
                              <input
                                type="time"
                                value={nouvelleHeureDebut}
                                onChange={(e) => setNouvelleHeureDebut(e.target.value)}
                                className={`flex-1 px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} transition-all`}
                              />
                              <span className="text-slate-400 self-center">—</span>
                              <input
                                type="time"
                                value={nouvelleHeureFin}
                                onChange={(e) => setNouvelleHeureFin(e.target.value)}
                                className={`flex-1 px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} transition-all`}
                              />
                              <button
                                onClick={ajouterPlage}
                                disabled={ajoutPlageEnCours}
                                className={`px-4 py-2 bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white rounded-xl transition-all shadow-lg ${colors.shadowColor} disabled:opacity-50`}
                              >
                                {ajoutPlageEnCours ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaPlus className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ===== TAB 5 : EMAIL ===== */}
              {activeTab === 'email' && (
                <div className="p-6 sm:p-8">
                  <div className="mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Changer d'adresse email</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Mettez à jour votre adresse de contact principale</p>
                  </div>

                  <div className="max-w-lg">
                    <form onSubmit={handleChangeEmail} className="space-y-5">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-500/[0.06] dark:to-indigo-500/[0.06] border border-blue-200/60 dark:border-blue-500/20">
                        <p className="text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2">
                          <FaInfoCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span>Un email de vérification sera envoyé à votre nouvelle adresse pour confirmer le changement.</span>
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          Nouvelle adresse email
                        </label>
                        <input
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${colors.ring} ${colors.border} transition-all`}
                          placeholder="nouveau@email.com"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          Confirmer avec votre mot de passe
                        </label>
                        <input
                          type="password"
                          value={passwordForEmail}
                          onChange={(e) => setPasswordForEmail(e.target.value)}
                          className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 ${colors.ring} ${colors.border} transition-all`}
                          placeholder="Entrez votre mot de passe actuel"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={changingEmail}
                        className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r ${colors.gradientFrom} ${colors.gradientTo} ${colors.gradientHoverFrom} ${colors.gradientHoverTo} text-white font-semibold rounded-xl transition-all shadow-lg ${colors.shadowColor} ${colors.shadowHover} disabled:opacity-50`}
                      >
                        {changingEmail ? <><FaSpinner className="w-4 h-4 animate-spin" /> Changement en cours…</> : <><FaEnvelope className="w-4 h-4" /> Changer l'email</>}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// SOUS-COMPOSANTS RÉUTILISABLES
// ============================================================

function InfoField({ label, value, icon, multiline, badge, link }: {
  label: string
  value?: string | null
  icon?: JSX.Element
  multiline?: boolean
  badge?: boolean
  link?: boolean
}) {
  const display = value || '—'
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        {icon && <span className="text-slate-400 dark:text-slate-500">{icon}</span>}
        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{label}</p>
      </div>
      {badge ? (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
          value === 'SUPER_ADMIN'
            ? 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
            : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
        }`}>
          {display}
        </span>
      ) : link && value ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline truncate block">
          {value}
        </a>
      ) : (
        <p className={`text-sm text-slate-800 dark:text-slate-200 ${multiline ? 'whitespace-pre-wrap' : ''}`}>
          {display}
        </p>
      )}
    </div>
  )
}

function InputField({ label, name, value, onChange, placeholder, type = 'text' }: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
      />
    </div>
  )
}

function TextareaField({ label, name, value, onChange, placeholder, rows = 3 }: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
        {label}
      </label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
      />
    </div>
  )
}

function SelectField({ label, name, value, onChange, options }: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
        {label}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}