// src/pages/MesCandidaturesPage.tsx
import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { candidatureApi } from '@/api/candidatureApi'
import { extraireMessageErreur } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { useAuth } from '@/context/AuthContext'
import { offreApi } from '@/api/offreApi'
import { fileApi } from '@/api/fileApi'
import { entrepriseApi } from '@/api/entrepriseApi'
import { adminApi } from '@/api/adminApi'
import {
  FaBriefcase,
  FaCalendarAlt,
  FaChartLine,
  FaChevronRight,
  FaFileAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaHourglassHalf,
  FaUserCheck,
  FaUserTimes,
  FaSpinner,
  FaSearch,
  FaSortAmountDown,
  FaSortAmountUp,
  FaEye,
  FaStar,
  FaBuilding,
  FaMapMarkerAlt,
  FaArrowRight,
  FaUserTie,
  FaTimes,
  FaAlignLeft
} from 'react-icons/fa'

// ============================================================
// TYPES
// ============================================================
interface CandidatureDTO {
  id: string
  offreId: string
  offreTitre?: string
  entrepriseNom?: string
  statut: 'EN_ATTENTE' | 'ENTRETIEN' | 'ACCEPTE' | 'REFUSE'
  dateSoumission: string
  dateDerniereModification?: string
  scoreTechnique?: number | null
  cvId: string
  lettreMotivationId?: string
  candidatId?: string
}

interface OffreInfo {
  id: string
  titre: string
  description: string
  entrepriseId?: string
  entrepriseNom?: string
  recruteurId: string
  localisation?: string
  typeContrat?: string
  secteur?: string
  [key: string]: any
}

interface EntrepriseInfo {
  id: string
  nom: string
  logoFileId?: string
  logoUrl?: string
  secteurActivite?: string
  siteWeb?: string
  verifiee?: boolean
}

interface RecruteurInfo {
  id: string
  prenom: string
  nom: string
  poste?: string
  photoProfilFileId?: string
  photoProfilUrl?: string
  email?: string
}

type FiltreStatut = 'TOUS' | 'EN_ATTENTE' | 'ENTRETIEN' | 'ACCEPTE' | 'REFUSE'

// ============================================================
// UTILITAIRES
// ============================================================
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

