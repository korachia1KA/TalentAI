// src/pages/NotificationsPage.tsx
import { useEffect, useState } from 'react'
import { notificationApi } from '@/api/notificationApi'
import { adminApi } from '@/api/adminApi'
import { fileApi } from '@/api/fileApi'
import { offreApi } from '@/api/offreApi'
import { entrepriseApi } from '@/api/entrepriseApi'
import { extraireMessageErreur } from '@/api/client'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import type { NotificationDTO } from '@/types/notification.types'
import {
  FaEnvelope,
  FaCheckCircle,
  FaCalendarAlt,
  FaClock,
  FaFilter,
  FaSearch,
  FaChevronDown,
  FaChevronUp,
  FaExclamationTriangle,
  FaSpinner,
  FaInbox,
  FaPaperPlane,
  FaUserPlus,
  FaFileAlt,
  FaBriefcase,
  FaChartLine,
  FaShieldAlt,
  FaBuilding,
  FaThumbsUp,
  FaThumbsDown,
  FaEye,
  FaEyeSlash,
  FaUsers
} from 'react-icons/fa'

// ============================================================
// TYPES
// ============================================================
type FiltreStatut = 'TOUS' | 'EN_ATTENTE' | 'ENVOYEE' | 'ECHOUEE'
type FiltreType = 'TOUS' | 'CONFIRMATION_CANDIDATURE' | 'CHANGEMENT_STATUT_CANDIDATURE' | 'RESULTAT_ANALYSE_IA_DISPONIBLE' | 'CONFIRMATION_INSCRIPTION' | 'VERIFICATION_EMAIL' | 'RESET_MOT_DE_PASSE' | 'NOUVELLE_CANDIDATURE_RECRUTEUR' | 'NOUVEAU_RECRUTEUR' | 'MESSAGE_RECU' | 'RAPPEL_ENTRETIEN'

interface NotificationAvecAction extends NotificationDTO {
  actions?: NotificationAction[]
  donnees?: NotificationData
  createur?: CreateurInfo
  offreDetails?: OffreDetails
  isLoadingCreateur?: boolean
  isLoadingOffre?: boolean
}

interface NotificationData {
  candidatureId?: string
  recruteurId?: string
  candidatId?: string
  offreId?: string
  offreTitre?: string
  ancienStatut?: string
  nouveauStatut?: string
  score?: string
  niveau?: string
  nomRecruteur?: string
  emailRecruteur?: string
  entreprise?: string
  prenomCandidat?: string
  nomCandidat?: string
  message?: string
  poste?: string
}

interface CreateurInfo {
  id: string
  nom: string
  prenom: string
  email: string
  photoProfilFileId?: string
  photoProfilUrl?: string
  role?: string
  poste?: string
  entrepriseNom?: string
}

interface OffreDetails {
  id: string
  titre: string
  description: string
  entrepriseId: string
  entrepriseNom: string
  entrepriseLogoUrl?: string
  entrepriseLogoFileId?: string
  recruteurId: string
  typeContrat: string
  localisation: string
}

interface NotificationAction {
  label: string
  icon: JSX.Element
  variant: 'primary' | 'success' | 'danger' | 'warning' | 'info'
  onClick: (notification: NotificationDTO) => Promise<void>
  condition?: (notification: NotificationDTO) => boolean
}

// ============================================================
// TOKENS — palette & configuration
// ============================================================
// Ink / surface tokens are applied inline via arbitrary Tailwind values so
// the page reads as a considered system rather than default gray/blue.
//   ink       #0B1220   primary text (light mode)
//   accent    #2953D9   primary actions, focus, links
//   slate     #64748B   secondary text
//   border    #E4E7EC   hairline borders (light mode)

