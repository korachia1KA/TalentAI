// src/pages/admin/UserProfilePage.tsx
import { useEffect, useState, useMemo, useRef, type ChangeEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useToast } from '@/context/ToastContext'
import { useAuth } from '@/context/AuthContext'
import { adminApi } from '@/api/adminApi'
import { fileApi } from '@/api/fileApi'
import { profileApi } from '@/api/profileApi'
import { entrepriseApi } from '@/api/entrepriseApi'
import { extraireMessageErreur } from '@/api/client'
import { messagingApi } from '@/api/messagingApi'
import { CVTemplate } from '@/components/profile/CVTemplate'
import { useCVExport } from '@/hooks/useCVExport'
import type { UserDTO } from '@/types/profile.types'
import type { Experience } from '@/types/experience.types'
import type { Formation } from '@/types/formation.types'
import type { Certification } from '@/types/certification.types'
import type { Langue } from '@/types/langue.types'
import type { Projet } from '@/types/projet.types'
import type { CompetenceDTO } from '@/types/competence.types'
import {
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaGlobe,
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaExclamationTriangle,
  FaInfoCircle,
  FaGraduationCap,
  FaBriefcase,
  FaBuilding,
  FaShieldAlt,
  FaUserCircle,
  FaExternalLinkAlt,
  FaImage,
  FaEdit,
  FaTrashAlt,
  FaSave,
  FaTimes,
  FaFileAlt,
  FaCrosshairs,
  FaCamera,
  FaBook,
  FaCertificate,
  FaLanguage,
  FaFilePdf as FaFilePdfIcon,
  FaProjectDiagram,
  FaCode,
  FaLightbulb,
  FaComment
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
        primaryBg: 'bg-violet-600',
        primaryBgHover: 'hover:bg-violet-700',
        textPrimary: 'text-violet-600',
        textPrimaryDark: 'dark:text-violet-400',
        textPrimary500: 'text-violet-500',
        bg50: 'bg-violet-50',
        bg50Dark: 'dark:bg-violet-500/10',
        bg100: 'bg-violet-100',
        bg100Dark: 'dark:bg-violet-900/30',
        bg200: 'bg-violet-200',
        bg200Dark: 'dark:bg-violet-700/50',
        border200: 'border-violet-200',
        border200Dark: 'dark:border-violet-800',
        border700: 'border-violet-700',
        gradient: 'from-violet-500 to-purple-600',
        gradientDark: 'dark:from-violet-700 dark:to-purple-800',
        avatarBg: '6366f1',
        shadow: 'shadow-violet-500/25',
        shadowLg: 'shadow-violet-500/20',
        shadowLgHover: 'hover:shadow-violet-500/40',
        coverGradientFrom: 'from-gray-200 via-violet-100 to-purple-100',
        coverGradientDark: 'dark:from-gray-800 dark:via-violet-900/20 dark:to-purple-900/20',
        coverFallback: 'from-violet-500 to-purple-600',
        coverFallbackDark: 'dark:from-violet-700 dark:to-purple-800',
      };
    case 'ADMINISTRATEUR':
      return {
        primaryBg: 'bg-indigo-600',
        primaryBgHover: 'hover:bg-indigo-700',
        textPrimary: 'text-indigo-600',
        textPrimaryDark: 'dark:text-indigo-400',
        textPrimary500: 'text-indigo-500',
        bg50: 'bg-indigo-50',
        bg50Dark: 'dark:bg-indigo-500/10',
        bg100: 'bg-indigo-100',
        bg100Dark: 'dark:bg-indigo-900/30',
        bg200: 'bg-indigo-200',
        bg200Dark: 'dark:bg-indigo-700/50',
        border200: 'border-indigo-200',
        border200Dark: 'dark:border-indigo-800',
        border700: 'border-indigo-700',
        gradient: 'from-indigo-500 to-blue-600',
        gradientDark: 'dark:from-indigo-700 dark:to-blue-800',
        avatarBg: '4f46e5',
        shadow: 'shadow-indigo-500/25',
        shadowLg: 'shadow-indigo-500/20',
        shadowLgHover: 'hover:shadow-indigo-500/40',
        coverGradientFrom: 'from-gray-200 via-indigo-100 to-blue-100',
        coverGradientDark: 'dark:from-gray-800 dark:via-indigo-900/20 dark:to-blue-900/20',
        coverFallback: 'from-indigo-500 to-blue-600',
        coverFallbackDark: 'dark:from-indigo-700 dark:to-blue-800',
      };
    case 'CANDIDAT':
    default:
      return {
        primaryBg: 'bg-amber-600',
        primaryBgHover: 'hover:bg-amber-700',
        textPrimary: 'text-amber-600',
        textPrimaryDark: 'dark:text-amber-400',
        textPrimary500: 'text-amber-500',
        bg50: 'bg-amber-50',
        bg50Dark: 'dark:bg-amber-500/10',
        bg100: 'bg-amber-100',
        bg100Dark: 'dark:bg-amber-900/30',
        bg200: 'bg-amber-200',
        bg200Dark: 'dark:bg-amber-700/50',
        border200: 'border-amber-200',
        border200Dark: 'dark:border-amber-800',
        border700: 'border-amber-700',
        gradient: 'from-amber-500 to-orange-600',
        gradientDark: 'dark:from-amber-700 dark:to-orange-800',
        avatarBg: 'f59e0b',
        shadow: 'shadow-amber-500/25',
        shadowLg: 'shadow-amber-500/20',
        shadowLgHover: 'hover:shadow-amber-500/40',
        coverGradientFrom: 'from-gray-200 via-amber-100 to-orange-100',
        coverGradientDark: 'dark:from-gray-800 dark:via-amber-900/20 dark:to-orange-900/20',
        coverFallback: 'from-amber-500 to-orange-600',
        coverFallbackDark: 'dark:from-amber-700 dark:to-orange-800',
      };
  }
};

