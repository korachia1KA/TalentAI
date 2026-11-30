// src/pages/CandidatureDetailPage.tsx
import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { candidatureApi } from '@/api/candidatureApi'
import { extraireMessageErreur } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { useAuth } from '@/context/AuthContext'
import { fileApi, type FichierResponseDTO } from '@/api/fileApi'
import { FileViewerModal } from '@/components/FileViewerModal'
import { adminApi } from '@/api/adminApi'
import { offreApi } from '@/api/offreApi'
import { messagingApi } from '@/api/messagingApi'
import { PlanifierEntretienModal } from '@/components/entretien/PlanifierEntretienModal'
import { AIAnalysisPanel } from '@/components/AIAnalysisPanel'
import type { CandidatureDetailDTO, StatutCandidature } from '@/types/candidature.types'
import type { UserDTO } from '@/types/profile.types'
import {
  FaArrowLeft,
  FaFileAlt,
  FaUser,
  FaCalendarAlt,
  FaClock,
  FaChartLine,
  FaCheckCircle,
  FaHourglassHalf,
  FaUserCheck,
  FaUserTimes,
  FaSpinner,
  FaPlus,
  FaComment,
  FaLightbulb,
  FaUsers,
  FaBriefcase,
  FaStar,
  FaDownload,
  FaEye,
  FaExclamationTriangle,
  FaInfoCircle,
  FaShieldAlt,
  FaRocket,
  FaBrain,
  FaCog,
  FaCheck,
  FaTimes,
  FaTimesCircle,
  FaFilePdf,
  FaFile,
  FaUserCircle,
  FaEnvelope,
  FaExternalLinkAlt,
  FaMagic,
  FaRobot,
  FaSync
} from 'react-icons/fa'
import { MLAnalysisPanel } from '@/components/condidature/MLAnalysisPanel'


// ============================================================
// CONSTANTES
// ============================================================
const getUserFromLocalStorage = () => {
  try {
    const userStr = localStorage.getItem('talentai_user')
    if (userStr) {
      return JSON.parse(userStr)
    }
    return null
  } catch (error) {
    console.error('❌ Erreur récupération user depuis localStorage:', error)
    return null
  }
}

const TRANSITIONS: Record<StatutCandidature, StatutCandidature[]> = {
  EN_ATTENTE: ['ENTRETIEN', 'REFUSE'],
  ENTRETIEN: ['ACCEPTE', 'REFUSE'],
  ACCEPTE: [],
  REFUSE: []
}

const STATUT_CONFIG: Record<StatutCandidature, { label: string; icon: JSX.Element; color: string; bg: string; dot: string; gradient: string; ring: string }> = {
  EN_ATTENTE: {
    label: 'En attente',
    icon: <FaHourglassHalf className="w-3.5 h-3.5" />,
    color: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-700/50',
    dot: 'bg-amber-500',
    gradient: 'from-amber-400 to-orange-500',
    ring: 'ring-amber-500/20'
  },
  ENTRETIEN: {
    label: 'Entretien',
    icon: <FaUserCheck className="w-3.5 h-3.5" />,
    color: 'text-indigo-700 dark:text-indigo-300',
    bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/70 dark:border-indigo-700/50',
    dot: 'bg-indigo-500',
    gradient: 'from-indigo-400 to-violet-500',
    ring: 'ring-indigo-500/20'
  },
  ACCEPTE: {
    label: 'Acceptée',
    icon: <FaCheckCircle className="w-3.5 h-3.5" />,
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-700/50',
    dot: 'bg-emerald-500',
    gradient: 'from-emerald-400 to-teal-500',
    ring: 'ring-emerald-500/20'
  },
  REFUSE: {
    label: 'Refusée',
    icon: <FaUserTimes className="w-3.5 h-3.5" />,
    color: 'text-rose-700 dark:text-rose-300',
    bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/70 dark:border-rose-700/50',
    dot: 'bg-rose-500',
    gradient: 'from-rose-400 to-pink-500',
    ring: 'ring-rose-500/20'
  }
}

