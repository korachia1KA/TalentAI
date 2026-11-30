// src/pages/ProfilePage.tsx
import { useState, useEffect, useRef, type ChangeEvent } from 'react'
import { useAuth } from '@/context/AuthContext'

// ✅ Correction
import { useToast } from '@/context/ToastContext'
import { useProfilePhoto } from '@/context/ProfilePhotoContext'
import { profileApi } from '@/api/profileApi'
import { fileApi, type FichierResponseDTO } from '@/api/fileApi'
import { entrepriseApi } from '@/api/entrepriseApi'
import { FileViewerModal } from '@/components/FileViewerModal'
import { CVTemplate } from '@/components/profile/CVTemplate'
import { useCVExport } from '@/hooks/useCVExport'
import type { UserDTO, UpdateProfileRequest } from '@/types/profile.types'
import type { Experience } from '@/types/experience.types'
import type { Formation } from '@/types/formation.types'
import type { Certification } from '@/types/certification.types'
import type { Langue } from '@/types/langue.types'
import type { Projet } from '@/types/projet.types'
import type { CompetenceDTO } from '@/types/competence.types'

import {
    FaUser,
    FaEnvelope,
    FaMapMarkerAlt,
    FaGlobe,
    FaCalendarAlt,
    FaPhone,
    FaGraduationCap,
    FaBriefcase,
    FaBuilding,
    FaFileAlt,
    FaFilePdf,
    FaEdit,
    FaTrashAlt,
    FaDownload,
    FaEye,
    FaPlus,
    FaCheckCircle,
    FaSave,
    FaTimes,
    FaCamera,
    FaImage,
    FaSpinner,
    FaShieldAlt,
    FaClock,
    FaExternalLinkAlt,
    FaCrosshairs,
    FaStar,
    FaBook,
    FaCertificate,
    FaLanguage,
    FaBriefcase as FaBriefcaseIcon,
    FaPlusCircle,
    FaFilePdf as FaFilePdfIcon,
    FaProjectDiagram,
    FaCode,
    FaLightbulb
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
                // Gradients
                gradient: 'from-violet-500 to-purple-600',
                gradientHover: 'hover:from-violet-600 hover:to-purple-700',
                gradientSolid: 'bg-violet-600',
                gradientSolidHover: 'hover:bg-violet-700',
                // Text
                text: 'text-violet-600',
                textDark: 'dark:text-violet-400',
                text500: 'text-violet-500',
                // Backgrounds
                bg50: 'bg-violet-50',
                bg50Dark: 'dark:bg-violet-900/30',
                bg100: 'bg-violet-100',
                bg100Dark: 'dark:bg-violet-500/20',
                bgBorder: 'border-violet-200 dark:border-violet-800/30',
                // Ring / Focus
                ring: 'focus:ring-violet-500/40',
                borderFocus: 'focus:border-violet-400',
                ringColor: 'ring-violet-500',
                // Shadows
                shadow: 'shadow-violet-500/20',
                shadowMd: 'shadow-md shadow-violet-500/20',
                // Avatar fallback
                avatarBg: '6366f1',
                // Section icons
                sectionIcon: 'bg-violet-600',
            };
        case 'ADMINISTRATEUR':
            return {
                gradient: 'from-indigo-500 to-blue-600',
                gradientHover: 'hover:from-indigo-600 hover:to-blue-700',
                gradientSolid: 'bg-indigo-600',
                gradientSolidHover: 'hover:bg-indigo-700',
                text: 'text-indigo-600',
                textDark: 'dark:text-indigo-400',
                text500: 'text-indigo-500',
                bg50: 'bg-indigo-50',
                bg50Dark: 'dark:bg-indigo-900/30',
                bg100: 'bg-indigo-100',
                bg100Dark: 'dark:bg-indigo-500/20',
                bgBorder: 'border-indigo-200 dark:border-indigo-800/30',
                ring: 'focus:ring-indigo-500/40',
                borderFocus: 'focus:border-indigo-400',
                ringColor: 'ring-indigo-500',
                shadow: 'shadow-indigo-500/20',
                shadowMd: 'shadow-md shadow-indigo-500/20',
                avatarBg: '4f46e5',
                sectionIcon: 'bg-indigo-600',
            };
        case 'CANDIDAT':
        default:
            return {
                gradient: 'from-amber-500 to-orange-600',
                gradientHover: 'hover:from-amber-600 hover:to-orange-700',
                gradientSolid: 'bg-amber-600',
                gradientSolidHover: 'hover:bg-amber-700',
                text: 'text-amber-600',
                textDark: 'dark:text-amber-400',
                text500: 'text-amber-500',
                bg50: 'bg-amber-50',
                bg50Dark: 'dark:bg-amber-900/30',
                bg100: 'bg-amber-100',
                bg100Dark: 'dark:bg-amber-500/20',
                bgBorder: 'border-amber-200 dark:border-amber-800/30',
                ring: 'focus:ring-amber-500/40',
                borderFocus: 'focus:border-amber-400',
                ringColor: 'ring-amber-500',
                shadow: 'shadow-amber-500/20',
                shadowMd: 'shadow-md shadow-amber-500/20',
                avatarBg: 'f59e0b',
                sectionIcon: 'bg-amber-600',
            };
    }
};

type OngletProfil = 'informations' | 'experiences' | 'formations' | 'certifications' | 'langues' | 'projets' | 'competences'

