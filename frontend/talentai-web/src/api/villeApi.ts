// src/api/villeApi.ts

import apiClient from './client';
export const villeApi = {
    getAllValidees: async () => {
        const { data } = await apiClient.get('/offer/villes');
        return data;
    },
    getEnAttente: async () => {
        const { data } = await apiClient.get('/offer/villes/attente');
        return data;
    },
    create: async (dto) => {
        const { data } = await apiClient.post('/offer/villes', dto);
        return data;
    },
    update: async (id, dto) => {
        const { data } = await apiClient.put(`/offer/villes/${id}`, dto);
        return data;
    },
    valider: async (id) => {
        await apiClient.put(`/offer/villes/${id}/valider`);
    },
    delete: async (id) => {
        await apiClient.delete(`/offer/villes/${id}`);
    },
    search: async (nom: string) => {
        const { data } = await apiClient.get(`/offer/villes/search?nom=${nom}`);
        return data;
    },
    proposer: async (dto: { nom: string; pays: string }): Promise<any> => {
        const { data } = await apiClient.post('/offer/villes/proposer', dto);
        return data;
    }
};