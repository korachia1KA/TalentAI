// src/api/fileApi.ts
import apiClient from './client'

export enum TypeFichier {
    CV = 'CV',
    PHOTO_PROFIL = 'PHOTO_PROFIL',
    PHOTO_COUVERTURE = 'PHOTO_COUVERTURE',
    LETTRE_MOTIVATION = 'LETTRE_MOTIVATION'
}

export enum StatutSecurite {
    EN_COURS_DE_SCAN = 'EN_COURS_DE_SCAN',
    SAIN = 'SAIN',
    INFECTE = 'INFECTE',
    BLOQUE_TYPE_MIME = 'BLOQUE_TYPE_MIME'
}

export interface FichierResponseDTO {
    id: string
    nomOriginal: string
    typeMime: string
    tailleOctets: number
    typeFichier: TypeFichier
    dateTeleversement: string
    proprietaireId: string
    statutSecurite: StatutSecurite
    url: string
    estPrincipal?: boolean
    estParDefaut?: boolean
}

const getUserId = (): string => {
    const userStr = localStorage.getItem('talentai_user')
    if (!userStr) {
        throw new Error('Utilisateur non connecté')
    }
    try {
        const user = JSON.parse(userStr)
        if (!user?.userId) {
            throw new Error('userId manquant dans le localStorage')
        }
        return user.userId
    } catch {
        throw new Error('Erreur lors de la lecture de l\'utilisateur')
    }
}

export const fileApi = {
    // ============ UPLOAD ============
    uploadCv: async (file: File): Promise<FichierResponseDTO> => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('proprietaireId', getUserId())

        const { data } = await apiClient.post<FichierResponseDTO>('/fichiers/cv', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        return data
    },

    uploadLettre: async (file: File): Promise<FichierResponseDTO> => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('proprietaireId', getUserId())

        const { data } = await apiClient.post<FichierResponseDTO>('/fichiers/lettre', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        return data
    },

    setCvPrincipal: async (cvId: string): Promise<void> => {
        await apiClient.put(`/fichiers/${cvId}/principal`)
    },

    setLettreParDefaut: async (lettreId: string): Promise<void> => {
        await apiClient.put(`/fichiers/${lettreId}/par-defaut`)
    },

    unsetCvPrincipal: async (cvId: string): Promise<void> => {
        await apiClient.delete(`/fichiers/${cvId}/principal`)
    },

    unsetLettreParDefaut: async (lettreId: string): Promise<void> => {
        await apiClient.delete(`/fichiers/${lettreId}/par-defaut`)
    },

    uploadPhotoProfil: async (file: File): Promise<FichierResponseDTO> => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('proprietaireId', getUserId())

        const { data } = await apiClient.post<FichierResponseDTO>('/fichiers/photo-profil', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        return data
    },

    uploadPhotoCouverture: async (file: File): Promise<FichierResponseDTO> => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('proprietaireId', getUserId())

        const { data } = await apiClient.post<FichierResponseDTO>('/fichiers/photo-couverture', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        return data
    },

    // ============ RÉCUPÉRATION ============
    getFile: async (id: string): Promise<FichierResponseDTO> => {
        const { data } = await apiClient.get<FichierResponseDTO>(`/fichiers/${id}/url`)
        return data
    },

    // ✅ CORRECTION de getFileHttpUrl
    getFileHttpUrl: async (id: string): Promise<string> => {
        // 1. Récupérer les infos du fichier
        const file = await fileApi.getFile(id)
        // 2. Construire l'URL HTTP avec le nom original encodé
                         // Remplacer \ par /
        let clean = file.replace(/\\/g, '/');

        // ✅ Enlever le préfixe du chemin (C:/uploads/, /uploads/, etc.)
        clean = clean.replace(/^[a-zA-Z]:\/[^\/]+\//, '');
        clean = clean.replace(/^\/[^\/]+\//, '');
        return `http://localhost:8080/api/v1/fichiers/serve/${clean}`
    },
    getFileHttpfUrl: async (id: string): Promise<string> => {
        // 1. Récupérer les infos du fichier
        // 2. Construire l'URL HTTP avec le nom original encodé
        // Remplacer \ par /
        let clean = id.replace(/\\/g, '/');

        // ✅ Enlever le préfixe du chemin (C:/uploads/, /uploads/, etc.)
        clean = clean.replace(/^[a-zA-Z]:\/[^\/]+\//, '');
        clean = clean.replace(/^\/[^\/]+\//, '');
        return `http://localhost:8080/api/v1/fichiers/serve/${clean}`
    },

    getCvs: async (): Promise<FichierResponseDTO[]> => {
        const userId = getUserId()
        const { data } = await apiClient.get<FichierResponseDTO[]>(
            `/fichiers/type?proprietaireId=${userId}&typeFichier=${TypeFichier.CV}`
        )
        return data
    },

    getLettres: async (): Promise<FichierResponseDTO[]> => {
        const userId = getUserId()
        const { data } = await apiClient.get<FichierResponseDTO[]>(
            `/fichiers/type?proprietaireId=${userId}&typeFichier=${TypeFichier.LETTRE_MOTIVATION}`
        )
        return data
    },

    getPhotoProfil: async (): Promise<FichierResponseDTO[]> => {
        const userId = getUserId()
        const { data } = await apiClient.get<FichierResponseDTO[]>(`/photos/profil/${userId}`)
        return data
    },

    getPhotoCouverture: async (): Promise<FichierResponseDTO[]> => {
        const userId = getUserId()
        const { data } = await apiClient.get<FichierResponseDTO[]>(`/photos/couverture/${userId}`)
        return data
    },

    // ============ TÉLÉCHARGEMENT ============
    downloadFile: async (id: string): Promise<Blob> => {
        const response = await apiClient.get(`/fichiers/${id}`, {
            responseType: 'blob'
        })
        return response.data
    },

    // ============ SUPPRESSION ============
    deleteFile: async (id: string): Promise<void> => {
        await apiClient.delete(`/fichiers/${id}`)
    },

    deletePhotoProfil: async (): Promise<void> => {
        const userId = getUserId()
        await apiClient.delete(`/photos/profil/${userId}`)
    },

    deletePhotoCouverture: async (): Promise<void> => {
        const userId = getUserId()
        await apiClient.delete(`/photos/couverture/${userId}`)
    }
}