const STATUT_CONFIG: Record<string, { label: string; icon: JSX.Element; dot: string; text: string }> = {
  EN_ATTENTE: {
    label: 'Non lue',
    icon: <FaEyeSlash className="w-3 h-3" />,
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-400'
  },
  ENVOYEE: {
    label: 'Lue',
    icon: <FaCheckCircle className="w-3 h-3" />,
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-400'
  },
  ECHOUEE: {
    label: 'Non lue',
    icon: <FaEyeSlash className="w-3 h-3" />,
    dot: 'bg-red-500',
    text: 'text-red-700 dark:text-red-400'
  }
}

const TYPE_CONFIG: Record<string, { label: string; icon: JSX.Element; accent: string; iconColor: string }> = {
  CONFIRMATION_CANDIDATURE: {
    label: 'Confirmation candidature',
    icon: <FaFileAlt className="w-3.5 h-3.5" />,
    accent: 'bg-[#2953D9]',
    iconColor: 'text-[#2953D9] dark:text-blue-400'
  },
  CHANGEMENT_STATUT_CANDIDATURE: {
    label: 'Changement de statut',
    icon: <FaBriefcase className="w-3.5 h-3.5" />,
    accent: 'bg-violet-600',
    iconColor: 'text-violet-600 dark:text-violet-400'
  },
  RESULTAT_ANALYSE_IA_DISPONIBLE: {
    label: 'Analyse IA disponible',
    icon: <FaChartLine className="w-3.5 h-3.5" />,
    accent: 'bg-emerald-600',
    iconColor: 'text-emerald-600 dark:text-emerald-400'
  },
  CONFIRMATION_INSCRIPTION: {
    label: 'Confirmation inscription',
    icon: <FaUserPlus className="w-3.5 h-3.5" />,
    accent: 'bg-sky-600',
    iconColor: 'text-sky-600 dark:text-sky-400'
  },
  VERIFICATION_EMAIL: {
    label: 'Vérification email',
    icon: <FaEnvelope className="w-3.5 h-3.5" />,
    accent: 'bg-amber-600',
    iconColor: 'text-amber-600 dark:text-amber-400'
  },
  RESET_MOT_DE_PASSE: {
    label: 'Réinitialisation mot de passe',
    icon: <FaShieldAlt className="w-3.5 h-3.5" />,
    accent: 'bg-red-600',
    iconColor: 'text-red-600 dark:text-red-400'
  },
  NOUVELLE_CANDIDATURE_RECRUTEUR: {
    label: 'Nouvelle candidature',
    icon: <FaUsers className="w-3.5 h-3.5" />,
    accent: 'bg-indigo-600',
    iconColor: 'text-indigo-600 dark:text-indigo-400'
  },
  NOUVEAU_RECRUTEUR: {
    label: 'Nouveau recruteur',
    icon: <FaUserPlus className="w-3.5 h-3.5" />,
    accent: 'bg-fuchsia-600',
    iconColor: 'text-fuchsia-600 dark:text-fuchsia-400'
  },
  MESSAGE_RECU: {
    label: 'Nouveau message',
    icon: <FaPaperPlane className="w-3.5 h-3.5" />,
    accent: 'bg-cyan-600',
    iconColor: 'text-cyan-600 dark:text-cyan-400'
  },
  RAPPEL_ENTRETIEN: {
    label: 'Rappel entretien',
    icon: <FaCalendarAlt className="w-3.5 h-3.5" />,
    accent: 'bg-orange-600',
    iconColor: 'text-orange-600 dark:text-orange-400'
  }
}

