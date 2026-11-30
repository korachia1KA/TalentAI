// src/api/entrepriseApi.ts
import { apiClient } from './client'

export interface EntrepriseResponse {
  id: string
  nom: string
  secteurActivite: string
  description: string
  siteWeb: string
  logoUrl: string
  numeroRegistreCommerce: string
  verifiee: boolean
}

export interface EntrepriseRequest {
  nom: string
  secteurActivite?: string
  description?: string
  siteWeb?: string
  logoUrl?: string
  numeroRegistreCommerce?: string
}

export const entrepriseApi = {
  // Récupérer mon entreprise
  getMyEntreprise: async (): Promise<EntrepriseResponse> => {
    const { data } = await apiClient.get<EntrepriseResponse>('/entreprises/me')
    return data
  },
// src/api/entrepriseApi.ts
// AJOUTER CETTE MÉTHODE

/**
 * Récupère l'entreprise associée à un recruteur
 * GET /api/v1/entreprises/recruteur/{recruteurId}
 */
getByRecruteurId: async (recruteurId: string): Promise<EntrepriseResponse> => {
  const response = await apiClient.get(`/entreprises/recruteur/${recruteurId}`)
  return response.data
},
  // Mettre à jour mon entreprise
  updateMyEntreprise: async (request: EntrepriseRequest): Promise<EntrepriseResponse> => {
    const { data } = await apiClient.put<EntrepriseResponse>('/entreprises/me', request)
    return data
  },

  // Upload du logo
  uploadLogo: async (logo: File): Promise<EntrepriseResponse> => {
    const formData = new FormData()
    formData.append('logo', logo)

    const { data } = await apiClient.patch<EntrepriseResponse>('/entreprises/me/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return data
  },

  // Supprimer le logo
  deleteLogo: async (): Promise<void> => {
    await apiClient.delete('/entreprises/me/logo')
  },

  // Récupérer une entreprise par ID (admin)
  getEntrepriseById: async (id: string): Promise<EntrepriseResponse> => {
    const { data } = await apiClient.get<EntrepriseResponse>(`/entreprises/${id}`)
    return data
  }
}