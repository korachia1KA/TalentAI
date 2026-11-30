// src/api/entretienApi.ts
import apiClient from './client';

export interface Entretien {
    id: string;
    candidatureId: string;
    offreId: string;
    candidatId: string;
    recruteurId: string;
    dateHeure: string;
    dureeMinutes: number;
    type: 'PHYSIQUE' | 'VIDEO' | 'PHONE';
    lieu: string | null;
    lienVideo: string | null;
    statut: 'PLANIFIE' | 'CONFIRME' | 'REPORTE' | 'ANNULE' | 'TERMINE';
    notesRecruteur: string | null;
    notesCandidat: string | null;
    rappelEnvoye: boolean;
    dateCreation: string;
    dateModification: string;
}

export interface PlanifierEntretienRequest {
    candidatureId: string;
    dateHeure: string;
    dureeMinutes?: number;
    type?: 'PHYSIQUE' | 'VIDEO' | 'PHONE';
    lieu?: string;
    lienVideo?: string;
    notesRecruteur?: string;
}

export const entretienApi = {
    planifier: async (data: PlanifierEntretienRequest): Promise<Entretien> => {
        const { data: response } = await apiClient.post('/entretiens', data);
        return response;
    },

    getByCandidat: async (): Promise<Entretien[]> => {
        const { data } = await apiClient.get('/entretiens/candidat');
        return data;
    },

    getByRecruteur: async (): Promise<Entretien[]> => {
        const { data } = await apiClient.get('/entretiens/recruteur');
        return data;
    },

    getAll: async (filtres?: {
        candidatId?: string;
        recruteurId?: string;
        offreId?: string;
        statut?: string;
        dateDebut?: string;
        dateFin?: string;
    }): Promise<Entretien[]> => {
        const { data } = await apiClient.get('/entretiens/all', { params: filtres });
        return data;
    },

    getById: async (id: string): Promise<Entretien> => {
        const { data } = await apiClient.get(`/entretiens/${id}`);
        return data;
    },

    modifier: async (id: string, data: PlanifierEntretienRequest): Promise<Entretien> => {
        const { data: response } = await apiClient.put(`/entretiens/${id}`, data);
        return response;
    },

    changerStatut: async (id: string, statut: string, notes?: string): Promise<Entretien> => {
        const { data } = await apiClient.patch(`/entretiens/${id}/statut`, { statut, notes });
        return data;
    },

    annuler: async (id: string): Promise<void> => {
        await apiClient.delete(`/entretiens/${id}`);
    },
};