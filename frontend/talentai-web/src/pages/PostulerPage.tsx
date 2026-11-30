// src/pages/PostulerPage.tsx
import { useState, type FormEvent, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { candidatureApi } from '@/api/candidatureApi'
import { extraireMessageErreur } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { useAuth } from '@/context/AuthContext'
import { offreApi } from '@/api/offreApi'
import { fileApi, type FichierResponseDTO } from '@/api/fileApi'
import { adminApi } from '@/api/adminApi'
import { entrepriseApi } from '@/api/entrepriseApi'
import { aiService } from '@/services/ai.service'
import {
  FaFilePdf,
  FaFileAlt,
  FaCheckCircle,
  FaSpinner,
  FaArrowLeft,
  FaPaperPlane,
  FaUpload,
  FaEdit,
  FaTimesCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaBuilding,
  FaClock,
  FaStar,
  FaBriefcase,
  FaGraduationCap,
  FaLock,
  FaTrashAlt,
  FaHourglassHalf,
  FaUserCheck,
  FaUserTimes,
  FaEye,
  FaUndo,
  FaBrain,
  FaUserCircle,
  FaExternalLinkAlt,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaCheck,
  FaGlobe,
  FaCalendarAlt,
  FaChevronRight,
  FaUserTie,
  FaTags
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
        primaryBg: 'bg-violet-800',
        primaryBgHover: 'hover:bg-violet-900',
        primaryBgDark: 'dark:bg-violet-700',
        primaryBgDarkHover: 'dark:hover:bg-violet-600',
        borderPrimary: 'border-violet-700 dark:border-violet-500',
        borderPrimaryLight: 'border-violet-200 dark:border-violet-900',
        borderPrimaryBg: 'bg-violet-50 dark:bg-violet-950/30',
        textPrimary: 'text-violet-800 dark:text-violet-400',
        textPrimary500: 'text-violet-700 dark:text-violet-500',
        textPrimary900: 'text-violet-900 dark:text-violet-500',
        focusBorder: 'focus:border-violet-700 dark:focus:border-violet-500',
        focusRing: 'focus:ring-violet-700 dark:focus:ring-violet-500',
        bgPrimaryTint: 'bg-violet-50/50 dark:bg-violet-950/20',
        bgPrimaryTintSoft: 'bg-violet-50/40 dark:bg-violet-950/20',
        bgProgress: 'bg-violet-700 dark:bg-violet-500',
        borderSelected: 'border-violet-700 dark:border-violet-500',
        avatarBg: '6366f1',
        gradientFrom: 'from-violet-800',
        gradientTo: 'to-violet-600',
        ringPrimary: 'ring-violet-500/20',
        accentBg: 'bg-violet-500',
      };
    case 'ADMINISTRATEUR':
      return {
        primaryBg: 'bg-indigo-800',
        primaryBgHover: 'hover:bg-indigo-900',
        primaryBgDark: 'dark:bg-indigo-700',
        primaryBgDarkHover: 'dark:hover:bg-indigo-600',
        borderPrimary: 'border-indigo-700 dark:border-indigo-500',
        borderPrimaryLight: 'border-indigo-200 dark:border-indigo-900',
        borderPrimaryBg: 'bg-indigo-50 dark:bg-indigo-950/30',
        textPrimary: 'text-indigo-800 dark:text-indigo-400',
        textPrimary500: 'text-indigo-700 dark:text-indigo-500',
        textPrimary900: 'text-indigo-900 dark:text-indigo-500',
        focusBorder: 'focus:border-indigo-700 dark:focus:border-indigo-500',
        focusRing: 'focus:ring-indigo-700 dark:focus:ring-indigo-500',
        bgPrimaryTint: 'bg-indigo-50/50 dark:bg-indigo-950/20',
        bgPrimaryTintSoft: 'bg-indigo-50/40 dark:bg-indigo-950/20',
        bgProgress: 'bg-indigo-700 dark:bg-indigo-500',
        borderSelected: 'border-indigo-700 dark:border-indigo-500',
        avatarBg: '4f46e5',
        gradientFrom: 'from-indigo-800',
        gradientTo: 'to-indigo-600',
        ringPrimary: 'ring-indigo-500/20',
        accentBg: 'bg-indigo-500',
      };
    case 'CANDIDAT':
    default:
      return {
        primaryBg: 'bg-amber-800',
        primaryBgHover: 'hover:bg-amber-900',
        primaryBgDark: 'dark:bg-amber-700',
        primaryBgDarkHover: 'dark:hover:bg-amber-600',
        borderPrimary: 'border-amber-700 dark:border-amber-500',
        borderPrimaryLight: 'border-amber-200 dark:border-amber-900',
        borderPrimaryBg: 'bg-amber-50 dark:bg-amber-950/30',
        textPrimary: 'text-amber-800 dark:text-amber-400',
        textPrimary500: 'text-amber-700 dark:text-amber-500',
        textPrimary900: 'text-amber-900 dark:text-amber-500',
        focusBorder: 'focus:border-amber-700 dark:focus:border-amber-500',
        focusRing: 'focus:ring-amber-700 dark:focus:ring-amber-500',
        bgPrimaryTint: 'bg-amber-50/50 dark:bg-amber-950/20',
        bgPrimaryTintSoft: 'bg-amber-50/40 dark:bg-amber-950/20',
        bgProgress: 'bg-amber-700 dark:bg-amber-500',
        borderSelected: 'border-amber-700 dark:border-amber-500',
        avatarBg: 'f59e0b',
        gradientFrom: 'from-amber-800',
        gradientTo: 'to-amber-600',
        ringPrimary: 'ring-amber-500/20',
        accentBg: 'bg-amber-500',
      };
  }
};

// ============================================================
// TYPES
// ============================================================
interface CvResume {
  id: string
  nom: string
  nomOriginal: string
  estPrincipal: boolean
  dateCreation: string
  type: string
  taille: number
}

interface LettreResume {
  id: string
  titre: string
  nomOriginal: string
  estParDefaut: boolean
  dateCreation: string
  type: string
  taille: number
}

interface CandidatureExistante {
  id: string
  statut: 'EN_ATTENTE' | 'ENTRETIEN' | 'ACCEPTE' | 'REFUSE'
  dateSoumission: string
  scoreTechnique?: number | null
  estAnnulee?: boolean
}

interface OffreData {
  id: string
  titre: string
  description: string
  entrepriseNom: string
  entrepriseId?: string
  recruteurId: string
  statut: string
  dateExpiration: string
  dateCreation?: string
  competencesRequises?: string[] | string
  experienceRequise?: string | number
  educationRequise?: string
  secteur?: string
  typeContrat?: string
  localisation?: string
  [key: string]: any
}

