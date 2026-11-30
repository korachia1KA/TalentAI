// src/api/offreApi.ts
import api from "./client";
import { OffreRequest } from '@/types/offre';

// ============================================================
// TYPES
// ============================================================

export interface OffreResponse {
    id: string;
    recruteurId: string;
    entrepriseId: string;
    titre: string;
    description: string;
    dateCreation: string;
    dateExpiration: string;
    statut: string;
    urgente: boolean;
    nombreVues: number;
    nombreCandidatures: number;
    niveauExperience: string;
    niveauEtude: string;
    typeContrat: string;
    modeTravail: string;
    secteur: { id: string; nom: string; };
    ville: { id: string; nom: string; pays: string; };
    competences: {
        id: string;
        competence: { id: string; nom: string; categorie: string };
        niveauRequis: string;
        obligatoire: boolean;
        poidsDansMatching: number;
    }[];
}

export interface OffreVersionResponse {
    id: string;
    numeroVersion: number;
    titreSnapshot: string;
    descriptionSnapshot: string;
    dateModification: string;
    modifiePar: string;
    raisonModification: string;
    salaireMinSnapshot?: number;
    salaireMaxSnapshot?: number;
    salaireDeviseSnapshot?: string;
    salairePeriodiciteSnapshot?: string;
    salaireNegociableSnapshot?: boolean;
    dateExpirationSnapshot?: string;
    urgenteSnapshot?: boolean;
    niveauExperienceSnapshot?: string;
    niveauEtudeSnapshot?: string;
    typeContratSnapshot?: string;
    modeTravailSnapshot?: string;
}

export interface VueOffreStatistiqueDTO {
    offreId: string;
    titre: string;
    totalVues: number;
    vuesUniques: number;
    derniereConsultation: string | null;
}
export interface VisiteurDTO {
    utilisateurId: string;
    dateConsultation: string;
}
// ============================================================
// API
// ============================================================

export const offreApi = {
    // ========== RÉCUPÉRATION ==========
    
    getAll: async (params?: {
        titre?: string; 
        villeId?: string; 
        secteurId?: string;
        competenceId?: string; 
        entrepriseId?: string; 
        statut?: string;
    }): Promise<OffreResponse[]> => {
        const response = await api.get('/offer/offres', { params });
        return response.data;
    },

    // ✅ Récupérer une offre par ID avec tracking des vues
    // ✅ getById avec role pour le tracking
    getById: async (id: string, utilisateurId?: string, role?: string): Promise<OffreResponse> => {
        const params: Record<string, string> = {};
        if (utilisateurId) {
            params.utilisateurId = utilisateurId;
        }
        if (role) {
            params.role = role;
        }
        const response = await api.get(`/offer/offres/${id}`, { params });
        return response.data;
    },
    getActives: async (): Promise<OffreResponse[]> => {
        const response = await api.get('/offer/offres/actives');
        return response.data;
    },

    getByStatut: async (statut: string): Promise<OffreResponse[]> => {
        const response = await api.get(`/offer/offres/statut/${statut}`);
        return response.data;
    },

    search: async (titre: string, signal?: AbortSignal): Promise<OffreResponse[]> => {
        const response = await api.get('/offer/offres', { params: { titre }, signal });
        return response.data;
    },

    // ========== CRÉATION / MODIFICATION ==========

    create: async (data: OffreRequest): Promise<OffreResponse> => {
        const response = await api.post('/offer/offres', data);
        return response.data;
    },

    update: async (id: string, data: OffreRequest): Promise<OffreResponse> => {
        const response = await api.put(`/offer/offres/${id}`, data);
        return response.data;
    },

    // ========== GESTION STATUT ==========

    activer: async (id: string): Promise<OffreResponse> => {
        const response = await api.put(`/offer/offres/${id}/activer`);
        return response.data;
    },

    suspendre: async (id: string): Promise<OffreResponse> => {
        const response = await api.put(`/offer/offres/${id}/suspendre`);
        return response.data;
    },

    expirer: async (id: string): Promise<OffreResponse> => {
        const response = await api.put(`/offer/offres/${id}/expirer`);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/offer/offres/${id}`);
    },

    // ========== VERSIONS ==========

    getVersions: async (id: string): Promise<OffreVersionResponse[]> => {
        const response = await api.get(`/offer/offres/${id}/versions`);
        return response.data;
    },

    // ✅ STATISTIQUES DE VUES POUR RECRUTEUR
    getVuesStatistiques: async (recruteurId: string): Promise<VueOffreStatistiqueDTO[]> => {
        const response = await api.get(`/offer/offres/recruteur/${recruteurId}/vues-statistiques`);
        return response.data;
    },
    // src/api/offreApi.ts



// AJOUTER DANS offreApi
getVisiteursByOffre: async (offreId: string): Promise<VisiteurDTO[]> => {
    const response = await api.get(`/offer/offres/${offreId}/visiteurs`);
    return response.data;
},
};

export default offreApi;