// ============================================================
// TYPES
// ============================================================
type OngletProfil = 'informations' | 'experiences' | 'formations' | 'certifications' | 'langues' | 'projets' | 'competences'

export function UserProfilePage() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { notifier } = useToast()
  const { role } = useAuth()
  const { cvRef, exportCV } = useCVExport()

  // ✅ Rôle récupéré depuis localStorage
  const currentRole = getUserRole()
  const colors = getRoleColors(currentRole)

  const [user, setUser] = useState<UserDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [ongletActif, setOngletActif] = useState<OngletProfil>('informations')
  const [exporting, setExporting] = useState(false)

  // ============================================================
  // ÉTATS - PHOTOS
  // ============================================================
  const [photoProfilUrl, setPhotoProfilUrl] = useState<string | null>(null)
  const [photoCouvertureUrl, setPhotoCouvertureUrl] = useState<string | null>(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const photoCouvertureInputRef = useRef<HTMLInputElement>(null)

  // ============================================================
  // ÉTATS - ENTREPRISE (pour les recruteurs)
  // ============================================================
  const [entreprise, setEntreprise] = useState<any>(null)
  const [loadingEntreprise, setLoadingEntreprise] = useState(false)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)

  // ============================================================
  // ÉTATS - EXPÉRIENCES, FORMATIONS, CERTIFICATIONS, LANGUES, PROJETS
  // ============================================================
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loadingExperiences, setLoadingExperiences] = useState(false)
  const [formations, setFormations] = useState<Formation[]>([])
  const [loadingFormations, setLoadingFormations] = useState(false)
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [loadingCertifications, setLoadingCertifications] = useState(false)
  const [langues, setLangues] = useState<Langue[]>([])
  const [loadingLangues, setLoadingLangues] = useState(false)
  const [projets, setProjets] = useState<Projet[]>([])
  const [loadingProjets, setLoadingProjets] = useState(false)

  // ============================================================
  // ÉTATS - COMPÉTENCES
  // ============================================================
  const [competences, setCompetences] = useState<CompetenceDTO[]>([])
  const [loadingCompetences, setLoadingCompetences] = useState(false)

  const isAdmin = role === 'ADMINISTRATEUR'
  const isRecruteur = role === 'RECRUTEUR'
  const isCandidatRole = role === 'CANDIDAT'

  // ============================================================
  // CHARGEMENT DU PROFIL
  // ============================================================
  useEffect(() => {
    const loadProfile = async () => {
      if (!userId) {
        setErreur('ID utilisateur manquant')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setErreur(null)

        const data = await adminApi.getUserById(userId)
        setUser(data)

        // Charger les photos
        if (data.photoProfilFileId) {
          try {
            const url = await fileApi.getFileHttpUrl(data.photoProfilFileId)
            setPhotoProfilUrl(url)
          } catch (error) {
            console.error('Erreur chargement photo profil:', error)
            setPhotoProfilUrl(null)
          }
        } else {
          setPhotoProfilUrl(null)
        }

        if (data.photoCouvertureFileId) {
          try {
            const url = await fileApi.getFileHttpUrl(data.photoCouvertureFileId)
            setPhotoCouvertureUrl(url)
          } catch (error) {
            console.error('Erreur chargement photo couverture:', error)
            setPhotoCouvertureUrl(null)
          }
        } else {
          setPhotoCouvertureUrl(null)
        }

        // Charger l'entreprise si recruteur
        if (data.role === 'RECRUTEUR') {
          await loadEntreprise(data.id)
        }

        await loadUserData(userId)
      } catch (error) {
        console.error('❌ Erreur chargement profil:', error)
        setErreur(extraireMessageErreur(error))
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [userId])

  // ============================================================
  // CHARGEMENT DE L'ENTREPRISE (pour les recruteurs)
  // ============================================================
  const loadEntreprise = async (recruteurId: string) => {
    try {
      setLoadingEntreprise(true)
      const data = await entrepriseApi.getByRecruteurId(recruteurId)
      setEntreprise(data)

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

  // ============================================================
  // CHARGEMENT DES DONNÉES
  // ============================================================
  const loadUserData = async (id: string) => {
    // Charger les expériences
    try {
      setLoadingExperiences(true)
      const experiencesData = await profileApi.getExperiencesByUserId(id)
      setExperiences(Array.isArray(experiencesData) ? experiencesData : [])
    } catch (error) {
      console.error('Erreur chargement expériences:', error)
      setExperiences([])
      if (error instanceof Error && !error.message.includes('404')) {
        notifier('erreur', 'Impossible de charger les expériences')
      }
    } finally {
      setLoadingExperiences(false)
    }

    // Charger les formations
    try {
      setLoadingFormations(true)
      const formationsData = await profileApi.getFormationsByUserId(id)
      setFormations(Array.isArray(formationsData) ? formationsData : [])
    } catch (error) {
      console.error('Erreur chargement formations:', error)
      setFormations([])
      if (error instanceof Error && !error.message.includes('404')) {
        notifier('erreur', 'Impossible de charger les formations')
      }
    } finally {
      setLoadingFormations(false)
    }

    // Charger les certifications
    try {
      setLoadingCertifications(true)
      const certificationsData = await profileApi.getCertificationsByUserId(id)
      setCertifications(Array.isArray(certificationsData) ? certificationsData : [])
    } catch (error) {
      console.error('Erreur chargement certifications:', error)
      setCertifications([])
      if (error instanceof Error && !error.message.includes('404')) {
        notifier('erreur', 'Impossible de charger les certifications')
      }
    } finally {
      setLoadingCertifications(false)
    }

    // Charger les langues
    try {
      setLoadingLangues(true)
      const languesData = await profileApi.getLanguesByUserId(id)
      setLangues(Array.isArray(languesData) ? languesData : [])
    } catch (error) {
      console.error('Erreur chargement langues:', error)
      setLangues([])
      if (error instanceof Error && !error.message.includes('404')) {
        notifier('erreur', 'Impossible de charger les langues')
      }
    } finally {
      setLoadingLangues(false)
    }

    // Charger les projets
    try {
      setLoadingProjets(true)
      const projetsData = await profileApi.getProjetsByUserId(id)
      setProjets(Array.isArray(projetsData) ? projetsData : [])
    } catch (error) {
      console.error('Erreur chargement projets:', error)
      setProjets([])
      if (error instanceof Error && !error.message.includes('404')) {
        notifier('erreur', 'Impossible de charger les projets')
      }
    } finally {
      setLoadingProjets(false)
    }

    // Charger les compétences
    try {
      setLoadingCompetences(true)
      const competencesData = await profileApi.getCompetencesByUserId(id)
      setCompetences(Array.isArray(competencesData) ? competencesData : [])
    } catch (error) {
      console.error('Erreur chargement compétences:', error)
      setCompetences([])
      if (error instanceof Error && !error.message.includes('404')) {
        notifier('erreur', 'Impossible de charger les compétences')
      }
    } finally {
      setLoadingCompetences(false)
    }
  }

  // ============================================================
  // AVATAR
  // ============================================================
  const avatarUrl = useMemo(() => {
    if (photoProfilUrl && !photoProfilUrl.includes('ui-avatars.com')) {
      return photoProfilUrl
    }
    const name = `${user?.prenom || 'U'} ${user?.nom || 'Utilisateur'}`
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${colors.avatarBg}&color=fff&size=128&bold=true&rounded=true`
  }, [photoProfilUrl, user?.prenom, user?.nom, colors.avatarBg])

  // ============================================================
  // EXPORT CV
  // ============================================================
  const handleExportCV = async () => {
    if (!user) {
      notifier('erreur', 'Profil non disponible')
      return
    }

    setExporting(true)
    try {
      const filename = `CV_${user.prenom}_${user.nom}.pdf`
      const success = await exportCV(filename)

      if (success) {
        notifier('succes', '✅ CV exporté avec succès !')
      } else {
        notifier('erreur', '❌ Erreur lors de l\'export. Veuillez réessayer.')
      }
    } catch (error) {
      console.error('Erreur export CV:', error)
      notifier('erreur', '❌ Une erreur est survenue lors de l\'export')
    } finally {
      setExporting(false)
    }
  }

  // ============================================================
  // ✅ NAVIGATION VERS LA MESSAGERIE (POUR TOUS LES RÔLES)
  // ============================================================
  const goToMessaging = async (targetUserId: string) => {
    if (!targetUserId) {
      notifier('erreur', 'ID de l\'utilisateur manquant')
      return
    }

    try {
      const userStr = localStorage.getItem('talentai_user')
      const userData = userStr ? JSON.parse(userStr) : null
      const currentUserId = userData?.userId

      if (!currentUserId) {
        notifier('erreur', 'Vous devez être connecté')
        return
      }

      if (currentUserId === targetUserId) {
        notifier('info', 'Vous ne pouvez pas vous envoyer un message à vous-même')
        return
      }

      const conversations = await messagingApi.getConversations(currentUserId)

      const existingConversation = conversations.find(c =>
          !c.isGroup &&
          c.participants.some(p => p.userId === targetUserId && p.isActive !== false)
      )

      if (existingConversation) {
        navigate('/messages', {
          state: {
            conversationId: existingConversation.id,
            userId: targetUserId,
            userName: user?.prenom + ' ' + user?.nom || 'Utilisateur'
          }
        })
        notifier('succes', 'Conversation ouverte')
        return
      }

      const newConversation = await messagingApi.createDirectConversation(currentUserId, targetUserId)

      navigate('/messages', {
        state: {
          conversationId: newConversation.id,
          userId: targetUserId,
          userName: user?.prenom + ' ' + user?.nom || 'Utilisateur'
        }
      })

      notifier('succes', 'Conversation ouverte')

    } catch (error) {
      console.error('❌ Erreur lors de l\'ouverture de la messagerie:', error)
      notifier('erreur', 'Erreur lors de l\'ouverture de la messagerie')
      navigate('/messages')
    }
  }

  // ============================================================
  // GESTION PHOTO DE COUVERTURE
  // ============================================================
  const handleCoverButtonClick = () => {
    if (photoCouvertureInputRef.current) {
      photoCouvertureInputRef.current.click()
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
      const updatedUser = await profileApi.updateCoverPhoto(file)
      setUser(updatedUser)

      if (updatedUser.photoCouvertureFileId) {
        const url = await fileApi.getFileHttpUrl(updatedUser.photoCouvertureFileId)
        setPhotoCouvertureUrl(url)
      }

      notifier('succes', 'Photo de couverture mise à jour avec succès')
    } catch (error: any) {
      console.error('Erreur upload photo couverture:', error)
      notifier('erreur', error.response?.data?.message || "Erreur lors de l'upload")
    } finally {
      setUploadingCover(false)
      if (photoCouvertureInputRef.current) {
        photoCouvertureInputRef.current.value = ''
      }
    }
  }

  // ============================================================
  // RENDU
  // ============================================================
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <FaSpinner className={`w-10 h-10 animate-spin ${colors.textPrimary500}`} />
            <p className="text-gray-500 dark:text-gray-400">Chargement du profil...</p>
          </div>
        </div>
    )
  }

  if (erreur || !user) {
    return (
        <div className="flex items-center justify-center min-h-[60vh] px-4">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <FaExclamationTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Profil introuvable
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{erreur || 'Impossible de charger le profil'}</p>
            <button
                onClick={() => navigate(isAdmin ? '/admin/users' : '/candidatures-recues')}
                className={`px-6 py-2.5 ${colors.primaryBg} ${colors.primaryBgHover} text-white font-medium rounded-xl transition-colors`}
            >
              Retour
            </button>
          </div>
        </div>
    )
  }

  const isCandidat = user.role === 'CANDIDAT'
  const isRecruteurUser = user.role === 'RECRUTEUR'
  const isAdminUser = user.role === 'ADMINISTRATEUR'

  // ============================================================
  // STYLES DES CARTES
  // ============================================================
  const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
      <div className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 ${className}`}>
        {children}
      </div>
  )

  const CardHeader = ({ children }: { children: React.ReactNode }) => (
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
        {children}
      </div>
  )

  const CardBody = ({ children }: { children: React.ReactNode }) => (
      <div className="p-6">{children}</div>
  )

  const Badge = ({ children, variant = 'primary' }: { children: React.ReactNode; variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' }) => {
    const variants = {
      primary: `${colors.bg50} ${colors.textPrimary} ${colors.bg50Dark} ${colors.textPrimaryDark}`,
      success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
      warning: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
      danger: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
      info: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400'
    }
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
        {children}
      </span>
    )
  }

  const InfoItem = ({ icon, label, value, action }: { icon: React.ReactNode; label: string; value: React.ReactNode; action?: React.ReactNode }) => (
      <div className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 dark:text-gray-500 flex-shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider block">{label}</span>
            <div className="text-sm text-gray-800 dark:text-gray-200 truncate">{value}</div>
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
  )

  // ============================================================
  // STYLES DES ONGLETS
  // ============================================================
  const OngletButton = ({ id, label, icon, count }: { id: OngletProfil; label: string; icon: React.ReactNode; count?: number }) => (
      <button
          onClick={() => setOngletActif(id)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              ongletActif === id
                  ? `${colors.primaryBg} text-white shadow-lg ${colors.shadow}`
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
      >
        {icon}
        {label}
        {count !== undefined && count > 0 && (
            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                ongletActif === id
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
            }`}>
          {count}
        </span>
        )}
      </button>
  )

  return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

          {/* HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <button
                  onClick={() => navigate(isAdmin ? '/admin/users' : '/candidatures-recues')}
                  className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <FaArrowLeft className="w-4 h-4" />
                {isAdmin ? 'Retour à la gestion des utilisateurs' : 'Retour aux candidatures'}
              </button>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {isCandidat ? 'Candidat' : isRecruteurUser ? 'Recruteur' : 'Administrateur'} · ID: {user.id.slice(0, 8)}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                  onClick={handleExportCV}
                  disabled={exporting}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-red-500/20 hover:shadow-red-500/40 disabled:opacity-50"
              >
                {exporting ? (
                    <FaSpinner className="w-4 h-4 animate-spin" />
                ) : (
                    <FaFilePdfIcon className="w-4 h-4" />
                )}
                {exporting ? 'Génération...' : 'Exporter en PDF'}
              </button>

              <button
                  onClick={() => goToMessaging(user.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40"
              >
                <FaComment className="w-4 h-4" />
                Messagerie
              </button>

              <Badge variant={user.estActif ? 'success' : 'danger'}>
                {user.estActif ? (
                    <FaCheckCircle className="w-3 h-3" />
                ) : (
                    <FaTimesCircle className="w-3 h-3" />
                )}
                {user.estActif ? 'Compte actif' : 'Compte inactif'}
              </Badge>
              <Badge variant={isAdminUser ? 'danger' : isRecruteurUser ? 'info' : 'primary'}>
                {isCandidat && <FaUser className="w-3 h-3 mr-1" />}
                {isRecruteurUser && <FaBriefcase className="w-3 h-3 mr-1" />}
                {isAdminUser && <FaShieldAlt className="w-3 h-3 mr-1" />}
                {user.role}
              </Badge>
            </div>
          </div>

          {/* ============================================================
            BANNIÈRE AVEC PHOTO DE COUVERTURE
            ============================================================ */}
          <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-r ${colors.coverGradientFrom} ${colors.coverGradientDark} h-48 sm:h-56 md:h-64 group`}>
            {photoCouvertureUrl ? (
                <img
                    src={photoCouvertureUrl}
                    alt="Photo de couverture"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={() => setPhotoCouvertureUrl(null)}
                />
            ) : (
                <div className={`w-full h-full flex items-center justify-center bg-gradient-to-r ${colors.coverFallback} ${colors.coverFallbackDark}`}>
                  <div className="text-center text-white">
                    <FaImage className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 opacity-60" />
                    <span className="text-base sm:text-lg font-light opacity-80">
                  {user.prenom} {user.nom}
                </span>
                  </div>
                </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />

            {/* Bouton changer photo de couverture (admin uniquement) */}
            {isAdmin && (
                <div className="absolute bottom-4 right-4 z-30 flex gap-2">
                  <button
                      onClick={handleCoverButtonClick}
                      disabled={uploadingCover}
                      className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 flex items-center justify-center"
                      title="Changer la photo de couverture"
                      type="button"
                  >
                    {uploadingCover ? (
                        <FaSpinner className="w-4 h-4 animate-spin" />
                    ) : (
                        <FaCamera className="w-4 h-4" />
                    )}
                  </button>
                  <input
                      ref={photoCouvertureInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoCouvertureUpload}
                      className="hidden"
                      id="cover-photo-input"
                  />
                </div>
            )}
          </div>

          {/* ============================================================
            SECTION ENTREPRISE (pour recruteurs) - sous la couverture à droite
            ============================================================ */}
          {isRecruteurUser && (
            <div className="absolute right-22 bottom-58 z-20">
              <div className="flex items-center gap-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                {/* LOGO */}
                <div className="flex-shrink-0">
                  {loadingEntreprise ? (
                    <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 animate-pulse" />
                  ) : (
                    <div className="w-8 h-8 rounded-lg overflow-hidden bg-white dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt={entreprise?.nom || 'Logo entreprise'}
                          className="w-full h-full object-contain p-0.5"
                          onError={() => setLogoUrl(null)}
                        />
                      ) : (
                        <FaBuilding className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      )}
                    </div>
                  )}
                </div>

                {/* INFOS */}
                <div className="min-w-0 max-w-[120px]">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {loadingEntreprise ? (
                      <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                    ) : (
                      entreprise?.nom || 'Mon entreprise'
                    )}
                  </h4>
                  {!loadingEntreprise && entreprise?.siteWeb && (
                    <a
                      href={entreprise.siteWeb}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-[10px] ${colors.textPrimary} ${colors.textPrimaryDark} hover:underline flex items-center gap-0.5 truncate`}
                    >
                      <FaExternalLinkAlt className="w-2.5 h-2.5 flex-shrink-0" />
                      <span className="truncate">{entreprise.siteWeb.replace(/^https?:\/\//, '')}</span>
                    </a>
                  )}
                  {!loadingEntreprise && !entreprise?.siteWeb && entreprise?.secteurActivite && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {entreprise.secteurActivite}
                    </p>
                  )}
                </div>

                {/* BADGE */}
                {!loadingEntreprise && entreprise?.id && (
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-medium border ${
                      entreprise.verifiee
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                    }`}>
                      <FaCheckCircle className="w-2 h-2" />
                      {entreprise.verifiee ? 'Vérifiée' : 'En attente'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================
            PHOTO DE PROFIL
            ============================================================ */}
          <div className="flex flex-col pt-6 sm:flex-row items-start sm:items-end gap-4 -mt-14 sm:-mt-16 mb-6 relative z-10 px-4">
            <div className="relative group">
              <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full ring-4 ring-white dark:ring-gray-900 overflow-hidden bg-gradient-to-br ${colors.gradient} shadow-xl transition-transform duration-300 group-hover:scale-105`}>
                <img
                    src={avatarUrl}
                    alt={`${user.prenom} ${user.nom}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const name = `${user.prenom} ${user.nom}`
                      ;(e.target as HTMLImageElement).src =
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${colors.avatarBg}&color=fff&size=128&bold=true&rounded=true`
                    }}
                />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-gray-900" />
            </div>

            <div className="flex-1 pt-6 sm:pt-0">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                {user.prenom} {user.nom}
                {user.estActif && <FaCheckCircle className="w-4 h-4 text-emerald-500" />}
              </h2>
              {isRecruteurUser && user.poste && (
                  <p className={`text-sm ${colors.textPrimary} ${colors.textPrimaryDark} font-medium flex items-center gap-1.5`}>
                    <FaBriefcase className="w-3.5 h-3.5" />
                    {user.poste}
                  </p>
              )}
              {isRecruteurUser && user.entrepriseNom && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1.5">
                    <FaBuilding className="w-3.5 h-3.5" />
                    {user.entrepriseNom}
                  </p>
              )}
              <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <FaEnvelope className="w-3.5 h-3.5" />
                {user.email}
              </p>
            </div>
          </div>

          {/* ============================================================
            ONGLETS DE NAVIGATION
            ============================================================ */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700 pb-3">
            <OngletButton id="informations" label="Informations" icon={<FaUser className="w-4 h-4" />} />
            <OngletButton id="experiences" label="Expériences" icon={<FaBriefcase className="w-4 h-4" />} count={experiences.length} />
            <OngletButton id="formations" label="Formations" icon={<FaBook className="w-4 h-4" />} count={formations.length} />
            <OngletButton id="certifications" label="Certifications" icon={<FaCertificate className="w-4 h-4" />} count={certifications.length} />
            <OngletButton id="langues" label="Langues" icon={<FaLanguage className="w-4 h-4" />} count={langues.length} />
            <OngletButton id="projets" label="Projets" icon={<FaProjectDiagram className="w-4 h-4" />} count={projets.length} />
            <OngletButton id="competences" label="Compétences" icon={<FaCode className="w-4 h-4" />} count={competences.length} />
          </div>

          {/* ============================================================
            ONGLET INFORMATIONS
            ============================================================ */}
          {ongletActif === 'informations' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${colors.bg50} ${colors.bg50Dark} flex items-center justify-center ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                      <FaUser className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Informations personnelles</h3>
                  </div>
                </CardHeader>

                <CardBody>
                  <div className="space-y-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                      <InfoItem
                          icon={<FaUser className="w-4 h-4" />}
                          label="Prénom"
                          value={user.prenom || '—'}
                      />
                      <InfoItem
                          icon={<FaUser className="w-4 h-4" />}
                          label="Nom"
                          value={user.nom || '—'}
                      />
                      <InfoItem
                          icon={<FaEnvelope className="w-4 h-4" />}
                          label="Email"
                          value={
                            <span className="flex items-center gap-2">
                        {user.email || '—'}
                              <span className={`text-xs ${colors.textPrimary500} ${colors.bg50} ${colors.bg50Dark} px-2 py-0.5 rounded-full`}>
                          {user.estActif ? '✅ Vérifié' : '⚠️ Non vérifié'}
                        </span>
                      </span>
                          }
                      />
                      <InfoItem
                          icon={<FaPhone className="w-4 h-4" />}
                          label="Téléphone"
                          value={user.telephone || <span className="text-gray-400 dark:text-gray-500 italic">Non renseigné</span>}
                      />
                      <InfoItem
                          icon={<FaMapMarkerAlt className="w-4 h-4" />}
                          label="Localisation"
                          value={user.localisation || <span className="text-gray-400 dark:text-gray-500 italic">Non renseignée</span>}
                      />
                      <InfoItem
                          icon={<FaGlobe className="w-4 h-4" />}
                          label="Site web"
                          value={
                            user.website ? (
                                <a href={user.website} target="_blank" rel="noopener noreferrer" className={`${colors.textPrimary} ${colors.primaryBgHover} ${colors.textPrimaryDark} hover:underline flex items-center gap-1`}>
                                  {user.website.replace(/^https?:\/\//, '')}
                                  <FaExternalLinkAlt className="w-3 h-3" />
                                </a>
                            ) : (
                                <span className="text-gray-400 dark:text-gray-500 italic">Non renseigné</span>
                            )
                          }
                      />
                    </div>
                    <InfoItem
                        icon={<FaFileAlt className="w-4 h-4" />}
                        label="Bio"
                        value={user.bio || <span className="text-gray-400 dark:text-gray-500 italic">Aucune bio renseignée</span>}
                    />
                    <InfoItem
                        icon={<FaClock className="w-4 h-4" />}
                        label="Membre depuis"
                        value={
                          user.dateInscription ? new Date(user.dateInscription).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          }) : '—'
                        }
                    />
                    {user.dateDerniereConnexion && (
                        <InfoItem
                            icon={<FaClock className="w-4 h-4" />}
                            label="Dernière connexion"
                            value={new Date(user.dateDerniereConnexion).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                        />
                    )}

                    {/* Section CANDIDAT */}
                    {isCandidat && (
                        <>
                          <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3">
                              <FaGraduationCap className={`w-4 h-4 ${colors.textPrimary500}`} />
                              Informations professionnelles
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                            <InfoItem
                                icon={<FaGraduationCap className="w-4 h-4" />}
                                label="Niveau d'étude"
                                value={user.niveauEtude || <span className="text-gray-400 dark:text-gray-500 italic">Non renseigné</span>}
                            />
                            <InfoItem
                                icon={<FaBriefcase className="w-4 h-4" />}
                                label="Niveau d'expérience"
                                value={user.niveauExperience || <span className="text-gray-400 dark:text-gray-500 italic">Non renseigné</span>}
                            />
                          </div>
                          <InfoItem
                              icon={<FaCrosshairs className="w-4 h-4" />}
                              label="Compétences"
                              value={
                                user.competences ? (
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                      {user.competences.split(',').map((skill, index) => (
                                          <span key={index} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg50} ${colors.textPrimary} ${colors.bg50Dark} ${colors.textPrimaryDark}`}>
                                {skill.trim()}
                              </span>
                                      ))}
                                    </div>
                                ) : (
                                    <span className="text-gray-400 dark:text-gray-500 italic">Aucune compétence renseignée</span>
                                )
                              }
                          />
                        </>
                    )}

                    {/* Section RECRUTEUR */}
                    {isRecruteurUser && (
                        <>
                          <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3">
                              <FaBuilding className="w-4 h-4 text-purple-500" />
                              Informations professionnelles
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                            <InfoItem
                                icon={<FaBriefcase className="w-4 h-4" />}
                                label="Poste"
                                value={user.poste || <span className="text-gray-400 dark:text-gray-500 italic">Non renseigné</span>}
                            />
                            <InfoItem
                                icon={<FaBuilding className="w-4 h-4" />}
                                label="Entreprise"
                                value={user.entrepriseNom || <span className="text-gray-400 dark:text-gray-500 italic">Non renseignée</span>}
                            />
                          </div>
                          <InfoItem
                              icon={<FaFileAlt className="w-4 h-4" />}
                              label="Description de l'entreprise"
                              value={user.entrepriseDescription || <span className="text-gray-400 dark:text-gray-500 italic">Aucune description renseignée</span>}
                          />
                        </>
                    )}

                    {/* Section ADMINISTRATEUR */}
                    {isAdminUser && (
                        <>
                          <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3">
                              <FaShieldAlt className="w-4 h-4 text-red-500" />
                              Informations administratives
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                            <InfoItem
                                icon={<FaShieldAlt className="w-4 h-4" />}
                                label="Niveau d'accès"
                                value={
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                      user.niveauAcces === 'SUPER_ADMIN'
                                          ? 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                                          : `${colors.bg50} ${colors.textPrimary} ${colors.bg50Dark} ${colors.textPrimaryDark}`
                                  }`}>
                            {user.niveauAcces || 'REGULAR'}
                          </span>
                                }
                            />
                            <InfoItem
                                icon={<FaBuilding className="w-4 h-4" />}
                                label="Département"
                                value={user.departement || <span className="text-gray-400 dark:text-gray-500 italic">Non renseigné</span>}
                            />
                          </div>
                        </>
                    )}
                  </div>
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            ONGLET EXPÉRIENCES
            ============================================================ */}
          {ongletActif === 'experiences' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${colors.bg50} ${colors.bg50Dark} flex items-center justify-center ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                      <FaBriefcase className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Expériences professionnelles</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{experiences.length} expérience{experiences.length > 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardBody>
                  {loadingExperiences ? (
                      <div className="flex items-center justify-center py-8">
                        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Chargement...</span>
                      </div>
                  ) : experiences.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                          <FaBriefcase className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Aucune expérience renseignée</p>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        {experiences.map((exp) => (
                            <div key={exp.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">{exp.titre}</h4>
                                    {exp.enCours && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                En cours
                              </span>
                                    )}
                                  </div>
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{exp.entreprise}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    {exp.dateDebut ? new Date(exp.dateDebut).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : ''}
                                    {' — '}
                                    {exp.enCours ? 'Présent' : (exp.dateFin ? new Date(exp.dateFin).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : '')}
                                  </p>
                                  {exp.description && (
                                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">{exp.description}</p>
                                  )}
                                  {exp.competencesAcquises && (
                                      <div className="flex flex-wrap gap-1.5 mt-2">
                                        {exp.competencesAcquises.split(',').map((skill, i) => (
                                            <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                  {skill.trim()}
                                </span>
                                        ))}
                                      </div>
                                  )}
                                </div>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            ONGLET FORMATIONS
            ============================================================ */}
          {ongletActif === 'formations' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <FaBook className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Formations et diplômes</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{formations.length} formation{formations.length > 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardBody>
                  {loadingFormations ? (
                      <div className="flex items-center justify-center py-8">
                        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Chargement...</span>
                      </div>
                  ) : formations.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                          <FaBook className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Aucune formation renseignée</p>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        {formations.map((formation) => (
                            <div key={formation.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">{formation.diplome}</h4>
                                    {formation.enCours && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                En cours
                              </span>
                                    )}
                                  </div>
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{formation.etablissement}</p>
                                  {formation.domaine && (
                                      <p className="text-xs text-gray-500 dark:text-gray-400">{formation.domaine}</p>
                                  )}
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    {formation.dateDebut ? new Date(formation.dateDebut).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : ''}
                                    {' — '}
                                    {formation.enCours ? 'Présent' : (formation.dateFin ? new Date(formation.dateFin).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : '')}
                                  </p>
                                  {formation.description && (
                                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">{formation.description}</p>
                                  )}
                                  {formation.moyenne && (
                                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">📊 Moyenne: {formation.moyenne}/20</p>
                                  )}
                                </div>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            ONGLET CERTIFICATIONS
            ============================================================ */}
          {ongletActif === 'certifications' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${colors.bg50} ${colors.bg50Dark} flex items-center justify-center ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                      <FaCertificate className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Certifications</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{certifications.length} certification{certifications.length > 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardBody>
                  {loadingCertifications ? (
                      <div className="flex items-center justify-center py-8">
                        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Chargement...</span>
                      </div>
                  ) : certifications.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                          <FaCertificate className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Aucune certification renseignée</p>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        {certifications.map((cert) => (
                            <div key={cert.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="text-base font-semibold text-gray-900 dark:text-white">{cert.nom}</h4>
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{cert.organisme}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    Obtenue le {cert.dateObtention ? new Date(cert.dateObtention).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                                  </p>
                                  {cert.urlCredential && (
                                      <a href={cert.urlCredential} target="_blank" rel="noopener noreferrer" className={`text-xs ${colors.textPrimary} ${colors.primaryBgHover} ${colors.textPrimaryDark} hover:underline flex items-center gap-1 mt-1`}>
                                        <FaExternalLinkAlt className="w-3 h-3" />
                                        Vérifier la certification
                                      </a>
                                  )}
                                </div>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            ONGLET LANGUES
            ============================================================ */}
          {ongletActif === 'langues' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-500/10 flex items-center justify-center text-green-600 dark:text-green-400">
                      <FaLanguage className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Langues</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{langues.length} langue{langues.length > 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardBody>
                  {loadingLangues ? (
                      <div className="flex items-center justify-center py-8">
                        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Chargement...</span>
                      </div>
                  ) : langues.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                          <FaLanguage className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Aucune langue renseignée</p>
                      </div>
                  ) : (
                      <div className="flex flex-wrap gap-3">
                        {langues.map((langue) => (
                            <div key={langue.id} className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                              <div className="flex-1">
                                <span className="font-medium text-gray-900 dark:text-white">{langue.nom}</span>
                                <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                                    langue.niveau === 'NATIF' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                        langue.niveau === 'COURANT' ? `${colors.bg100} ${colors.textPrimary} ${colors.bg100Dark} ${colors.textPrimaryDark}` :
                                            'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                }`}>
                          {langue.niveau}
                        </span>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            ONGLET PROJETS
            ============================================================ */}
          {ongletActif === 'projets' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <FaProjectDiagram className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Projets</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{projets.length} projet{projets.length > 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardBody>
                  {loadingProjets ? (
                      <div className="flex items-center justify-center py-8">
                        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Chargement...</span>
                      </div>
                  ) : projets.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                          <FaProjectDiagram className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Aucun projet renseigné</p>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        {projets.map((projet) => (
                            <div key={projet.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">{projet.titre}</h4>
                                    {projet.statut && (
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                                            projet.statut === 'TERMINE' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                projet.statut === 'EN_COURS' ? `${colors.bg100} ${colors.textPrimary} ${colors.bg100Dark} ${colors.textPrimaryDark}` :
                                                    'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                        }`}>
                                {projet.statut}
                              </span>
                                    )}
                                  </div>
                                  {projet.role && (
                                      <p className="text-sm text-gray-600 dark:text-gray-400">{projet.role}</p>
                                  )}
                                  {projet.description && (
                                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">{projet.description}</p>
                                  )}
                                  {projet.technologies && (
                                      <div className="flex flex-wrap gap-1.5 mt-2">
                                        {projet.technologies.split(',').map((tech, i) => (
                                            <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
                                  {tech.trim()}
                                </span>
                                        ))}
                                      </div>
                                  )}
                                  {(projet.urlProjet || projet.urlRepo) && (
                                      <div className="flex gap-3 mt-2">
                                        {projet.urlProjet && (
                                            <a href={projet.urlProjet} target="_blank" rel="noopener noreferrer" className={`text-xs ${colors.textPrimary} ${colors.primaryBgHover} ${colors.textPrimaryDark} hover:underline flex items-center gap-1`}>
                                              <FaExternalLinkAlt className="w-3 h-3" />
                                              Voir le projet
                                            </a>
                                        )}
                                        {projet.urlRepo && (
                                            <a href={projet.urlRepo} target="_blank" rel="noopener noreferrer" className={`text-xs ${colors.textPrimary} ${colors.primaryBgHover} ${colors.textPrimaryDark} hover:underline flex items-center gap-1`}>
                                              <FaExternalLinkAlt className="w-3 h-3" />
                                              Code source
                                            </a>
                                        )}
                                      </div>
                                  )}
                                </div>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            ONGLET COMPÉTENCES
            ============================================================ */}
          {ongletActif === 'competences' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                      <FaCode className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Compétences</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{competences.length} compétence{competences.length > 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardBody>
                  {loadingCompetences ? (
                      <div className="flex items-center justify-center py-8">
                        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Chargement...</span>
                      </div>
                  ) : competences.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                          <FaCode className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Aucune compétence renseignée</p>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        {/* Compétences techniques */}
                        {competences.filter(c => c.estCompetenceTechnique).length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3">
                                <FaCode className={`w-4 h-4 ${colors.textPrimary500}`} />
                                Compétences techniques
                                <span className="text-xs text-gray-400 dark:text-gray-500">
                          ({competences.filter(c => c.estCompetenceTechnique).length})
                        </span>
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {competences
                                    .filter(c => c.estCompetenceTechnique)
                                    .map((competence) => (
                                        <div
                                            key={competence.id}
                                            className={`group relative px-4 py-2.5 bg-gradient-to-r ${colors.bg50} ${colors.bg100} dark:from-gray-800 dark:to-gray-700 border ${colors.border200} ${colors.border200Dark} rounded-xl hover:shadow-md transition-all duration-300`}
                                        >
                                          <div className="flex items-center gap-2">
                                <span className={`text-sm font-medium ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                                  {competence.nom}
                                </span>
                                            {competence.categorie && (
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full ${colors.bg200} ${colors.bg200Dark} ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                                    {competence.categorie}
                                  </span>
                                            )}
                                            {competence.validee && (
                                                <FaCheckCircle className="w-3.5 h-3.5 text-emerald-500" title="Validée" />
                                            )}
                                          </div>
                                          {competence.description && (
                                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap max-w-xs z-10">
                                                {competence.description}
                                              </div>
                                          )}
                                        </div>
                                    ))}
                              </div>
                            </div>
                        )}

                        {/* Compétences non techniques */}
                        {competences.filter(c => !c.estCompetenceTechnique).length > 0 && (
                            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3">
                                <FaLightbulb className={`w-4 h-4 ${colors.textPrimary500}`} />
                                Compétences non techniques
                                <span className="text-xs text-gray-400 dark:text-gray-500">
                          ({competences.filter(c => !c.estCompetenceTechnique).length})
                        </span>
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {competences
                                    .filter(c => !c.estCompetenceTechnique)
                                    .map((competence) => (
                                        <div
                                            key={competence.id}
                                            className={`group relative px-4 py-2.5 bg-gradient-to-r ${colors.bg50} ${colors.bg100} dark:from-gray-800 dark:to-gray-700 border ${colors.border200} ${colors.border200Dark} rounded-xl hover:shadow-md transition-all duration-300`}
                                        >
                                          <div className="flex items-center gap-2">
                                <span className={`text-sm font-medium ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                                  {competence.nom}
                                </span>
                                            {competence.categorie && (
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full ${colors.bg200} ${colors.bg200Dark} ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                                    {competence.categorie}
                                  </span>
                                            )}
                                            {competence.validee && (
                                                <FaCheckCircle className="w-3.5 h-3.5 text-emerald-500" title="Validée" />
                                            )}
                                          </div>
                                          {competence.description && (
                                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap max-w-xs z-10">
                                                {competence.description}
                                              </div>
                                          )}
                                        </div>
                                    ))}
                              </div>
                            </div>
                        )}

                        {/* Statistiques */}
                        <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                              <p className={`text-2xl font-bold ${colors.textPrimary} ${colors.textPrimaryDark}`}>{competences.length}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                              <p className={`text-2xl font-bold ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                                {competences.filter(c => c.estCompetenceTechnique).length}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Techniques</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                              <p className={`text-2xl font-bold ${colors.textPrimary} ${colors.textPrimaryDark}`}>
                                {competences.filter(c => !c.estCompetenceTechnique).length}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Non techniques</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                {competences.filter(c => c.validee).length}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Validées</p>
                            </div>
                          </div>
                        </div>
                      </div>
                  )}
                </CardBody>
              </Card>
          )}

          {/* ============================================================
            TEMPLATE CV CACHÉ
            ============================================================ */}
          <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
            <CVTemplate
                ref={cvRef}
                user={user}
                experiences={experiences}
                formations={formations}
                certifications={certifications}
                langues={langues}
                projets={projets}
                competences={competences}
                photoUrl={photoProfilUrl}
            />
          </div>
        </div>
      </div>
  )
}