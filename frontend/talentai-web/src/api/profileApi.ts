// src/api/profileApi.ts
import { apiClient } from './client'
import type { 
    UserDTO, 
    UpdateProfileRequest,
    ChangePasswordRequest,
    ChangeEmailRequest
} from '@/types/profile.types'
import type {
    CompetenceDTO,
    CreateCompetenceRequest,
    UpdateCompetenceRequest,
    AddCompetenceToUserRequest
} from '@/types/competence.types'
import type {
    Experience,
    CreateExperienceRequest,
    UpdateExperienceRequest
} from '@/types/experience.types'
import type {
    Formation,
    CreateFormationRequest,
    UpdateFormationRequest
} from '@/types/formation.types'
import type {
    Certification,
    CreateCertificationRequest,
    UpdateCertificationRequest
} from '@/types/certification.types'
import type {
    Langue,
    CreateLangueRequest,
    UpdateLangueRequest
} from '@/types/langue.types'
import type {
    Projet,
    CreateProjetRequest,
    UpdateProjetRequest
} from '@/types/projet.types'

// Helper pour récupérer l'userId
const getCurrentUserId = (): string => {
    try {
        const userStr = localStorage.getItem('talentai_user')
        if (!userStr) {
            throw new Error('Utilisateur non connecté')
        }
        const user = JSON.parse(userStr)
        if (!user?.userId) {
            throw new Error('ID utilisateur non trouvé')
        }
        return user.userId
    } catch (error) {
        console.error('Erreur récupération userId:', error)
        throw new Error('Utilisateur non connecté')
    }
}

