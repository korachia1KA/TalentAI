// src/pages/recruiter/CandidaturesOffrePage.tsx
import { useEffect, useState, useCallback, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { candidatureApi } from '@/api/candidatureApi'
import { extraireMessageErreur } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { useAuth } from '@/context/AuthContext'
import { offreApi } from '@/api/offreApi'
import { fileApi } from '@/api/fileApi'
import { adminApi } from '@/api/adminApi'
import { profileApi } from '@/api/profileApi'
import type { CandidatureDTO } from '@/types/candidature.types'
import {
  FaUsers,
  FaFilePdf,
  FaFileAlt,
  FaCheckCircle,
  FaSpinner,
  FaExclamationTriangle,
  FaBuilding,
  FaCalendar,
  FaChartLine,
  FaEye,
  FaMapMarkerAlt,
  FaSearch,
  FaArrowLeft,
  FaUserCheck,
  FaUserTimes,
  FaHourglassHalf,
  FaChevronDown,
  FaBriefcase,
  FaPlus,
  FaStar,
  FaMoneyBillWave,
  FaEnvelope,
  FaTimes
} from 'react-icons/fa'

interface CandidatureDetail extends CandidatureDTO {
  cvUrl?: string
  lettreUrl?: string
  cvNom?: string
  lettreNom?: string
  offreTitre?: string
  entrepriseNom?: string
}

interface FichierState {
  loading: boolean
  error: boolean
  url?: string
  loaded: boolean
}

interface ProfilCandidat {
  id: string
  prenom: string
  nom: string
  email?: string
  photoProfilFileId?: string
  photoUrl?: string
  localisation?: string
  titrePoste?: string
  competences?: string[]
  bio?: string
  titre?: string
}

// ✅ Fonctions utilitaires
const getStatutInfo = (statut: string) => {
  const map: Record<string, { label: string; icon: JSX.Element; color: string; bg: string; borderColor: string; dot: string }> = {
    'EN_ATTENTE': {
      label: 'En attente',
      icon: <FaHourglassHalf className="w-3 h-3" />,
      color: 'text-amber-700 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      borderColor: 'border-amber-200 dark:border-amber-800/50',
      dot: 'bg-amber-500 dark:bg-amber-400'
    },
    'ENTRETIEN': {
      label: 'Entretien',
      icon: <FaUserCheck className="w-3 h-3" />,
      color: 'text-indigo-700 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      borderColor: 'border-indigo-200 dark:border-indigo-800/50',
      dot: 'bg-indigo-500 dark:bg-indigo-400'
    },
    'ACCEPTE': {
      label: 'Acceptée',
      icon: <FaCheckCircle className="w-3 h-3" />,
      color: 'text-emerald-700 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      borderColor: 'border-emerald-200 dark:border-emerald-800/50',
      dot: 'bg-emerald-500 dark:bg-emerald-400'
    },
    'REFUSE': {
      label: 'Refusée',
      icon: <FaUserTimes className="w-3 h-3" />,
      color: 'text-rose-700 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/30',
      borderColor: 'border-rose-200 dark:border-rose-800/50',
      dot: 'bg-rose-500 dark:bg-rose-400'
    }
  }
  return map[statut] || map['EN_ATTENTE']
}

const getScoreColor = (score: number | null | undefined) => {
  if (score === null || score === undefined) return 'text-slate-400 border-slate-200 dark:text-slate-500 dark:border-slate-700'
  if (score >= 80) return 'text-emerald-600 border-emerald-200 dark:text-emerald-400 dark:border-emerald-800/50'
  if (score >= 60) return 'text-indigo-600 border-indigo-200 dark:text-indigo-400 dark:border-indigo-800/50'
  if (score >= 40) return 'text-amber-600 border-amber-200 dark:text-amber-400 dark:border-amber-800/50'
  return 'text-rose-600 border-rose-200 dark:text-rose-400 dark:border-rose-800/50'
}

export function CandidaturesOffrePage() {
  const navigate = useNavigate()
  const { notifier } = useToast()
  const { userId, isAuthenticated, isLoading: authLoading } = useAuth()

  // États
  const [offres, setOffres] = useState<any[]>([])
  const [offreSelectionnee, setOffreSelectionnee] = useState<any>(null)
  const [candidatures, setCandidatures] = useState<CandidatureDetail[]>([])
  const [loadingOffres, setLoadingOffres] = useState(true)
  const [loadingCandidatures, setLoadingCandidatures] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [tri, setTri] = useState<'date' | 'score'>('score')
  const [filtreStatut, setFiltreStatut] = useState<string>('TOUS')
  const [recherche, setRecherche] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  const [fichiersState, setFichiersState] = useState<Record<string, Record<'cv' | 'lettre', FichierState>>>({})

  // État pour les profils candidats
  const [profilsCandidats, setProfilsCandidats] = useState<Record<string, ProfilCandidat>>({})
  const [loadingProfils, setLoadingProfils] = useState<Record<string, boolean>>({})

  // Récupérer les offres du recruteur depuis le backend
  useEffect(() => {
    const loadOffres = async () => {
      if (!isAuthenticated || !userId) {
        setLoadingOffres(false)
        return
      }

      try {
        setLoadingOffres(true)
        console.log('🔍 Chargement des offres du recruteur:', userId)

        const allOffres = await offreApi.getAll()
        const offresRecruteur = allOffres.filter(o => o.recruteurId === userId)

        console.log('✅ Offres trouvées:', offresRecruteur.length)
        setOffres(offresRecruteur)

        // ✅ Sélectionner automatiquement la première offre
        if (offresRecruteur.length > 0) {
          setOffreSelectionnee(offresRecruteur[0])
        }
      } catch (error) {
        console.error('❌ Erreur chargement offres:', error)
        notifier('erreur', 'Erreur lors du chargement de vos offres')
      } finally {
        setLoadingOffres(false)
      }
    }

    loadOffres()
  }, [isAuthenticated, userId, notifier])

  // Charger le profil d'un candidat spécifique
  const chargerProfilCandidat = useCallback(async (candidatId: string) => {
    if (!candidatId || profilsCandidats[candidatId]?.id) return

    setLoadingProfils(prev => ({ ...prev, [candidatId]: true }))

    try {
      console.log('🔍 Chargement du profil candidat:', candidatId)
      const profile = await adminApi.getUserById(candidatId)

      const profil: ProfilCandidat = {
        id: profile.id,
        prenom: profile.prenom || '',
        nom: profile.nom || '',
        email: profile.email || '',
        photoProfilFileId: profile.photoProfilFileId,
        localisation: profile.localisation,
        titrePoste: profile.titrePoste,
        bio: profile.bio || '',
        titre: profile.titre || ''
      }

      if (profile.photoProfilFileId) {
        try {
          const url = await fileApi.getFileHttpUrl(profile.photoProfilFileId)
          profil.photoUrl = url
        } catch {
          profil.photoUrl = undefined
        }
      }

      try {
        const competencesData = await profileApi.getCompetencesByUserId(candidatId)
        profil.competences = Array.isArray(competencesData)
          ? competencesData.map((c: any) => typeof c === 'string' ? c : c.nom || c.libelle || '')
          : []
      } catch (error) {
        console.error('Erreur chargement compétences:', error)
        profil.competences = []
      }

      setProfilsCandidats(prev => ({
        ...prev,
        [candidatId]: profil
      }))

      console.log('✅ Profil chargé:', candidatId)
    } catch (error) {
      console.error('❌ Erreur chargement profil candidat:', error)
      setProfilsCandidats(prev => ({
        ...prev,
        [candidatId]: {
          id: candidatId,
          prenom: 'Candidat',
          nom: '',
          email: '',
          bio: ''
        }
      }))
    } finally {
      setLoadingProfils(prev => ({ ...prev, [candidatId]: false }))
    }
  }, [profilsCandidats])

  // Charger les candidatures de l'offre sélectionnée
  useEffect(() => {
    const loadCandidatures = async () => {
      if (!offreSelectionnee || !isAuthenticated || !userId) {
        setCandidatures([])
        return
      }

      try {
        setLoadingCandidatures(true)
        console.log('🔍 Chargement des candidatures pour l\'offre:', offreSelectionnee.id)

        const data = await candidatureApi.listerParOffre(offreSelectionnee.id)
        console.log('✅ Candidatures reçues:', data.length)

        const candidaturesEnrichies = await Promise.all(
          data.map(async (c) => {
            const enriched: CandidatureDetail = {
              ...c,
              offreTitre: offreSelectionnee.titre,
              entrepriseNom: offreSelectionnee.entrepriseNom
            }

            if (c.cvId) {
              try {
                const fileInfo = await fileApi.getFile(c.cvId)
                enriched.cvNom = fileInfo.nomOriginal || fileInfo.nom || 'CV'
              } catch {
                enriched.cvNom = 'CV'
              }
            }

            if (c.lettreMotivationId) {
              try {
                const fileInfo = await fileApi.getFile(c.lettreMotivationId)
                enriched.lettreNom = fileInfo.nomOriginal || fileInfo.nom || 'Lettre'
              } catch {
                enriched.lettreNom = 'Lettre'
              }
            }

            // Initialiser l'état des fichiers pour cette candidature
            setFichiersState(prev => {
              // Ne pas écraser si déjà existant
              if (prev[c.id]) return prev
              return {
                ...prev,
                [c.id]: {
                  cv: { loading: false, error: false, loaded: false },
                  lettre: { loading: false, error: false, loaded: false }
                }
              }
            })

            if (c.candidatId) {
              chargerProfilCandidat(c.candidatId)
            }

            return enriched
          })
        )

        setCandidatures(candidaturesEnrichies)
        setErreur(null)
      } catch (error: any) {
        console.error('❌ Erreur chargement candidatures:', error)
        const message = extraireMessageErreur(error)
        setErreur(message)
        notifier('erreur', message)
      } finally {
        setLoadingCandidatures(false)
      }
    }

    loadCandidatures()
  }, [offreSelectionnee, isAuthenticated, userId, notifier, chargerProfilCandidat])

  // Récupérer l'URL d'un fichier
  const getFileUrl = useCallback(async (candidatureId: string, fileId: string, type: 'cv' | 'lettre') => {
    const currentState = fichiersState[candidatureId]?.[type]
    if (currentState?.loaded && currentState?.url) {
      return currentState.url
    }

    if (currentState?.loading) {
      return null
    }

    setFichiersState(prev => ({
      ...prev,
      [candidatureId]: {
        ...prev[candidatureId],
        [type]: { ...prev[candidatureId]?.[type], loading: true, error: false, loaded: false }
      }
    }))

    try {
      const url = await fileApi.getFileHttpUrl(fileId)
      setFichiersState(prev => ({
        ...prev,
        [candidatureId]: {
          ...prev[candidatureId],
          [type]: { loading: false, error: false, loaded: true, url }
        }
      }))
      return url
    } catch (error) {
      console.error('Erreur chargement fichier:', error)
      setFichiersState(prev => ({
        ...prev,
        [candidatureId]: {
          ...prev[candidatureId],
          [type]: { loading: false, error: true, loaded: false }
        }
      }))
      notifier('erreur', 'Erreur lors du chargement du fichier')
      return null
    }
  }, [fichiersState, notifier])

  const handleViewFile = useCallback(async (candidatureId: string, fileId: string, type: 'cv' | 'lettre') => {
    const url = await getFileUrl(candidatureId, fileId, type)
    if (url) {
      window.open(url, '_blank')
    }
  }, [getFileUrl])

  const handleDownloadFile = useCallback(async (fileId: string, fileName: string) => {
    try {
      const url = await fileApi.getFileHttpUrl(fileId)
      const response = await fetch(url)
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = fileName
      link.click()
      URL.revokeObjectURL(blobUrl)
      notifier('succes', `Téléchargement de "${fileName}" en cours...`)
    } catch (error) {
      console.error('Erreur téléchargement:', error)
      notifier('erreur', 'Erreur lors du téléchargement')
    }
  }, [notifier])

  // Fonction pour filtrer par statut
  const filtrerParStatut = useCallback((statut: string) => {
    setFiltreStatut(statut)
  }, [])

  // Fonction pour réinitialiser le filtre
  const reinitialiserFiltre = useCallback(() => {
    setFiltreStatut('TOUS')
    setRecherche('')
  }, [])

  // Fonction pour sélectionner une offre
  const handleSelectOffre = useCallback((offre: any) => {
    setOffreSelectionnee(offre)
    setShowDropdown(false)
    setFiltreStatut('TOUS')
    setRecherche('')
  }, [])

  const candidaturesFiltrees = useMemo(() => {
    return candidatures
      .filter(c => {
        if (filtreStatut === 'TOUS') return true
        return c.statut === filtreStatut
      })
      .filter(c => {
        if (!recherche.trim()) return true
        const terme = recherche.toLowerCase().trim()
        const profil = profilsCandidats[c.candidatId]
        return c.candidatId?.toLowerCase().includes(terme) ||
               c.id?.toLowerCase().includes(terme) ||
               (profil?.prenom?.toLowerCase().includes(terme)) ||
               (profil?.nom?.toLowerCase().includes(terme)) ||
               (profil?.bio?.toLowerCase().includes(terme)) ||
               (profil?.competences?.join(' ') || '').toLowerCase().includes(terme)
      })
      .sort((a, b) => {
        if (tri === 'score') {
          return (b.scoreTechnique ?? -1) - (a.scoreTechnique ?? -1)
        }
        return new Date(b.dateSoumission).getTime() - new Date(a.dateSoumission).getTime()
      })
  }, [candidatures, filtreStatut, recherche, tri, profilsCandidats])

  const totalCandidatures = candidatures.length
  const enAttente = candidatures.filter(c => c.statut === 'EN_ATTENTE').length
  const enEntretien = candidatures.filter(c => c.statut === 'ENTRETIEN').length
  const acceptees = candidatures.filter(c => c.statut === 'ACCEPTE').length
  const refusees = candidatures.filter(c => c.statut === 'REFUSE').length

  const getCandidatAvatar = (candidatId: string) => {
    const profil = profilsCandidats[candidatId]
    if (profil?.photoUrl) {
      return profil.photoUrl
    }
    const name = `${profil?.prenom || 'C'} ${profil?.nom || 'Candidat'}`
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1E3A8A&color=fff&size=192&bold=true&rounded=true`
  }

  const getCandidatNom = (candidatId: string) => {
    const profil = profilsCandidats[candidatId]
    if (profil?.prenom || profil?.nom) {
      return `${profil.prenom} ${profil.nom}`.trim()
    }
    return `Candidat ${candidatId?.slice(0, 6) || 'Inconnu'}`
  }

  const getCandidatPoste = (candidatId: string) => {
    const profil = profilsCandidats[candidatId]
    return profil?.titre || 'Candidat'
  }

  const getCandidatBio = (candidatId: string) => {
    const profil = profilsCandidats[candidatId]
    return profil?.bio || ''
  }

  const getCandidatCompetences = (candidatId: string) => {
    const profil = profilsCandidats[candidatId]
    const competences = profil?.competences?.filter(Boolean) || []

    if (competences.length > 10) {
      return {
        competences: competences.slice(0, 10),
        hasMore: true,
        totalCount: competences.length
      }
    }

    return {
      competences: competences,
      hasMore: false,
      totalCount: competences.length
    }
  }

  const getCandidatEmail = (candidatId: string) => {
    const profil = profilsCandidats[candidatId]
    return profil?.email || ''
  }

  // ✅ Configuration des badges de filtre
  const filterBadges = useMemo(() => [
    {
      key: 'TOUS',
      label: 'Toutes',
      count: totalCandidatures,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      borderColor: 'border-indigo-200 dark:border-indigo-800/50',
      icon: <FaUsers className="w-4 h-4" />
    },
    {
      key: 'EN_ATTENTE',
      label: 'En attente',
      count: enAttente,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      borderColor: 'border-amber-200 dark:border-amber-800/50',
      icon: <FaHourglassHalf className="w-4 h-4" />
    },
    {
      key: 'ENTRETIEN',
      label: 'Entretien',
      count: enEntretien,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      borderColor: 'border-indigo-200 dark:border-indigo-800/50',
      icon: <FaUserCheck className="w-4 h-4" />
    },
    {
      key: 'ACCEPTE',
      label: 'Acceptées',
      count: acceptees,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      borderColor: 'border-emerald-200 dark:border-emerald-800/50',
      icon: <FaCheckCircle className="w-4 h-4" />
    },
    {
      key: 'REFUSE',
      label: 'Refusées',
      count: refusees,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/30',
      borderColor: 'border-rose-200 dark:border-rose-800/50',
      icon: <FaUserTimes className="w-4 h-4" />
    }
  ], [totalCandidatures, enAttente, enEntretien, acceptees, refusees])

  // Badges avec comptes à 0 par défaut (pour l'affichage avant sélection)
  const defaultBadges = useMemo(() => [
    {
      key: 'TOUS',
      label: 'Toutes',
      count: 0,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      borderColor: 'border-indigo-200 dark:border-indigo-800/50',
      icon: <FaUsers className="w-4 h-4" />
    },
    {
      key: 'EN_ATTENTE',
      label: 'En attente',
      count: 0,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      borderColor: 'border-amber-200 dark:border-amber-800/50',
      icon: <FaHourglassHalf className="w-4 h-4" />
    },
    {
      key: 'ENTRETIEN',
      label: 'Entretien',
      count: 0,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      borderColor: 'border-indigo-200 dark:border-indigo-800/50',
      icon: <FaUserCheck className="w-4 h-4" />
    },
    {
      key: 'ACCEPTE',
      label: 'Acceptées',
      count: 0,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      borderColor: 'border-emerald-200 dark:border-emerald-800/50',
      icon: <FaCheckCircle className="w-4 h-4" />
    },
    {
      key: 'REFUSE',
      label: 'Refusées',
      count: 0,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/30',
      borderColor: 'border-rose-200 dark:border-rose-800/50',
      icon: <FaUserTimes className="w-4 h-4" />
    }
  ], [])

  // Les badges à afficher (par défaut ou avec les vrais comptes)
  const badgesToShow = offreSelectionnee ? filterBadges : defaultBadges

  if (authLoading || loadingOffres) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-slate-700" />
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {authLoading ? 'Vérification de l\'authentification...' : 'Chargement de vos offres...'}
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !userId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800/50 flex items-center justify-center mb-5">
          <FaExclamationTriangle className="w-7 h-7 text-amber-500 dark:text-amber-400" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2">Accès non autorisé</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-7 leading-relaxed">
          Vous devez être connecté pour accéder à cette page.
        </p>
        <button
          onClick={() => navigate('/connexion')}
          className="px-5 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
        >
          Se connecter
        </button>
      </div>
    )
  }

  if (offres.length === 0 && !loadingOffres) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex items-center justify-center mb-5">
          <FaBriefcase className="w-7 h-7 text-slate-400 dark:text-slate-500" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2">Aucune offre</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-7 leading-relaxed">
          Vous n'avez pas encore créé d'offres. Créez votre première offre pour recevoir des candidatures.
        </p>
        <button
          onClick={() => navigate('/creer-offre')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
        >
          <FaPlus className="w-3.5 h-3.5" />
          Créer une offre
        </button>
      </div>
    )
  }

  // ✅ Rendu principal - TITRE À GAUCHE ET SÉLECTEUR À DROITE
  return (
    <div className="max-w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 min-h-screen bg-white dark:bg-slate-950">

      {/* HEADER - Titre à gauche, sélecteur à droite */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div className="flex flex-col">
          <h6 className="text-[26px] sm:text-[28px] font-semibold tracking-tight text-slate-900 dark:text-white">
            Candidatures reçues
          </h6>
          {offreSelectionnee ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {offreSelectionnee.titre} · {offreSelectionnee.entrepriseNom || 'Entreprise'}
            </p>
          ) : (
            <p className="text-sm text-slate-400 dark:text-slate-500">
              Sélectionnez une offre pour voir les candidatures
            </p>
          )}
        </div>

        {/* Sélecteur d'offre */}
        <div className="flex flex-col items-end gap-1 flex-shrink-0 w-64">
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Changer d'offre</span>
          <div className="relative w-full">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-medium transition-colors w-full justify-between ${
                offreSelectionnee
                  ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/30'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <span className="truncate flex items-center gap-1.5">
                <FaBriefcase className="w-3 h-3 flex-shrink-0" />
                {offreSelectionnee?.titre || 'Choisir une offre'}
              </span>
              <FaChevronDown className={`w-2.5 h-2.5 transition-transform flex-shrink-0 ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-1 w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg z-50 max-h-60 overflow-y-auto py-1">
                {offres.map((offre) => (
                  <button
                    key={offre.id}
                    onClick={() => handleSelectOffre(offre)}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 ${
                      offreSelectionnee?.id === offre.id ? 'bg-indigo-50/60 dark:bg-indigo-950/40' : ''
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-900 dark:text-white truncate">{offre.titre}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{offre.entrepriseNom || 'Entreprise'}</p>
                    </div>
                    {offreSelectionnee?.id === offre.id && (
                      <FaCheckCircle className="w-3 h-3 text-indigo-500 dark:text-indigo-400 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ✅ TOOLBAR - FILTRES ET RECHERCHE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-2.5 mb-7 border border-slate-200 dark:border-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
        <div className="flex flex-wrap items-center gap-1.5">

          {/* ✅ BARRE DE RECHERCHE */}
          <div className="relative flex-1 min-w-[150px]">
            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-3 h-3" />
            <input
              type="text"
              placeholder={offreSelectionnee ? "Rechercher un candidat..." : "Sélectionnez une offre"}
              value={recherche}
              onChange={(e) => offreSelectionnee && setRecherche(e.target.value)}
              disabled={!offreSelectionnee}
              className={`w-full pl-7 pr-6 py-1.5 border rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-300 dark:focus:border-indigo-600 transition-all ${
                !offreSelectionnee ? 'opacity-60 cursor-not-allowed' : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            {recherche && offreSelectionnee && (
              <button
                onClick={() => setRecherche('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <FaTimes className="w-2.5 h-2.5" />
              </button>
            )}
          </div>

          {/* ✅ FILTRES STATUT + TRI */}
          <div className="flex items-center gap-1 flex-wrap ml-auto">
            {badgesToShow.map((badge) => (
              <button
                key={badge.key}
                onClick={() => offreSelectionnee && filtrerParStatut(badge.key)}
                disabled={!offreSelectionnee}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap ${
                  !offreSelectionnee
                    ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    : filtreStatut === badge.key
                      ? `${badge.bg} ${badge.color} border ${badge.borderColor} shadow-sm`
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {badge.icon}
                {badge.label}
                <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-bold ${
                  filtreStatut === badge.key && badge.key !== 'TOUS'
                    ? 'bg-white/50 dark:bg-white/10'
                    : 'bg-slate-200/70 dark:bg-slate-700/70 text-slate-500 dark:text-slate-400'
                }`}>
                  {badge.count}
                </span>
              </button>
            ))}

            {/* Tri */}
            <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 flex-shrink-0 ml-1">
              <button
                onClick={() => offreSelectionnee && setTri('score')}
                disabled={!offreSelectionnee}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                  !offreSelectionnee
                    ? 'text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    : tri === 'score'
                      ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <FaChartLine className="w-2.5 h-2.5" />
                Score
              </button>
              <button
                onClick={() => offreSelectionnee && setTri('date')}
                disabled={!offreSelectionnee}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                  !offreSelectionnee
                    ? 'text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    : tri === 'date'
                      ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <FaCalendar className="w-2.5 h-2.5" />
                Date
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* LISTE DES CANDIDATURES - INCHANGÉE */}
      {!offreSelectionnee ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-14 text-center">
          <div className="max-w-sm mx-auto">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center">
              <FaBuilding className="w-6 h-6 text-indigo-400 dark:text-indigo-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1.5">
              Sélectionnez une offre
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Choisissez une offre dans le menu déroulant pour voir les candidatures reçues.
            </p>
          </div>
        </div>
      ) : loadingCandidatures ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-10 w-10">
              <div className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-slate-700" />
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent" />
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Chargement des candidatures...</p>
          </div>
        </div>
      ) : candidaturesFiltrees.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-14 text-center">
          <div className="max-w-sm mx-auto">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center">
              <FaUsers className="w-6 h-6 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1.5">
              {candidatures.length === 0
                ? 'Aucune candidature reçue pour cette offre'
                : 'Aucun résultat pour votre recherche'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {candidatures.length === 0
                ? 'Dès que des candidats postuleront à cette offre, leurs dossiers apparaîtront ici.'
                : 'Essayez de modifier vos filtres ou votre recherche.'}
            </p>
            {filtreStatut !== 'TOUS' && (
              <button
                onClick={reinitialiserFiltre}
                className="mt-4 px-4 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
              >
                Voir toutes les candidatures
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Résultat du filtre */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">{candidaturesFiltrees.length}</span> candidature{candidaturesFiltrees.length > 1 ? 's' : ''}
              {filtreStatut !== 'TOUS' && (
                <span className="ml-1">
                  · Filtré par <span className="font-medium text-slate-700 dark:text-slate-300">
                    {filterBadges.find(b => b.key === filtreStatut)?.label}
                  </span>
                  <button
                    onClick={reinitialiserFiltre}
                    className="ml-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 text-xs font-medium"
                  >
                    Tout voir
                  </button>
                </span>
              )}
            </p>
          </div>

          {/* Grille des candidatures - INCHANGÉE */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {candidaturesFiltrees.map((candidature) => {
              const statutInfo = getStatutInfo(candidature.statut)
              const score = candidature.scoreTechnique

              const fichierState = fichiersState[candidature.id] || {
                cv: { loading: false, error: false, loaded: false },
                lettre: { loading: false, error: false, loaded: false }
              }
              const cvState = fichierState.cv
              const lettreState = fichierState.lettre

              const candidatNom = getCandidatNom(candidature.candidatId)
              const candidatPoste = getCandidatPoste(candidature.candidatId)
              const candidatBio = getCandidatBio(candidature.candidatId)
              const competencesInfo = getCandidatCompetences(candidature.candidatId)
              const candidatAvatar = getCandidatAvatar(candidature.candidatId)
              const candidatEmail = getCandidatEmail(candidature.candidatId)
              const isLoadingProfil = loadingProfils[candidature.candidatId] || false

              return (
                <div
                  key={candidature.id}
                  className="group relative flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-900/50 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
                >
                  {/* AVATAR + NOM + POSTE + SCORE */}
                  <div className="flex items-start gap-4 mb-5">
                    <div className="relative flex-shrink-0">
                      {isLoadingProfil ? (
                        <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse" />
                      ) : (
                        <>
                          <img
                            src={candidatAvatar}
                            alt={candidatNom}
                            className="w-28 h-28 rounded-full object-cover ring-4 ring-slate-50 dark:ring-slate-800"
                            onError={(e) => {
                              const name = candidatNom
                              ;(e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1E3A8A&color=fff&size=192&bold=true&rounded=true`
                            }}
                          />
                          {(score !== null && score !== undefined) && (
                            <span className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white dark:border-slate-900 bg-white dark:bg-slate-900 text-[10px] font-bold ${getScoreColor(score)}`}>
                              {Math.round(score)}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pt-7">
                      {isLoadingProfil ? (
                        <div className="space-y-2">
                          <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                          <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                          <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                        </div>
                      ) : (
                        <>
                          <h3 className="text-xl font-semibold text-slate-900 dark:text-white leading-tight truncate">
                            {candidatNom}
                          </h3>
                          <p className="text-base text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {candidatPoste}
                          </p>

                          <div className="flex items-center gap-0.5 mt-1.5">
                            {[1, 2, 3, 4, 5].map((etoile) => (
                              <FaStar
                                key={etoile}
                                className={`w-4 h-4 ${Math.round((score || 0) / 20) >= etoile ? 'text-amber-400 dark:text-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* EMAIL */}
                  {candidatEmail && !isLoadingProfil && (
                    <div className="flex items-center gap-1.5 mb-3 text-xs text-slate-400 dark:text-slate-500">
                      <FaEnvelope className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{candidatEmail}</span>
                    </div>
                  )}

                  {/* BIO */}
                  {candidatBio && !isLoadingProfil && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-3">
                      {candidatBio}
                    </p>
                  )}

                  {/* COMPÉTENCES */}
                  {!isLoadingProfil && competencesInfo.competences.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {competencesInfo.competences.map((competence, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-400 text-[17px] font-medium rounded-lg"
                          title={competence}
                        >
                          {competence}
                        </span>
                      ))}
                      {competencesInfo.hasMore && (
                        <span
                          className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-[11px] font-medium rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                          title={`${competencesInfo.totalCount - 10} autres compétences`}
                        >
                          +{competencesInfo.totalCount - 10}
                        </span>
                      )}
                    </div>
                  )}

                  {/* STATUT */}
                  <div className="absolute top-4 right-4 z-10">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statutInfo.bg} ${statutInfo.color} ${statutInfo.borderColor}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${statutInfo.dot}`} />
                      {statutInfo.label}
                    </span>
                  </div>

                  {/* PIED DE CARTE */}
                  <div className="mt-auto pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3.5 min-w-0 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1 truncate">
                          <FaMapMarkerAlt className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                          <span className="truncate">{profilsCandidats[candidature.candidatId]?.localisation || 'Non renseignée'}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        <Link to={`/candidatures/${candidature.id}`} className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5" title="Voir le détail">
                          <FaEye className="w-4 h-4" />
                          <span>View</span>
                        </Link>
                        {candidature.cvId && (
                          <button onClick={() => handleViewFile(candidature.id, candidature.cvId!, 'cv')} disabled={cvState?.loading} className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 dark:hover:text-rose-400 transition-colors disabled:opacity-50" title="Voir CV">
                            {cvState?.loading ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaFilePdf className="w-4 h-4" />}
                          </button>
                        )}
                        {candidature.lettreMotivationId && (
                          <button onClick={() => handleViewFile(candidature.id, candidature.lettreMotivationId!, 'lettre')} disabled={lettreState?.loading} className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-violet-50 dark:hover:bg-violet-950/30 hover:text-violet-600 dark:hover:text-violet-400 transition-colors disabled:opacity-50" title="Voir lettre">
                            {lettreState?.loading ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaFileAlt className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}