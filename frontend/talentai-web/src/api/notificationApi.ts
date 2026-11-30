// src/api/notificationApi.ts
import { apiClient } from './client'  // ✅ Correction : apiClient au lieu de api
import type { 
  NotificationDTO, 
  NotificationRequestDTO, 
  PreferenceNotificationDTO,
  PreferenceNotificationUpdateDTO,
  PlageSilenceDTO
} from '@/types/notification.types'

export const notificationApi = {
  // ============================================================
  // NOTIFICATIONS
  // ============================================================

  getHistorique: async (destinataireId: string): Promise<NotificationDTO[]> => {
    const response = await apiClient.get(`/notifications/historique/${destinataireId}`)
    return response.data
  },

  getHistoriqueInApp: async (destinataireId: string): Promise<NotificationDTO[]> => {
    const response = await apiClient.get(`/notifications/historique/${destinataireId}/in-app`)
    return response.data
  },

  getStatut: async (notificationId: string): Promise<NotificationDTO> => {
    const response = await apiClient.get(`/notifications/${notificationId}`)
    return response.data
  },

  envoyer: async (request: NotificationRequestDTO): Promise<NotificationDTO> => {
    const response = await apiClient.post('/notifications', request)
    return response.data
  },

  renvoyer: async (notificationId: string): Promise<NotificationDTO> => {
    const response = await apiClient.post(`/notifications/${notificationId}/renvoyer`)
    return response.data
  },

  marquerLue: async (notificationId: string): Promise<void> => {
    await apiClient.patch(`/notifications/${notificationId}/lue`)
  },

  marquerToutLues: async (destinataireId: string): Promise<void> => {
    await apiClient.patch(`/notifications/${destinataireId}/lue/tout`)
  },

  getNonLues: async (destinataireId: string): Promise<{ count: number }> => {
    const response = await apiClient.get(`/notifications/${destinataireId}/non-lues`)
    return response.data
  },

  // ============================================================
  // TYPES
  // ============================================================

  getTypes: async (): Promise<string[]> => {
    const response = await apiClient.get('/notifications/types')
    return response.data
  },

  getTypesWithLabels: async (): Promise<Record<string, string>> => {
    const response = await apiClient.get('/notifications/types/labels')
    return response.data
  },

  // ============================================================
  // PRÉFÉRENCES
  // ============================================================

  getPreferences: async (): Promise<PreferenceNotificationDTO[]> => {
    const response = await apiClient.get('/preferences-notification')
    return response.data
  },

  mettreAJourPreference: async (dto: PreferenceNotificationUpdateDTO): Promise<PreferenceNotificationDTO> => {
    const response = await apiClient.put('/preferences-notification', dto)
    return response.data
  },

  // ============================================================
  // PLAGES DE SILENCE
  // ============================================================

  listerPlagesSilence: async (): Promise<PlageSilenceDTO[]> => {
    const response = await apiClient.get('/plages-silence')
    return response.data
  },

  creerPlageSilence: async (dto: { heureDebut: string; heureFin: string }): Promise<PlageSilenceDTO> => {
    const response = await apiClient.post('/plages-silence', dto)
    return response.data
  },

  supprimerPlageSilence: async (id: string): Promise<void> => {
    await apiClient.delete(`/plages-silence/${id}`)
  }
}