export default function ProfilePage() {
    const { user } = useAuth()
    const { notifier } = useToast()
    const { refreshPhoto } = useProfilePhoto()
    const { cvRef, exportCV } = useCVExport()

    // ✅ Rôle récupéré depuis localStorage
    const role = getUserRole()
    const colors = getRoleColors(role)

    const [profile, setProfile] = useState<UserDTO | null>(null)
    const [loading, setLoading] = useState(true)
    const [updating, setUpdating] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [ongletActif, setOngletActif] = useState<OngletProfil>('informations')
    const [exporting, setExporting] = useState(false)

    const [photoProfilUrl, setPhotoProfilUrl] = useState<string | null>(null)
    const [photoCouvertureUrl, setPhotoCouvertureUrl] = useState<string | null>(null)
    const [uploadingPhoto, setUploadingPhoto] = useState(false)
    const [uploadingCover, setUploadingCover] = useState(false)
    const photoProfilInputRef = useRef<HTMLInputElement>(null)
    const photoCouvertureInputRef = useRef<HTMLInputElement>(null)

    // ============================================================
    // ENTREPRISE (pour les recruteurs) - LOGO + NOM + LIEN
    // ============================================================
    const [entreprise, setEntreprise] = useState<any>(null)
    const [loadingEntreprise, setLoadingEntreprise] = useState(false)
    const [logoUrl, setLogoUrl] = useState<string | null>(null)

    const [cvs, setCvs] = useState<FichierResponseDTO[]>([])
    const [lettres, setLettres] = useState<FichierResponseDTO[]>([])
    const [loadingFiles, setLoadingFiles] = useState(false)
    const [uploadingCv, setUploadingCv] = useState(false)
    const [uploadingLettre, setUploadingLettre] = useState(false)
    const cvInputRef = useRef<HTMLInputElement>(null)
    const lettreInputRef = useRef<HTMLInputElement>(null)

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

    const [experiences, setExperiences] = useState<Experience[]>([])
    const [loadingExperiences, setLoadingExperiences] = useState(false)
    const [showAddExperience, setShowAddExperience] = useState(false)
    const [editingExperience, setEditingExperience] = useState<Experience | null>(null)

    const [formations, setFormations] = useState<Formation[]>([])
    const [loadingFormations, setLoadingFormations] = useState(false)
    const [showAddFormation, setShowAddFormation] = useState(false)
    const [editingFormation, setEditingFormation] = useState<Formation | null>(null)

    const [certifications, setCertifications] = useState<Certification[]>([])
    const [loadingCertifications, setLoadingCertifications] = useState(false)
    const [showAddCertification, setShowAddCertification] = useState(false)
    const [editingCertification, setEditingCertification] = useState<Certification | null>(null)

    const [langues, setLangues] = useState<Langue[]>([])
    const [loadingLangues, setLoadingLangues] = useState(false)
    const [showAddLangue, setShowAddLangue] = useState(false)
    const [editingLangue, setEditingLangue] = useState<Langue | null>(null)

    const [projets, setProjets] = useState<Projet[]>([])
    const [loadingProjets, setLoadingProjets] = useState(false)
    const [showAddProjet, setShowAddProjet] = useState(false)
    const [editingProjet, setEditingProjet] = useState<Projet | null>(null)

    const [competences, setCompetences] = useState<CompetenceDTO[]>([])
    const [loadingCompetences, setLoadingCompetences] = useState(false)
    const [showAddCompetence, setShowAddCompetence] = useState(false)
    const [availableCompetences, setAvailableCompetences] = useState<CompetenceDTO[]>([])
    const [loadingAvailable, setLoadingAvailable] = useState(false)
    const [selectedCompetenceId, setSelectedCompetenceId] = useState<string>('')
    const [searchCompetence, setSearchCompetence] = useState('')

    const [viewerFile, setViewerFile] = useState<{ id: string; name: string } | null>(null)

    const isCandidat = profile?.role === 'CANDIDAT'
    const isRecruteur = profile?.role === 'RECRUTEUR'
    const isAdmin = profile?.role === 'ADMINISTRATEUR'

    useEffect(() => {
        loadProfile()
        loadExperiences()
        loadFormations()
        loadCertifications()
        loadLangues()
        loadProjets()
        loadCompetences()
        loadAvailableCompetences()
    }, [])

    // ============================================================
    // CHARGEMENT DE L'ENTREPRISE (pour les recruteurs)
    // ============================================================
    const loadEntreprise = async () => {
        try {
            setLoadingEntreprise(true)
            const data = await entrepriseApi.getMyEntreprise()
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

    const loadPhotos = async (profileData: UserDTO) => {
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

    const loadFiles = async () => {
        try {
            setLoadingFiles(true)
            const [cvsData, lettresData] = await Promise.all([
                fileApi.getCvs(),
                fileApi.getLettres()
            ])
            setCvs(cvsData)
            setLettres(lettresData)
        } catch (error) {
            console.error('Erreur lors du chargement des fichiers:', error)
        } finally {
            setLoadingFiles(false)
        }
    }

    const loadProfile = async () => {
        try {
            setLoading(true)
            const data = await profileApi.getMyProfile()
            setProfile(data)

            await Promise.all([
                loadPhotos(data),
                loadFiles()
            ])

            // Charger l'entreprise si recruteur
            if (data.role === 'RECRUTEUR') {
                await loadEntreprise()
            }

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
            console.error('Erreur chargement profil:', error)
            notifier('erreur', 'Erreur lors du chargement du profil')
        } finally {
            setLoading(false)
        }
    }

    const loadExperiences = async () => {
        setLoadingExperiences(true)
        try {
            const data = await profileApi.getExperiences()
            setExperiences(Array.isArray(data) ? data : [])
        } catch (error: any) {
            console.error('Erreur chargement expériences:', error)
            setExperiences([])
            if (error?.response?.status !== 404) {
                notifier('erreur', 'Impossible de charger les expériences')
            }
        } finally {
            setLoadingExperiences(false)
        }
    }

    const loadFormations = async () => {
        setLoadingFormations(true)
        try {
            const data = await profileApi.getFormations()
            setFormations(Array.isArray(data) ? data : [])
        } catch (error: any) {
            console.error('Erreur chargement formations:', error)
            setFormations([])
            if (error?.response?.status !== 404) {
                notifier('erreur', 'Impossible de charger les formations')
            }
        } finally {
            setLoadingFormations(false)
        }
    }

    const loadCertifications = async () => {
        setLoadingCertifications(true)
        try {
            const data = await profileApi.getCertifications()
            setCertifications(Array.isArray(data) ? data : [])
        } catch (error: any) {
            console.error('Erreur chargement certifications:', error)
            setCertifications([])
            if (error?.response?.status !== 404) {
                notifier('erreur', 'Impossible de charger les certifications')
            }
        } finally {
            setLoadingCertifications(false)
        }
    }

    const loadLangues = async () => {
        setLoadingLangues(true)
        try {
            const data = await profileApi.getLangues()
            setLangues(Array.isArray(data) ? data : [])
        } catch (error: any) {
            console.error('Erreur chargement langues:', error)
            setLangues([])
            if (error?.response?.status !== 404) {
                notifier('erreur', 'Impossible de charger les langues')
            }
        } finally {
            setLoadingLangues(false)
        }
    }

    const loadProjets = async () => {
        setLoadingProjets(true)
        try {
            const data = await profileApi.getProjets()
            setProjets(Array.isArray(data) ? data : [])
        } catch (error: any) {
            console.error('Erreur chargement projets:', error)
            setProjets([])
            if (error?.response?.status !== 404) {
                notifier('erreur', 'Impossible de charger les projets')
            }
        } finally {
            setLoadingProjets(false)
        }
    }

    const loadCompetences = async () => {
        setLoadingCompetences(true)
        try {
            const data = await profileApi.getMyCompetences()
            setCompetences(Array.isArray(data) ? data : [])
        } catch (error: any) {
            console.error('Erreur chargement compétences:', error)
            setCompetences([])
            if (error?.response?.status !== 404) {
                notifier('erreur', 'Impossible de charger les compétences')
            }
        } finally {
            setLoadingCompetences(false)
        }
    }

    const loadAvailableCompetences = async () => {
        setLoadingAvailable(true)
        try {
            const data = await profileApi.getAllCompetences()
            setAvailableCompetences(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Erreur chargement compétences disponibles:', error)
            setAvailableCompetences([])
        } finally {
            setLoadingAvailable(false)
        }
    }

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleExportCV = async () => {
        if (!profile) {
            notifier('erreur', 'Profil non disponible')
            return
        }

        setExporting(true)
        try {
            const filename = `CV_${profile.prenom}_${profile.nom}.pdf`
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
            refreshPhoto()
            notifier('succes', 'Photo de profil mise à jour')
        } catch (error: any) {
            console.error('Erreur upload photo profil:', error)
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
            refreshPhoto()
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

    const handleCoverButtonClick = () => {
        if (photoCouvertureInputRef.current) {
            photoCouvertureInputRef.current.click()
        }
    }

    const handleDeletePhotoProfil = async () => {
        if (!confirm('Voulez-vous vraiment supprimer votre photo de profil ?')) return
        try {
            const updated = await profileApi.deleteProfilePhoto()
            setProfile(updated)
            await loadPhotos(updated)
            refreshPhoto()
            notifier('succes', 'Photo de profil supprimée')
        } catch (error) {
            console.error('Erreur suppression photo profil:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleDeletePhotoCouverture = async () => {
        if (!confirm('Voulez-vous vraiment supprimer votre photo de couverture ?')) return
        try {
            const updated = await profileApi.deleteCoverPhoto()
            setProfile(updated)
            await loadPhotos(updated)
            refreshPhoto()
            notifier('succes', 'Photo de couverture supprimée')
        } catch (error) {
            console.error('Erreur suppression photo couverture:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleCvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        if (!allowedTypes.includes(file.type)) {
            notifier('erreur', 'Format non supporté. Utilisez PDF, DOC ou DOCX.')
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            notifier('erreur', 'Le fichier ne doit pas dépasser 5 Mo')
            return
        }

        try {
            setUploadingCv(true)
            await fileApi.uploadCv(file)
            await loadFiles()
            notifier('succes', 'CV téléchargé avec succès')
        } catch (error: any) {
            console.error('Erreur upload CV:', error)
            notifier('erreur', error.response?.data?.message || 'Erreur lors du téléchargement du CV')
        } finally {
            setUploadingCv(false)
            if (cvInputRef.current) cvInputRef.current.value = ''
        }
    }

    const handleLettreUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        if (!allowedTypes.includes(file.type)) {
            notifier('erreur', 'Format non supporté. Utilisez PDF, DOC ou DOCX.')
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            notifier('erreur', 'Le fichier ne doit pas dépasser 5 Mo')
            return
        }

        try {
            setUploadingLettre(true)
            await fileApi.uploadLettre(file)
            await loadFiles()
            notifier('succes', 'Lettre de motivation téléchargée avec succès')
        } catch (error: any) {
            console.error('Erreur upload lettre:', error)
            notifier('erreur', error.response?.data?.message || 'Erreur lors du téléchargement de la lettre')
        } finally {
            setUploadingLettre(false)
            if (lettreInputRef.current) lettreInputRef.current.value = ''
        }
    }

    const handleSetCvPrincipal = async (cvId: string) => {
        if (!confirm('Voulez-vous définir ce CV comme principal ?')) return
        try {
            await fileApi.setCvPrincipal(cvId)
            await loadFiles()
            notifier('succes', 'CV défini comme principal avec succès')
        } catch (error) {
            console.error('Erreur lors de la définition du CV principal:', error)
            notifier('erreur', 'Erreur lors de la définition du CV principal')
        }
    }

    const handleSetLettreParDefaut = async (lettreId: string) => {
        if (!confirm('Voulez-vous définir cette lettre comme par défaut ?')) return
        try {
            await fileApi.setLettreParDefaut(lettreId)
            await loadFiles()
            notifier('succes', 'Lettre définie comme par défaut avec succès')
        } catch (error) {
            console.error('Erreur lors de la définition de la lettre par défaut:', error)
            notifier('erreur', 'Erreur lors de la définition de la lettre par défaut')
        }
    }

    const handleDeleteCv = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer ce CV ?')) return
        try {
            await fileApi.deleteFile(id)
            await loadFiles()
            notifier('succes', 'CV supprimé')
        } catch (error) {
            console.error('Erreur suppression CV:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleDeleteLettre = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer cette lettre ?')) return
        try {
            await fileApi.deleteFile(id)
            await loadFiles()
            notifier('succes', 'Lettre supprimée')
        } catch (error) {
            console.error('Erreur suppression lettre:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleDownloadFile = async (fileId: string, fileName: string) => {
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
            console.error('❌ Erreur:', error)
            notifier('erreur', 'Erreur lors du téléchargement')
        }
    }

    const openViewer = (id: string, name: string) => {
        setViewerFile({ id, name })
    }

    const closeViewer = () => {
        setViewerFile(null)
    }

    const handleAddExperience = () => {
        setEditingExperience(null)
        setShowAddExperience(true)
    }

    const handleEditExperience = (experience: Experience) => {
        setEditingExperience(experience)
        setShowAddExperience(true)
    }

    const handleDeleteExperience = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer cette expérience ?')) return
        try {
            await profileApi.deleteExperience(id)
            setExperiences(prev => prev.filter(e => e.id !== id))
            notifier('succes', 'Expérience supprimée avec succès')
        } catch (error) {
            console.error('Erreur suppression expérience:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleSaveExperience = async (data: any) => {
        try {
            if (editingExperience) {
                const updated = await profileApi.updateExperience(editingExperience.id, data)
                setExperiences(prev => prev.map(e => e.id === editingExperience.id ? updated : e))
                notifier('succes', 'Expérience mise à jour avec succès')
            } else {
                const created = await profileApi.createExperience(data)
                setExperiences(prev => [created, ...prev])
                notifier('succes', 'Expérience ajoutée avec succès')
            }
            setShowAddExperience(false)
            setEditingExperience(null)
        } catch (error) {
            console.error('Erreur sauvegarde expérience:', error)
            notifier('erreur', 'Erreur lors de la sauvegarde')
        }
    }

    const handleAddFormation = () => {
        setEditingFormation(null)
        setShowAddFormation(true)
    }

    const handleEditFormation = (formation: Formation) => {
        setEditingFormation(formation)
        setShowAddFormation(true)
    }

    const handleDeleteFormation = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer cette formation ?')) return
        try {
            await profileApi.deleteFormation(id)
            setFormations(prev => prev.filter(f => f.id !== id))
            notifier('succes', 'Formation supprimée avec succès')
        } catch (error) {
            console.error('Erreur suppression formation:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleSaveFormation = async (data: any) => {
        try {
            if (editingFormation) {
                const updated = await profileApi.updateFormation(editingFormation.id, data)
                setFormations(prev => prev.map(f => f.id === editingFormation.id ? updated : f))
                notifier('succes', 'Formation mise à jour avec succès')
            } else {
                const created = await profileApi.createFormation(data)
                setFormations(prev => [created, ...prev])
                notifier('succes', 'Formation ajoutée avec succès')
            }
            setShowAddFormation(false)
            setEditingFormation(null)
        } catch (error) {
            console.error('Erreur sauvegarde formation:', error)
            notifier('erreur', 'Erreur lors de la sauvegarde')
        }
    }

    const handleAddCertification = () => {
        setEditingCertification(null)
        setShowAddCertification(true)
    }

    const handleEditCertification = (certification: Certification) => {
        setEditingCertification(certification)
        setShowAddCertification(true)
    }

    const handleDeleteCertification = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer cette certification ?')) return
        try {
            await profileApi.deleteCertification(id)
            setCertifications(prev => prev.filter(c => c.id !== id))
            notifier('succes', 'Certification supprimée avec succès')
        } catch (error) {
            console.error('Erreur suppression certification:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleSaveCertification = async (data: any) => {
        try {
            if (editingCertification) {
                const updated = await profileApi.updateCertification(editingCertification.id, data)
                setCertifications(prev => prev.map(c => c.id === editingCertification.id ? updated : c))
                notifier('succes', 'Certification mise à jour avec succès')
            } else {
                const created = await profileApi.createCertification(data)
                setCertifications(prev => [created, ...prev])
                notifier('succes', 'Certification ajoutée avec succès')
            }
            setShowAddCertification(false)
            setEditingCertification(null)
        } catch (error) {
            console.error('Erreur sauvegarde certification:', error)
            notifier('erreur', 'Erreur lors de la sauvegarde')
        }
    }

    const handleAddLangue = () => {
        setEditingLangue(null)
        setShowAddLangue(true)
    }

    const handleEditLangue = (langue: Langue) => {
        setEditingLangue(langue)
        setShowAddLangue(true)
    }

    const handleDeleteLangue = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer cette langue ?')) return
        try {
            await profileApi.deleteLangue(id)
            setLangues(prev => prev.filter(l => l.id !== id))
            notifier('succes', 'Langue supprimée avec succès')
        } catch (error) {
            console.error('Erreur suppression langue:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleSaveLangue = async (data: any) => {
        try {
            if (editingLangue) {
                const updated = await profileApi.updateLangue(editingLangue.id, data)
                setLangues(prev => prev.map(l => l.id === editingLangue.id ? updated : l))
                notifier('succes', 'Langue mise à jour avec succès')
            } else {
                const created = await profileApi.createLangue(data)
                setLangues(prev => [created, ...prev])
                notifier('succes', 'Langue ajoutée avec succès')
            }
            setShowAddLangue(false)
            setEditingLangue(null)
        } catch (error) {
            console.error('Erreur sauvegarde langue:', error)
            notifier('erreur', 'Erreur lors de la sauvegarde')
        }
    }

    const handleAddProjet = () => {
        setEditingProjet(null)
        setShowAddProjet(true)
    }

    const handleEditProjet = (projet: Projet) => {
        setEditingProjet(projet)
        setShowAddProjet(true)
    }

    const handleDeleteProjet = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer ce projet ?')) return
        try {
            await profileApi.deleteProjet(id)
            setProjets(prev => prev.filter(p => p.id !== id))
            notifier('succes', 'Projet supprimée avec succès')
        } catch (error) {
            console.error('Erreur suppression projet:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleSaveProjet = async (data: any) => {
        try {
            if (editingProjet) {
                const updated = await profileApi.updateProjet(editingProjet.id, data)
                setProjets(prev => prev.map(p => p.id === editingProjet.id ? updated : p))
                notifier('succes', 'Projet mis à jour avec succès')
            } else {
                const created = await profileApi.createProjet(data)
                setProjets(prev => [created, ...prev])
                notifier('succes', 'Projet ajouté avec succès')
            }
            setShowAddProjet(false)
            setEditingProjet(null)
        } catch (error) {
            console.error('Erreur sauvegarde projet:', error)
            notifier('erreur', 'Erreur lors de la sauvegarde')
        }
    }

    const handleAddCompetence = () => {
        setShowAddCompetence(true)
        setSelectedCompetenceId('')
        setSearchCompetence('')
    }

    const handleDeleteCompetence = async (id: string) => {
        if (!confirm('Voulez-vous vraiment supprimer cette compétence ?')) return
        try {
            await profileApi.removeCompetenceFromMe(id)
            await loadCompetences()
            notifier('succes', 'Compétence supprimée avec succès')
        } catch (error) {
            console.error('Erreur suppression compétence:', error)
            notifier('erreur', 'Erreur lors de la suppression')
        }
    }

    const handleSaveCompetence = async () => {
        if (!selectedCompetenceId) {
            notifier('erreur', 'Veuillez sélectionner une compétence')
            return
        }

        try {
            await profileApi.addCompetenceToMe(selectedCompetenceId)
            await loadCompetences()
            setShowAddCompetence(false)
            notifier('succes', 'Compétence ajoutée avec succès')
        } catch (error) {
            console.error('Erreur ajout compétence:', error)
            notifier('erreur', 'Erreur lors de l\'ajout de la compétence')
        }
    }

    const filteredAvailableCompetences = availableCompetences.filter(c =>
        c.nom.toLowerCase().includes(searchCompetence.toLowerCase()) &&
        !competences.some(mc => mc.nom.toLowerCase() === c.nom.toLowerCase())
    )

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="relative w-16 h-16">
                    <div className={`absolute inset-0 border-4 ${colors.bg100} dark:bg-opacity-30 rounded-full`}></div>
                    <div className={`absolute inset-0 border-4 ${colors.text500} rounded-full border-t-transparent animate-spin`}></div>
                    <div className="absolute inset-2 border-4 border-slate-400/30 rounded-full border-b-transparent animate-spin [animation-duration:1.5s]"></div>
                </div>
                <span className="ml-4 text-slate-600 dark:text-slate-300 font-medium">Chargement de votre profil...</span>
            </div>
        )
    }

    if (!profile) {
        return (
            <div className="text-center py-12 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-200 dark:border-red-800/30 p-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <span className="text-3xl">⚠️</span>
                </div>
                Impossible de charger le profil
            </div>
        )
    }

    const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
        <div className={`bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_-8px_rgba(15,23,42,0.10)] transition-shadow duration-300 ${className}`}>
            {children}
        </div>
    )

    const CardHeader = ({ children }: { children: React.ReactNode }) => (
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between rounded-t-2xl">
            {children}
        </div>
    )

    const CardBody = ({ children }: { children: React.ReactNode }) => (
        <div className="p-6">{children}</div>
    )

    const Badge = ({ children, variant = 'primary' }: { children: React.ReactNode; variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' }) => {
        const variants = {
            primary: `${colors.bg50} ${colors.text} ${colors.bg50Dark} ${colors.textDark} border ${colors.bgBorder}`,
            success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30',
            warning: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30',
            danger: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/30',
            info: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/30'
        }
        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${variants[variant]}`}>
                {children}
            </span>
        )
    }

    const InfoItem = ({ icon, label, value, action }: { icon: React.ReactNode; label: string; value: React.ReactNode; action?: React.ReactNode }) => (
        <div className="flex items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-700/50 last:border-0">
            <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 dark:text-slate-500 flex-shrink-0">
                    {icon}
                </div>
                <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wide block">{label}</span>
                    <div className="text-sm text-slate-800 dark:text-slate-200 truncate mt-0.5">{value}</div>
                </div>
            </div>
            {action && <div className="flex-shrink-0">{action}</div>}
        </div>
    )

    const OngletButton = ({ id, label, icon, count }: { id: OngletProfil; label: string; icon: React.ReactNode; count?: number }) => (
        <button
            onClick={() => setOngletActif(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                ongletActif === id
                    ? `${colors.gradientSolid} text-white ${colors.shadowMd}`
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
            }`}
        >
            {icon}
            {label}
            {count !== undefined && count > 0 && (
                <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    ongletActif === id
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}>
                    {count}
                </span>
            )}
        </button>
    )

    const ExperienceForm = ({ onSave, onCancel, initialData }: any) => {
        const [data, setData] = useState(initialData || {
            titre: '',
            entreprise: '',
            poste: '',
            lieu: '',
            typeEmploi: '',
            dateDebut: '',
            dateFin: '',
            enCours: false,
            description: '',
            competencesAcquises: ''
        })

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault()
            onSave(data)
        }

        return (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700/60 p-7">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl ${colors.gradientSolid} flex items-center justify-center`}>
                                <FaBriefcaseIcon className="w-4 h-4 text-white" />
                            </div>
                            {initialData ? 'Modifier l\'expérience' : 'Ajouter une expérience'}
                        </h3>
                        <button onClick={onCancel} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                            <FaTimes className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Titre *</label>
                            <input
                                type="text"
                                value={data.titre}
                                onChange={(e) => setData({ ...data, titre: e.target.value })}
                                className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Entreprise *</label>
                            <input
                                type="text"
                                value={data.entreprise}
                                onChange={(e) => setData({ ...data, entreprise: e.target.value })}
                                className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date début *</label>
                                <input
                                    type="date"
                                    value={data.dateDebut}
                                    onChange={(e) => setData({ ...data, dateDebut: e.target.value })}
                                    className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date fin</label>
                                <input
                                    type="date"
                                    value={data.dateFin}
                                    onChange={(e) => setData({ ...data, dateFin: e.target.value })}
                                    disabled={data.enCours}
                                    className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all disabled:opacity-50`}
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="enCours"
                                checked={data.enCours}
                                onChange={(e) => setData({ ...data, enCours: e.target.checked, dateFin: '' })}
                                className={`w-4 h-4 rounded border-slate-300 dark:border-slate-600 ${colors.text} ${colors.ringColor}`}
                            />
                            <label htmlFor="enCours" className="text-sm text-slate-700 dark:text-slate-300">En cours</label>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                            <textarea
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData({ ...data, description: e.target.value })}
                                className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Compétences acquises</label>
                            <input
                                type="text"
                                value={data.competencesAcquises}
                                onChange={(e) => setData({ ...data, competencesAcquises: e.target.value })}
                                className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                placeholder="Séparez par des virgules"
                            />
                        </div>
                        <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                            <button type="button" onClick={onCancel} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all">
                                Annuler
                            </button>
                            <button type="submit" className={`flex-1 px-4 py-2.5 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white font-semibold rounded-xl transition-all ${colors.shadowMd}`}>
                                {initialData ? 'Mettre à jour' : 'Ajouter'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )
    }

    const getDisponibiliteLabel = (value: string) => {
        const labels: Record<string, { label: string; color: string }> = {
            'IMMEDIATE': { label: 'Immédiate', color: 'bg-emerald-500' },
            'NOTICE_1_MONTH': { label: 'Préavis 1 mois', color: 'bg-amber-500' },
            'NOTICE_3_MONTHS': { label: 'Préavis 3 mois', color: 'bg-orange-500' },
            'NOT_AVAILABLE': { label: 'Non disponible', color: 'bg-red-500' }
        }
        return labels[value] || { label: value || 'Non renseignée', color: 'bg-slate-400' }
    }

    return (
        <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-900/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">

                {/* En-tête */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-700/50">
                    <div>
                        <h1 className="text-2xl sm:text-[28px] font-bold font-display text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                            Mon Profil
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                            Gérez vos informations personnelles et professionnelles
                        </p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <button
                            onClick={handleExportCV}
                            disabled={exporting}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50"
                        >
                            {exporting ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaFilePdfIcon className="w-4 h-4" />}
                            {exporting ? 'Génération...' : 'Exporter en PDF'}
                        </button>

                        <Badge variant="success">
                            <FaCheckCircle className="w-3 h-3" />
                            {profile.estActif ? 'Compte actif' : 'Compte inactif'}
                        </Badge>
                        <Badge variant={isAdmin ? 'danger' : isRecruteur ? 'info' : 'primary'}>
                            {isCandidat && <FaUser className="w-3 h-3 mr-1" />}
                            {isRecruteur && <FaBriefcaseIcon className="w-3 h-3 mr-1" />}
                            {isAdmin && <FaShieldAlt className="w-3 h-3 mr-1" />}
                            {profile.role}
                        </Badge>
                    </div>
                </div>

                {/* Couverture + Logo entreprise (pour recruteurs) */}
                <div className={`relative rounded-2xl overflow-hidden ${colors.bg50} dark:bg-opacity-30 h-44 sm:h-52 md:h-60 group`}>
                    {photoCouvertureUrl ? (
                        <img
                            src={photoCouvertureUrl}
                            alt="Photo de couverture"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            onError={() => setPhotoCouvertureUrl(null)}
                        />
                    ) : (
                        <div className={`w-full h-full flex items-center justify-center bg-gradient-to-r ${colors.gradient}`}>
                            <div className="text-center text-white">
                                <FaImage className="w-10 h-10 sm:w-12 sm:h-12 mx-auto  opacity-50" />
                                <span className="text-base sm:text-lg font-medium opacity-80">
                                    {profile.prenom} {profile.nom}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />

                    <div className="absolute bottom-4 right-4 z-30 flex gap-2">
                        <button
                            onClick={handleCoverButtonClick}
                            disabled={uploadingCover}
                            className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm hover:bg-white dark:bg-slate-800/95 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md transition-all duration-200 hover:scale-105 disabled:opacity-50 flex items-center justify-center"
                            title="Changer la photo de couverture"
                            type="button"
                        >
                            {uploadingCover ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaCamera className="w-4 h-4" />}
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
                </div>
{/* ============================================================
    SECTION ENTREPRISE (pour recruteurs) - À DROITE SOUS LA COUVERTURE
    ============================================================ */}
{isRecruteur && (
            <div className="absolute right-22 bottom-44 z-20">

{/* ============================================================
    SECTION ENTREPRISE (pour recruteurs) - TAILLE RÉDUITE
    ============================================================ */}

        <div className="flex items-center gap-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
            {/* LOGO - plus petit */}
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

            {/* INFOS - texte plus petit */}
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
                        className={`text-[10px] ${colors.text} ${colors.textDark} hover:underline flex items-center gap-0.5 truncate`}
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

            {/* BADGE - plus petit */}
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
                {/* Profil */}
<div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 mb-6 relative z-10 px-4 -mt-12 sm:-mt-13">                    <div className="relative group">
                        <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full ring-4 ring-white dark:ring-slate-800 overflow-hidden ${colors.gradientSolid} shadow-lg transition-transform duration-300 group-hover:scale-[1.02]`}>
                            {photoProfilUrl && !photoProfilUrl.includes('ui-avatars.com') ? (
                                <img
                                    src={photoProfilUrl}
                                    alt="Photo de profil"
                                    className="w-full h-full object-cover"
                                    onError={() => {
                                        setPhotoProfilUrl(
                                            `https://ui-avatars.com/api/?name=${profile.prenom}+${profile.nom}&background=${colors.avatarBg}&color=fff&size=128`
                                        )
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-white text-3xl sm:text-4xl font-bold font-display">
                                    {profile.prenom?.[0]}{profile.nom?.[0]}
                                </div>
                            )}
                        </div>

                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-800" />

                        <button
                            onClick={() => photoProfilInputRef.current?.click()}
                            disabled={uploadingPhoto}
                            className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-xs flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105 disabled:opacity-50`}
                            title="Changer la photo de profil"
                            type="button"
                        >
                            {uploadingPhoto ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaCamera className="w-3.5 h-3.5" />}
                        </button>

                        <input
                            ref={photoProfilInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoProfilUpload}
                            className="hidden"
                        />
                    </div>

                    <div className="flex-1 pt-6 sm:pt-0">
                        <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
                            {profile.prenom} {profile.nom}
                            <FaCheckCircle className="w-4 h-4 text-emerald-500" />
                        </h2>
                        {profile.poste && (
                            <p className={`text-sm ${colors.text} ${colors.textDark} font-semibold flex items-center gap-1.5 mt-1`}>
                                <FaBriefcaseIcon className="w-3.5 h-3.5" />
                                {profile.poste}
                            </p>
                        )}
                        {profile.entrepriseNom && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <FaBuilding className="w-3.5 h-3.5" />
                                {profile.entrepriseNom}
                            </p>
                        )}
                        <p className="text-sm text-slate-400 dark:text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <FaEnvelope className="w-3.5 h-3.5" />
                            {profile.email}
                        </p>
                    </div>
                </div>

                {/* Onglets */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700/50 pb-3">
                    <OngletButton id="informations" label="Informations" icon={<FaUser className="w-4 h-4" />} />
                    <OngletButton id="experiences" label="Expériences" icon={<FaBriefcaseIcon className="w-4 h-4" />} count={experiences.length} />
                    <OngletButton id="formations" label="Formations" icon={<FaBook className="w-4 h-4" />} count={formations.length} />
                    <OngletButton id="certifications" label="Certifications" icon={<FaCertificate className="w-4 h-4" />} count={certifications.length} />
                    <OngletButton id="langues" label="Langues" icon={<FaLanguage className="w-4 h-4" />} count={langues.length} />
                    <OngletButton id="projets" label="Projets" icon={<FaProjectDiagram className="w-4 h-4" />} count={projets.length} />
                    <OngletButton id="competences" label="Compétences" icon={<FaCode className="w-4 h-4" />} count={competences.length} />
                </div>


                {/* Contenu des onglets - Informations */}
                {ongletActif === 'informations' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className={(isRecruteur || isAdmin) ? "lg:col-span-3" : "lg:col-span-2"}>
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-xl ${colors.gradientSolid} flex items-center justify-center`}>
                                            <FaUser className="w-4 h-4 text-white" />
                                        </div>
                                        <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Informations personnelles</h3>
                                    </div>

                                </CardHeader>
                                <CardBody>
                                    {!isEditing ? (
                                        <div className="space-y-1">
                                            <InfoItem
                                                icon={<FaFileAlt className="w-4 h-4" />}
                                                label="Bio"
                                                value={profile.bio || <span className="text-slate-400 dark:text-slate-500 italic">Aucune bio renseignée</span>}
                                            />
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                                                <InfoItem
                                                    icon={<FaMapMarkerAlt className="w-4 h-4" />}
                                                    label="Localisation"
                                                    value={profile.localisation || <span className="text-slate-400 dark:text-slate-500 italic">Non renseignée</span>}
                                                />
                                                <InfoItem
                                                    icon={<FaGlobe className="w-4 h-4" />}
                                                    label="Site web"
                                                    value={profile.website ? (
                                                        <a href={profile.website} target="_blank" rel="noopener noreferrer" className={`${colors.text} ${colors.textDark} hover:underline flex items-center gap-1`}>
                                                            {profile.website.replace(/^https?:\/\//, '')}
                                                            <FaExternalLinkAlt className="w-3 h-3" />
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400 dark:text-slate-500 italic">Non renseigné</span>
                                                    )}
                                                />
                                                <InfoItem
                                                    icon={<FaCalendarAlt className="w-4 h-4" />}
                                                    label="Disponibilité"
                                                    value={profile.disponibilite ? (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <span className={`w-2 h-2 rounded-full ${getDisponibiliteLabel(profile.disponibilite).color}`} />
                                                            {getDisponibiliteLabel(profile.disponibilite).label}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400 dark:text-slate-500 italic">Non renseignée</span>
                                                    )}
                                                />
                                                <InfoItem
                                                    icon={<FaPhone className="w-4 h-4" />}
                                                    label="Téléphone"
                                                    value={profile.telephone || <span className="text-slate-400 dark:text-slate-500 italic">Non renseigné</span>}
                                                />
                                            </div>
                                            <InfoItem
                                                icon={<FaClock className="w-4 h-4" />}
                                                label="Membre depuis"
                                                value={profile.dateInscription ? new Date(profile.dateInscription).toLocaleDateString('fr-FR', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric'
                                                }) : '—'}
                                            />

                                            {isCandidat && (
                                                <>
                                                    <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                                                            <FaGraduationCap className={`w-4 h-4 ${colors.text500}`} />
                                                            Informations professionnelles
                                                        </h4>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                                                        <InfoItem
                                                            icon={<FaGraduationCap className="w-4 h-4" />}
                                                            label="Niveau d'étude"
                                                            value={profile.niveauEtude || <span className="text-slate-400 dark:text-slate-500 italic">Non renseigné</span>}
                                                        />
                                                        <InfoItem
                                                            icon={<FaBriefcaseIcon className="w-4 h-4" />}
                                                            label="Niveau d'expérience"
                                                            value={profile.niveauExperience || <span className="text-slate-400 dark:text-slate-500 italic">Non renseigné</span>}
                                                        />
                                                    </div>
                                                    <InfoItem
                                                        icon={<FaCrosshairs className="w-4 h-4" />}
                                                        label="Compétences"
                                                        value={
                                                            profile.competences ? (
                                                                <div className="flex flex-wrap gap-1.5 mt-1">
                                                                    {profile.competences.split(',').map((skill, index) => (
                                                                        <span key={index} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg50} ${colors.text} ${colors.bg50Dark} ${colors.textDark} border ${colors.bgBorder}`}>
                                                                            {skill.trim()}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 dark:text-slate-500 italic">Aucune compétence renseignée</span>
                                                            )
                                                        }
                                                    />
                                                </>
                                            )}

                                            {isRecruteur && (
                                                <>
                                                    <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                                                            <FaBuilding className={`w-4 h-4 ${colors.text500}`} />
                                                            Informations professionnelles
                                                        </h4>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                                                        <InfoItem
                                                            icon={<FaBriefcaseIcon className="w-4 h-4" />}
                                                            label="Poste"
                                                            value={profile.poste || <span className="text-slate-400 dark:text-slate-500 italic">Non renseigné</span>}
                                                        />
                                                        <InfoItem
                                                            icon={<FaBuilding className="w-4 h-4" />}
                                                            label="Entreprise"
                                                            value={profile.entrepriseNom || <span className="text-slate-400 dark:text-slate-500 italic">Non renseignée</span>}
                                                        />
                                                    </div>
                                                    <InfoItem
                                                        icon={<FaFileAlt className="w-4 h-4" />}
                                                        label="Description de l'entreprise"
                                                        value={profile.entrepriseDescription || <span className="text-slate-400 dark:text-slate-500 italic">Aucune description renseignée</span>}
                                                    />
                                                </>
                                            )}

                                            {isAdmin && (
                                                <>
                                                    <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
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
                                                                    profile.niveauAcces === 'SUPER_ADMIN'
                                                                        ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/30'
                                                                        : `${colors.bg50} ${colors.text} ${colors.bg50Dark} ${colors.textDark} border ${colors.bgBorder}`
                                                                }`}>
                                                                    {profile.niveauAcces || 'REGULAR'}
                                                                </span>
                                                            }
                                                        />
                                                        <InfoItem
                                                            icon={<FaBuilding className="w-4 h-4" />}
                                                            label="Département"
                                                            value={profile.departement || <span className="text-slate-400 dark:text-slate-500 italic">Non renseigné</span>}
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Bio</label>
                                                <textarea
                                                    name="bio"
                                                    value={formData.bio}
                                                    onChange={handleInputChange}
                                                    rows={3}
                                                    className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`}
                                                    placeholder="Parlez de vous..."
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Localisation</label>
                                                    <input
                                                        type="text"
                                                        name="localisation"
                                                        value={formData.localisation}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                        placeholder="Ville, Pays"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Site web</label>
                                                    <input
                                                        type="url"
                                                        name="website"
                                                        value={formData.website}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                        placeholder="https://..."
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Disponibilité</label>
                                                    <select
                                                        name="disponibilite"
                                                        value={formData.disponibilite}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                    >
                                                        <option value="">Sélectionner</option>
                                                        <option value="IMMEDIATE">Immédiate</option>
                                                        <option value="NOTICE_1_MONTH">Préavis 1 mois</option>
                                                        <option value="NOTICE_3_MONTHS">Préavis 3 mois</option>
                                                        <option value="NOT_AVAILABLE">Non disponible</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Téléphone</label>
                                                    <input
                                                        type="tel"
                                                        value={profile.telephone || ''}
                                                        onChange={(e) => {
                                                            const updated = { ...profile, telephone: e.target.value } as UserDTO
                                                            setProfile(updated)
                                                        }}
                                                        className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                        placeholder="0600000000"
                                                    />
                                                </div>
                                            </div>

                                            {isCandidat && (
                                                <>
                                                    <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                                            <FaGraduationCap className={`w-4 h-4 ${colors.text500}`} />
                                                            Informations professionnelles
                                                        </h4>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Niveau d'étude</label>
                                                            <select
                                                                name="niveauEtude"
                                                                value={formData.niveauEtude}
                                                                onChange={handleInputChange}
                                                                className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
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
                                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Niveau d'expérience</label>
                                                            <select
                                                                name="niveauExperience"
                                                                value={formData.niveauExperience}
                                                                onChange={handleInputChange}
                                                                className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                            >
                                                                <option value="">Sélectionner</option>
                                                                <option value="DEBUTANT">Débutant</option>
                                                                <option value="JUNIOR">Junior</option>
                                                                <option value="CONFIRME">Confirmé</option>
                                                                <option value="SENIOR">Senior</option>
                                                                <option value="EXPERT">Expert</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Compétences</label>
                                                        <textarea
                                                            name="competences"
                                                            value={formData.competences}
                                                            onChange={handleInputChange}
                                                            rows={2}
                                                            className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`}
                                                            placeholder="Séparez vos compétences par des virgules"
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {isRecruteur && (
                                                <>
                                                    <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                                            <FaBuilding className={`w-4 h-4 ${colors.text500}`} />
                                                            Informations professionnelles
                                                        </h4>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Poste</label>
                                                            <input
                                                                type="text"
                                                                name="poste"
                                                                value={formData.poste}
                                                                onChange={handleInputChange}
                                                                className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                                placeholder="Votre poste"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Entreprise</label>
                                                            <input
                                                                type="text"
                                                                name="entrepriseNom"
                                                                value={formData.entrepriseNom}
                                                                onChange={handleInputChange}
                                                                className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                                placeholder="Nom de l'entreprise"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description entreprise</label>
                                                        <textarea
                                                            name="entrepriseDescription"
                                                            value={formData.entrepriseDescription}
                                                            onChange={handleInputChange}
                                                            rows={2}
                                                            className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`}
                                                            placeholder="Description de votre entreprise"
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {isAdmin && (
                                                <>
                                                    <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                                            <FaShieldAlt className="w-4 h-4 text-red-500" />
                                                            Informations administratives
                                                        </h4>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Niveau d'accès</label>
                                                            <select
                                                                name="niveauAcces"
                                                                value={formData.niveauAcces}
                                                                onChange={handleInputChange}
                                                                className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                            >
                                                                <option value="REGULAR">Regular</option>
                                                                <option value="SUPER_ADMIN">Super Admin</option>
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Département</label>
                                                            <input
                                                                type="text"
                                                                name="departement"
                                                                value={formData.departement}
                                                                onChange={handleInputChange}
                                                                className={`w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                                                placeholder="Département"
                                                            />
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">

                                            </div>
                                        </div>
                                    )}
                                </CardBody>
                            </Card>
                        </div>

                        {isCandidat && (
                            <div className="lg:col-span-1 space-y-6">
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center text-rose-500">
                                                <FaFilePdf className="w-4 h-4" />
                                            </div>
                                            <h4 className="font-semibold font-display text-slate-900 dark:text-white text-sm">CV</h4>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 rounded-full">
                                                {cvs.length}
                                            </span>
                                            {cvs.some(c => c.estPrincipal) && (
                                                <Badge variant="success">
                                                    <FaCheckCircle className="w-3 h-3" />
                                                    Principal
                                                </Badge>
                                            )}
                                        </div>
                                    </CardHeader>

                                    <CardBody>
                                        {cvs.length > 0 ? (
                                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                                {cvs.map((cv) => (
                                                    <div key={cv.id} className={`flex items-center justify-between p-3 rounded-xl transition-all group ${
                                                        cv.estPrincipal
                                                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-800'
                                                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-transparent'
                                                    }`}>
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className={`p-1.5 rounded-lg ${
                                                                cv.estPrincipal
                                                                    ? 'bg-emerald-100 dark:bg-emerald-500/20'
                                                                    : 'bg-rose-50 dark:bg-rose-500/20'
                                                            }`}>
                                                                <FaFilePdf className={`w-4 h-4 ${
                                                                    cv.estPrincipal
                                                                        ? 'text-emerald-600 dark:text-emerald-400'
                                                                        : 'text-rose-500'
                                                                }`} />
                                                            </div>
                                                            <span className="text-sm text-slate-700 dark:text-slate-300 truncate font-medium">
                                                                {cv.nomOriginal}
                                                            </span>
                                                            {cv.estPrincipal && (
                                                                <span className="flex-shrink-0 text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                                    <FaStar className="w-3 h-3" />
                                                                    Principal
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex gap-0.5 flex-shrink-0">
                                                            {!cv.estPrincipal && (
                                                                <button
                                                                    onClick={() => handleSetCvPrincipal(cv.id)}
                                                                    className="p-1.5 text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all"
                                                                    title="Définir comme CV principal"
                                                                >
                                                                    <FaStar className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => openViewer(cv.id, cv.nomOriginal)}
                                                                className={`p-1.5 ${colors.text} ${colors.textDark} hover:bg-opacity-10 rounded-lg transition-all`}
                                                                title="Voir"
                                                            >
                                                                <FaEye className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDownloadFile(cv.id, cv.nomOriginal)}
                                                                className="p-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all"
                                                                title="Télécharger"
                                                            >
                                                                <FaDownload className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteCv(cv.id)}
                                                                className="p-1.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                                                                title="Supprimer"
                                                            >
                                                                <FaTrashAlt className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8">
                                                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center">
                                                    <FaFilePdf className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                                </div>
                                                <p className="text-sm text-slate-400 dark:text-slate-400">Aucun CV téléchargé</p>
                                            </div>
                                        )}

                                        <button
                                            onClick={() => cvInputRef.current?.click()}
                                            disabled={uploadingCv}
                                            className="mt-4 w-full px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {uploadingCv ? (
                                                <>
                                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                                    Upload en cours...
                                                </>
                                            ) : (
                                                <>
                                                    <FaPlus className="w-3.5 h-3.5" />
                                                    Ajouter un CV
                                                </>
                                            )}
                                        </button>
                                        <input ref={cvInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleCvUpload} className="hidden" />
                                    </CardBody>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center text-violet-500">
                                                <FaFileAlt className="w-4 h-4" />
                                            </div>
                                            <h4 className="font-semibold font-display text-slate-900 dark:text-white text-sm">Lettres</h4>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 rounded-full">
                                                {lettres.length}
                                            </span>
                                            {lettres.some(l => l.estParDefaut) && (
                                                <Badge variant="primary">
                                                    <FaCheckCircle className="w-3 h-3" />
                                                    Par défaut
                                                </Badge>
                                            )}
                                        </div>
                                    </CardHeader>

                                    <CardBody>
                                        {lettres.length > 0 ? (
                                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                                {lettres.map((lettre) => (
                                                    <div key={lettre.id} className={`flex items-center justify-between p-3 rounded-xl transition-all group ${
                                                        lettre.estParDefaut
                                                            ? 'bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-800'
                                                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-transparent'
                                                    }`}>
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className={`p-1.5 rounded-lg ${
                                                                lettre.estParDefaut
                                                                    ? 'bg-violet-100 dark:bg-violet-500/20'
                                                                    : 'bg-slate-100 dark:bg-slate-700'
                                                            }`}>
                                                                <FaFileAlt className={`w-4 h-4 ${
                                                                    lettre.estParDefaut
                                                                        ? 'text-violet-600 dark:text-violet-400'
                                                                        : 'text-slate-500 dark:text-slate-400'
                                                                }`} />
                                                            </div>
                                                            <span className="text-sm text-slate-700 dark:text-slate-300 truncate font-medium">
                                                                {lettre.nomOriginal}
                                                            </span>
                                                            {lettre.estParDefaut && (
                                                                <span className="flex-shrink-0 text-xs bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                                    <FaStar className="w-3 h-3" />
                                                                    Par défaut
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex gap-0.5 flex-shrink-0">
                                                            {!lettre.estParDefaut && (
                                                                <button
                                                                    onClick={() => handleSetLettreParDefaut(lettre.id)}
                                                                    className="p-1.5 text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all"
                                                                    title="Définir comme lettre par défaut"
                                                                >
                                                                    <FaStar className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => openViewer(lettre.id, lettre.nomOriginal)}
                                                                className={`p-1.5 ${colors.text} ${colors.textDark} rounded-lg transition-all`}
                                                                title="Voir"
                                                            >
                                                                <FaEye className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDownloadFile(lettre.id, lettre.nomOriginal)}
                                                                className="p-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all"
                                                                title="Télécharger"
                                                            >
                                                                <FaDownload className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteLettre(lettre.id)}
                                                                className="p-1.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                                                                title="Supprimer"
                                                            >
                                                                <FaTrashAlt className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8">
                                                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center">
                                                    <FaFileAlt className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                                </div>
                                                <p className="text-sm text-slate-400 dark:text-slate-400">Aucune lettre de motivation</p>
                                            </div>
                                        )}

                                        <button
                                            onClick={() => lettreInputRef.current?.click()}
                                            disabled={uploadingLettre}
                                            className="mt-4 w-full px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {uploadingLettre ? (
                                                <>
                                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                                    Upload en cours...
                                                </>
                                            ) : (
                                                <>
                                                    <FaPlus className="w-3.5 h-3.5" />
                                                    Ajouter une lettre
                                                </>
                                            )}
                                        </button>
                                        <input ref={lettreInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleLettreUpload} className="hidden" />
                                    </CardBody>
                                </Card>
                            </div>
                        )}
                    </div>
                )}

                {/* Expériences */}
                {ongletActif === 'experiences' && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl ${colors.gradientSolid} flex items-center justify-center`}>
                                    <FaBriefcaseIcon className="w-4 h-4 text-white" />
                                </div>
                                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Expériences professionnelles</h3>
                                <span className="text-sm text-slate-400 dark:text-slate-400">{experiences.length} expérience{experiences.length > 1 ? 's' : ''}</span>
                            </div>
                            <button
                                onClick={handleAddExperience}
                                className={`flex items-center gap-2 px-4 py-2 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-sm font-semibold rounded-xl transition-all ${colors.shadowMd}`}
                            >
                                <FaPlus className="w-3.5 h-3.5" />
                                Ajouter
                            </button>
                        </CardHeader>
                        <CardBody>
                            {loadingExperiences ? (
                                <div className="flex items-center justify-center py-8">
                                    <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">Chargement...</span>
                                </div>
                            ) : experiences.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
                                        <FaBriefcaseIcon className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Aucune expérience renseignée</p>
                                    <button
                                        onClick={handleAddExperience}
                                        className={`mt-3 ${colors.text} ${colors.textDark} font-semibold text-sm`}
                                    >
                                        Ajouter votre première expérience
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {experiences.map((exp) => (
                                        <div key={exp.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-base font-semibold text-slate-900 dark:text-white">{exp.titre}</h4>
                                                        {exp.enCours && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                En cours
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{exp.entreprise}</p>
                                                    <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                                                        {exp.dateDebut ? new Date(exp.dateDebut).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : ''}
                                                        {' — '}
                                                        {exp.enCours ? 'Présent' : (exp.dateFin ? new Date(exp.dateFin).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : '')}
                                                    </p>
                                                    {exp.description && (
                                                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{exp.description}</p>
                                                    )}
                                                    {exp.competencesAcquises && (
                                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                                            {exp.competencesAcquises.split(',').map((skill, i) => (
                                                                <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">
                                                                    {skill.trim()}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex gap-1 flex-shrink-0 ml-4">
                                                    <button
                                                        onClick={() => handleEditExperience(exp)}
                                                        className={`p-2 ${colors.text500} hover:bg-opacity-10 rounded-lg transition-all`}
                                                        title="Modifier"
                                                    >
                                                        <FaEdit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteExperience(exp.id)}
                                                        className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <FaTrashAlt className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {/* Formations */}
                {ongletActif === 'formations' && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center">
                                    <FaBook className="w-4 h-4 text-white" />
                                </div>
                                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Formations et diplômes</h3>
                                <span className="text-sm text-slate-400 dark:text-slate-400">{formations.length} formation{formations.length > 1 ? 's' : ''}</span>
                            </div>
                            <button
                                onClick={handleAddFormation}
                                className={`flex items-center gap-2 px-4 py-2 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-sm font-semibold rounded-xl transition-all ${colors.shadowMd}`}
                            >
                                <FaPlus className="w-3.5 h-3.5" />
                                Ajouter
                            </button>
                        </CardHeader>
                        <CardBody>
                            {loadingFormations ? (
                                <div className="flex items-center justify-center py-8">
                                    <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">Chargement...</span>
                                </div>
                            ) : formations.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
                                        <FaBook className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Aucune formation renseignée</p>
                                    <button
                                        onClick={handleAddFormation}
                                        className={`mt-3 ${colors.text} ${colors.textDark} font-semibold text-sm`}
                                    >
                                        Ajouter votre première formation
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {formations.map((formation) => (
                                        <div key={formation.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-base font-semibold text-slate-900 dark:text-white">{formation.diplome}</h4>
                                                        {formation.enCours && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                En cours
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{formation.etablissement}</p>
                                                    {formation.domaine && (
                                                        <p className="text-xs text-slate-400 dark:text-slate-400">{formation.domaine}</p>
                                                    )}
                                                    <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                                                        {formation.dateDebut ? new Date(formation.dateDebut).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : ''}
                                                        {' — '}
                                                        {formation.enCours ? 'Présent' : (formation.dateFin ? new Date(formation.dateFin).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : '')}
                                                    </p>
                                                    {formation.description && (
                                                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{formation.description}</p>
                                                    )}
                                                    {formation.moyenne && (
                                                        <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">Moyenne : {formation.moyenne}/20</p>
                                                    )}
                                                </div>
                                                <div className="flex gap-1 flex-shrink-0 ml-4">
                                                    <button
                                                        onClick={() => handleEditFormation(formation)}
                                                        className={`p-2 ${colors.text500} hover:bg-opacity-10 rounded-lg transition-all`}
                                                        title="Modifier"
                                                    >
                                                        <FaEdit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteFormation(formation.id)}
                                                        className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <FaTrashAlt className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {/* Certifications */}
                {ongletActif === 'certifications' && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center">
                                    <FaCertificate className="w-4 h-4 text-white" />
                                </div>
                                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Certifications</h3>
                                <span className="text-sm text-slate-400 dark:text-slate-400">{certifications.length} certification{certifications.length > 1 ? 's' : ''}</span>
                            </div>
                            <button
                                onClick={handleAddCertification}
                                className={`flex items-center gap-2 px-4 py-2 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-sm font-semibold rounded-xl transition-all ${colors.shadowMd}`}
                            >
                                <FaPlus className="w-3.5 h-3.5" />
                                Ajouter
                            </button>
                        </CardHeader>
                        <CardBody>
                            {loadingCertifications ? (
                                <div className="flex items-center justify-center py-8">
                                    <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">Chargement...</span>
                                </div>
                            ) : certifications.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
                                        <FaCertificate className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Aucune certification renseignée</p>
                                    <button
                                        onClick={handleAddCertification}
                                        className={`mt-3 ${colors.text} ${colors.textDark} font-semibold text-sm`}
                                    >
                                        Ajouter votre première certification
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {certifications.map((cert) => (
                                        <div key={cert.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">{cert.nom}</h4>
                                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{cert.organisme}</p>
                                                    <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                                                        Obtenue le {cert.dateObtention ? new Date(cert.dateObtention).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                                                    </p>
                                                    {cert.urlCredential && (
                                                        <a href={cert.urlCredential} target="_blank" rel="noopener noreferrer" className={`text-xs ${colors.text} ${colors.textDark} hover:underline flex items-center gap-1 mt-1`}>
                                                            <FaExternalLinkAlt className="w-3 h-3" />
                                                            Vérifier la certification
                                                        </a>
                                                    )}
                                                </div>
                                                <div className="flex gap-1 flex-shrink-0 ml-4">
                                                    <button
                                                        onClick={() => handleEditCertification(cert)}
                                                        className={`p-2 ${colors.text500} hover:bg-opacity-10 rounded-lg transition-all`}
                                                        title="Modifier"
                                                    >
                                                        <FaEdit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteCertification(cert.id)}
                                                        className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <FaTrashAlt className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {/* Langues */}
                {ongletActif === 'langues' && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                                    <FaLanguage className="w-4 h-4 text-white" />
                                </div>
                                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Langues</h3>
                                <span className="text-sm text-slate-400 dark:text-slate-400">{langues.length} langue{langues.length > 1 ? 's' : ''}</span>
                            </div>
                            <button
                                onClick={handleAddLangue}
                                className={`flex items-center gap-2 px-4 py-2 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-sm font-semibold rounded-xl transition-all ${colors.shadowMd}`}
                            >
                                <FaPlus className="w-3.5 h-3.5" />
                                Ajouter
                            </button>
                        </CardHeader>
                        <CardBody>
                            {loadingLangues ? (
                                <div className="flex items-center justify-center py-8">
                                    <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">Chargement...</span>
                                </div>
                            ) : langues.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
                                        <FaLanguage className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Aucune langue renseignée</p>
                                    <button
                                        onClick={handleAddLangue}
                                        className={`mt-3 ${colors.text} ${colors.textDark} font-semibold text-sm`}
                                    >
                                        Ajouter votre première langue
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-wrap gap-3">
                                    {langues.map((langue) => (
                                        <div key={langue.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-colors">
                                            <div className="flex-1">
                                                <span className="font-medium text-slate-900 dark:text-white">{langue.nom}</span>
                                                <span className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                                                    langue.niveau === 'NATIF' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30' :
                                                    langue.niveau === 'COURANT' ? `${colors.bg50} ${colors.text} ${colors.bg50Dark} ${colors.textDark} border ${colors.bgBorder}` :
                                                    'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600/30'
                                                }`}>
                                                    {langue.niveau}
                                                </span>
                                            </div>
                                            <div className="flex gap-1 flex-shrink-0">
                                                <button
                                                    onClick={() => handleEditLangue(langue)}
                                                    className={`p-1.5 ${colors.text500} hover:bg-opacity-10 rounded-lg transition-all`}
                                                    title="Modifier"
                                                >
                                                    <FaEdit className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteLangue(langue.id)}
                                                    className="p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                    title="Supprimer"
                                                >
                                                    <FaTrashAlt className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {/* Projets */}
                {ongletActif === 'projets' && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-cyan-600 flex items-center justify-center">
                                    <FaProjectDiagram className="w-4 h-4 text-white" />
                                </div>
                                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Projets</h3>
                                <span className="text-sm text-slate-400 dark:text-slate-400">{projets.length} projet{projets.length > 1 ? 's' : ''}</span>
                            </div>
                            <button
                                onClick={handleAddProjet}
                                className={`flex items-center gap-2 px-4 py-2 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-sm font-semibold rounded-xl transition-all ${colors.shadowMd}`}
                            >
                                <FaPlus className="w-3.5 h-3.5" />
                                Ajouter
                            </button>
                        </CardHeader>
                        <CardBody>
                            {loadingProjets ? (
                                <div className="flex items-center justify-center py-8">
                                    <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">Chargement...</span>
                                </div>
                            ) : projets.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
                                        <FaProjectDiagram className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Aucun projet renseigné</p>
                                    <button
                                        onClick={handleAddProjet}
                                        className={`mt-3 ${colors.text} ${colors.textDark} font-semibold text-sm`}
                                    >
                                        Ajouter votre premier projet
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {projets.map((projet) => (
                                        <div key={projet.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-base font-semibold text-slate-900 dark:text-white">{projet.titre}</h4>
                                                        {projet.statut && (
                                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                                                projet.statut === 'TERMINE' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30' :
                                                                projet.statut === 'EN_COURS' ? `${colors.bg50} ${colors.text} ${colors.bg50Dark} ${colors.textDark} border ${colors.bgBorder}` :
                                                                'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-600/30'
                                                            }`}>
                                                                {projet.statut}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {projet.role && (
                                                        <p className="text-sm text-slate-500 dark:text-slate-400">{projet.role}</p>
                                                    )}
                                                    {projet.description && (
                                                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{projet.description}</p>
                                                    )}
                                                    {projet.technologies && (
                                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                                            {projet.technologies.split(',').map((tech, i) => (
                                                                <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/30">
                                                                    {tech.trim()}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                    {(projet.urlProjet || projet.urlRepo) && (
                                                        <div className="flex gap-3 mt-2">
                                                            {projet.urlProjet && (
                                                                <a href={projet.urlProjet} target="_blank" rel="noopener noreferrer" className={`text-xs ${colors.text} ${colors.textDark} hover:underline flex items-center gap-1`}>
                                                                    <FaExternalLinkAlt className="w-3 h-3" />
                                                                    Voir le projet
                                                                </a>
                                                            )}
                                                            {projet.urlRepo && (
                                                                <a href={projet.urlRepo} target="_blank" rel="noopener noreferrer" className={`text-xs ${colors.text} ${colors.textDark} hover:underline flex items-center gap-1`}>
                                                                    <FaExternalLinkAlt className="w-3 h-3" />
                                                                    Code source
                                                                </a>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex gap-1 flex-shrink-0 ml-4">
                                                    <button
                                                        onClick={() => handleEditProjet(projet)}
                                                        className={`p-2 ${colors.text500} hover:bg-opacity-10 rounded-lg transition-all`}
                                                        title="Modifier"
                                                    >
                                                        <FaEdit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteProjet(projet.id)}
                                                        className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <FaTrashAlt className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {/* Compétences */}
                {ongletActif === 'competences' && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl ${colors.gradientSolid} flex items-center justify-center`}>
                                    <FaCode className="w-4 h-4 text-white" />
                                </div>
                                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">Mes Compétences</h3>
                                <span className="text-sm text-slate-400 dark:text-slate-400">{competences.length} compétence{competences.length > 1 ? 's' : ''}</span>
                            </div>
                            <button
                                onClick={handleAddCompetence}
                                className={`flex items-center gap-2 px-4 py-2 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white text-sm font-semibold rounded-xl transition-all ${colors.shadowMd}`}
                            >
                                <FaPlus className="w-3.5 h-3.5" />
                                Ajouter
                            </button>
                        </CardHeader>
                        <CardBody>
                            {loadingCompetences ? (
                                <div className="flex items-center justify-center py-8">
                                    <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">Chargement...</span>
                                </div>
                            ) : competences.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
                                        <FaCode className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">Aucune compétence renseignée</p>
                                    <button
                                        onClick={handleAddCompetence}
                                        className={`mt-3 ${colors.text} ${colors.textDark} font-semibold text-sm`}
                                    >
                                        Ajouter votre première compétence
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {competences.filter(c => c.estCompetenceTechnique).length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                                                <FaCode className={`w-4 h-4 ${colors.text500}`} />
                                                Compétences techniques
                                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                                    ({competences.filter(c => c.estCompetenceTechnique).length})
                                                </span>
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {competences
                                                    .filter(c => c.estCompetenceTechnique)
                                                    .map((competence) => (
                                                        <div
                                                            key={competence.id}
                                                            className={`group relative px-4 py-2.5 ${colors.bg50} ${colors.bg50Dark} border ${colors.bgBorder} rounded-xl hover:opacity-90 transition-opacity`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-sm font-medium ${colors.text} ${colors.textDark}`}>
                                                                    {competence.nom}
                                                                </span>
                                                                {competence.categorie && (
                                                                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${colors.bg100} ${colors.bg100Dark} ${colors.text} ${colors.textDark}`}>
                                                                        {competence.categorie}
                                                                    </span>
                                                                )}
                                                                {competence.validee && (
                                                                    <FaCheckCircle className="w-3.5 h-3.5 text-emerald-500" title="Validée" />
                                                                )}
                                                                <button
                                                                    onClick={() => handleDeleteCompetence(competence.id)}
                                                                    className="p-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                                    title="Supprimer"
                                                                >
                                                                    <FaTrashAlt className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                            {competence.description && (
                                                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 dark:bg-slate-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap max-w-xs z-10">
                                                                    {competence.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}

                                    {competences.filter(c => !c.estCompetenceTechnique).length > 0 && (
                                        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700">
                                            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                                                <FaLightbulb className="w-4 h-4 text-amber-500" />
                                                Compétences non techniques
                                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                                    ({competences.filter(c => !c.estCompetenceTechnique).length})
                                                </span>
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {competences
                                                    .filter(c => !c.estCompetenceTechnique)
                                                    .map((competence) => (
                                                        <div
                                                            key={competence.id}
                                                            className="group relative px-4 py-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-700/50 rounded-xl hover:border-amber-200 dark:hover:border-amber-600 transition-colors"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
                                                                    {competence.nom}
                                                                </span>
                                                                {competence.categorie && (
                                                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-700/50 text-amber-700 dark:text-amber-300">
                                                                        {competence.categorie}
                                                                    </span>
                                                                )}
                                                                {competence.validee && (
                                                                    <FaCheckCircle className="w-3.5 h-3.5 text-emerald-500" title="Validée" />
                                                                )}
                                                                <button
                                                                    onClick={() => handleDeleteCompetence(competence.id)}
                                                                    className="p-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                                    title="Supprimer"
                                                                >
                                                                    <FaTrashAlt className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                            {competence.description && (
                                                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 dark:bg-slate-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap max-w-xs z-10">
                                                                    {competence.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700">
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700">
                                                <p className={`text-2xl font-bold font-display ${colors.text} ${colors.textDark}`}>{competences.length}</p>
                                                <p className="text-xs text-slate-400 dark:text-slate-400">Total</p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700">
                                                <p className={`text-2xl font-bold font-display ${colors.text} ${colors.textDark}`}>
                                                    {competences.filter(c => c.estCompetenceTechnique).length}
                                                </p>
                                                <p className="text-xs text-slate-400 dark:text-slate-400">Techniques</p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700">
                                                <p className="text-2xl font-bold font-display text-amber-600 dark:text-amber-400">
                                                    {competences.filter(c => !c.estCompetenceTechnique).length}
                                                </p>
                                                <p className="text-xs text-slate-400 dark:text-slate-400">Non techniques</p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700">
                                                <p className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400">
                                                    {competences.filter(c => c.validee).length}
                                                </p>
                                                <p className="text-xs text-slate-400 dark:text-slate-400">Validées</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {viewerFile && (
                    <FileViewerModal
                        isOpen={true}
                        onClose={closeViewer}
                        fileId={viewerFile.id}
                        fileName={viewerFile.name}
                    />
                )}

                {showAddExperience && (
                    <ExperienceForm
                        initialData={editingExperience}
                        onSave={handleSaveExperience}
                        onCancel={() => {
                            setShowAddExperience(false)
                            setEditingExperience(null)
                        }}
                    />
                )}

                {showAddFormation && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700/60 p-7">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center">
                                        <FaBook className="w-4 h-4 text-white" />
                                    </div>
                                    {editingFormation ? 'Modifier la formation' : 'Ajouter une formation'}
                                </h3>
                                <button onClick={() => { setShowAddFormation(false); setEditingFormation(null); }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                    <FaTimes className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                                </button>
                            </div>
                            <form onSubmit={(e) => {
                                e.preventDefault()
                                const formData = new FormData(e.target as HTMLFormElement)
                                const data: any = {}
                                formData.forEach((value, key) => { data[key] = value })
                                data.enCours = data.enCours === 'on'
                                handleSaveFormation(data)
                            }}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Établissement *</label>
                                        <input type="text" name="etablissement" defaultValue={editingFormation?.etablissement || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Diplôme *</label>
                                        <input type="text" name="diplome" defaultValue={editingFormation?.diplome || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date début *</label>
                                            <input type="date" name="dateDebut" defaultValue={editingFormation?.dateDebut || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date fin</label>
                                            <input type="date" name="dateFin" defaultValue={editingFormation?.dateFin || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" id="enCoursFormation" name="enCours" defaultChecked={editingFormation?.enCours || false} className={`w-4 h-4 rounded border-slate-300 dark:border-slate-600 ${colors.text} ${colors.ringColor}`} />
                                        <label htmlFor="enCoursFormation" className="text-sm text-slate-700 dark:text-slate-300">En cours</label>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                                        <textarea name="description" rows={3} defaultValue={editingFormation?.description || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Compétences acquises</label>
                                        <input type="text" name="competencesAcquises" defaultValue={editingFormation?.competencesAcquises || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} placeholder="Séparez par des virgules" />
                                    </div>
                                </div>
                                <div className="flex gap-3 pt-6 mt-4 border-t border-slate-100 dark:border-slate-700">
                                    <button type="button" onClick={() => { setShowAddFormation(false); setEditingFormation(null); }} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all">
                                        Annuler
                                    </button>
                                    <button type="submit" className={`flex-1 px-4 py-2.5 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white font-semibold rounded-xl transition-all ${colors.shadowMd}`}>
                                        {editingFormation ? 'Mettre à jour' : 'Ajouter'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showAddCertification && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700/60 p-7">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center">
                                        <FaCertificate className="w-4 h-4 text-white" />
                                    </div>
                                    {editingCertification ? 'Modifier la certification' : 'Ajouter une certification'}
                                </h3>
                                <button onClick={() => { setShowAddCertification(false); setEditingCertification(null); }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                    <FaTimes className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                                </button>
                            </div>
                            <form onSubmit={(e) => {
                                e.preventDefault()
                                const formData = new FormData(e.target as HTMLFormElement)
                                const data: any = {}
                                formData.forEach((value, key) => { data[key] = value })
                                handleSaveCertification(data)
                            }}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nom *</label>
                                        <input type="text" name="nom" defaultValue={editingCertification?.nom || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Organisme *</label>
                                        <input type="text" name="organisme" defaultValue={editingCertification?.organisme || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date d'obtention *</label>
                                        <input type="date" name="dateObtention" defaultValue={editingCertification?.dateObtention || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">URL de vérification</label>
                                        <input type="url" name="urlCredential" defaultValue={editingCertification?.urlCredential || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} placeholder="https://..." />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                                        <textarea name="description" rows={2} defaultValue={editingCertification?.description || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`} />
                                    </div>
                                </div>
                                <div className="flex gap-3 pt-6 mt-4 border-t border-slate-100 dark:border-slate-700">
                                    <button type="button" onClick={() => { setShowAddCertification(false); setEditingCertification(null); }} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all">
                                        Annuler
                                    </button>
                                    <button type="submit" className={`flex-1 px-4 py-2.5 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white font-semibold rounded-xl transition-all ${colors.shadowMd}`}>
                                        {editingCertification ? 'Mettre à jour' : 'Ajouter'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showAddLangue && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700/60 p-7">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                                        <FaLanguage className="w-4 h-4 text-white" />
                                    </div>
                                    {editingLangue ? 'Modifier la langue' : 'Ajouter une langue'}
                                </h3>
                                <button onClick={() => { setShowAddLangue(false); setEditingLangue(null); }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                    <FaTimes className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                                </button>
                            </div>
                            <form onSubmit={(e) => {
                                e.preventDefault()
                                const formData = new FormData(e.target as HTMLFormElement)
                                const data: any = {}
                                formData.forEach((value, key) => { data[key] = value })
                                handleSaveLangue(data)
                            }}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Langue *</label>
                                        <input type="text" name="nom" defaultValue={editingLangue?.nom || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required placeholder="Ex: Français" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Niveau *</label>
                                        <select name="niveau" defaultValue={editingLangue?.niveau || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required>
                                            <option value="">Sélectionner</option>
                                            <option value="DEBUTANT">Débutant</option>
                                            <option value="INTERMEDIAIRE">Intermédiaire</option>
                                            <option value="AVANCE">Avancé</option>
                                            <option value="COURANT">Courant</option>
                                            <option value="NATIF">Natif</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex gap-3 pt-6 mt-4 border-t border-slate-100 dark:border-slate-700">
                                    <button type="button" onClick={() => { setShowAddLangue(false); setEditingLangue(null); }} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all">
                                        Annuler
                                    </button>
                                    <button type="submit" className={`flex-1 px-4 py-2.5 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white font-semibold rounded-xl transition-all ${colors.shadowMd}`}>
                                        {editingLangue ? 'Mettre à jour' : 'Ajouter'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showAddProjet && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700/60 p-7">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-cyan-600 flex items-center justify-center">
                                        <FaProjectDiagram className="w-4 h-4 text-white" />
                                    </div>
                                    {editingProjet ? 'Modifier le projet' : 'Ajouter un projet'}
                                </h3>
                                <button onClick={() => { setShowAddProjet(false); setEditingProjet(null); }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                    <FaTimes className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                                </button>
                            </div>
                            <form onSubmit={(e) => {
                                e.preventDefault()
                                const formData = new FormData(e.target as HTMLFormElement)
                                const data: any = {}
                                formData.forEach((value, key) => { data[key] = value })
                                data.enCours = data.enCours === 'on'
                                handleSaveProjet(data)
                            }}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Titre *</label>
                                        <input type="text" name="titre" defaultValue={editingProjet?.titre || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                                        <textarea name="description" rows={3} defaultValue={editingProjet?.description || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all resize-none`} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Rôle</label>
                                        <input type="text" name="role" defaultValue={editingProjet?.role || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Statut</label>
                                        <select name="statut" defaultValue={editingProjet?.statut || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}>
                                            <option value="">Sélectionner</option>
                                            <option value="TERMINE">Terminé</option>
                                            <option value="EN_COURS">En cours</option>
                                            <option value="EN_PAUSE">En pause</option>
                                            <option value="ABANDONNE">Abandonné</option>
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date début</label>
                                            <input type="date" name="dateDebut" defaultValue={editingProjet?.dateDebut || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date fin</label>
                                            <input type="date" name="dateFin" defaultValue={editingProjet?.dateFin || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">URL du projet</label>
                                        <input type="url" name="urlProjet" defaultValue={editingProjet?.urlProjet || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} placeholder="https://..." />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">URL du code source</label>
                                        <input type="url" name="urlRepo" defaultValue={editingProjet?.urlRepo || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} placeholder="https://github.com/..." />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Technologies utilisées</label>
                                        <input type="text" name="technologies" defaultValue={editingProjet?.technologies || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} placeholder="React, Spring Boot, PostgreSQL" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Compétences acquises</label>
                                        <input type="text" name="competencesAcquises" defaultValue={editingProjet?.competencesAcquises || ''} className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`} placeholder="Séparez par des virgules" />
                                    </div>
                                </div>
                                <div className="flex gap-3 pt-6 mt-4 border-t border-slate-100 dark:border-slate-700">
                                    <button type="button" onClick={() => { setShowAddProjet(false); setEditingProjet(null); }} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all">
                                        Annuler
                                    </button>
                                    <button type="submit" className={`flex-1 px-4 py-2.5 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white font-semibold rounded-xl transition-all ${colors.shadowMd}`}>
                                        {editingProjet ? 'Mettre à jour' : 'Ajouter'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showAddCompetence && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700/60 p-7">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-xl ${colors.gradientSolid} flex items-center justify-center`}>
                                        <FaCode className="w-4 h-4 text-white" />
                                    </div>
                                    Ajouter une compétence
                                </h3>
                                <button
                                    onClick={() => setShowAddCompetence(false)}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                                >
                                    <FaTimes className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                        Rechercher une compétence
                                    </label>
                                    <input
                                        type="text"
                                        value={searchCompetence}
                                        onChange={(e) => setSearchCompetence(e.target.value)}
                                        placeholder="Tapez pour rechercher..."
                                        className={`w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${colors.ring} ${colors.borderFocus} transition-all`}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                        Sélectionner une compétence
                                    </label>
                                    {loadingAvailable ? (
                                        <div className="flex justify-center py-4">
                                            <FaSpinner className={`w-5 h-5 animate-spin ${colors.text500}`} />
                                        </div>
                                    ) : filteredAvailableCompetences.length === 0 ? (
                                        <div className="text-center py-4 text-sm text-slate-400 dark:text-slate-400">
                                            {searchCompetence ? 'Aucune compétence trouvée' : 'Aucune compétence disponible'}
                                        </div>
                                    ) : (
                                        <div className="max-h-60 overflow-y-auto space-y-1 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
                                            {filteredAvailableCompetences.map((comp) => (
                                                <button
                                                    key={comp.id}
                                                    onClick={() => setSelectedCompetenceId(comp.id)}
                                                    className={`w-full text-left px-4 py-2.5 rounded-lg transition-all flex items-center justify-between ${
                                                        selectedCompetenceId === comp.id
                                                            ? `${colors.bg50} ${colors.bg50Dark} border ${colors.bgBorder}`
                                                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                                                    }`}
                                                >
                                                    <div>
                                                        <span className="font-medium text-slate-900 dark:text-white">
                                                            {comp.nom}
                                                        </span>
                                                        {comp.categorie && (
                                                            <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">
                                                                {comp.categorie}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {comp.estCompetenceTechnique ? (
                                                        <FaCode className={`w-4 h-4 ${colors.text500}`} />
                                                    ) : (
                                                        <FaLightbulb className="w-4 h-4 text-amber-500" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddCompetence(false)}
                                        className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSaveCompetence}
                                        disabled={!selectedCompetenceId}
                                        className={`flex-1 px-4 py-2.5 ${colors.gradientSolid} ${colors.gradientSolidHover} text-white font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${colors.shadowMd}`}
                                    >
                                        <FaPlus className="w-3.5 h-3.5" />
                                        Ajouter
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                <CVTemplate
                    ref={cvRef}
                    user={profile}
                    experiences={experiences}
                    formations={formations}
                    certifications={certifications}
                    langues={langues}
                    projets={projets}
                    competences={competences}
                    photoUrl={photoProfilUrl}
                />
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

                .font-display { font-family: 'Sora', 'Inter', system-ui, sans-serif; }

                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #d1d5db;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #9ca3af;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #374151;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #4b5563;
                }
                .animate-fade-in {
                    animation: fadeIn 0.2s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    )
}