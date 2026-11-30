// src/types/admin.types.ts
import { Role, StatutCompte } from './auth.types'

export interface UserDTO {
  id: string
  email: string
  nom: string
  prenom: string
  telephone: string
  dateInscription: string
  dateDerniereConnexion: string | null
  statut: StatutCompte
  role: Role
  estActif: boolean
  photoProfilUrl?: string
  poste?: string
  entrepriseNom?: string
}

export interface UserListResponse {
  users: UserDTO[]
  totalElements: number
  totalPages: number
  currentPage: number
  pageSize: number
}

export interface UserFilterDTO {
  search?: string
  role?: Role
  statut?: StatutCompte
  estActif?: boolean
  entrepriseNom?: string
  page?: number
  size?: number
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
}

export interface UserUpdateRequest {
  email?: string
  password?: string
  nom?: string
  prenom?: string
  telephone?: string
  statut?: StatutCompte
  estActif?: boolean
  role?: Role
  photoProfilUrl?: string
  poste?: string
  entrepriseNom?: string
}

export interface UserStats {
  totalUsers: number
  activeUsers: number
  candidats: number
  recruteurs: number
  administrateurs: number
}