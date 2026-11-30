// src/api/secteurApi.ts
import apiClient from './client';
import type { SecteurRequest, SecteurResponse } from '@/types/secteur.types';

export const secteurApi = {
    getAllValidees: async (): Promise<SecteurResponse[]> => {
        const { data } = await apiClient.get<SecteurResponse[]>('/offer/secteurs');
        return data;
    },
    getEnAttente: async (): Promise<SecteurResponse[]> => {
        const { data } = await apiClient.get<SecteurResponse[]>('/offer/secteurs/attente');
        return data;
    },
    create: async (dto: SecteurRequest): Promise<SecteurResponse> => {
        const { data } = await apiClient.post<SecteurResponse>('/offer/secteurs', dto);
        return data;
    },
    update: async (id: string, dto: SecteurRequest): Promise<SecteurResponse> => {
        const { data } = await apiClient.put<SecteurResponse>(`/offer/secteurs/${id}`, dto);
        return data;
    },
    valider: async (id: string): Promise<void> => {
        await apiClient.put(`/offer/secteurs/${id}/valider`);
    },
    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/offer/secteurs/${id}`);
    },
    search: async (nom: string): Promise<SecteurResponse[]> => {
        const { data } = await apiClient.get<SecteurResponse[]>(`/offer/secteurs/search?nom=${nom}`);
        return data;
    },
    proposer: async (dto: SecteurRequest): Promise<SecteurResponse> => {
        const { data } = await apiClient.post<SecteurResponse>('/offer/secteurs/proposer', dto);
        return data;
    }
};