interface RecruteurInfo {
  id: string
  email: string
  prenom: string
  nom: string
  poste?: string
  photoProfilFileId?: string
  photoProfilUrl?: string
  entrepriseNom?: string
}

interface EntrepriseInfo {
  id: string
  nom: string
  secteurActivite?: string
  siteWeb?: string
  description?: string
  logoFileId?: string
  logoUrl?: string
  verifiee?: boolean
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export function PostulerPage() {
  const { offreId } = useParams<{ offreId: string }>()
  const navigate = useNavigate()
  const { notifier } = useToast()
  const { user, isAuthenticated, userId, isLoading: authLoading } = useAuth()

  const role = getUserRole()
  const colors = getRoleColors(role)

  // ============================================================
  // ÉTATS
  // ============================================================
  const [offre, setOffre] = useState<OffreData | null>(null)
  const [loadingOffre, setLoadingOffre] = useState(true)
  const [offreVerifiee, setOffreVerifiee] = useState(false)
  const [erreurOffre, setErreurOffre] = useState<string | null>(null)

  const [recruteur, setRecruteur] = useState<RecruteurInfo | null>(null)
  const [loadingRecruteur, setLoadingRecruteur] = useState(false)

  const [entreprise, setEntreprise] = useState<EntrepriseInfo | null>(null)
  const [loadingEntreprise, setLoadingEntreprise] = useState(false)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)

  const [cvs, setCvs] = useState<CvResume[]>([])
  const [lettres, setLettres] = useState<LettreResume[]>([])
  const [loadingDocuments, setLoadingDocuments] = useState(true)

  const [candidatureExistante, setCandidatureExistante] = useState<CandidatureExistante | null>(null)
  const [loadingCandidature, setLoadingCandidature] = useState(true)
  const [annulationEnCours, setAnnulationEnCours] = useState(false)

  const [choixCv, setChoixCv] = useState<'principal' | 'existant' | 'nouveau'>('principal')
  const [cvId, setCvId] = useState('')
  const [cvFile, setCvFile] = useState<File | null>(null)

  const [choixLettre, setChoixLettre] = useState<'parDefaut' | 'existant' | 'nouvelle' | 'aucune'>('parDefaut')
  const [lettreId, setLettreId] = useState('')
  const [lettreContenu, setLettreContenu] = useState('')
  const [lettreTitre, setLettreTitre] = useState('')

  const [erreur, setErreur] = useState<string | null>(null)
  const [envoiEnCours, setEnvoiEnCours] = useState(false)
  const [succes, setSucces] = useState(false)

  const [uploadingCv, setUploadingCv] = useState(false)
  const [uploadingLettre, setUploadingLettre] = useState(false)

  const [analyseEnCours, setAnalyseEnCours] = useState(false)
  const [analyseResultat, setAnalyseResultat] = useState<any>(null)
  const [analyseErreur, setAnalyseErreur] = useState<string | null>(null)
  const [candidatureIdCreee, setCandidatureIdCreee] = useState<string | null>(null)