const truncateText = (text: string | undefined, maxLength: number): string => {
  if (!text) return 'Aucune description disponible'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export function MesCandidaturesPage() {
  const [candidatures, setCandidatures] = useState<CandidatureDTO[]>([])
  const [candidaturesFiltrees, setCandidaturesFiltrees] = useState<CandidatureDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>('TOUS')
  const [recherche, setRecherche] = useState('')
  const [tri, setTri] = useState<'date' | 'score'>('date')
  const [ordreTri, setOrdreTri] = useState<'asc' | 'desc'>('desc')

  const [offres, setOffres] = useState<Record<string, OffreInfo>>({})
  const [entreprises, setEntreprises] = useState<Record<string, EntrepriseInfo>>({})
  const [recruteurs, setRecruteurs] = useState<Record<string, RecruteurInfo>>({})
  const [loadingOffres, setLoadingOffres] = useState<Record<string, boolean>>({})
  const [loadingEntreprises, setLoadingEntreprises] = useState<Record<string, boolean>>({})
  const [loadingRecruteurs, setLoadingRecruteurs] = useState<Record<string, boolean>>({})
  const [logoUrls, setLogoUrls] = useState<Record<string, string>>({})
  const [recruteurPhotoUrls, setRecruteurPhotoUrls] = useState<Record<string, string>>({})

  const { notifier } = useToast()
  const { user, userId } = useAuth()
  const navigate = useNavigate()

  // ============================================================
  // CHARGER RECRUTEUR
  // ============================================================
  const chargerRecruteur = useCallback(async (recruteurId: string) => {
    if (recruteurs[recruteurId]) return
    setLoadingRecruteurs(prev => ({ ...prev, [recruteurId]: true }))
    try {
      const recruteurData = await adminApi.getUserById(recruteurId)
      setRecruteurs(prev => ({ ...prev, [recruteurId]: recruteurData }))

      if (recruteurData.photoProfilFileId) {
        try {
          const url = await fileApi.getFileHttpUrl(recruteurData.photoProfilFileId)
          setRecruteurPhotoUrls(prev => ({ ...prev, [recruteurId]: url }))
        } catch (error) {
          console.error('Erreur chargement photo recruteur:', error)
        }
      }
    } catch (error) {
      console.error('❌ Erreur chargement recruteur:', error)
    } finally {
      setLoadingRecruteurs(prev => ({ ...prev, [recruteurId]: false }))
    }
  }, [recruteurs])

  // ============================================================
  // CHARGER ENTREPRISE
  // ============================================================
  const chargerEntreprise = useCallback(async (entrepriseId: string) => {
    setLoadingEntreprises(prev => ({ ...prev, [entrepriseId]: true }))
    try {
      const entrepriseData = await entrepriseApi.getEntrepriseById(entrepriseId)
      setEntreprises(prev => ({ ...prev, [entrepriseId]: entrepriseData }))

      if (entrepriseData.logoUrl) {
        try {
          const url = await fileApi.getFileHttpfUrl(entrepriseData.logoUrl)
          setLogoUrls(prev => ({ ...prev, [entrepriseId]: url }))
        } catch (error) {
          console.error('Erreur chargement logo:', error)
        }
      }
    } catch (error) {
      console.error('❌ Erreur chargement entreprise:', error)
    } finally {
      setLoadingEntreprises(prev => ({ ...prev, [entrepriseId]: false }))
    }
  }, [entreprises])

  // ============================================================
  // CHARGER OFFRE
  // ============================================================
  const chargerOffre = useCallback(async (offreId: string) => {
    if (offres[offreId]) return
    setLoadingOffres(prev => ({ ...prev, [offreId]: true }))
    try {
      const offreData = await offreApi.getById(offreId)
      setOffres(prev => ({ ...prev, [offreId]: offreData }))

      if (offreData.entrepriseId) {
        await chargerEntreprise(offreData.entrepriseId)
      }
      if (offreData.recruteurId) {
        await chargerRecruteur(offreData.recruteurId)
      }
    } catch (error) {
      console.error('❌ Erreur chargement offre:', error)
    } finally {
      setLoadingOffres(prev => ({ ...prev, [offreId]: false }))
    }
  }, [offres, chargerRecruteur, chargerEntreprise])

  // ============================================================
  // CHARGER CANDIDATURES
  // ============================================================
  useEffect(() => {
    const chargerCandidatures = async () => {
      try {
        setLoading(true)
        const data = await candidatureApi.mesCandidatures()
        setCandidatures(data)
        setCandidaturesFiltrees(data)

        const offreIds = [...new Set(data.map(c => c.offreId).filter(Boolean))]
        for (const offreId of offreIds) {
          await chargerOffre(offreId)
        }
      } catch (err) {
        const message = extraireMessageErreur(err)
        setErreur(message)
        notifier('erreur', message)
      } finally {
        setLoading(false)
      }
    }
    chargerCandidatures()
  }, [notifier, chargerOffre])

  // ============================================================
  // FILTRER & TRIER
  // ============================================================
  useEffect(() => {
    let resultats = [...candidatures]

    if (filtreStatut !== 'TOUS') {
      resultats = resultats.filter(c => c.statut === filtreStatut)
    }

    if (recherche.trim()) {
      const terme = recherche.toLowerCase().trim()
      resultats = resultats.filter(c => {
        const offre = offres[c.offreId]
        const entreprise = offre?.entrepriseId ? entreprises[offre.entrepriseId] : null
        return (c.offreTitre?.toLowerCase().includes(terme) ||
                c.entrepriseNom?.toLowerCase().includes(terme) ||
                offre?.titre?.toLowerCase().includes(terme) ||
                entreprise?.nom?.toLowerCase().includes(terme) ||
                offre?.description?.toLowerCase().includes(terme) ||
                c.id.toLowerCase().includes(terme))
      })
    }

    resultats.sort((a, b) => {
      if (tri === 'date') {
        const dateA = new Date(a.dateSoumission).getTime()
        const dateB = new Date(b.dateSoumission).getTime()
        return ordreTri === 'desc' ? dateB - dateA : dateA - dateB
      } else {
        const scoreA = a.scoreTechnique ?? 0
        const scoreB = b.scoreTechnique ?? 0
        return ordreTri === 'desc' ? scoreB - scoreA : scoreA - scoreB
      }
    })

    setCandidaturesFiltrees(resultats)
  }, [candidatures, filtreStatut, recherche, tri, ordreTri, offres, entreprises])

  const getStatutCount = (statut: string) => {
    if (statut === 'TOUS') return candidatures.length
    return candidatures.filter(c => c.statut === statut).length
  }

  const statutsDisponibles: { value: FiltreStatut; label: string }[] = [
    { value: 'TOUS', label: 'Toutes' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'ENTRETIEN', label: 'Entretien' },
    { value: 'ACCEPTE', label: 'Acceptées' },
    { value: 'REFUSE', label: 'Refusées' }
  ]

  // ============================================================
  // GETTERS
  // ============================================================
  const getLogoEntreprise = (offreId: string): string | null => {
    const offre = offres[offreId]
    if (!offre || !offre.entrepriseId) return null
    return logoUrls[offre.entrepriseId] || null
  }

  const getNomEntreprise = (offreId: string): string => {
    const offre = offres[offreId]
    if (!offre || !offre.entrepriseId) return offre?.entrepriseNom || 'Entreprise'
    const entreprise = entreprises[offre.entrepriseId]
    return entreprise?.nom || offre?.entrepriseNom || 'Entreprise'
  }

  const getLocalisation = (offreId: string): string | null => {
    const offre = offres[offreId]
    return offre?.localisation || null
  }

  const getTypeContrat = (offreId: string): string | null => {
    const offre = offres[offreId]
    return offre?.typeContrat || null
  }

  const getDescriptionOffre = (offreId: string): string => {
    const offre = offres[offreId]
    return offre?.description || ''
  }

  const getRecruteur = (offreId: string): RecruteurInfo | null => {
    const offre = offres[offreId]
    if (!offre || !offre.recruteurId) return null
    return recruteurs[offre.recruteurId] || null
  }

  const getRecruteurPhoto = (offreId: string): string | null => {
    const offre = offres[offreId]
    if (!offre || !offre.recruteurId) return null
    return recruteurPhotoUrls[offre.recruteurId] || null
  }

  const stats = {
    total: candidatures.length,
    enAttente: candidatures.filter(c => c.statut === 'EN_ATTENTE').length,
    entretien: candidatures.filter(c => c.statut === 'ENTRETIEN').length,
    acceptees: candidatures.filter(c => c.statut === 'ACCEPTE').length,
    refusees: candidatures.filter(c => c.statut === 'REFUSE').length
  }

  // ============================================================
  // CHARGEMENT
  // ============================================================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-slate-700" />
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Chargement de vos candidatures...
          </p>
        </div>
      </div>
    )
  }

  if (erreur) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <FaExclamationTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Une erreur est survenue
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{erreur}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 min-h-screen bg-white dark:bg-slate-950">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Espace candidat
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3 mt-1">
            Mes candidatures
            <span className="text-sm font-semibold text-white bg-indigo-600 dark:bg-indigo-500 px-3 py-0.5 rounded-full">
              {stats.total}
            </span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Suivez l'évolution de vos candidatures en temps réel
          </p>
        </div>

        <div className="flex gap-4 sm:gap-6 flex-wrap">
          <div className="text-center">
            <span className="block text-xl font-bold text-amber-600 dark:text-amber-400">{stats.enAttente}</span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">En attente</span>
          </div>
          <div className="text-center">
            <span className="block text-xl font-bold text-indigo-600 dark:text-indigo-400">{stats.entretien}</span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Entretiens</span>
          </div>
          <div className="text-center">
            <span className="block text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.acceptees}</span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Acceptées</span>
          </div>
          <div className="text-center">
            <span className="block text-xl font-bold text-rose-600 dark:text-rose-400">{stats.refusees}</span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Refusées</span>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-2.5 mb-7 border border-slate-200 dark:border-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative flex-1 min-w-[150px]">
            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-3 h-3" />
            <input
              type="text"
              placeholder="Rechercher une candidature..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-7 pr-6 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-300 dark:focus:border-indigo-600 transition-all"
            />
            {recherche && (
              <button
                onClick={() => setRecherche('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <FaTimes className="w-2.5 h-2.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 flex-wrap ml-auto">
            {statutsDisponibles.map((s) => (
              <button
                key={s.value}
                onClick={() => setFiltreStatut(s.value)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap ${
                  filtreStatut === s.value
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {s.label}
                <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-bold ${
                  filtreStatut === s.value
                    ? 'bg-white/50 dark:bg-white/10'
                    : 'bg-slate-200/70 dark:bg-slate-700/70 text-slate-500 dark:text-slate-400'
                }`}>
                  {getStatutCount(s.value)}
                </span>
              </button>
            ))}

            <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 flex-shrink-0 ml-1">
              <button
                onClick={() => {
                  if (tri === 'date') {
                    setOrdreTri(ordreTri === 'desc' ? 'asc' : 'desc')
                  } else {
                    setTri('date')
                    setOrdreTri('desc')
                  }
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                  tri === 'date'
                    ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <FaCalendarAlt className="w-2.5 h-2.5" />
                Date
                {tri === 'date' && (ordreTri === 'desc' ? <FaSortAmountDown className="w-2.5 h-2.5" /> : <FaSortAmountUp className="w-2.5 h-2.5" />)}
              </button>
              <button
                onClick={() => {
                  if (tri === 'score') {
                    setOrdreTri(ordreTri === 'desc' ? 'asc' : 'desc')
                  } else {
                    setTri('score')
                    setOrdreTri('desc')
                  }
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                  tri === 'score'
                    ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <FaChartLine className="w-2.5 h-2.5" />
                Score
                {tri === 'score' && (ordreTri === 'desc' ? <FaSortAmountDown className="w-2.5 h-2.5" /> : <FaSortAmountUp className="w-2.5 h-2.5" />)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* LISTE */}
      {candidaturesFiltrees.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-14 text-center">
          <div className="max-w-sm mx-auto">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center">
              <FaBriefcase className="w-6 h-6 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1.5">
              {candidatures.length === 0 ? 'Aucune candidature pour le moment' : 'Aucun résultat pour votre recherche'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              {candidatures.length === 0
                ? 'Les offres auxquelles vous postulez apparaitront ici, avec leur statut à jour.'
                : 'Essayez de modifier vos filtres ou votre recherche.'}
            </p>
            {candidatures.length === 0 && (
              <Link
                to="/offres"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white text-sm font-medium rounded-xl transition-all shadow-sm"
              >
                Découvrir les offres
                <FaArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {candidaturesFiltrees.map((candidature) => {
            const statutInfo = getStatutInfo(candidature.statut)
            const score = candidature.scoreTechnique
            const logoEntreprise = getLogoEntreprise(candidature.offreId)
            const nomEntreprise = getNomEntreprise(candidature.offreId)
            const localisation = getLocalisation(candidature.offreId)
            const typeContrat = getTypeContrat(candidature.offreId)
            const descriptionOffre = getDescriptionOffre(candidature.offreId)
            const offre = offres[candidature.offreId]
            const recruteur = getRecruteur(candidature.offreId)
            const recruteurPhoto = getRecruteurPhoto(candidature.offreId)

            return (
              <Link
                to={`/candidatures/${candidature.id}`}
                key={candidature.id}
                className="group relative flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-900/50 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
              >
                {/* STATUT - en absolute, ne prend plus de place horizontale */}
                <div className="absolute top-4 right-4 z-10">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statutInfo.bg} ${statutInfo.color} ${statutInfo.borderColor}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${statutInfo.dot}`} />
                    {statutInfo.label}
                  </span>
                </div>

                {/* HEADER CARD : LOGO + NOM ENTREPRISE + TITRE OFFRE + SCORE */}
                {/* ✅ MODIFICATION : pr-24 → pr-0, gap-4 → gap-3, mt-3 → mt-0, w-20 → w-16 */}
                <div className="flex items-start gap-3 mb-5">
                  <div className="relative flex-shrink-0">
                    {logoEntreprise ? (
                      <img
                        src={logoEntreprise}
                        alt={nomEntreprise}
                        className="w-24 h-24 rounded-2xl object-cover ring-4 ring-slate-50 dark:ring-slate-800 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        onError={(e) => {
                          ;(e.target as HTMLImageElement).src =
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(nomEntreprise?.[0] || 'E')}&background=7C3AED&color=fff&size=192&bold=true&rounded=true`
                        }}
                      />
                    ) : (
                      <img
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(nomEntreprise?.[0] || 'E')}&background=7C3AED&color=fff&size=192&bold=true&rounded=true`}
                        alt={nomEntreprise}
                        className="w-16 h-16 rounded-2xl object-cover ring-4 ring-slate-50 dark:ring-slate-800"
                      />
                    )}
                    {(score !== null && score !== undefined) && (
                      <span className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white dark:border-slate-900 bg-white dark:bg-slate-900 text-[10px] font-bold ${getScoreColor(score)}`}>
                        {Math.round(score)}
                      </span>
                    )}
                  </div>

                  {/* ✅ La zone de texte prend maintenant TOUTE la largeur restante */}
                  <div className="flex-1 min-w-0 mt-5 pt-1">
                    <h3
                      className="text-sm font-semibold text-slate-900 dark:text-white leading-tight truncate w-full"
                      title={nomEntreprise}
                    >
                      {nomEntreprise}
                    </h3>
                    <p
                      className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate w-full"
                      title={offre?.titre || candidature.offreTitre || 'Offre'}
                    >
                      {offre?.titre || candidature.offreTitre || 'Offre'}
                    </p>
                    <div className="flex items-center gap-1 mt-1.5">
                      {[1, 2, 3, 4, 5].map((etoile) => (
                        <FaStar
                          key={etoile}
                          className={`w-3 h-3 flex-shrink-0 ${
                            Math.round((score || 0) / 20) >= etoile
                              ? 'text-amber-400'
                              : 'text-slate-200 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* LOCALISATION + CONTRAT */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-3">
                  {localisation && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <FaMapMarkerAlt className="w-3 h-3 flex-shrink-0" />
                      {localisation}
                    </p>
                  )}
                  {typeContrat && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <FaBriefcase className="w-3 h-3 flex-shrink-0" />
                      {typeContrat}
                    </p>
                  )}
                </div>

                {/* DESCRIPTION */}
                <div className="mb-3 p-3 bg-slate-100/50 dark:bg-slate-800/50 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-1.5">
                    <FaAlignLeft className="w-3 h-3 mt-0.5 flex-shrink-0 text-slate-400" />
                    <span className="line-clamp-3">
                      {truncateText(descriptionOffre, 150)}
                    </span>
                  </p>
                </div>

                {/* RECRUTEUR */}
                {recruteur && (
                  <div className="flex items-center gap-2.5 mb-3 p-2 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-lg border border-indigo-100/50 dark:border-indigo-800/30">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0 ring-2 ring-white dark:ring-slate-800">
                      {recruteurPhoto ? (
                        <img
                          src={recruteurPhoto}
                          alt={`${recruteur.prenom} ${recruteur.nom}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const name = `${recruteur.prenom || 'R'} ${recruteur.nom || 'Recruteur'}`
                            ;(e.target as HTMLImageElement).src =
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=64&bold=true&rounded=true`
                          }}
                        />
                      ) : (
                        <FaUserTie className="w-3.5 h-3.5 text-indigo-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-900 dark:text-white truncate flex items-center gap-1">
                        <FaUserTie className="w-2.5 h-2.5 text-indigo-500 flex-shrink-0" />
                        {recruteur.prenom} {recruteur.nom}
                      </p>
                      <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                        {recruteur.poste || 'Recruteur'}
                      </p>
                    </div>
                  </div>
                )}

                {/* DATE */}
                <div className="flex items-center gap-1.5 mb-3 text-xs text-slate-400 dark:text-slate-500">
                  <FaCalendarAlt className="w-3 h-3 flex-shrink-0" />
                  <span>Soumise le {new Date(candidature.dateSoumission).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}</span>
                </div>

                {/* FOOTER */}
                <div className="mt-auto pt-2 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <FaFileAlt className="w-3 h-3" />
                      Dossier {candidature.id.slice(0, 8)}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      <FaEye className="w-3.5 h-3.5" />
                      Voir le détail
                      <FaChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}