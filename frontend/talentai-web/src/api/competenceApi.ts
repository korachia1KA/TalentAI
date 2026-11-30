import apiClient from './client';
import type { CompetenceRequest, CompetenceResponse } from '@/types/competence.types';

export const competenceApi = {
    getAllValidees: async (): Promise<CompetenceResponse[]> => {
        const { data } = await apiClient.get<CompetenceResponse[]>('/offer/competences');
        return data;
    },
    getEnAttente: async (): Promise<CompetenceResponse[]> => {
        const { data } = await apiClient.get<CompetenceResponse[]>('/offer/competences/attente');
        return data;
    },
    create: async (dto: CompetenceRequest): Promise<CompetenceResponse> => {
        const { data } = await apiClient.post<CompetenceResponse>('/offer/competences', dto);
        return data;
    },
    update: async (id: string, dto: CompetenceRequest): Promise<CompetenceResponse> => {
        const { data } = await apiClient.put<CompetenceResponse>(`/offer/competences/${id}`, dto);
        return data;
    },
    valider: async (id: string): Promise<void> => {
        await apiClient.put(`/offer/competences/${id}/valider`);
    },
    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/offer/competences/${id}`);
    },
    search: async (nom: string): Promise<CompetenceResponse[]> => {
        const { data } = await apiClient.get<CompetenceResponse[]>(`/offer/competences/search?nom=${nom}`);
        return data;
    },
    proposer: async (dto: CompetenceRequest): Promise<CompetenceResponse> => {
        const { data } = await apiClient.post<CompetenceResponse>('/offer/competences/proposer', dto);
        return data;
    }
};