export const profileApi = {
    // ============================================================
    // PROFIL PRINCIPAL
    // ============================================================

    /**
     * Récupérer mon profil
     */
    getMyProfile: async (): Promise<UserDTO> => {
        const { data } = await apiClient.get<UserDTO>('/users/me')
        return data
    },

    /**
     * Mettre à jour les informations du profil (texte uniquement)
     */
    updateProfile: async (request: UpdateProfileRequest): Promise<UserDTO> => {
        const { data } = await apiClient.put<UserDTO>('/users/me', request)
        return data
    },

    /**
     * Upload photo de profil
     */
    updateProfilePhoto: async (file: File): Promise<UserDTO> => {
        const formData = new FormData()
        formData.append('photo', file)

        const { data } = await apiClient.patch<UserDTO>('/users/me/photo-profil', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        })
        return data
    },

    /**
     * Upload photo de couverture
     */
    updateCoverPhoto: async (file: File): Promise<UserDTO> => {
        const formData = new FormData()
        formData.append('photo', file)

        const { data } = await apiClient.patch<UserDTO>('/users/me/photo-couverture', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        })
        return data
    },

    /**
     * Supprimer la photo de profil
     */
    deleteProfilePhoto: async (): Promise<UserDTO> => {
        const { data } = await apiClient.delete<UserDTO>('/users/me/photo-profil')
        return data
    },

    /**
     * Supprimer la photo de couverture
     */
    deleteCoverPhoto: async (): Promise<UserDTO> => {
        const { data } = await apiClient.delete<UserDTO>('/users/me/photo-couverture')
        return data
    },

    // ============================================================
    // SÉCURITÉ - CHANGEMENT DE MOT DE PASSE
    // ============================================================

    /**
     * Changer le mot de passe
     */
    changePassword: async (request: ChangePasswordRequest): Promise<{ message: string }> => {
        const { data } = await apiClient.put<{ message: string }>('/users/me/password', request)
        return data
    },

    // ============================================================
    // EMAIL - CHANGEMENT D'EMAIL
    // ============================================================

    /**
     * Demander un changement d'email
     */
    changeEmail: async (request: ChangeEmailRequest): Promise<{ message: string }> => {
        const { data } = await apiClient.put<{ message: string }>('/users/me/email', request)
        return data
    },

    /**
     * Vérifier le changement d'email avec le token
     */
    verifyEmailChange: async (token: string): Promise<{ message: string }> => {
        const { data } = await apiClient.post<{ message: string }>('/users/me/email/verify', { token })
        return data
    },

    // ============================================================
    // ADMIN - RÉCUPÉRER UN UTILISATEUR PAR ID
    // ============================================================

    /**
     * Récupérer un utilisateur par son ID (admin uniquement)
     */
    getUserById: async (userId: string): Promise<UserDTO> => {
        const { data } = await apiClient.get<UserDTO>(`/admin/users/${userId}`)
        return data
    },

    // ============================================================
    // ✅ EXPÉRIENCES - MON PROFIL
    // ============================================================

    /**
     * Récupérer toutes les expériences de l'utilisateur connecté
     */
    getExperiences: async (): Promise<Experience[]> => {
        const { data } = await apiClient.get<Experience[]>('/users/me/experiences')
        return data
    },

    /**
     * Récupérer une expérience par son ID
     */
    getExperienceById: async (id: string): Promise<Experience> => {
        const { data } = await apiClient.get<Experience>(`/users/me/experiences/${id}`)
        return data
    },

    /**
     * Créer une nouvelle expérience
     */
    createExperience: async (request: CreateExperienceRequest): Promise<Experience> => {
        const { data } = await apiClient.post<Experience>('/users/me/experiences', request)
        return data
    },

    /**
     * Modifier une expérience existante
     */
    updateExperience: async (id: string, request: UpdateExperienceRequest): Promise<Experience> => {
        const { data } = await apiClient.put<Experience>(`/users/me/experiences/${id}`, request)
        return data
    },

    /**
     * Supprimer une expérience
     */
    deleteExperience: async (id: string): Promise<void> => {
        await apiClient.delete(`/users/me/experiences/${id}`)
    },

    /**
     * Réordonner les expériences
     */
    reorderExperiences: async (ids: string[]): Promise<void> => {
        await apiClient.put('/users/me/experiences/reorder', { ids })
    },

    // ============================================================
    // ✅ FORMATIONS - MON PROFIL
    // ============================================================

    /**
     * Récupérer toutes les formations de l'utilisateur connecté
     */
    getFormations: async (): Promise<Formation[]> => {
        const { data } = await apiClient.get<Formation[]>('/users/me/formations')
        return data
    },

    /**
     * Récupérer une formation par son ID
     */
    getFormationById: async (id: string): Promise<Formation> => {
        const { data } = await apiClient.get<Formation>(`/users/me/formations/${id}`)
        return data
    },

    /**
     * Créer une nouvelle formation
     */
    createFormation: async (request: CreateFormationRequest): Promise<Formation> => {
        const { data } = await apiClient.post<Formation>('/users/me/formations', request)
        return data
    },

    /**
     * Modifier une formation existante
     */
    updateFormation: async (id: string, request: UpdateFormationRequest): Promise<Formation> => {
        const { data } = await apiClient.put<Formation>(`/users/me/formations/${id}`, request)
        return data
    },

    /**
     * Supprimer une formation
     */
    deleteFormation: async (id: string): Promise<void> => {
        await apiClient.delete(`/users/me/formations/${id}`)
    },

    /**
     * Réordonner les formations
     */
    reorderFormations: async (ids: string[]): Promise<void> => {
        await apiClient.put('/users/me/formations/reorder', { ids })
    },

    // ============================================================
    // ✅ CERTIFICATIONS - MON PROFIL
    // ============================================================

    /**
     * Récupérer toutes les certifications de l'utilisateur connecté
     */
    getCertifications: async (): Promise<Certification[]> => {
        const { data } = await apiClient.get<Certification[]>('/users/me/certifications')
        return data
    },

    /**
     * Récupérer une certification par son ID
     */
    getCertificationById: async (id: string): Promise<Certification> => {
        const { data } = await apiClient.get<Certification>(`/users/me/certifications/${id}`)
        return data
    },

    /**
     * Créer une nouvelle certification
     */
    createCertification: async (request: CreateCertificationRequest): Promise<Certification> => {
        const { data } = await apiClient.post<Certification>('/users/me/certifications', request)
        return data
    },

    /**
     * Modifier une certification existante
     */
    updateCertification: async (id: string, request: UpdateCertificationRequest): Promise<Certification> => {
        const { data } = await apiClient.put<Certification>(`/users/me/certifications/${id}`, request)
        return data
    },

    /**
     * Supprimer une certification
     */
    deleteCertification: async (id: string): Promise<void> => {
        await apiClient.delete(`/users/me/certifications/${id}`)
    },

    /**
     * Réordonner les certifications
     */
    reorderCertifications: async (ids: string[]): Promise<void> => {
        await apiClient.put('/users/me/certifications/reorder', { ids })
    },

    // ============================================================
    // ✅ LANGUES - MON PROFIL
    // ============================================================

    /**
     * Récupérer toutes les langues de l'utilisateur connecté
     */
    getLangues: async (): Promise<Langue[]> => {
        const { data } = await apiClient.get<Langue[]>('/users/me/langues')
        return data
    },

    /**
     * Récupérer une langue par son ID
     */
    getLangueById: async (id: string): Promise<Langue> => {
        const { data } = await apiClient.get<Langue>(`/users/me/langues/${id}`)
        return data
    },

    /**
     * Créer une nouvelle langue
     */
    createLangue: async (request: CreateLangueRequest): Promise<Langue> => {
        const { data } = await apiClient.post<Langue>('/users/me/langues', request)
        return data
    },

    /**
     * Modifier une langue existante
     */
    updateLangue: async (id: string, request: UpdateLangueRequest): Promise<Langue> => {
        const { data } = await apiClient.put<Langue>(`/users/me/langues/${id}`, request)
        return data
    },

    /**
     * Supprimer une langue
     */
    deleteLangue: async (id: string): Promise<void> => {
        await apiClient.delete(`/users/me/langues/${id}`)
    },

    /**
     * Réordonner les langues
     */
    reorderLangues: async (ids: string[]): Promise<void> => {
        await apiClient.put('/users/me/langues/reorder', { ids })
    },

    // ============================================================
    // ✅ PROJETS - MON PROFIL
    // ============================================================

    /**
     * Récupérer tous les projets de l'utilisateur connecté
     */
    getProjets: async (): Promise<Projet[]> => {
        const { data } = await apiClient.get<Projet[]>('/users/me/projets')
        return data
    },

    /**
     * Récupérer un projet par son ID
     */
    getProjetById: async (id: string): Promise<Projet> => {
        const { data } = await apiClient.get<Projet>(`/users/me/projets/${id}`)
        return data
    },

    /**
     * Créer un nouveau projet
     */
    createProjet: async (request: CreateProjetRequest): Promise<Projet> => {
        const { data } = await apiClient.post<Projet>('/users/me/projets', request)
        return data
    },

    /**
     * Modifier un projet existant
     */
    updateProjet: async (id: string, request: UpdateProjetRequest): Promise<Projet> => {
        const { data } = await apiClient.put<Projet>(`/users/me/projets/${id}`, request)
        return data
    },

    /**
     * Supprimer un projet
     */
    deleteProjet: async (id: string): Promise<void> => {
        await apiClient.delete(`/users/me/projets/${id}`)
    },

    /**
     * Réordonner les projets
     */
    reorderProjets: async (ids: string[]): Promise<void> => {
        await apiClient.put('/users/me/projets/reorder', { ids })
    },

    // ============================================================
    // ✅ ADMIN - RÉCUPÉRER LES DONNÉES D'UN AUTRE UTILISATEUR
    // ============================================================

    /**
     * Récupérer les expériences d'un utilisateur (admin/recruteur)
     */
    getExperiencesByUserId: async (userId: string): Promise<Experience[]> => {
        const { data } = await apiClient.get<Experience[]>(`/admin/users/${userId}/experiences`)
        return data
    },

    /**
     * Récupérer les formations d'un utilisateur (admin/recruteur)
     */
    getFormationsByUserId: async (userId: string): Promise<Formation[]> => {
        const { data } = await apiClient.get<Formation[]>(`/admin/users/${userId}/formations`)
        return data
    },

    /**
     * Récupérer les certifications d'un utilisateur (admin/recruteur)
     */
    getCertificationsByUserId: async (userId: string): Promise<Certification[]> => {
        const { data } = await apiClient.get<Certification[]>(`/admin/users/${userId}/certifications`)
        return data
    },

    /**
     * Récupérer les langues d'un utilisateur (admin/recruteur)
     */
    getLanguesByUserId: async (userId: string): Promise<Langue[]> => {
        const { data } = await apiClient.get<Langue[]>(`/admin/users/${userId}/langues`)
        return data
    },

    /**
     * Récupérer les projets d'un utilisateur (admin/recruteur)
     */
    getProjetsByUserId: async (userId: string): Promise<Projet[]> => {
        const { data } = await apiClient.get<Projet[]>(`/admin/users/${userId}/projets`)
        return data
    },

    // ============================================================
    // ✅ COMPÉTENCES - OFFER SERVICE (MICROSERVICE)
    // ============================================================

    /**
     * Récupérer toutes les compétences disponibles (validées)
     * GET /api/v1/offer/competences
     */
    getAllCompetences: async (): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>('/offer/competences')
        return data
    },

    /**
     * Récupérer les compétences par catégorie
     * GET /api/v1/offer/competences/categorie/{categorie}
     */
    getCompetencesByCategorie: async (categorie: string): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>(`/offer/competences/categorie/${categorie}`)
        return data
    },

    /**
     * Récupérer les compétences techniques
     * GET /api/v1/offer/competences/techniques
     */
    getCompetencesTechniques: async (): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>('/offer/competences/techniques')
        return data
    },

    /**
     * Récupérer les compétences non techniques
     * GET /api/v1/offer/competences/non-techniques
     */
    getCompetencesNonTechniques: async (): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>('/offer/competences/non-techniques')
        return data
    },

    /**
     * Rechercher des compétences
     * GET /api/v1/offer/competences/search?nom={nom}
     */
    searchCompetences: async (nom: string): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>(`/offer/competences/search?nom=${encodeURIComponent(nom)}`)
        return data
    },

    /**
     * Récupérer une compétence par son ID
     * GET /api/v1/offer/competences/{id}
     */
    getCompetenceById: async (id: string): Promise<CompetenceDTO> => {
        const { data } = await apiClient.get<CompetenceDTO>(`/offer/competences/${id}`)
        return data
    },

    // ============================================================
    // ✅ MES COMPÉTENCES (UTILISATEUR CONNECTÉ)
    // ============================================================

    /**
     * Récupérer mes compétences
     * GET /api/v1/offer/competences/utilisateur/{userId}
     */
    getMyCompetences: async (): Promise<CompetenceDTO[]> => {
        const userId = getCurrentUserId()
        const { data } = await apiClient.get<CompetenceDTO[]>(`/offer/competences/utilisateur/${userId}`)
        return data
    },

    /**
     * Ajouter une compétence à mon profil
     * POST /api/v1/offer/competences/utilisateur/{userId}
     */
    addCompetenceToMe: async (competenceId: string): Promise<void> => {
        const userId = getCurrentUserId()
        
        // Récupérer la compétence par son ID
        const { data: competence } = await apiClient.get<CompetenceDTO>(`/offer/competences/${competenceId}`)
        
        // Ajouter la compétence à l'utilisateur
        await apiClient.post(`/offer/competences/utilisateur/${userId}`, {
            nom: competence.nom,
            categorie: competence.categorie,
            description: competence.description || '',
            estCompetenceTechnique: competence.estCompetenceTechnique
        })
    },

    /**
     * Supprimer une compétence de mon profil
     * DELETE /api/v1/offer/competences/utilisateur/{userId}/{competenceId}
     */
    removeCompetenceFromMe: async (competenceId: string): Promise<void> => {
        const userId = getCurrentUserId()
        await apiClient.delete(`/offer/competences/utilisateur/${userId}/${competenceId}`)
    },

    /**
     * Supprimer toutes mes compétences
     * DELETE /api/v1/offer/competences/utilisateur/{userId}/all
     */
    removeAllMyCompetences: async (): Promise<void> => {
        const userId = getCurrentUserId()
        await apiClient.delete(`/offer/competences/utilisateur/${userId}/all`)
    },

    // ============================================================
    // ✅ ADMIN - COMPÉTENCES D'UN AUTRE UTILISATEUR
    // ============================================================

    /**
     * Récupérer les compétences d'un utilisateur (admin/recruteur)
     * GET /api/v1/offer/competences/utilisateur/{userId}
     */
    getCompetencesByUserId: async (userId: string): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>(`/offer/competences/utilisateur/${userId}`)
        return data
    },

    /**
     * Ajouter une compétence à un utilisateur (admin uniquement)
     * POST /api/v1/offer/competences/utilisateur/{userId}
     */
    addCompetenceToUser: async (userId: string, competence: { nom: string; categorie: string; description?: string; estCompetenceTechnique: boolean }): Promise<CompetenceDTO> => {
        const { data } = await apiClient.post<CompetenceDTO>(`/offer/competences/utilisateur/${userId}`, competence)
        return data
    },

    /**
     * Supprimer une compétence d'un utilisateur (admin uniquement)
     * DELETE /api/v1/offer/competences/utilisateur/{userId}/{competenceId}
     */
    removeCompetenceFromUser: async (userId: string, competenceId: string): Promise<void> => {
        await apiClient.delete(`/offer/competences/utilisateur/${userId}/${competenceId}`)
    },

    /**
     * Supprimer toutes les compétences d'un utilisateur (admin uniquement)
     * DELETE /api/v1/offer/competences/utilisateur/{userId}/all
     */
    removeAllCompetencesFromUser: async (userId: string): Promise<void> => {
        await apiClient.delete(`/offer/competences/utilisateur/${userId}/all`)
    },

    // ============================================================
    // ✅ ADMIN - GESTION DES COMPÉTENCES (CRUD)
    // ============================================================

    /**
     * Créer une nouvelle compétence (admin uniquement)
     * POST /api/v1/offer/competences
     */
    createCompetence: async (request: CreateCompetenceRequest): Promise<CompetenceDTO> => {
        const { data } = await apiClient.post<CompetenceDTO>('/offer/competences', request)
        return data
    },

    /**
     * Modifier une compétence (admin uniquement)
     * PUT /api/v1/offer/competences/{id}
     */
    updateCompetence: async (id: string, request: UpdateCompetenceRequest): Promise<CompetenceDTO> => {
        const { data } = await apiClient.put<CompetenceDTO>(`/offer/competences/${id}`, request)
        return data
    },

    /**
     * Supprimer une compétence (admin uniquement)
     * DELETE /api/v1/offer/competences/{id}
     */
    deleteCompetence: async (id: string): Promise<void> => {
        await apiClient.delete(`/offer/competences/${id}`)
    },

    /**
     * Supprimer définitivement une compétence (admin uniquement)
     * DELETE /api/v1/offer/competences/{id}/definitif
     */
    deleteCompetenceDefinitively: async (id: string): Promise<void> => {
        await apiClient.delete(`/offer/competences/${id}/definitif`)
    },

    /**
     * Proposer une nouvelle compétence (en attente de validation)
     * POST /api/v1/offer/competences/proposer
     */
    proposerCompetence: async (competence: { nom: string; categorie: string; description?: string; estCompetenceTechnique: boolean; utilisateurId: string }): Promise<CompetenceDTO> => {
        const { data } = await apiClient.post<CompetenceDTO>('/offer/competences/proposer', competence)
        return data
    },

    /**
     * Valider une compétence (admin)
     * PUT /api/v1/offer/competences/{id}/valider
     */
    validerCompetence: async (competenceId: string): Promise<void> => {
        await apiClient.put(`/offer/competences/${competenceId}/valider`)
    },

    /**
     * Récupérer les compétences en attente (admin)
     * GET /api/v1/offer/competences/attente
     */
    getCompetencesEnAttente: async (): Promise<CompetenceDTO[]> => {
        const { data } = await apiClient.get<CompetenceDTO[]>('/offer/competences/attente')
        return data
    }
}