// Muted, curated avatar palette — deliberately desaturated to sit
// quietly next to the accent colors above.
const AVATAR_COLORS = [
  '#3E5C9A', '#5C6B73', '#7A5C8F', '#4F7A6B',
  '#8A6A3D', '#6B5B95', '#3D6B8A', '#8A4F5E'
]

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export function NotificationsPage() {
  const { userId, role } = useAuth()
  const { notifier } = useToast()

  const [notifications, setNotifications] = useState<NotificationAvecAction[]>([])
  const [notificationsFiltrees, setNotificationsFiltrees] = useState<NotificationAvecAction[]>([])
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>('TOUS')
  const [filtreType, setFiltreType] = useState<FiltreType>('TOUS')
  const [recherche, setRecherche] = useState('')
  const [triAsc, setTriAsc] = useState(false)
  const [actionEnCours, setActionEnCours] = useState<string | null>(null)

  const isAdmin = role === 'ADMINISTRATEUR'
  const isRecruteur = role === 'RECRUTEUR'
  const isCandidat = role === 'CANDIDAT'

  // ============================================================
  // PARSER LE CONTENU RENDU
  // ============================================================
  function parseNotificationData(notification: NotificationDTO): NotificationData {
    try {
      if (notification.contenuRendu) {
        const data = JSON.parse(notification.contenuRendu)
        return data
      }
    } catch (e) {
      return { message: notification.contenuRendu }
    }
    return {}
  }

  // ============================================================
  // RÉCUPÉRER LES DÉTAILS DE L'OFFRE
  // ============================================================
  async function chargerOffreDetails(offreId: string): Promise<OffreDetails | null> {
    try {
      const offre = await offreApi.getById(offreId)

      let entrepriseLogoUrl: string | undefined
      let entrepriseLogoFileId: string | undefined

      // Récupérer les infos de l'entreprise
      let entreprise: { nom?: string; logoUrl?: string } | null = null
      if (offre.entrepriseId) {
        try {
          entreprise = await entrepriseApi.getEntrepriseById(offre.entrepriseId)
          try {
            entrepriseLogoUrl = await fileApi.getFileHttpfUrl(entreprise?.logoUrl)
          } catch {
            entrepriseLogoUrl = undefined
          }
        } catch {
          // Ignorer
        }
      }

      return {
        id: offre.id,
        titre: offre.titre,
        description: offre.description,
        entrepriseId: offre.entrepriseId,
        entrepriseNom: entreprise?.nom || 'Entreprise',
        entrepriseLogoUrl,
        entrepriseLogoFileId,
        recruteurId: offre.recruteurId,
        typeContrat: offre.typeContrat,
        localisation: offre.localisation || offre.ville?.nom || ''
      }
    } catch (error) {
      console.error('Erreur chargement offre:', error)
      return null
    }
  }

  // ============================================================
  // RÉCUPÉRER LE CRÉATEUR DE LA NOTIFICATION
  // ============================================================
  async function chargerCreateur(notification: NotificationAvecAction): Promise<CreateurInfo | null> {
    const data = notification.donnees || {}

    let createurId: string | null = null

    switch (notification.type) {
      case 'CHANGEMENT_STATUT_CANDIDATURE':
        createurId = data.recruteurId || null
        break

      case 'NOUVELLE_CANDIDATURE_RECRUTEUR':
        createurId = data.candidatId || null
        break
      case 'CONFIRMATION_CANDIDATURE':
        // Pour confirmation candidature, le créateur est le recruteur de l'offre
        if (data.offreId && notification.offreDetails) {
          createurId = notification.offreDetails.recruteurId
        }
        break
      case 'NOUVEAU_RECRUTEUR':
        createurId = data.recruteurId || notification.destinataireId
        break
      case 'RESULTAT_ANALYSE_IA_DISPONIBLE':
        createurId = data.candidatId || notification.destinataireId
        break
      default:
        createurId = notification.destinataireId
    }

    if (!createurId) return null

    try {
      const userData = await adminApi.getUserById(createurId)

      let photoUrl = null
      if (userData.photoProfilFileId) {
        try {
          photoUrl = await fileApi.getFileHttpUrl(userData.photoProfilFileId)
        } catch {
          photoUrl = null
        }
      }

      return {
        id: userData.id,
        nom: userData.nom || '',
        prenom: userData.prenom || '',
        email: userData.email || '',
        photoProfilFileId: userData.photoProfilFileId,
        photoProfilUrl: photoUrl || undefined,
        role: userData.role,
        poste: userData.poste,
        entrepriseNom: userData.entrepriseNom
      }
    } catch (error) {
      console.error(`Erreur chargement créateur ${createurId}:`, error)
      return null
    }
  }

  // ============================================================
  // CHARGEMENT
  // ============================================================
  function charger() {
    if (!userId) {
      setLoading(false)
      return
    }

    setLoading(true)
    notificationApi.getHistoriqueInApp(userId)
      .then(async (data) => {
        const avecActions: NotificationAvecAction[] = []

        for (const notification of data) {
          const donnees = parseNotificationData(notification)

          const notifAvecAction: NotificationAvecAction = {
            ...notification,
            donnees,
            actions: getActionsForNotification(notification),
            isLoadingOffre: false,
            isLoadingCreateur: true
          }

          // Si la notification contient un offreId, charger les détails de l'offre
          if (donnees.offreId) {
            notifAvecAction.isLoadingOffre = true
            chargerOffreDetails(donnees.offreId).then(offreDetails => {
              setNotifications(prev =>
                prev.map(n =>
                  n.id === notification.id
                    ? { ...n, offreDetails, isLoadingOffre: false }
                    : n
                )
              )
            })
          }

          // Charger le créateur en arrière-plan
          chargerCreateur(notifAvecAction).then(createur => {
            setNotifications(prev =>
              prev.map(n =>
                n.id === notification.id
                  ? { ...n, createur, isLoadingCreateur: false }
                  : n
              )
            )
          })

          avecActions.push(notifAvecAction)
        }

        setNotifications(avecActions)
      })
      .catch((err) => {
        const message = extraireMessageErreur(err)
        setErreur(message)
        notifier('erreur', message)
      })
      .finally(() => setLoading(false))
  }

  useEffect(charger, [userId])

  // ============================================================
  // DÉFINITION DES ACTIONS PAR TYPE DE NOTIFICATION
  // ============================================================
  const getActionsForNotification = (notification: NotificationDTO): NotificationAction[] => {
    const actions: NotificationAction[] = []

    switch (notification.type) {
      case 'NOUVEAU_RECRUTEUR':
        if (isAdmin) {
          actions.push({
            label: 'Accepter',
            icon: <FaThumbsUp className="w-3 h-3" />,
            variant: 'success',
            onClick: async (notif) => await handleAccepterRecruteur(notif)
          })
          actions.push({
            label: 'Refuser',
            icon: <FaThumbsDown className="w-3 h-3" />,
            variant: 'danger',
            onClick: async (notif) => await handleRefuserRecruteur(notif)
          })
        }
        break

      case 'NOUVELLE_CANDIDATURE_RECRUTEUR':
        if (isRecruteur) {
          actions.push({
            label: 'Voir la candidature',
            icon: <FaEye className="w-3 h-3" />,
            variant: 'info',
            onClick: async (notif) => await handleVoirCandidature(notif)
          })
        }
        break

      case 'RESULTAT_ANALYSE_IA_DISPONIBLE':
        actions.push({
          label: 'Voir les résultats',
          icon: <FaChartLine className="w-3 h-3" />,
          variant: 'info',
          onClick: async (notif) => await handleVoirAnalyse(notif)
        })
        break

      case 'CHANGEMENT_STATUT_CANDIDATURE':
        actions.push({
          label: 'Voir la candidature',
          icon: <FaEye className="w-3 h-3" />,
          variant: 'info',
          onClick: async (notif) => await handleVoirCandidature(notif)
        })
        break

      case 'CONFIRMATION_CANDIDATURE':
        if (isCandidat) {
          actions.push({
            label: 'Voir l\'offre',
            icon: <FaBriefcase className="w-3 h-3" />,
            variant: 'info',
            onClick: async (notif) => await handleVoirOffre(notif)
          })
        }
        break

      default:
        break
    }

    if (notification.statut !== 'ENVOYEE') {
      actions.push({
        label: 'Marquer comme lue',
        icon: <FaCheckCircle className="w-3 h-3" />,
        variant: 'info',
        onClick: async (notif) => await handleMarquerLue(notif)
      })
    }

    return actions
  }

  // ============================================================
  // GESTIONNAIRES D'ACTIONS
  // ============================================================

  const handleAccepterRecruteur = async (notification: NotificationDTO) => {
    setActionEnCours(notification.id)
    try {
      // ✅ Extraire recruteurId depuis contenuRendu (pas destinataireId)
      const data = parseNotificationData(notification)
      const recruteurId = data.recruteurId

      if (!recruteurId) {
        notifier('erreur', 'ID du recruteur introuvable dans la notification')
        return
      }

      await adminApi.activateUser(recruteurId)
      notifier('succes', 'Recruteur accepté avec succès')
      await notificationApi.marquerLue(notification.id)
      charger()
    } catch (error) {
      notifier('erreur', extraireMessageErreur(error))
    } finally {
      setActionEnCours(null)
    }
  }

  const handleRefuserRecruteur = async (notification: NotificationDTO) => {
    setActionEnCours(notification.id)
    try {
      // ✅ Extraire recruteurId depuis contenuRendu (pas destinataireId)
      const data = parseNotificationData(notification)
      const recruteurId = data.recruteurId

      if (!recruteurId) {
        notifier('erreur', 'ID du recruteur introuvable dans la notification')
        return
      }

      await adminApi.deactivateUser(recruteurId)
      notifier('succes', 'Recruteur refusé')
      await notificationApi.marquerLue(notification.id)
      charger()
    } catch (error) {
      notifier('erreur', extraireMessageErreur(error))
    } finally {
      setActionEnCours(null)
    }
  }

  const handleVoirCandidature = async (notification: NotificationDTO) => {
    const data = parseNotificationData(notification)
    if (data.candidatureId) {
      window.location.href = `/candidatures/${data.candidatureId}`
    }
  }

  const handleVoirAnalyse = async (notification: NotificationDTO) => {
    const data = parseNotificationData(notification)
    if (data.candidatureId) {
      window.location.href = `/candidatures/${data.candidatureId}`
    }
  }

  const handleVoirOffre = async (notification: NotificationDTO) => {
    const data = parseNotificationData(notification)
    if (data.offreId) {
      window.location.href = `/offres/${data.offreId}`
    }
  }

  const handleMarquerLue = async (notification: NotificationDTO) => {
    setActionEnCours(notification.id)
    try {
      await notificationApi.marquerLue(notification.id)
      notifier('succes', 'Notification marquée comme lue')
      charger()
    } catch (error) {
      notifier('erreur', extraireMessageErreur(error))
    } finally {
      setActionEnCours(null)
    }
  }

  // ============================================================
  // FILTRAGE
  // ============================================================
  useEffect(() => {
    let resultats = [...notifications]

    if (filtreStatut !== 'TOUS') {
      resultats = resultats.filter(n => n.statut === filtreStatut)
    }

    if (filtreType !== 'TOUS') {
      resultats = resultats.filter(n => n.type === filtreType)
    }

    if (recherche.trim()) {
      const terme = recherche.toLowerCase().trim()
      resultats = resultats.filter(n =>
        n.sujet?.toLowerCase().includes(terme) ||
        n.type?.toLowerCase().includes(terme) ||
        n.id?.toLowerCase().includes(terme)
      )
    }

    resultats.sort((a, b) => {
      const dateA = new Date(a.dateCreation).getTime()
      const dateB = new Date(b.dateCreation).getTime()
      return triAsc ? dateA - dateB : dateB - dateA
    })

    setNotificationsFiltrees(resultats)
  }, [notifications, filtreStatut, filtreType, recherche, triAsc])

  // ============================================================
  // STATISTIQUES
  // ============================================================
  const stats = {
    total: notifications.length,
    nonLues: notifications.filter(n => n.statut !== 'ENVOYEE').length,
    lues: notifications.filter(n => n.statut === 'ENVOYEE').length
  }

  // ============================================================
  // AVATAR
  // ============================================================
  const getAvatarColor = (letter: string): string => {
    const index = letter.charCodeAt(0) % AVATAR_COLORS.length
    return AVATAR_COLORS[index]
  }

  const getAvatar = (createur: CreateurInfo | null | undefined, isLoading: boolean) => {
    if (isLoading) {
      return <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-gray-700 animate-pulse" />
    }

    if (createur?.photoProfilUrl) {
      return (
        <img
          src={createur.photoProfilUrl}
          alt={`${createur.prenom} ${createur.nom}`}
          className="w-22 h-22 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://ui-avatars.com/api/?name=${createur.prenom}+${createur.nom}&background=2953D9&color=fff&size=64&bold=true&rounded=true`
          }}
        />
      )
    }

    const initial = createur?.prenom?.[0] || createur?.nom?.[0] || 'U'
    return (
      <div
        className="w-22 h-22 rounded-full flex items-center justify-center text-white text-sm font-semibold ring-1 ring-black/5 dark:ring-white/10"
        style={{ backgroundColor: getAvatarColor(initial) }}
      >
        {initial.toUpperCase()}
      </div>
    )
  }

  // ============================================================
  // RENDU — CHARGEMENT
  // ============================================================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white dark:bg-gray-900">
        <div className="flex flex-col items-center gap-3">
          <FaSpinner className="w-6 h-6 animate-spin text-[#2953D9]" />
          <p className="text-sm text-slate-500 dark:text-gray-400">Chargement de vos notifications…</p>
        </div>
      </div>
    )
  }

  if (erreur) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4 bg-white dark:bg-gray-900">
        <div className="text-center max-w-sm">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
            <FaExclamationTriangle className="w-5 h-5 text-red-500" />
          </div>
          <h2 className="text-base font-semibold text-[#0B1220] dark:text-white mb-1.5 tracking-tight">
            Une erreur est survenue
          </h2>
          <p className="text-sm text-slate-500 dark:text-gray-400 mb-5">{erreur}</p>
          <button
            onClick={charger}
            className="px-4 py-2 bg-[#2953D9] hover:bg-[#2246C2] text-white text-sm font-medium rounded-md transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDU PRINCIPAL
  // ============================================================
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className=" px-4 sm:px-6 py-8 sm:py-10">

        {/* EN-TÊTE */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-[#0B1220] dark:text-white tracking-tight">
              Notifications
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
              Suivez vos candidatures, offres et alertes de compte au même endroit.
            </p>
          </div>

          <div className="flex items-center gap-5 text-sm">
            <div>
              <span className="block text-lg font-semibold text-[#0B1220] dark:text-white leading-none">{stats.total}</span>
              <span className="text-xs text-slate-500 dark:text-gray-400">Total</span>
            </div>
            <div className="w-px h-8 bg-slate-200 dark:bg-gray-700" />
            <div>
              <span className="block text-lg font-semibold text-amber-600 dark:text-amber-400 leading-none">{stats.nonLues}</span>
              <span className="text-xs text-slate-500 dark:text-gray-400">Non lues</span>
            </div>
            <div className="w-px h-8 bg-slate-200 dark:bg-gray-700" />
            <div>
              <span className="block text-lg font-semibold text-emerald-600 dark:text-emerald-400 leading-none">{stats.lues}</span>
              <span className="text-xs text-slate-500 dark:text-gray-400">Lues</span>
            </div>
          </div>
        </div>

        {/* BARRE D'OUTILS */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-6">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Rechercher une notification…"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-sm text-[#0B1220] dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2953D9]/30 focus:border-[#2953D9] transition-shadow"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-md border border-slate-200 dark:border-gray-700 p-0.5 bg-slate-50 dark:bg-gray-800">
              {[
                { value: 'TOUS', label: 'Toutes' },
                { value: 'EN_ATTENTE', label: 'Non lues' },
                { value: 'ENVOYEE', label: 'Lues' }
              ].map((s) => (
                <button
                  key={s.value}
                  onClick={() => setFiltreStatut(s.value as FiltreStatut)}
                  className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-all ${
                    filtreStatut === s.value
                      ? 'bg-white dark:bg-gray-700 text-[#0B1220] dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-gray-400 hover:text-[#0B1220] dark:hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <select
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value as FiltreType)}
              className="px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-[#0B1220] dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2953D9]/30 focus:border-[#2953D9] transition-shadow"
            >
              <option value="TOUS">Tous les types</option>
              {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>

            <button
              onClick={() => setTriAsc(!triAsc)}
              title={triAsc ? 'Plus anciennes en premier' : 'Plus récentes en premier'}
              className="flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-200 dark:border-gray-700 text-xs font-medium text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-800 transition-colors"
            >
              <FaCalendarAlt className="w-3 h-3" />
              {triAsc ? <FaChevronUp className="w-3 h-3" /> : <FaChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* LISTE DES NOTIFICATIONS */}
        {notificationsFiltrees.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 dark:border-gray-700 py-16 text-center">
            <div className="max-w-xs mx-auto">
              <div className="w-11 h-11 mx-auto mb-4 rounded-full bg-slate-50 dark:bg-gray-800 flex items-center justify-center">
                <FaInbox className="w-5 h-5 text-slate-400 dark:text-gray-500" />
              </div>
              <h3 className="text-sm font-semibold text-[#0B1220] dark:text-white mb-1">
                {notifications.length === 0 ? 'Aucune notification' : 'Aucun résultat'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-gray-400">
                {notifications.length === 0
                  ? 'Les notifications importantes apparaîtront ici.'
                  : 'Essayez de modifier vos filtres.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="border border-slate-200 dark:border-gray-700 rounded-lg divide-y divide-slate-200 dark:divide-gray-700 overflow-hidden">
            {notificationsFiltrees.map((notification) => {
              const statutConfig = STATUT_CONFIG[notification.statut] || STATUT_CONFIG['EN_ATTENTE']
              const typeConfig = TYPE_CONFIG[notification.type] || TYPE_CONFIG['CONFIRMATION_CANDIDATURE']
              const estNonLue = notification.statut !== 'ENVOYEE'
              const actions = notification.actions || []
              const data = notification.donnees || {}
              const createur = notification.createur
              const isLoadingCreateur = notification.isLoadingCreateur
              const offreDetails = notification.offreDetails
              const isLoadingOffre = notification.isLoadingOffre

              let detailTexte = ''
              let offreTitre = data.offreTitre || data.poste || ''
              let entrepriseNom = ''

              if (offreDetails) {
                offreTitre = offreDetails.titre
                entrepriseNom = offreDetails.entrepriseNom
              }

              const isConfirmationCandidature = notification.type === 'CONFIRMATION_CANDIDATURE'

              switch (notification.type) {
                case 'CONFIRMATION_CANDIDATURE':
                  detailTexte = `Poste : ${offreTitre || 'Non spécifié'}`
                  if (entrepriseNom) detailTexte += ` · ${entrepriseNom}`
                  break
                case 'CHANGEMENT_STATUT_CANDIDATURE':
                  detailTexte = `${data.ancienStatut || '?'} → ${data.nouveauStatut || '?'}`
                  if (offreTitre) detailTexte += ` · ${offreTitre}`
                  break
                case 'NOUVELLE_CANDIDATURE_RECRUTEUR':
                  detailTexte = `${data.prenomCandidat || 'Candidat'} ${data.nomCandidat || ''}`
                  if (offreTitre) detailTexte += ` · ${offreTitre}`
                  break
                case 'RESULTAT_ANALYSE_IA_DISPONIBLE':
                  detailTexte = `Score : ${data.score || 'N/A'}%`
                  if (offreTitre) detailTexte += ` · ${offreTitre}`
                  break
                case 'NOUVEAU_RECRUTEUR':
                  detailTexte = `${data.nomRecruteur || 'Nouveau recruteur'} - ${data.entreprise || ''}`
                  break
                default:
                  detailTexte = notification.sujet || ''
              }

              return (
                <div
                  key={notification.id}
                  className={`relative flex items-start gap-3.5 px-4 sm:px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-gray-800/40 ${
                    estNonLue ? 'bg-[#2953D9]/[0.03] dark:bg-blue-500/[0.04]' : ''
                  }`}
                >
                  {/* Barre d'accent par type */}
                  <span className={`absolute left-0 top-0 bottom-0 w-[3px] ${estNonLue ? typeConfig.accent : 'bg-transparent'}`} />

                  {/* AVATAR / LOGO */}
                  <div className="flex-shrink-0 pt-0.5">
                    {isConfirmationCandidature ? (
                      isLoadingOffre ? (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-gray-700 animate-pulse" />
                      ) : offreDetails?.entrepriseLogoUrl ? (
                        <img
                          src={offreDetails.entrepriseLogoUrl}
                          alt={entrepriseNom || 'Logo'}
                          className="w-22 h-22 rounded-lg object-contain border border-slate-200 dark:border-gray-700 bg-white p-1"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              `https://ui-avatars.com/api/?name=${entrepriseNom?.[0] || 'E'}&background=2953D9&color=fff&size=48&bold=true&rounded=true`
                          }}
                        />
                      ) : (
                        <div className="w-22 h-22 rounded-lg bg-[#0B1220] dark:bg-gray-700 flex items-center justify-center text-white text-sm font-semibold">
                          {entrepriseNom?.[0] || 'E'}
                        </div>
                      )
                    ) : (
                      getAvatar(createur, isLoadingCreateur || false)
                    )}
                  </div>

                  {/* CONTENU */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-0.5">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${typeConfig.iconColor}`}>
                        {typeConfig.icon}
                        {typeConfig.label}
                      </span>

                      {estNonLue && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2953D9]" />
                      )}

                      {isConfirmationCandidature && offreDetails && (
                        <span className="text-xs text-slate-400 dark:text-gray-500 inline-flex items-center gap-1">
                          <FaBuilding className="w-3 h-3" />
                          {offreDetails.entrepriseNom}
                        </span>
                      )}

                      {createur && !isConfirmationCandidature && (
                        <span className="text-xs text-slate-400 dark:text-gray-500">
                          par <span className="font-medium text-slate-600 dark:text-gray-300">{createur.prenom} {createur.nom}</span>
                          {createur.poste && ` · ${createur.poste}`}
                          {createur.entrepriseNom && ` · ${createur.entrepriseNom}`}
                        </span>
                      )}
                    </div>

                    <p className={`text-sm ${estNonLue ? 'text-[#0B1220] dark:text-white font-medium' : 'text-slate-600 dark:text-gray-300'}`}>
                      {notification.sujet}
                    </p>
                    {detailTexte && (
                      <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                        {detailTexte}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 dark:text-gray-500">
                      <span className="flex items-center gap-1">
                        <FaClock className="w-3 h-3" />
                        {new Date(notification.dateCreation).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                      <span className={`inline-flex items-center gap-1 ${statutConfig.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statutConfig.dot}`} />
                        {statutConfig.label}
                      </span>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  {actions.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 flex-shrink-0 ml-2">
                      {actions.map((action, index) => {
                        const isLoading = actionEnCours === notification.id
                        const variantStyles: Record<string, string> = {
                          primary: 'bg-[#2953D9] hover:bg-[#2246C2] text-white',
                          success: 'bg-emerald-600 hover:bg-emerald-700 text-white',
                          danger: 'bg-white hover:bg-red-50 text-red-600 border border-red-200 dark:bg-transparent dark:border-red-800 dark:hover:bg-red-950/30',
                          warning: 'bg-amber-600 hover:bg-amber-700 text-white',
                          info: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-transparent dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-800'
                        }

                        return (
                          <button
                            key={index}
                            onClick={() => action.onClick(notification)}
                            disabled={isLoading}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${variantStyles[action.variant]} disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            {isLoading ? <FaSpinner className="w-3 h-3 animate-spin" /> : action.icon}
                            {isLoading ? '…' : action.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}