  // ============================================================
  // EFFETS
  // ============================================================
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      notifier('erreur', 'Vous devez être connecté pour postuler')
      navigate('/connexion', { state: { from: `/postuler/${offreId}` } })
      return
    }
    if (!authLoading && isAuthenticated && !userId) {
      notifier('erreur', 'Erreur de session, veuillez vous reconnecter')
      navigate('/connexion')
    }
  }, [authLoading, isAuthenticated, userId, navigate, offreId, notifier])

  useEffect(() => {
    const verifierOffreEtCandidature = async () => {
      if (!offreId) {
        setErreurOffre('Offre non spécifiée')
        setLoadingOffre(false)
        setLoadingCandidature(false)
        return
      }

      if (!isAuthenticated || !userId) {
        return
      }

      try {
        setLoadingOffre(true)
        setLoadingCandidature(true)

        const offreData = await offreApi.getById(offreId)
        setOffre(offreData)
        setOffreVerifiee(true)

        if (offreData && offreData.recruteurId) {
          try {
            setLoadingRecruteur(true)
            const recruteurData = await adminApi.getUserById(offreData.recruteurId)

            let photoUrl = null
            if (recruteurData.photoProfilFileId) {
              try {
                photoUrl = await fileApi.getFileHttpUrl(recruteurData.photoProfilFileId)
              } catch (error) {
                console.error('Erreur chargement photo recruteur:', error)
              }
            }

            setRecruteur({
              id: recruteurData.id,
              email: recruteurData.email || '',
              prenom: recruteurData.prenom || '',
              nom: recruteurData.nom || '',
              poste: recruteurData.poste || '',
              photoProfilFileId: recruteurData.photoProfilFileId,
              photoProfilUrl: photoUrl || undefined,
              entrepriseNom: recruteurData.entrepriseNom || ''
            })
          } catch (error) {
            console.error('❌ Erreur chargement recruteur:', error)
            setRecruteur(null)
          } finally {
            setLoadingRecruteur(false)
          }
        }

        if (offreData && offreData.entrepriseId) {
          try {
            setLoadingEntreprise(true)
            const entrepriseData = await entrepriseApi.getByRecruteurId(offreData.recruteurId)

            let logo = null
            if (entrepriseData.logoUrl) {
              try {
                logo = await fileApi.getFileHttpfUrl(entrepriseData.logoUrl)
              } catch (error) {
                console.error('Erreur chargement logo entreprise:', error)
              }
            }

            setEntreprise({
              id: entrepriseData.id,
              nom: entrepriseData.nom || '',
              secteurActivite: entrepriseData.secteurActivite || '',
              siteWeb: entrepriseData.siteWeb || '',
              description: entrepriseData.description || '',
              logoFileId: entrepriseData.logoFileId,
              logoUrl: logo || undefined,
              verifiee: entrepriseData.verifiee || false
            })

            if (logo) setLogoUrl(logo)
          } catch (error) {
            console.error('❌ Erreur chargement entreprise:', error)
            setEntreprise(null)
          } finally {
            setLoadingEntreprise(false)
          }
        }

        const statutOffre = offreData.statut?.toUpperCase() || ''
        if (!['ACTIVE', 'PUBLIEE', 'OUVERTE'].includes(statutOffre)) {
          setErreurOffre('Cette offre n\'est plus disponible')
          notifier('erreur', 'Offre non disponible')
          return
        }

        if (offreData.recruteurId && offreData.recruteurId === userId) {
          setErreurOffre('Vous ne pouvez pas postuler à votre propre offre')
          notifier('erreur', 'Action non autorisée')
          return
        }

        if (offreData.dateExpiration) {
          const dateExpiration = new Date(offreData.dateExpiration)
          if (dateExpiration < new Date()) {
            setErreurOffre('Cette offre a expiré')
            notifier('erreur', 'Offre expirée')
            return
          }
        }

        try {
          const mesCandidatures = await candidatureApi.mesCandidatures()
          const candidatureTrouvee = mesCandidatures.find(c => c.offreId === offreId)

          if (candidatureTrouvee) {
            const estAnnulee = candidatureTrouvee.statut === 'REFUSE'
            setCandidatureExistante({
              id: candidatureTrouvee.id,
              statut: candidatureTrouvee.statut,
              dateSoumission: candidatureTrouvee.dateSoumission,
              scoreTechnique: candidatureTrouvee.scoreTechnique,
              estAnnulee: estAnnulee
            })
          } else {
            setCandidatureExistante(null)
          }
        } catch (error) {
          console.warn('⚠️ Erreur vérification candidatures:', error)
          setCandidatureExistante(null)
        } finally {
          setLoadingCandidature(false)
        }

        setErreurOffre(null)

      } catch (error: any) {
        if (error.response?.status === 404) {
          setErreurOffre('L\'offre n\'existe pas ou a été supprimée')
          notifier('erreur', 'Offre introuvable')
        } else if (error.response?.status === 403) {
          setErreurOffre('Vous n\'avez pas accès à cette offre')
          notifier('erreur', 'Accès non autorisé')
        } else {
          setErreurOffre('Erreur lors du chargement de l\'offre')
          notifier('erreur', 'Erreur technique')
        }
      } finally {
        setLoadingOffre(false)
      }
    }

    verifierOffreEtCandidature()
  }, [offreId, isAuthenticated, userId, notifier])

  const getUserFromLocalStorage = () => {
    try {
      const token = localStorage.getItem('talentai_access_token')
      if (!token) return null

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

  const loadFiles = async () => {
    try {
      setLoadingDocuments(true)

      const [cvsData, lettresData] = await Promise.all([
        fileApi.getCvs(),
        fileApi.getLettres()
      ])

      const cvsFormatted: CvResume[] = cvsData.map((file: FichierResponseDTO) => ({
        id: file.id,
        nom: file.nomOriginal || file.nom || 'CV',
        nomOriginal: file.nomOriginal || file.nom || 'CV',
        estPrincipal: file.estPrincipal || false,
        dateCreation: file.dateCreation || new Date().toISOString(),
        type: file.type || 'application/pdf',
        taille: file.taille || 0
      }))

      const lettresFormatted: LettreResume[] = lettresData.map((file: FichierResponseDTO) => ({
        id: file.id,
        titre: file.nomOriginal || file.nom || 'Lettre',
        nomOriginal: file.nomOriginal || file.nom || 'Lettre',
        estParDefaut: file.estParDefaut || false,
        dateCreation: file.dateCreation || new Date().toISOString(),
        type: file.type || 'application/pdf',
        taille: file.taille || 0
      }))

      setCvs(cvsFormatted)
      setLettres(lettresFormatted)

      const principal = cvsFormatted.find(c => c.estPrincipal)
      if (principal) setCvId(principal.id)

      const parDefaut = lettresFormatted.find(l => l.estParDefaut)
      if (parDefaut) setLettreId(parDefaut.id)

    } catch (error) {
      console.error('❌ Erreur chargement documents:', error)
      notifier('erreur', 'Erreur lors du chargement de vos documents')
    } finally {
      setLoadingDocuments(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && userId && offreVerifiee && !erreurOffre) {
      loadFiles()
    }
  }, [isAuthenticated, userId, offreVerifiee, erreurOffre])

  // ============================================================
  // FONCTIONS
  // ============================================================
  const uploadCv = async (file: File): Promise<string> => {
    try {
      setUploadingCv(true)

      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Format non supporté. Utilisez PDF, DOC ou DOCX.')
      }
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Le fichier ne doit pas dépasser 5 Mo')
      }

      await fileApi.uploadCv(file)

      const cvsData = await fileApi.getCvs()
      const newCv = cvsData[cvsData.length - 1]

      if (!newCv || !newCv.id) {
        throw new Error('Impossible de récupérer le CV téléchargé')
      }

      return newCv.id
    } catch (error) {
      console.error('❌ Erreur upload CV:', error)
      throw error
    } finally {
      setUploadingCv(false)
    }
  }

  const createLettre = async (titre: string, contenu: string): Promise<string> => {
    try {
      setUploadingLettre(true)

      if (!contenu.trim()) {
        throw new Error('Le contenu de la lettre ne peut pas être vide')
      }

      const blob = new Blob([contenu], { type: 'text/plain' })
      const fileName = `${titre || 'lettre-motivation'}.txt`
      const file = new File([blob], fileName, { type: 'text/plain' })

      await fileApi.uploadLettre(file)

      const lettresData = await fileApi.getLettres()
      const newLettre = lettresData[lettresData.length - 1]

      if (!newLettre || !newLettre.id) {
        throw new Error('Impossible de récupérer la lettre créée')
      }

      return newLettre.id
    } catch (error) {
      console.error('❌ Erreur création lettre:', error)
      throw error
    } finally {
      setUploadingLettre(false)
    }
  }

  const handleAnnulerCandidature = async () => {
    if (!candidatureExistante) return

    if (!confirm('Êtes-vous sûr de vouloir supprimer votre candidature ? Cette action est définitive.')) {
      return
    }

    setAnnulationEnCours(true)
    try {
      await candidatureApi.supprimer(candidatureExistante.id)

      notifier('succes', '✅ Votre candidature a été supprimée avec succès')
      setCandidatureExistante(null)

    } catch (error) {
      const message = extraireMessageErreur(error)
      notifier('erreur', message)
    } finally {
      setAnnulationEnCours(false)
    }
  }

  const getFileUrls = async (cvFileId: string, lettreFileId?: string) => {
    try {
      const [cvUrl, lettreUrl] = await Promise.all([
        fileApi.getFileHttpUrl(cvFileId),
        lettreFileId ? fileApi.getFileHttpUrl(lettreFileId) : Promise.resolve(null)
      ])
      return { cvUrl, lettreUrl }
    } catch (error) {
      console.error('❌ Erreur récupération URLs:', error)
      return { cvUrl: null, lettreUrl: null }
    }
  }

  const construireJobDescriptionEnrichie = (offreData: OffreData): string => {
    const parties: string[] = []

    parties.push(`Poste: ${offreData.titre || 'Non spécifié'}`)
    parties.push(`Entreprise: ${offreData.entrepriseNom || 'Non spécifiée'}`)

    if (offreData.description) {
      parties.push(`Description: ${offreData.description}`)
    }

    if (offreData.competencesRequises) {
      if (Array.isArray(offreData.competencesRequises)) {
        parties.push(`Compétences requises: ${offreData.competencesRequises.join(', ')}`)
      } else if (typeof offreData.competencesRequises === 'string') {
        parties.push(`Compétences requises: ${offreData.competencesRequises}`)
      }
    }

    if (offreData.experienceRequise) {
      parties.push(`Expérience requise: ${offreData.experienceRequise} années`)
    }

    if (offreData.educationRequise) {
      parties.push(`Niveau d'éducation requis: ${offreData.educationRequise}`)
    }

    if (offreData.secteur) {
      parties.push(`Secteur: ${offreData.secteur}`)
    }
    if (offreData.typeContrat) {
      parties.push(`Type de contrat: ${offreData.typeContrat}`)
    }
    if (offreData.localisation) {
      parties.push(`Localisation: ${offreData.localisation}`)
    }

    return parties.join('\n')
  }

  const lancerAnalyseIA = async (
    candidatureId: string,
    cvFileId: string,
    lettreFileId: string | undefined,
    offreData: OffreData,
    candidatEmail: string,
    candidatPrenom: string,
    candidatNom: string
  ) => {
    setAnalyseEnCours(true)
    setAnalyseErreur(null)

    try {
      console.log('🧠 Début de l\'analyse IA pour la candidature:', candidatureId)

      const { cvUrl, lettreUrl } = await getFileUrls(cvFileId, lettreFileId)
      const jobDescriptionEnrichie = construireJobDescriptionEnrichie(offreData)

      console.log('📝 Job Description enrichie:', jobDescriptionEnrichie)

      const payload = {
        candidatureId: candidatureId,
        candidatId: userId,
        recruteurId: offreData.recruteurId || '',
        offreId: offreId,
        cvFileId: cvFileId,
        lettreFileId: lettreFileId,
        cvUrl: cvUrl,
        lettreUrl: lettreUrl,
        jobDescription: jobDescriptionEnrichie,
        jobTitle: offreData.titre || '',
        companyName: offreData.entrepriseNom || '',
        offreTitre: offreData.titre || '',
        recruteurEmail: recruteur?.email || '',
        recruteurPrenom: recruteur?.prenom || '',
        candidatPrenom: candidatPrenom,
        candidatNom: candidatNom,
      }

      console.log('📤 Envoi du payload complet:', payload)

      const result = await aiService.analyze(payload)

      console.log('✅ Analyse IA terminée:', result)
      setAnalyseResultat(result)

      if (result.overallScore !== undefined && result.overallScore !== null) {
        notifier('succes', `🧠 Analyse IA terminée - Score global: ${Math.round(result.overallScore)}%`)
      } else if (result.scoreTechnique !== undefined && result.scoreTechnique !== null) {
        notifier('succes', `🧠 Analyse IA terminée - Score technique: ${Math.round(result.scoreTechnique)}%`)
      } else {
        notifier('succes', '🧠 Analyse IA terminée avec succès')
      }

    } catch (error) {
      console.error('❌ Erreur lors de l\'analyse IA:', error)
      const message = extraireMessageErreur(error)
      setAnalyseErreur(message)
      notifier('erreur', `Analyse IA: ${message}`)
    } finally {
      setAnalyseEnCours(false)
    }
  }

  // ============================================================
  // SOUMISSION DU FORMULAIRE + ANALYSE IA
  // ============================================================
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!isAuthenticated || !userId) {
      notifier('erreur', 'Vous devez être connecté pour postuler')
      navigate('/connexion', { state: { from: `/postuler/${offreId}` } })
      return
    }

    if (candidatureExistante && !candidatureExistante.estAnnulee) {
      notifier('erreur', 'Vous avez déjà postulé à cette offre')
      return
    }

    if (!offreVerifiee || !offre || erreurOffre) {
      notifier('erreur', 'Cette offre n\'est pas disponible')
      navigate('/offres')
      return
    }

    if (offre.recruteurId && offre.recruteurId === userId) {
      notifier('erreur', 'Vous ne pouvez pas postuler à votre propre offre')
      navigate(`/offres/${offreId}`)
      return
    }

    if (!offreId) {
      notifier('erreur', 'Offre invalide')
      return
    }

    setErreur(null)
    setEnvoiEnCours(true)

    try {
      let finalCvId = cvId
      let finalLettreId = lettreId

      if (choixCv === 'nouveau') {
        if (!cvFile) throw new Error('Veuillez sélectionner un fichier CV')
        finalCvId = await uploadCv(cvFile)
      } else if (choixCv === 'principal') {
        const principal = cvs.find(c => c.estPrincipal)
        if (!principal) throw new Error('Aucun CV principal trouvé.')
        finalCvId = principal.id
      } else if (choixCv === 'existant') {
        if (!cvId) throw new Error('Veuillez sélectionner un CV')
        finalCvId = cvId
      }

      if (choixLettre === 'nouvelle') {
        if (!lettreContenu.trim()) throw new Error('Veuillez rédiger le contenu de votre lettre')
        finalLettreId = await createLettre(
          lettreTitre || `Lettre pour ${offre?.titre || 'poste'}`,
          lettreContenu
        )
      } else if (choixLettre === 'parDefaut') {
        const parDefaut = lettres.find(l => l.estParDefaut)
        finalLettreId = parDefaut ? parDefaut.id : undefined as any
      } else if (choixLettre === 'existant') {
        if (!lettreId) throw new Error('Veuillez sélectionner une lettre')
        finalLettreId = lettreId
      } else if (choixLettre === 'aucune') {
        finalLettreId = undefined as any
      }

      const userFromStorage = getUserFromLocalStorage()
      const candidatEmail = userFromStorage?.email || ''
      const candidatPrenom = userFromStorage?.prenom || ''
      const candidatNom = userFromStorage?.nom || ''

      const recruteurId = offre?.recruteurId || ''
      const recruteurEmail = recruteur?.email || ''
      const recruteurPrenom = recruteur?.prenom || ''
      const offreTitre = offre?.titre || ''

      const candidatureData = {
        offreId: offreId,
        cvId: finalCvId,
        ...(finalLettreId ? { lettreMotivationId: finalLettreId } : {}),
        candidatEmail: candidatEmail,
        candidatPrenom: candidatPrenom,
        candidatNom: candidatNom,
        recruteurId: recruteurId,
        recruteurEmail: recruteurEmail,
        recruteurPrenom: recruteurPrenom,
        offreTitre: offreTitre
      }

      console.log('📤 Envoi de la candidature:', candidatureData)

      const response = await candidatureApi.postuler(candidatureData)
      const nouvelleCandidatureId = response.id

      console.log('✅ Candidature créée avec ID:', nouvelleCandidatureId)
      setCandidatureIdCreee(nouvelleCandidatureId)

      if (candidatureExistante && candidatureExistante.estAnnulee) {
        setCandidatureExistante(null)
      }

      setSucces(true)
      notifier('succes', '✅ Votre candidature a été envoyée avec succès !')

      await lancerAnalyseIA(
        nouvelleCandidatureId,
        finalCvId,
        finalLettreId,
        offre,
        candidatEmail,
        candidatPrenom,
        candidatNom
      )

      setTimeout(() => {
        navigate(`/candidatures/${nouvelleCandidatureId}`)
      }, 3000)

    } catch (err) {
      const message = extraireMessageErreur(err)
      setErreur(message)
      notifier('erreur', message)
    } finally {
      setEnvoiEnCours(false)
    }
  }

  // ============================================================
  // RENDU
  // ============================================================
  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] gap-4 bg-slate-50 dark:bg-slate-950">
        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
        <p className="text-base text-slate-500 dark:text-slate-400">Vérification de l'authentification…</p>
      </div>
    )
  }

  if (!isAuthenticated || !userId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] gap-6 text-center bg-slate-50 dark:bg-slate-950">
        <div className="w-16 h-16 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
          <FaExclamationTriangle className="w-6 h-6 text-amber-700 dark:text-amber-400" />
        </div>
        <h2 className="font-serif text-3xl text-slate-900 dark:text-white">Accès restreint</h2>
        <p className="text-base text-slate-500 dark:text-slate-400 max-w-md">
          Vous devez être connecté pour accéder à ce dossier de candidature.
        </p>
        <button
          onClick={() => navigate('/connexion', { state: { from: `/postuler/${offreId}` } })}
          className={`px-6 py-3 ${colors.primaryBg} ${colors.primaryBgHover} ${colors.primaryBgDark} ${colors.primaryBgDarkHover} text-white text-base font-medium rounded-lg transition-colors`}
        >
          Se connecter
        </button>
      </div>
    )
  }

  if (erreurOffre) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] gap-6 text-center bg-slate-50 dark:bg-slate-950">
        <div className="w-16 h-16 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
          <FaExclamationTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="font-serif text-3xl text-slate-900 dark:text-white">Offre non disponible</h2>
        <p className="text-base text-slate-500 dark:text-slate-400 max-w-md">{erreurOffre}</p>
        <button
          onClick={() => navigate('/offres')}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-base font-medium rounded-lg transition-colors"
        >
          Voir les offres
        </button>
      </div>
    )
  }

  if (loadingOffre || loadingDocuments || loadingCandidature || loadingRecruteur || loadingEntreprise) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] gap-4 bg-slate-50 dark:bg-slate-950">
        <FaSpinner className={`w-6 h-6 animate-spin ${colors.textPrimary500}`} />
        <p className="text-base text-slate-500 dark:text-slate-400">Préparation de votre dossier…</p>
      </div>
    )
  }

  if (!offre || !offreVerifiee) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[480px] gap-6 text-center bg-slate-50 dark:bg-slate-950">
        <div className="w-16 h-16 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <FaBuilding className="w-6 h-6 text-slate-400" />
        </div>
        <h2 className="font-serif text-3xl text-slate-900 dark:text-white">Offre introuvable</h2>
        <p className="text-base text-slate-500 dark:text-slate-400 max-w-md">
          L'offre à laquelle vous essayez de postuler n'existe pas ou a été supprimée.
        </p>
        <button
          onClick={() => navigate('/offres')}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-base font-medium rounded-lg transition-colors"
        >
          Voir les offres
        </button>
      </div>
    )
  }

  if (succes) {
    return (
      <div className="min-h-[640px] bg-slate-50 dark:bg-slate-950 flex items-center justify-center py-20">
        <div className="max-w-lg w-full text-center">
          <div className={`w-20 h-20 mx-auto mb-8 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
            <FaCheckCircle className="w-9 h-9 text-white" />
          </div>
          <h2 className="font-serif text-4xl text-slate-900 dark:text-white mb-3">
            Candidature transmise
          </h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-10">
            Votre dossier a été envoyé à {offre?.entrepriseNom || "l'entreprise"} pour le poste de{' '}
            <span className="text-slate-700 dark:text-slate-300">{offre?.titre}</span>.
          </p>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800 text-left overflow-hidden">
            {analyseEnCours && (
              <div className="p-6 flex items-center gap-4">
                <FaSpinner className={`w-5 h-5 animate-spin ${colors.textPrimary500}`} />
                <span className="text-base text-slate-600 dark:text-slate-300">
                  Analyse du dossier en cours…
                </span>
              </div>
            )}

            {analyseResultat && !analyseEnCours && (
              <div className="p-6 flex items-center gap-4">
                <FaBrain className={`w-5 h-5 ${colors.textPrimary500}`} />
                <span className="text-base text-slate-700 dark:text-slate-300 flex-1">
                  Analyse terminée
                </span>
                <span className="font-serif text-2xl text-slate-900 dark:text-white">
                  {Math.round(analyseResultat.overallScore || analyseResultat.scoreTechnique || 0)}%
                </span>
              </div>
            )}

            {analyseErreur && !analyseEnCours && (
              <div className="p-6 flex items-start gap-4">
                <FaExclamationTriangle className="w-5 h-5 text-amber-700 dark:text-amber-500 mt-0.5" />
                <p className="text-base text-slate-600 dark:text-slate-300">{analyseErreur}</p>
              </div>
            )}

            <div className="p-6">
              <p className="text-sm text-slate-400 dark:text-slate-500">
                Redirection vers le détail de votre candidature dans quelques instants.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/mes-candidatures')}
            className="inline-flex items-center mt-10 px-6 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-base font-medium rounded-lg transition-colors"
          >
            Voir mes candidatures
          </button>
        </div>
      </div>
    )
  }

  // ============================================================
  // FORMULAIRE
  // ============================================================
  const estAnnulee = candidatureExistante?.estAnnulee || candidatureExistante?.statut === 'REFUSE'
  const aDejaPostule = candidatureExistante && !estAnnulee

  const recruteurAvatar = recruteur?.photoProfilUrl
    ? recruteur.photoProfilUrl
    : `https://ui-avatars.com/api/?name=${recruteur?.prenom || 'R'}+${recruteur?.nom || 'Recruteur'}&background=${colors.avatarBg}&color=fff&size=128`

  const entrepriseLogo = logoUrl
    ? logoUrl
    : `https://ui-avatars.com/api/?name=${entreprise?.nom?.[0] || 'E'}&background=${colors.avatarBg}&color=fff&size=128`

  const cvPret = choixCv === 'nouveau' ? !!cvFile : choixCv === 'existant' ? !!cvId : true
  const lettreTraitee = choixLettre !== 'nouvelle' || !!lettreContenu.trim()
  const etapes = [
    { label: 'Offre', fait: true },
    { label: 'CV', fait: cvPret },
    { label: 'Lettre', fait: lettreTraitee },
    { label: 'Vérification', fait: false }
  ]
  const etapesFaites = etapes.filter(e => e.fait).length

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-40">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">

        {/* ============================================================
            BANNIÈRE REDESIGNÉE — OFFRE + ENTREPRISE + RECRUTEUR
            ============================================================ */}
        <div className="relative mb-6 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">

          {/* Bandeau supérieur — fond discret avec fine ligne d'accent */}
          <div className="relative h-24 md:h-28 bg-slate-50 dark:bg-slate-800/40">
            {/* Fine ligne d'accent en haut */}
            <div className={`absolute top-0 left-0 right-0 h-1 ${colors.bgProgress}`} />

            {/* Motif décoratif très subtil */}
            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid-pattern" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-900 dark:text-white" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid-pattern)" />
              </svg>
            </div>

            {/* Badge statut de l'offre */}
            <div className="absolute top-4 right-4 md:top-5 md:right-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Offre active
              </span>
            </div>
          </div>

          {/* Contenu principal de la carte */}
          <div className="relative px-6 md:px-10 pb-8">
            {/* Ligne avec logo + titre + infos entreprise */}
            <div className="flex flex-col md:flex-row md:items-start gap-5 md:gap-7 -mt-14 md:-mt-16">

              {/* Logo entreprise */}
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-lg ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                  {entreprise ? (
                    <img
                      src={entrepriseLogo}
                      alt={entreprise.nom || 'Entreprise'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          `https://ui-avatars.com/api/?name=${entreprise?.nom?.[0] || 'E'}&background=${colors.avatarBg}&color=fff&size=128`
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                      <FaBuilding className="w-8 h-8 text-slate-400" />
                    </div>
                  )}
                </div>
                {/* Badge de vérification */}
                {entreprise?.verifiee && (
                  <div className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-md`}>
                    <FaCheck className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              {/* Titre + nom entreprise */}
              <div className="flex-1 min-w-0 pt-1 md:pt-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <FaBriefcase className="w-3 h-3" />
                    {offre.typeContrat || 'Offre d\'emploi'}
                  </span>
                  {entreprise?.verifiee && (
                    <span className={`inline-flex items-center gap-1 text-xs ${colors.textPrimary} ${colors.borderPrimaryBg} px-2 py-0.5 rounded-full font-medium`}>
                      <FaShieldAlt className="w-2.5 h-2.5" /> Entreprise vérifiée
                    </span>
                  )}
                </div>

                <h1 className="font-serif text-3xl md:text-[2.75rem] leading-[1.15] text-slate-900 dark:text-white">
                  {offre.titre}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-base text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <FaBuilding className={`w-3.5 h-3.5 ${colors.textPrimary500}`} />
                    {entreprise?.nom || offre?.entrepriseNom || 'Entreprise'}
                  </span>
                  {offre?.localisation && (
                    <span className="inline-flex items-center gap-2">
                      <FaMapMarkerAlt className="w-3.5 h-3.5 text-slate-400" />
                      {offre.localisation}
                    </span>
                  )}
                  {entreprise?.secteurActivite && (
                    <span className="inline-flex items-center gap-2">
                      <FaTags className="w-3.5 h-3.5 text-slate-400" />
                      {entreprise.secteurActivite}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Grille d'informations clés */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {/* Type de contrat */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1.5">
                  <FaBriefcase className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium uppercase tracking-wider">Contrat</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {offre.typeContrat || 'Non spécifié'}
                </p>
              </div>

              {/* Expérience */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1.5">
                  <FaGraduationCap className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium uppercase tracking-wider">Expérience</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {offre.experienceRequise ? `${offre.experienceRequise} an(s)` : 'Non spécifiée'}
                </p>
              </div>

              {/* Date d'expiration */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1.5">
                  <FaHourglassHalf className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium uppercase tracking-wider">Expire le</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {offre.dateExpiration
                    ? new Date(offre.dateExpiration).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })
                    : 'Non spécifiée'}
                </p>
              </div>

              {/* Site web ou Secteur */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1.5">
                  <FaGlobe className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium uppercase tracking-wider">Site web</span>
                </div>
                {entreprise?.siteWeb ? (
                  <a
                    href={entreprise.siteWeb.startsWith('http') ? entreprise.siteWeb : `https://${entreprise.siteWeb}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-sm font-semibold ${colors.textPrimary} hover:underline truncate inline-flex items-center gap-1`}
                  >
                    Visiter
                    <FaExternalLinkAlt className="w-2.5 h-2.5" />
                  </a>
                ) : (
                  <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">—</p>
                )}
              </div>
            </div>

            {/* Séparateur */}
            <div className="my-6 border-t border-slate-100 dark:border-slate-800" />

            {/* Section recruteur */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className={`w-14 h-14 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 ${colors.borderPrimary} ring-2 ${colors.ringPrimary}`}>
                    <img
                      src={recruteurAvatar}
                      alt={`${recruteur?.prenom || 'R'} ${recruteur?.nom || 'Recruteur'}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          `https://ui-avatars.com/api/?name=${recruteur?.prenom || 'R'}+${recruteur?.nom || 'Recruteur'}&background=${colors.avatarBg}&color=fff&size=128`
                      }}
                    />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                    Interlocuteur
                  </p>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    {recruteur?.prenom} {recruteur?.nom}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {recruteur?.poste || 'Recruteur'}
                  </p>
                </div>
              </div>

              {recruteur?.email && (
                <a
                  href={`mailto:${recruteur.email}`}
                  className={`inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 text-sm font-medium ${colors.textPrimary} ${colors.borderPrimaryBg} border ${colors.borderPrimaryLight} rounded-xl hover:bg-opacity-80 transition-colors`}
                >
                  <FaEnvelope className="w-3.5 h-3.5" />
                  Contacter
                </a>
              )}
            </div>

            {/* Métadonnées en bas */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400 dark:text-slate-500">
              <span className="flex items-center gap-1.5">
                <FaCalendarAlt className="w-3 h-3" />
                Publiée le {offre?.dateCreation ? new Date(offre.dateCreation).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}
              </span>
              {offre?.dateExpiration && (
                <span className="flex items-center gap-1.5">
                  <FaHourglassHalf className="w-3 h-3" />
                  Expire le {new Date(offre.dateExpiration).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <FaLock className="w-3 h-3" />
                Candidature sécurisée
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================
            FORMULAIRE AVEC GRILLE
            ============================================================ */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Colonne de gauche — formulaire (2/3) */}
          <div className="lg:col-span-2 space-y-8">

            {/* Progression */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-8 py-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Constitution du dossier</span>
                <span className="text-sm text-slate-400 dark:text-slate-500">{etapesFaites} / {etapes.length} étapes</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${colors.bgProgress} rounded-full transition-all`}
                  style={{ width: `${(etapesFaites / etapes.length) * 100}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between">
                {etapes.map((etape) => (
                  <span
                    key={etape.label}
                    className={`text-xs ${etape.fait ? `${colors.textPrimary} font-medium` : 'text-slate-400 dark:text-slate-600'}`}
                  >
                    {etape.label}
                  </span>
                ))}
              </div>
            </div>

            {aDejaPostule && (
              <div className="p-5 border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20 rounded-2xl flex items-center gap-4">
                <FaInfoCircle className="w-5 h-5 text-amber-700 dark:text-amber-500 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-base font-medium text-amber-800 dark:text-amber-300">
                    Vous avez déjà postulé à cette offre
                  </p>
                  <p className="text-sm text-amber-700/80 dark:text-amber-400/80">
                    Statut actuel : {candidatureExistante?.statut}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/candidatures/${candidatureExistante?.id}`)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors flex-shrink-0"
                >
                  <FaEye className="inline mr-2 -mt-0.5" /> Voir le détail
                </button>
              </div>
            )}

            {estAnnulee && (
              <div className="p-5 border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20 rounded-2xl flex items-center gap-4">
                <FaTimesCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                <div>
                  <p className="text-base font-medium text-red-700 dark:text-red-300">
                    Votre candidature précédente a été annulée
                  </p>
                  <p className="text-sm text-red-600/80 dark:text-red-400/80">
                    Vous pouvez soumettre une nouvelle candidature ci-dessous.
                  </p>
                </div>
              </div>
            )}

            {/* CV */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Curriculum vitae</h2>
                <span className={`text-xs ${colors.textPrimary} ${colors.borderPrimaryLight} ${colors.borderPrimaryBg} px-3 py-1 rounded-full`}>
                  Obligatoire
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setChoixCv('principal')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixCv === 'principal' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixCv === 'principal' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaFilePdf className={`w-6 h-6 ${colors.textPrimary} mb-4`} />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Mon CV principal</p>
                  {cvs.find(c => c.estPrincipal) ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {cvs.find(c => c.estPrincipal)?.nom}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Aucun CV principal défini</p>
                  )}
                  {cvs.find(c => c.estPrincipal) && (
                    <span className="inline-flex items-center gap-1 mt-3 text-xs text-amber-700 dark:text-amber-500">
                      <FaStar className="w-2.5 h-2.5" /> Principal
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setChoixCv('existant')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixCv === 'existant' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixCv === 'existant' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaFilePdf className="w-6 h-6 text-slate-400 mb-4" />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Autre CV enregistré</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                    {cvs.filter(c => !c.estPrincipal).length} document(s) disponible(s)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setChoixCv('nouveau')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixCv === 'nouveau' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixCv === 'nouveau' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaUpload className="w-6 h-6 text-slate-400 mb-4" />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Téléverser un CV</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">PDF, DOC ou DOCX — 5 Mo max</p>
                </button>

                {choixCv === 'existant' && (
                  <div className="sm:col-span-3">
                    <select
                      value={cvId}
                      onChange={(e) => setCvId(e.target.value)}
                      className={`w-full px-4 py-3.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-white ${colors.focusBorder} ${colors.focusRing} outline-none transition-colors`}
                    >
                      <option value="">Sélectionner un CV</option>
                      {cvs.filter(c => !c.estPrincipal).map((c) => (
                        <option key={c.id} value={c.id}>{c.nom}</option>
                      ))}
                    </select>
                  </div>
                )}

                {choixCv === 'nouveau' && (
                  <div className="sm:col-span-3">
                    <div className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${cvFile ? `${colors.borderSelected} ${colors.bgPrimaryTintSoft}` : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'}`}>
                      <input
                        type="file"
                        accept=".pdf,.docx,.doc"
                        onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        required
                      />
                      {cvFile ? (
                        <div className="flex items-center justify-center gap-4">
                          <FaFilePdf className={`text-2xl ${colors.textPrimary500}`} />
                          <div className="text-left">
                            <p className="text-base font-medium text-slate-900 dark:text-white">{cvFile.name}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{(cvFile.size / 1024).toFixed(1)} Ko</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <FaUpload className="text-2xl text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                          <p className="text-base text-slate-600 dark:text-slate-400">Cliquez ou glissez-déposez votre CV</p>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* LETTRE */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Lettre de motivation</h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full">
                  Optionnelle
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setChoixLettre('parDefaut')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixLettre === 'parDefaut' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixLettre === 'parDefaut' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaFileAlt className={`w-5 h-5 ${colors.textPrimary} mb-4`} />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Par défaut</p>
                  {lettres.find(l => l.estParDefaut) ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">{lettres.find(l => l.estParDefaut)?.titre}</p>
                  ) : (
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Aucune lettre par défaut</p>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setChoixLettre('existant')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixLettre === 'existant' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixLettre === 'existant' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaFileAlt className="w-5 h-5 text-slate-400 mb-4" />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Autre lettre</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                    {lettres.filter(l => !l.estParDefaut).length} disponible(s)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setChoixLettre('nouvelle')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixLettre === 'nouvelle' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixLettre === 'nouvelle' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaEdit className="w-5 h-5 text-slate-400 mb-4" />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Rédiger</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Pour cette offre</p>
                </button>

                <button
                  type="button"
                  onClick={() => setChoixLettre('aucune')}
                  className={`text-left p-6 rounded-2xl border-2 transition-colors relative ${choixLettre === 'aucune' ? `${colors.borderSelected} ${colors.bgPrimaryTint}` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {choixLettre === 'aucune' && (
                    <span className={`absolute top-4 right-4 w-5 h-5 rounded-full ${colors.primaryBg} ${colors.primaryBgDark} flex items-center justify-center`}>
                      <FaCheck className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <FaTimesCircle className="w-5 h-5 text-slate-400 mb-4" />
                  <p className="text-base font-medium text-slate-900 dark:text-white">Sans lettre</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Envoyer sans lettre</p>
                </button>

                {choixLettre === 'existant' && (
                  <div className="sm:col-span-2 lg:col-span-4">
                    <select
                      value={lettreId}
                      onChange={(e) => setLettreId(e.target.value)}
                      className={`w-full px-4 py-3.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-white ${colors.focusBorder} ${colors.focusRing} outline-none transition-colors`}
                    >
                      <option value="">Sélectionner une lettre</option>
                      {lettres.filter(l => !l.estParDefaut).map((l) => (
                        <option key={l.id} value={l.id}>{l.titre}</option>
                      ))}
                    </select>
                  </div>
                )}

                {choixLettre === 'nouvelle' && (
                  <div className="sm:col-span-2 lg:col-span-4 space-y-3">
                    <input
                      type="text"
                      placeholder="Titre de la lettre (optionnel)"
                      value={lettreTitre}
                      onChange={(e) => setLettreTitre(e.target.value)}
                      className={`w-full px-4 py-3.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-white placeholder-slate-400 ${colors.focusBorder} ${colors.focusRing} outline-none transition-colors`}
                    />
                    <textarea
                      rows={7}
                      placeholder="Rédigez votre lettre de motivation personnalisée…"
                      value={lettreContenu}
                      onChange={(e) => setLettreContenu(e.target.value)}
                      className={`w-full px-4 py-4 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-white placeholder-slate-400 ${colors.focusBorder} ${colors.focusRing} outline-none transition-colors resize-y min-h-[180px]`}
                      required={choixLettre === 'nouvelle'}
                    />
                  </div>
                )}
              </div>
            </section>

            {erreur && (
              <div className="flex items-start gap-3 p-5 border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20 rounded-2xl text-red-700 dark:text-red-400 text-base">
                <FaExclamationTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{erreur}</span>
              </div>
            )}

            {candidatureExistante && !estAnnulee && (
              <div>
                <button
                  type="button"
                  onClick={handleAnnulerCandidature}
                  disabled={annulationEnCours}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {annulationEnCours ? (
                    <><FaSpinner className="w-4 h-4 animate-spin" /> Suppression…</>
                  ) : (
                    <><FaTrashAlt className="w-4 h-4" /> Supprimer ma candidature</>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Colonne de droite — récapitulatif (1/3) */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-6 h-fit">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <FaFileAlt className={`w-4 h-4 ${colors.textPrimary500}`} />
                    Récapitulatif
                  </h2>
                </div>

                <div className="px-6 py-2 divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="flex justify-between items-start py-4">
                    <span className="text-sm text-slate-500 dark:text-slate-400">CV</span>
                    <span className="text-sm font-medium text-slate-900 dark:text-white text-right max-w-[60%] truncate">
                      {choixCv === 'principal' && (cvs.find(c => c.estPrincipal)?.nom || 'CV principal')}
                      {choixCv === 'existant' && (cvs.find(c => c.id === cvId)?.nom || 'CV sélectionné')}
                      {choixCv === 'nouveau' && (cvFile?.name || 'Nouveau CV')}
                    </span>
                  </div>
                  <div className="flex justify-between items-start py-4">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Lettre</span>
                    <span className="text-sm font-medium text-slate-900 dark:text-white text-right max-w-[60%] truncate">
                      {choixLettre === 'parDefaut' && (lettres.find(l => l.estParDefaut)?.titre || 'Par défaut')}
                      {choixLettre === 'existant' && (lettres.find(l => l.id === lettreId)?.titre || 'Lettre sélectionnée')}
                      {choixLettre === 'nouvelle' && 'Nouvelle lettre'}
                      {choixLettre === 'aucune' && 'Aucune'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-4">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Date de soumission</span>
                    <span className="text-sm font-medium text-slate-900 dark:text-white">{new Date().toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4">
                  {erreur && (
                    <div className="flex items-start gap-2.5 p-4 border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20 rounded-xl text-red-700 dark:text-red-400 text-sm mb-4">
                      <FaExclamationTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{erreur}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3">
                    <button
                      type="submit"
                      disabled={envoiEnCours || uploadingCv || uploadingLettre || aDejaPostule}
                      className={`w-full inline-flex items-center justify-center px-6 py-3.5 ${colors.primaryBg} ${colors.primaryBgHover} ${colors.primaryBgDark} ${colors.primaryBgDarkHover} text-white text-base font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {envoiEnCours ? (
                        <><FaSpinner className="animate-spin -ml-1 mr-2 h-4 w-4" /> Envoi en cours…</>
                      ) : uploadingCv ? (
                        <><FaSpinner className="animate-spin -ml-1 mr-2 h-4 w-4" /> Téléchargement du CV…</>
                      ) : uploadingLettre ? (
                        <><FaSpinner className="animate-spin -ml-1 mr-2 h-4 w-4" /> Création de la lettre…</>
                      ) : aDejaPostule ? (
                        'Déjà postulé'
                      ) : (
                        <><FaPaperPlane className="mr-2 w-4 h-4" /> Envoyer ma candidature</>
                      )}
                    </button>

                    {candidatureExistante && !estAnnulee && (
                      <button
                        type="button"
                        onClick={handleAnnulerCandidature}
                        disabled={annulationEnCours}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-red-600 dark:text-red-400 text-sm font-medium rounded-xl border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {annulationEnCours ? (
                          <><FaSpinner className="w-4 h-4 animate-spin" /> Suppression…</>
                        ) : (
                          <><FaTrashAlt className="w-4 h-4" /> Supprimer ma candidature</>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => navigate(`/offres/${offreId}`)}
                      disabled={envoiEnCours}
                      className="w-full inline-flex items-center justify-center px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors disabled:opacity-50"
                    >
                      Retour à l'offre
                    </button>
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                    <FaLock className="w-3 h-3" /> Vos données sont sécurisées et chiffrées
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}