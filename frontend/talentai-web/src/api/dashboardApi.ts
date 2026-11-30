// src/api/dashboardApi.ts
import { apiClient } from './client';
import type { DashboardDTO, RapportStatistique } from '@/types/dashboard.types';

export const dashboardApi = {
    // ========== INITIALISATION ==========
    initDashboard: async (): Promise<{ message: string; status: string }> => {
        const { data } = await apiClient.post('/dashboard/init');
        return data;
    },

    // ========== 3 DASHBOARDS ==========
    getAdminDashboard: async (periode?: string): Promise<DashboardDTO> => {
        const params = periode ? `?periode=${periode}` : '';
        const { data } = await apiClient.get<DashboardDTO>(`/dashboard/admin${params}`);
        return data;
    },
    
    getRecruteurDashboard: async (): Promise<DashboardDTO> => {
        const { data } = await apiClient.get<DashboardDTO>('/dashboard/recruteur');
        return data;
    },
    
    getCandidatDashboard: async (): Promise<DashboardDTO> => {
        const { data } = await apiClient.get<DashboardDTO>('/dashboard/candidat');
        return data;
    },

    // ========== RAPPORTS ==========
    sauvegarderRapportDepuisDashboard: async (periode: string): Promise<RapportStatistique> => {
        const { data } = await apiClient.post(`/dashboard/rapport/sauvegarder?periode=${periode}`);
        return data;
    },

    genererRapport: async (periode: string): Promise<RapportStatistique> => {
        const { data } = await apiClient.post(`/dashboard/rapport/generer?periode=${periode}`);
        return data;
    },

    getAllRapports: async (): Promise<RapportStatistique[]> => {
        const { data } = await apiClient.get<RapportStatistique[]>('/dashboard/rapports');
        return data;
    },

    getRapportById: async (id: string): Promise<RapportStatistique> => {
        const { data } = await apiClient.get<RapportStatistique>(`/dashboard/rapports/${id}`);
        return data;
    },
    
    deleteRapport: async (id: string): Promise<void> => {
        await apiClient.delete(`/dashboard/rapports/${id}`);
    },

    exporterRapportCSV: async (id: string): Promise<Blob> => {
        const response = await apiClient.get(`/dashboard/rapports/${id}/export/csv`, {
            responseType: 'blob'
        });
        return response.data;
    }
};

export default dashboardApi;