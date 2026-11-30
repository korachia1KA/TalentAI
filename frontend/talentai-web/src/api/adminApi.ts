// src/api/adminApi.ts
import { apiClient } from './client'
import type {
  UserDTO,
  UserListResponse,
  UserFilterDTO,
  UserUpdateRequest,
  UserStats
} from '@/types/admin.types'

export const adminApi = {
  // Récupérer la liste des utilisateurs avec filtres
  getUsers: async (filters: UserFilterDTO = {}): Promise<UserListResponse> => {
    const params = new URLSearchParams()
    
    if (filters.search) params.append('search', filters.search)
    if (filters.role) params.append('role', filters.role)
    if (filters.statut) params.append('statut', filters.statut)
    if (filters.estActif !== undefined) params.append('estActif', String(filters.estActif))
    if (filters.entrepriseNom) params.append('entrepriseNom', filters.entrepriseNom)
    if (filters.page !== undefined) params.append('page', String(filters.page))
    if (filters.size !== undefined) params.append('size', String(filters.size))
    if (filters.sortBy) params.append('sortBy', filters.sortBy)
    if (filters.sortDirection) params.append('sortDirection', filters.sortDirection)
    
    const { data } = await apiClient.get<UserListResponse>(`/admin/users?${params.toString()}`)
    return data
  },

  // Récupérer un utilisateur par ID
  getUserById: async (id: string): Promise<UserDTO> => {
    const { data } = await apiClient.get<UserDTO>(`/admin/users/${id}`)
    return data
  },
  getUserByYId: async (id: string): Promise<UserDTO> => {
    const { data } = await apiClient.get<UserDTO>(`/users/${id}`)
    return data
  },
  // Récupérer un utilisateur par email
  getUserByEmail: async (email: string): Promise<UserDTO> => {
    const { data } = await apiClient.get<UserDTO>(`/admin/users/email/${encodeURIComponent(email)}`)
    return data
  },

  // Mettre à jour un utilisateur
  updateUser: async (id: string, request: UserUpdateRequest): Promise<UserDTO> => {
    const { data } = await apiClient.put<UserDTO>(`/admin/users/${id}`, request)
    return data
  },

  // Supprimer un utilisateur
  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`)
  },

  // Activer un utilisateur
  activateUser: async (id: string): Promise<UserDTO> => {
    const { data } = await apiClient.patch<UserDTO>(`/admin/users/${id}/activate`)
    return data
  },

  // Désactiver un utilisateur
  deactivateUser: async (id: string): Promise<UserDTO> => {
    const { data } = await apiClient.patch<UserDTO>(`/admin/users/${id}/deactivate`)
    return data
  },

  // Changer le rôle d'un utilisateur
  changeUserRole: async (id: string, role: string): Promise<UserDTO> => {
    const { data } = await apiClient.patch<UserDTO>(`/admin/users/${id}/role?role=${role}`)
    return data
  },

  // Récupérer les statistiques
  getStats: async (): Promise<UserStats> => {
    const { data } = await apiClient.get<UserStats>('/admin/users/stats')
    return data
  }
}