// ============================================================
// PAGE PRINCIPALE
// ============================================================
export function CandidatureDetailPage() {
  const { candidatureId } = useParams<{ candidatureId: string }>()
  const navigate = useNavigate()
  const { role } = useAuth()
  const { notifier } = useToast()

  const recruteurFromStorage = getUserFromLocalStorage()
  const userId = recruteurFromStorage?.userId || ''
  const user = recruteurFromStorage

  const [candidature, setCandidature] = useState<CandidatureDetailDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [nouvelleNote, setNouvelleNote] = useState('')
  const [envoiNote, setEnvoiNote] = useState(false)
  const [changementStatut, setChangementStatut] = useState<StatutCandidature | null>(null)

  const [showPlanifierModal, setShowPlanifierModal] = useState(false)
  const [candidatureIdForPlanning, setCandidatureIdForPlanning] = useState<string | null>(null)

  const [offreTitre, setOffreTitre] = useState<string>('')
  const [offreDescription, setOffreDescription] = useState<string>('')
  const [loadingOffre, setLoadingOffre] = useState(false)

  const [candidatEmail, setCandidatEmail] = useState<string>('')
  const [candidatPrenom, setCandidatPrenom] = useState<string>('')

  const [candidatProfile, setCandidatProfile] = useState<Pick<UserDTO, 'id' | 'prenom' | 'nom'> | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [candidatPhotoUrl, setCandidatPhotoUrl] = useState<string | null>(null)

  const [cvId, setCvId] = useState<string | undefined>(undefined)
  const [lettreId, setLettreId] = useState<string | undefined>(undefined)
  const [cvFile, setCvFile] = useState<FichierResponseDTO | null>(null)
  const [lettreFile, setLettreFile] = useState<FichierResponseDTO | null>(null)
  const [loadingFiles, setLoadingFiles] = useState(false)

  const [viewerFile, setViewerFile] = useState<{ id: string; name: string } | null>(null)

  // Onglet actif pour l'analyse IA
  const [activeAITab, setActiveAITab] = useState<'complete' | 'ml'>('complete')

  const isMountedRef = useRef(true)

  const isCandidat = role === 'CANDIDAT'
  const isRecruteur = role === 'RECRUTEUR'
  const isAdmin = role === 'ADMINISTRATEUR'
  const peutModifier = isRecruteur || isAdmin
  const estProprietaire = candidature?.candidatId === userId

  // ============================================================
  // CHARGEMENT DES DONNÉES
  // ============================================================

  const loadCandidatProfile = useCallback(async (candidatId: string) => {
    if (!isMountedRef.current || !candidatId) return
    try {
      setLoadingProfile(true)
      const profile = await adminApi.getUserById(candidatId)
      if (isMountedRef.current) {
        setCandidatProfile({
          id: profile.id,
          prenom: profile.prenom,
          nom: profile.nom
        })
        if (profile.photoProfilFileId) {
          try {
            const url = await fileApi.getFileHttpUrl(profile.photoProfilFileId)
            setCandidatPhotoUrl(url)
          } catch {
            setCandidatPhotoUrl(null)
          }
        } else {
          setCandidatPhotoUrl(null)
        }
      }
    } catch (error) {
      console.error('Erreur chargement profil candidat:', error)
      if (isMountedRef.current) {
        setCandidatProfile(null)
        setCandidatPhotoUrl(null)
      }
    } finally {
      if (isMountedRef.current) setLoadingProfile(false)
    }
  }, [])

  const loadCandidateFiles = useCallback(async (cvIdParam: string | undefined, lettreIdParam: string | undefined) => {
    if (!isMountedRef.current) return
    try {
      setLoadingFiles(true)
      setCvId(cvIdParam)
      setLettreId(lettreIdParam)

      if (cvIdParam) {
        try {
          const cvInfo = await fileApi.getFile(cvIdParam)
          if (isMountedRef.current) setCvFile(cvInfo)
        } catch {
          if (isMountedRef.current) setCvFile(null)
        }
      } else {
        if (isMountedRef.current) setCvFile(null)
      }

      if (lettreIdParam) {
        try {
          const lettreInfo = await fileApi.getFile(lettreIdParam)
          if (isMountedRef.current) setLettreFile(lettreInfo)
        } catch {
          if (isMountedRef.current) setLettreFile(null)
        }
      } else {
        if (isMountedRef.current) setLettreFile(null)
      }
    } catch (error) {
      console.error('Erreur chargement fichiers:', error)
    } finally {
      if (isMountedRef.current) setLoadingFiles(false)
    }
  }, [])

  const charger = useCallback(() => {
    if (!candidatureId) {
      setLoading(false)
      return
    }
    setLoading(true)
    candidatureApi.getDetail(candidatureId)
        .then(async (data) => {
          if (!isMountedRef.current) return
          setCandidature(data)
          loadCandidateFiles(data.cvId, data.lettreMotivationId)
          if (data.candidatId && (isRecruteur || isAdmin)) {
            loadCandidatProfile(data.candidatId)
          }

          if (data.offreId) {
            try {
              setLoadingOffre(true)
              const offreData = await offreApi.getById(data.offreId)
              setOffreTitre(offreData.titre || '')
              setOffreDescription(offreData.description || '')
            } catch (error) {
              console.error('❌ Erreur chargement offre:', error)
              setOffreTitre('')
              setOffreDescription('')
            } finally {
              setLoadingOffre(false)
            }
          }

          setLoading(false)
        })
        .catch((err) => {
          if (!isMountedRef.current) return
          setErreur(extraireMessageErreur(err))
          setLoading(false)
        })
  }, [candidatureId, loadCandidateFiles, loadCandidatProfile, isRecruteur, isAdmin])

  useEffect(() => {
    isMountedRef.current = true
    charger()
    return () => { isMountedRef.current = false }
  }, [charger])

  useEffect(() => {
    if (candidatureId) charger()
  }, [candidatureId, charger])

  // ============================================================
  // HANDLERS
  // ============================================================

  async function handleChangerStatut(nouveauStatut: StatutCandidature, planifierEntretien: boolean = false) {
    if (!candidatureId || changementStatut) return
    setChangementStatut(nouveauStatut)
    try {
      await candidatureApi.changerStatut(candidatureId, {
        nouveauStatut,
        candidatEmail: candidatEmail,
        candidatPrenom: candidatPrenom
      })

      notifier('succes', `Statut changé en "${nouveauStatut}" avec succès`)

      if (planifierEntretien && nouveauStatut === 'ENTRETIEN') {
        setCandidatureIdForPlanning(candidatureId)
        setShowPlanifierModal(true)
      } else {
        charger()
      }
    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreur(message)
      notifier('erreur', message)
    } finally {
      setChangementStatut(null)
    }
  }

  async function handleAjouterNote() {
    if (!candidatureId || !nouvelleNote.trim() || !userId || envoiNote) return
    setEnvoiNote(true)
    try {
      await candidatureApi.ajouterNote(candidatureId, {
        recruteurId: userId,
        contenu: nouvelleNote.trim()
      })
      setNouvelleNote('')
      notifier('succes', 'Note ajoutée avec succès')
      charger()
    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreur(message)
      notifier('erreur', message)
    } finally {
      setEnvoiNote(false)
    }
  }

  const goToMessaging = async (candidatId: string) => {
    if (!candidatId) {
      notifier('erreur', 'ID du candidat manquant')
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

      const conversations = await messagingApi.getConversations(currentUserId)

      const existingConversation = conversations.find(c =>
          !c.isGroup &&
          c.participants.some(p => p.userId === candidatId && p.isActive !== false)
      )

      if (existingConversation) {
        navigate('/messages', {
          state: {
            conversationId: existingConversation.id,
            userId: candidatId,
            userName: candidatProfile?.prenom + ' ' + candidatProfile?.nom || 'Candidat'
          }
        })
        notifier('succes', 'Conversation ouverte avec le candidat')
        return
      }

      const newConversation = await messagingApi.createDirectConversation(currentUserId, candidatId)

      navigate('/messages', {
        state: {
          conversationId: newConversation.id,
          userId: candidatId,
          userName: candidatProfile?.prenom + ' ' + candidatProfile?.nom || 'Candidat'
        }
      })

      notifier('succes', 'Conversation ouverte avec le candidat')

    } catch (error) {
      console.error('❌ Erreur lors de l\'ouverture de la messagerie:', error)
      notifier('erreur', 'Erreur lors de l\'ouverture de la messagerie')
      navigate('/messages')
    }
  }

  const openViewer = (type: 'cv' | 'lettre') => {
    if (type === 'cv' && cvId) {
      setViewerFile({ id: cvId, name: cvFile?.nomOriginal || 'CV.pdf' })
    } else if (type === 'lettre' && lettreId) {
      setViewerFile({ id: lettreId, name: lettreFile?.nomOriginal || 'Lettre.pdf' })
    } else {
      notifier('erreur', 'Fichier non disponible')
    }
  }

  const closeViewer = () => setViewerFile(null)

  const handleDownloadFile = async (fileId: string | undefined, fileName: string) => {
    if (!fileId) {
      notifier('erreur', 'ID du fichier manquant')
      return
    }
    try {
      const url = await fileApi.getFileHttpUrl(fileId)
      const response = await fetch(url)
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = fileName || 'fichier'
      link.click()
      URL.revokeObjectURL(blobUrl)
      notifier('succes', `Téléchargement de "${fileName}" en cours...`)
    } catch (error) {
      console.error('Erreur téléchargement:', error)
      notifier('erreur', 'Erreur lors du téléchargement')
    }
  }

  const getScoreColor = (score: number | null | undefined) => {
    if (score === null || score === undefined) return 'text-slate-400 dark:text-slate-500'
    if (score >= 80) return 'text-emerald-600 dark:text-emerald-400'
    if (score >= 60) return 'text-indigo-600 dark:text-indigo-400'
    if (score >= 40) return 'text-amber-600 dark:text-amber-400'
    return 'text-rose-600 dark:text-rose-400'
  }

  const getScoreBarColor = (score: number | null | undefined) => {
    if (score === null || score === undefined) return 'bg-slate-200 dark:bg-slate-700'
    if (score >= 80) return 'bg-gradient-to-r from-emerald-400 to-teal-500'
    if (score >= 60) return 'bg-gradient-to-r from-indigo-400 to-violet-500'
    if (score >= 40) return 'bg-gradient-to-r from-amber-400 to-orange-500'
    return 'bg-gradient-to-r from-rose-400 to-pink-500'
  }

  const getScoreRingColor = (score: number | null | undefined) => {
    if (score === null || score === undefined) return '#475569'
    if (score >= 80) return '#10B981'
    if (score >= 60) return '#6366F1'
    if (score >= 40) return '#F59E0B'
    return '#F43F5E'
  }

  const totalFiles = (cvId ? 1 : 0) + (lettreId ? 1 : 0)

  // ============================================================
  // RENDU - CHARGEMENT
  // ============================================================
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="flex flex-col items-center gap-5">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse" />
              <FaSpinner className="relative w-10 h-10 animate-spin text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">Ouverture du dossier…</p>
          </div>
        </div>
    )
  }

  if (erreur || !candidature) {
    return (
        <div className="flex items-center justify-center min-h-[70vh] px-4">
          <div className="text-center max-w-md">
            <div className="relative w-20 h-20 mx-auto mb-5">
              <div className="absolute inset-0 rounded-2xl bg-rose-500/20 blur-2xl" />
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-950/40 dark:to-rose-900/20 flex items-center justify-center border border-rose-200/70 dark:border-rose-800/50">
                <FaExclamationTriangle className="w-8 h-8 text-rose-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white mb-2 tracking-tight">Dossier introuvable</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-7 text-sm leading-relaxed">{erreur || 'Impossible de charger ce dossier de candidature.'}</p>
            <button
                onClick={() => navigate(isCandidat ? '/mes-candidatures' : '/candidatures-recues')}
                className="px-7 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-slate-900/10 hover:shadow-xl hover:shadow-slate-900/20 hover:-translate-y-0.5"
            >
              Retour
            </button>
          </div>
        </div>
    )
  }

  const statutInfo = STATUT_CONFIG[candidature.statut]
  const transitionsPossibles = TRANSITIONS[candidature.statut]
  const score = candidature.scoreMatching?.scoreTechnique

  // ============================================================
  // RENDU - PAGE COMPLÈTE
  // ============================================================
  return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-[#070B14] dark:via-[#0A0F1E] dark:to-[#070B14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

          {/* ============================================================
              HEADER
              ============================================================ */}
          <div className="mb-7">


            <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-900/5 dark:shadow-black/20">
              {/* Decorative gradient orbs */}
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 blur-3xl" />
              <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-gradient-to-tr from-violet-500/5 to-fuchsia-500/5 blur-3xl" />
              {/* Top gradient line */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

              <div className="relative px-6 sm:px-9 py-8 sm:py-10">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                        <span className="w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-600" />
                        Dossier {candidature.id.slice(0, 8)}
                      </span>
                      {isCandidat && estProprietaire && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-700 dark:from-indigo-500/10 dark:to-violet-500/10 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/20">
                            <FaUser className="w-2.5 h-2.5" /> Ma candidature
                          </span>
                      )}
                      {isRecruteur && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-700 dark:from-indigo-500/10 dark:to-violet-500/10 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/20">
                            <FaBriefcase className="w-2.5 h-2.5" /> Vue recruteur
                          </span>
                      )}
                    </div>
                    <h1 className="text-3xl sm:text-[34px] font-bold font-display text-slate-900 dark:text-white mt-3 leading-tight tracking-tight">
                      {offreTitre || (isCandidat ? 'Ma candidature' : 'Dossier de candidature')}
                    </h1>
                    <div className="flex flex-wrap items-center gap-3 mt-5">
                      <span className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${statutInfo.bg} ${statutInfo.color} shadow-sm`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statutInfo.dot} animate-pulse`} /> {statutInfo.label}
                      </span>
                      <span className="text-sm text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                        <FaCalendarAlt className="w-3.5 h-3.5" />
                        Soumise le {new Date(candidature.dateSoumission).toLocaleDateString('fr-FR', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>

                  {score !== null && score !== undefined && (
                      <div className="flex items-center gap-5 shrink-0">
                        <div className="relative w-[100px] h-[100px]">
                          <div className="absolute inset-0 rounded-full blur-xl opacity-40" style={{ background: `radial-gradient(circle, ${getScoreRingColor(score)}40, transparent 70%)` }} />
                          <svg width="100" height="100" viewBox="0 0 100 100" className="relative -rotate-90">
                            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="6" />
                            <circle
                                cx="50" cy="50" r="42" fill="none"
                                stroke={getScoreRingColor(score)}
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 42}`}
                                strokeDashoffset={`${2 * Math.PI * 42 * (1 - Math.min(100, Math.max(0, score)) / 100)}`}
                                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <p className="text-2xl font-bold font-display text-slate-900 dark:text-white leading-none">{Math.round(score)}<span className="text-sm">%</span></p>
                          </div>
                        </div>
                        <div className="hidden sm:block">
                          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Score de</p>
                          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">matching</p>
                        </div>
                      </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              GRILLE PRINCIPALE
              ============================================================ */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ============================================================
                COLONNE DE GAUCHE (2/3)
                ============================================================ */}
            <div className="lg:col-span-2 space-y-6">

              {/* CARD - DOCUMENTS */}
              <section className="group/card bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/30 to-transparent" />
                  <div className="p-2.5 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-500/10 dark:to-pink-500/10 rounded-xl border border-rose-100/60 dark:border-rose-500/20">
                    <FaFilePdf className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  </div>
                  <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">
                    {isCandidat ? 'Mes documents' : 'Documents joints'}
                  </h2>
                  <span className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {totalFiles} fichier{totalFiles > 1 ? 's' : ''}
                  </span>
                </header>

                <div className="p-6">
                  {loadingFiles ? (
                      <div className="flex items-center justify-center py-10">
                        <FaSpinner className="w-5 h-5 animate-spin text-indigo-500" />
                        <span className="ml-3 text-sm text-slate-500 dark:text-slate-400 font-medium">Chargement des fichiers…</span>
                      </div>
                  ) : totalFiles === 0 ? (
                      <div className="text-center py-10">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 flex items-center justify-center border border-slate-100 dark:border-slate-800">
                          <FaFile className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                          {isCandidat ? 'Vous n\'avez pas joint de documents' : 'Aucun document joint à cette candidature'}
                        </p>
                      </div>
                  ) : (
                      <div className="space-y-3">
                        {cvId && (
                            <div className="group/file relative flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 hover:bg-white dark:hover:bg-slate-800/60 hover:border-indigo-200 dark:hover:border-indigo-700/50 hover:shadow-md transition-all duration-200">
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-500/10 dark:to-pink-500/10 flex items-center justify-center border border-rose-100/60 dark:border-rose-500/20">
                                  <FaFilePdf className="w-4.5 h-4.5 text-rose-500" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                                      {cvFile?.nomOriginal || 'CV.pdf'}
                                    </span>
                                    {cvFile?.estPrincipal && (
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/60 dark:border-emerald-500/20">
                                          <FaStar className="w-2.5 h-2.5" /> Principal
                                        </span>
                                    )}
                                  </div>
                                  <span className="text-xs text-slate-400 dark:text-slate-500">
                                    CV · {cvFile?.dateTeleversement ? new Date(cvFile.dateTeleversement).toLocaleDateString('fr-FR') : ''}
                                    {cvFile?.tailleOctets && ` · ${(cvFile.tailleOctets / 1024).toFixed(1)} Ko`}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2 shrink-0">
                                <button onClick={() => openViewer('cv')}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg transition-colors">
                                  <FaEye className="w-3.5 h-3.5" /> Aperçu
                                </button>
                                <button onClick={() => handleDownloadFile(cvId, cvFile?.nomOriginal || 'CV.pdf')}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-xs font-semibold rounded-lg transition-all shadow-sm hover:shadow-md">
                                  <FaDownload className="w-3.5 h-3.5" /> Télécharger
                                </button>
                              </div>
                            </div>
                        )}

                        {lettreId && (
                            <div className="group/file relative flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 hover:bg-white dark:hover:bg-slate-800/60 hover:border-indigo-200 dark:hover:border-indigo-700/50 hover:shadow-md transition-all duration-200">
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-500/10 dark:to-violet-500/10 flex items-center justify-center border border-indigo-100/60 dark:border-indigo-500/20">
                                  <FaFileAlt className="w-4.5 h-4.5 text-indigo-500" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                                      {lettreFile?.nomOriginal || 'Lettre.pdf'}
                                    </span>
                                    {lettreFile?.estParDefaut && (
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/20">
                                          <FaStar className="w-2.5 h-2.5" /> Par défaut
                                        </span>
                                    )}
                                  </div>
                                  <span className="text-xs text-slate-400 dark:text-slate-500">
                                    Lettre de motivation · {lettreFile?.dateTeleversement ? new Date(lettreFile.dateTeleversement).toLocaleDateString('fr-FR') : ''}
                                    {lettreFile?.tailleOctets && ` · ${(lettreFile.tailleOctets / 1024).toFixed(1)} Ko`}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2 shrink-0">
                                <button onClick={() => openViewer('lettre')}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg transition-colors">
                                  <FaEye className="w-3.5 h-3.5" /> Aperçu
                                </button>
                                <button onClick={() => handleDownloadFile(lettreId, lettreFile?.nomOriginal || 'Lettre.pdf')}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-xs font-semibold rounded-lg transition-all shadow-sm hover:shadow-md">
                                  <FaDownload className="w-3.5 h-3.5" /> Télécharger
                                </button>
                              </div>
                            </div>
                        )}
                      </div>
                  )}
                </div>
              </section>

              {/* ============================================================
                  CARD - ANALYSES IA (ONGLETS)
                  ➜ MASQUÉE POUR LE CANDIDAT
                  ============================================================ */}
              {!isCandidat && (
                  <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                      {/* Animated gradient border effect */}
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />

                      <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                          <div className="relative">
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 blur-md opacity-50" />
                            <div className="relative p-2.5 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl">
                              <FaBrain className="w-4 h-4 text-white" />
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">
                              Analyses IA
                            </h2>
                            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                              Intelligence artificielle avancée
                            </span>
                          </div>
                          <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-500/10 dark:to-violet-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/20">
                              <FaRocket className="w-3 h-3" /> RAG + MCP + Agentic
                          </span>
                      </header>

                      {/* Barre d'onglets */}
                      <div className="flex border-b border-slate-100 dark:border-slate-800/80 px-6">
                        <button
                            onClick={() => setActiveAITab('complete')}
                            className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all duration-200 ${
                                activeAITab === 'complete'
                                    ? 'text-indigo-600 dark:text-indigo-400'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                        >
                          <FaMagic className="w-3.5 h-3.5" />
                          Analyse IA Complète
                          {candidature.analyseIADisponible ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          )}
                          {activeAITab === 'complete' && (
                              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" />
                          )}
                        </button>
                        <button
                            onClick={() => setActiveAITab('ml')}
                            className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all duration-200 ${
                                activeAITab === 'ml'
                                    ? 'text-violet-600 dark:text-violet-400'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                        >
                          <FaChartLine className="w-3.5 h-3.5" />
                          Analyse ML — SHAP & LIME
                          {activeAITab === 'ml' && (
                              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full" />
                          )}
                        </button>
                      </div>

                      <div className="p-6">
                          {activeAITab === 'complete' && (
                              <AIAnalysisPanel
                                  candidatureId={candidatureId || ''}
                                  cvFileId={candidature.cvId}
                                  lettreFileId={candidature.lettreMotivationId}
                                  jobDescription={offreDescription || ''}
                                  jobTitle={offreTitre || ''}
                                  recruteurId={userId || ''}
                                  recruteurEmail={user?.email || ''}
                                  recruteurPrenom={user?.prenom || ''}
                                  candidatId={candidature.candidatId || ''}
                                  candidatPrenom={candidatProfile?.prenom || ''}
                                  candidatNom={candidatProfile?.nom || ''}
                                  offreId={candidature.offreId || ''}
                                  offreTitre={offreTitre || ''}
                                  onAnalysisComplete={(result) => {
                                      notifier('succes', `Analyse IA terminée - Score: ${Math.round(result.overallScore)}%`);
                                      charger();
                                  }}
                                  onAnalysisError={(error) => {
                                      notifier('erreur', `Erreur analyse IA: ${error}`);
                                  }}
                              />
                          )}

                          {activeAITab === 'ml' && (
                              <div>
                                  <div className="flex items-center gap-3 mb-5 p-3.5 bg-violet-50/60 dark:bg-violet-950/20 rounded-xl border border-violet-100/60 dark:border-violet-800/30">
                                      <div className="p-2 bg-violet-100 dark:bg-violet-500/20 rounded-lg">
                                          <FaShieldAlt className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                                      </div>
                                      <div className="flex-1">
                                          <p className="text-sm font-semibold text-violet-800 dark:text-violet-300">
                                              Interprétabilité du modèle ML
                                          </p>
                                          <p className="text-xs text-violet-600/70 dark:text-violet-400/70">
                                              SHAP (SHapley Additive exPlanations) et LIME (Local Interpretable Model-agnostic Explanations)
                                          </p>
                                      </div>
                                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200/60 dark:border-violet-500/20">
                                          <FaShieldAlt className="w-3 h-3" /> Recruteur uniquement
                                      </span>
                                  </div>
                                  <MLAnalysisPanel candidatureId={candidatureId || ''} />
                              </div>
                          )}
                      </div>
                  </section>
              )}

              {/* ============================================================
                  CARD - PROFIL COMPORTEMENTAL
                  ============================================================ */}
              {candidature.profilComportemental && (
                  <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />
                    <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="p-2.5 bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-500/10 dark:to-purple-500/10 rounded-xl border border-violet-100/60 dark:border-violet-500/20">
                        <FaUsers className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div className="flex flex-col">
                        <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">Profil comportemental</h2>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Analyse psychologique et culturelle</span>
                      </div>
                    </header>

                    <div className="p-6 space-y-5">
                      {candidature.profilComportemental.syntheseLettre && (
                          <div className="relative p-5 bg-gradient-to-br from-violet-50/60 to-fuchsia-50/40 dark:from-violet-950/20 dark:to-fuchsia-950/10 rounded-xl border border-violet-100/60 dark:border-violet-800/30">
                            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-violet-400 to-fuchsia-400 rounded-l-xl" />
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-3">
                              {candidature.profilComportemental.syntheseLettre}
                            </p>
                          </div>
                      )}

                      {candidature.profilComportemental.softSkillsDetectees?.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider">
                              Soft skills détectées
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {candidature.profilComportemental.softSkillsDetectees.map((skill, i) => (
                                  <span key={i} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/30 dark:to-purple-900/20 text-violet-700 dark:text-violet-300 rounded-full text-sm font-medium border border-violet-200/60 dark:border-violet-700/30 shadow-sm">
                                    <FaStar className="w-3 h-3" /> {skill}
                                  </span>
                              ))}
                            </div>
                          </div>
                      )}

                      {candidature.profilComportemental.alignementCulturel !== null && (
                          <div className="p-5 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-800/40 dark:to-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Alignement culturel</span>
                              <span className={`text-lg font-bold font-display ${getScoreColor(candidature.profilComportemental.alignementCulturel * 100)}`}>
                                {Math.round(candidature.profilComportemental.alignementCulturel * 100)}%
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full transition-all duration-1000 ease-out ${getScoreBarColor(candidature.profilComportemental.alignementCulturel * 100)}`}
                                   style={{ width: `${Math.min(100, Math.max(0, candidature.profilComportemental.alignementCulturel * 100))}%` }} />
                            </div>
                          </div>
                      )}
                    </div>
                  </section>
              )}

              {/* ============================================================
                  CARD - GUIDE D'ENTRETIEN
                  ============================================================ */}
              {candidature.guideEntretien && (isRecruteur || isAdmin) && (
                  <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
                    <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="p-2.5 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10 rounded-xl border border-emerald-100/60 dark:border-emerald-500/20">
                        <FaLightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex flex-col">
                        <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">Guide d'entretien</h2>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Préparation intelligente de l'entretien</span>
                      </div>
                      <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-500/20">
                        <FaShieldAlt className="w-3 h-3" /> Réservé aux recruteurs
                      </span>
                    </header>

                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-5 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/40 dark:to-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
                          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
                            <div className="p-1.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg">
                              <FaCog className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            Questions techniques
                          </h3>
                          {candidature.guideEntretien.questionsTechniques?.length > 0 ? (
                              <ul className="space-y-2.5">
                                {candidature.guideEntretien.questionsTechniques.map((q, i) => (
                                    <li key={i} className="flex items-start gap-3 p-3.5 bg-white dark:bg-slate-800/60 rounded-lg text-sm text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700/50">
                                      <span className="flex items-center justify-center w-5 h-5 rounded-md bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] shrink-0 mt-0.5">{i + 1}</span>
                                      <span className="leading-relaxed">{q}</span>
                                    </li>
                                ))}
                              </ul>
                          ) : (
                              <p className="text-sm text-slate-400 dark:text-slate-500 italic">Aucune question technique générée</p>
                          )}
                        </div>
                        <div className="p-5 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/40 dark:to-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
                          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
                            <div className="p-1.5 bg-violet-100 dark:bg-violet-500/20 rounded-lg">
                              <FaUsers className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                            </div>
                            Questions comportementales
                          </h3>
                          {candidature.guideEntretien.questionsComportementales?.length > 0 ? (
                              <ul className="space-y-2.5">
                                {candidature.guideEntretien.questionsComportementales.map((q, i) => (
                                    <li key={i} className="flex items-start gap-3 p-3.5 bg-white dark:bg-slate-800/60 rounded-lg text-sm text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700/50">
                                      <span className="flex items-center justify-center w-5 h-5 rounded-md bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 font-bold text-[10px] shrink-0 mt-0.5">{i + 1}</span>
                                      <span className="leading-relaxed">{q}</span>
                                    </li>
                                ))}
                              </ul>
                          ) : (
                              <p className="text-sm text-slate-400 dark:text-slate-500 italic">Aucune question comportementale générée</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                            <div className="p-1.5 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg">
                              <FaCheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            Points forts
                          </h3>
                          {candidature.guideEntretien.pointsForts?.length > 0 ? (
                              <ul className="space-y-2">
                                {candidature.guideEntretien.pointsForts.map((p, i) => (
                                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                                      <div className="p-1 bg-emerald-100 dark:bg-emerald-500/20 rounded-full mt-0.5 shrink-0">
                                        <FaCheck className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                                      </div>
                                      <span className="leading-relaxed">{p}</span>
                                    </li>
                                ))}
                              </ul>
                          ) : (
                              <p className="text-sm text-slate-400 dark:text-slate-500 italic">Aucun point fort identifié</p>
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                            <div className="p-1.5 bg-rose-100 dark:bg-rose-500/20 rounded-lg">
                              <FaTimesCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                            </div>
                            Zones à approfondir
                          </h3>
                          {candidature.guideEntretien.zonesOmbre?.length > 0 ? (
                              <ul className="space-y-2">
                                {candidature.guideEntretien.zonesOmbre.map((z, i) => (
                                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                                      <div className="p-1 bg-rose-100 dark:bg-rose-500/20 rounded-full mt-0.5 shrink-0">
                                        <FaTimes className="w-2.5 h-2.5 text-rose-600 dark:text-rose-400" />
                                      </div>
                                      <span className="leading-relaxed">{z}</span>
                                    </li>
                                ))}
                              </ul>
                          ) : (
                              <p className="text-sm text-slate-400 dark:text-slate-500 italic">Aucune zone d'ombre identifiée</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
              )}
            </div>

            {/* ============================================================
                COLONNE DE DROITE (1/3)
                ============================================================ */}
            <div className="space-y-6">

              {/* CARD - CANDIDAT */}
              {(isRecruteur || isAdmin) && candidatProfile && (
                  <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="h-20  relative">
                    </div>
                    <div className="px-6 pb-6 -mt-12 flex flex-col items-center text-center">
                      {loadingProfile ? (
                          <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse ring-4 ring-white dark:ring-slate-900" />
                      ) : (
                          <Link to={`/admin/users/${candidatProfile.id}`} className="transition-transform hover:scale-[1.04] duration-200">
                            <img
                                src={candidatPhotoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(candidatProfile.prenom + ' ' + candidatProfile.nom)}&background=6366F1&color=fff&size=192&bold=true&rounded=true`}
                                alt={`${candidatProfile.prenom} ${candidatProfile.nom}`}
                                className="w-41 h-41 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 shadow-xl"
                                onError={(e) => {
                                  const name = `${candidatProfile?.prenom || 'C'} ${candidatProfile?.nom || 'Candidat'}`
                                  ;(e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366F1&color=fff&size=192&bold=true&rounded=true`
                                }}
                            />
                          </Link>
                      )}

                      {loadingProfile ? (
                          <div className="mt-4 space-y-2 w-full flex flex-col items-center">
                            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                          </div>
                      ) : (
                          <>
                            <Link to={`/admin/users/${candidatProfile.id}`}
                                  className="mt-4 text-lg font-bold font-display text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors inline-flex items-center gap-1.5 group">
                              {candidatProfile.prenom} {candidatProfile.nom}
                              <FaExternalLinkAlt className="w-2.5 h-2.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            </Link>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
                              Candidat{offreTitre ? ` · ${offreTitre}` : ''}
                            </p>
                            {candidatEmail && (
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 flex items-center gap-1.5">
                                  <FaEnvelope className="w-3 h-3" /> {candidatEmail}
                                </p>
                            )}

                            <div className="grid grid-cols-2 gap-2.5 w-full mt-6">
                              <Link
                                  to={`/admin/users/${candidatProfile.id}`}
                                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-sm font-semibold rounded-xl transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
                              >
                                <FaUserCircle className="w-4 h-4" />
                                Voir le profil
                              </Link>
                              <button
                                  onClick={() => goToMessaging(candidatProfile.id)}
                                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-all"
                              >
                                <FaComment className="w-3.5 h-3.5" />
                                Message
                              </button>
                            </div>
                          </>
                      )}

                      {!loadingProfile && !candidatProfile && (
                          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200/60 dark:border-amber-800/50">
                            <FaExclamationTriangle className="w-4 h-4" />
                            <span className="text-sm font-medium">Profil non disponible</span>
                          </div>
                      )}
                    </div>
                  </section>
              )}

              {/* CARD - ACTIONS */}
              {peutModifier && transitionsPossibles.length > 0 && (
                  <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
                    <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="p-2.5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/50">
                        <FaRocket className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                      </div>
                      <div className="flex flex-col">
                        <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">Actions</h2>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Faire évoluer le statut</span>
                      </div>
                    </header>

                    <div className="p-6 space-y-3">
                      {transitionsPossibles.map((statut) => {
                        const config = STATUT_CONFIG[statut];
                        const isEntretien = statut === 'ENTRETIEN';
                        const isAccepte = statut === 'ACCEPTE';

                        return (
                            <button
                                key={statut}
                                onClick={() => {
                                  if (isEntretien) {
                                    handleChangerStatut(statut, true);
                                  } else {
                                    handleChangerStatut(statut, false);
                                  }
                                }}
                                disabled={changementStatut !== null}
                                className={`group/btn relative w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden ${
                                    isEntretien
                                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-0.5'
                                        : isAccepte
                                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5'
                                            : 'border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-300 dark:hover:border-rose-700'
                                }`}
                            >
                              {changementStatut === statut ? (
                                  <>
                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                    Mise à jour…
                                  </>
                              ) : (
                                  <>
                                    {config.icon}
                                    {isEntretien ? 'Planifier un entretien' : `Passer à « ${config.label} »`}
                                  </>
                              )}
                            </button>
                        );
                      })}
                    </div>
                  </section>
              )}

              {/* CARD - NOTES INTERNES */}
              <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
                <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="p-2.5 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10 rounded-xl border border-amber-100/60 dark:border-amber-500/20">
                    <FaComment className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">
                      {isCandidat ? 'Retours du recruteur' : 'Notes internes'}
                    </h2>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Commentaires et observations</span>
                  </div>
                  <span className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {candidature.notesInternes?.length || 0}
                  </span>
                </header>

                <div className="p-6">
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                    {candidature.notesInternes?.length === 0 ? (
                        <div className="text-center py-8">
                          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 flex items-center justify-center border border-slate-100 dark:border-slate-800">
                            <FaComment className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                          </div>
                          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
                            {isCandidat ? 'Aucun retour pour le moment' : 'Aucune note pour le moment'}
                          </p>
                        </div>
                    ) : (
                        candidature.notesInternes.map((note, index) => (
                            <div key={note.id} className="p-4 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/60 dark:to-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800/80 hover:border-amber-200 dark:hover:border-amber-700/40 transition-colors">
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/30 flex items-center justify-center shrink-0 border border-amber-200/60 dark:border-amber-700/30">
                                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                                    {isCandidat ? 'R' : 'N'}
                                  </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                                      {isCandidat ? `Recruteur #${index + 1}` : `Note #${index + 1}`}
                                    </p>
                                    <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1 shrink-0">
                                      <FaClock className="w-2.5 h-2.5" />
                                      {new Date(note.dateCreation).toLocaleDateString('fr-FR', {
                                        day: 'numeric', month: 'short', year: 'numeric'
                                      })}
                                    </p>
                                  </div>
                                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-1.5">
                                    {note.contenu}
                                  </p>
                                </div>
                              </div>
                            </div>
                        ))
                    )}
                  </div>

                  {peutModifier && (
                      <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
                        <textarea rows={3} placeholder="Ajouter une note interne sur ce candidat…"
                                  value={nouvelleNote} onChange={(e) => setNouvelleNote(e.target.value)}
                                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 dark:focus:border-indigo-500 transition-all resize-none" />
                        <button onClick={handleAjouterNote} disabled={envoiNote || !nouvelleNote.trim()}
                                className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md hover:-translate-y-0.5 disabled:hover:translate-y-0">
                          {envoiNote ? (
                              <><FaSpinner className="w-4 h-4 animate-spin" /> Ajout en cours…</>
                          ) : (
                              <><FaPlus className="w-3.5 h-3.5" /> Ajouter la note</>
                          )}
                        </button>
                      </div>
                  )}
                </div>
              </section>

              {/* CARD - INFORMATIONS */}
              <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-400/40 to-transparent" />
                <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="p-2.5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/50">
                    <FaInfoCircle className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">Informations</h2>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Détails du dossier</span>
                  </div>
                </header>

                <div className="p-6 space-y-0.5 text-sm">
                  <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Dossier</span>
                    <span className="font-semibold text-slate-900 dark:text-white font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{candidature.id.slice(0, 8)}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Candidat</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isCandidat && estProprietaire ? 'Vous' : `ID ${candidature.candidatId?.slice(0, 8) || 'inconnu'}`}
                    </span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Date de soumission</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {new Date(candidature.dateSoumission).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  {candidature.dateDerniereModification && (
                      <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800/80">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Dernière mise à jour</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {new Date(candidature.dateDerniereModification).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                  )}
                  <div className="flex justify-between py-3">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Analyse IA</span>
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${candidature.analyseIADisponible ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${candidature.analyseIADisponible ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                      {candidature.analyseIADisponible ? 'Disponible' : 'En cours'}
                    </span>
                  </div>
                </div>
              </section>

              {/* CARD - STATUT POUR LE CANDIDAT */}
              {isCandidat && (
                  <section className="relative bg-white dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${statutInfo.gradient}`} />
                    <header className="relative flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="p-2.5 bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-500/10 dark:to-violet-500/10 rounded-xl border border-indigo-100/60 dark:border-indigo-500/20">
                        <FaInfoCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div className="flex flex-col">
                        <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white tracking-tight">Statut de ma candidature</h2>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Suivi en temps réel</span>
                      </div>
                    </header>
                    <div className="p-6">
                      <div className="flex items-start gap-4 p-5 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/40 dark:to-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
                        <div className={`p-3 rounded-xl border ${statutInfo.bg} shadow-sm`}>
                          {statutInfo.icon}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">Statut actuel</p>
                          <p className={`text-xl font-bold font-display mt-0.5 ${statutInfo.color}`}>
                            {statutInfo.label}
                          </p>
                          {candidature.statut === 'ACCEPTE' && (
                              <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-2 leading-relaxed">
                                🎉 Félicitations, votre candidature a été acceptée.
                              </p>
                          )}
                          {candidature.statut === 'REFUSE' && (
                              <p className="text-sm text-rose-600 dark:text-rose-400 mt-2 leading-relaxed">
                                Votre candidature n'a pas été retenue cette fois-ci.
                              </p>
                          )}
                          {candidature.statut === 'ENTRETIEN' && (
                              <p className="text-sm text-indigo-600 dark:text-indigo-400 mt-2 leading-relaxed">
                                📅 Vous êtes convoqué à un entretien. Consultez vos emails.
                              </p>
                          )}
                          {candidature.statut === 'EN_ATTENTE' && (
                              <p className="text-sm text-amber-600 dark:text-amber-400 mt-2 leading-relaxed">
                                ⏳ Votre candidature est en cours d'examen.
                              </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================
            MODAL DE PLANIFICATION D'ENTRETIEN
            ============================================================ */}
        {showPlanifierModal && candidatureIdForPlanning && (
            <PlanifierEntretienModal
                isOpen={showPlanifierModal}
                onClose={() => {
                  setShowPlanifierModal(false);
                  setCandidatureIdForPlanning(null);
                  charger();
                }}
                candidatureId={candidatureIdForPlanning}
                onSuccess={() => {
                  setShowPlanifierModal(false);
                  setCandidatureIdForPlanning(null);
                  charger();
                  notifier('succes', 'Entretien planifié avec succès !');
                }}
            />
        )}

        {/* ============================================================
            FILE VIEWER MODAL
            ============================================================ */}
        {viewerFile && (
            <FileViewerModal
                isOpen={true}
                onClose={closeViewer}
                fileId={viewerFile.id}
                fileName={viewerFile.name}
            />
        )}

        {/* ============================================================
            STYLES
            ============================================================ */}
        <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap');

                .font-display { font-family: 'Sora', 'Inter', system-ui, sans-serif; }
                body { font-family: 'Inter', system-ui, sans-serif; }

                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }

                @keyframes shimmer {
                    0% { background-position: -1000px 0; }
                    100% { background-position: 1000px 0; }
                }

                ::selection { background-color: rgba(99, 102, 241, 0.2); }
            `}</style>
      </div>
  )
}