// src/api/favorisApi.ts
import api from './client';
import type { OffreResponse } from './offreApi';

export interface OffreFavoriteResponse {
    id: string;
    candidatId: string;
    offre: OffreResponse;
    dateAjout: string;
    noteCandidat?: string;
}

export const favorisApi = {
    // Vérifier si une offre est en favori
    isFavorite: async (candidatId: string, offreId: string): Promise<boolean> => {
        const response = await api.get('/offer/favoris/check', { params: { candidatId, offreId } });
        return response.data === true;
    },
    // Ajouter aux favoris
    addFavorite: async (candidatId: string, offreId: string, note?: string): Promise<void> => {
        await api.post('/offer/favoris', { candidatId, offreId, noteCandidat: note || '' });
    },
    // Retirer des favoris (par candidat et offre)
    removeFavorite: async (candidatId: string, offreId: string): Promise<void> => {
        await api.delete(`/offer/favoris/candidat/${candidatId}/offre/${offreId}`);
    },
    // Récupérer tous les favoris d'un candidat
    getFavorites: async (candidatId: string): Promise<OffreFavoriteResponse[]> => {
        const response = await api.get(`/offer/favoris/candidat/${candidatId}`);
        return response.data;
    },
};

// ✅ Export par défaut aussi
export default favorisApi;