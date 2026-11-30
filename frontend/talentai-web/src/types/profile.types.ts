// src/types/profile.types.ts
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

    // Profil commun
    bio?: string
    website?: string
    localisation?: string
    disponibilite?: string

    // Photos
    photoProfilUrl?: string
    photoProfilFileId?: string | null
    photoCouvertureUrl?: string
    photoCouvertureFileId?: string | null

    // Candidat
    niveauEtude?: string
    niveauExperience?: string
    titre?: string
    cvPrincipalId?: string | null

    // Recruteur
    poste?: string
    entrepriseNom?: string
    entrepriseDescription?: string

    // Administrateur
    niveauAcces?: string
    departement?: string
}

export interface UpdateProfileRequest {
    bio?: string
    website?: string
    localisation?: string
    disponibilite?: string
    niveauEtude?: string
    niveauExperience?: string
    titre?: string
    poste?: string
    entrepriseNom?: string
    entrepriseDescription?: string
    niveauAcces?: string
    departement?: string
}