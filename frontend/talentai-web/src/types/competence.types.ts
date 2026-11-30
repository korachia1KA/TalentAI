// src/types/competence.types.ts

/**
 * DTO pour les compétences
 */
export interface CompetenceDTO {
    /** Identifiant unique de la compétence */
    id: string
    /** Nom de la compétence */
    nom: string
    /** Catégorie de la compétence */
    categorie: string
    /** Description détaillée de la compétence */
    description?: string
    /** Indique si c'est une compétence technique */
    estCompetenceTechnique: boolean
    /** Indique si la compétence est validée par l'admin */
    validee: boolean
    /** Indique si la compétence est active */
    estActif?: boolean
    /** Date de création */
    dateCreation?: string
    /** Date de modification */
    dateModification?: string
    /** ID de l'utilisateur qui possède cette compétence */
    utilisateurId?: string
    /** Nombre d'utilisateurs possédant cette compétence */
    utilisateurCount?: number
}

/**
 * Requête pour la création d'une compétence
 */
export interface CreateCompetenceRequest {
    /** Nom de la compétence */
    nom: string
    /** Catégorie de la compétence */
    categorie: string
    /** Description de la compétence */
    description?: string
    /** Est une compétence technique */
    estCompetenceTechnique?: boolean
    /** Est validée */
    validee?: boolean
    /** ID de l'utilisateur (optionnel) */
    utilisateurId?: string
}

/**
 * Requête pour la mise à jour d'une compétence
 */
export interface UpdateCompetenceRequest {
    /** Nom de la compétence */
    nom?: string
    /** Catégorie de la compétence */
    categorie?: string
    /** Description de la compétence */
    description?: string
    /** Est une compétence technique */
    estCompetenceTechnique?: boolean
    /** Est validée */
    validee?: boolean
}

/**
 * Requête pour ajouter une compétence à un utilisateur
 */
export interface AddCompetenceToUserRequest {
    /** ID de la compétence à ajouter */
    competenceId: string
    /** Nom de la compétence */
    nom: string
    /** Catégorie de la compétence */
    categorie: string
    /** Description de la compétence */
    description?: string
    /** Est une compétence technique */
    estCompetenceTechnique: boolean
}

/**
 * Filtres pour la recherche de compétences
 */
export interface CompetenceFilters {
    /** Recherche par nom */
    search?: string
    /** Catégorie */
    categorie?: string
    /** Type de compétence (technique ou non) */
    type?: 'TECHNIQUE' | 'NON_TECHNIQUE' | 'TOUS'
    /** Uniquement les compétences validées */
    validee?: boolean
    /** Uniquement les compétences actives */
    actif?: boolean
}

/**
 * Statistiques des compétences pour un utilisateur
 */
export interface CompetenceStats {
    /** Nombre total de compétences */
    total: number
    /** Nombre de compétences techniques */
    techniques: number
    /** Nombre de compétences non techniques */
    nonTechniques: number
    /** Nombre de compétences validées */
    validees: number
    /** Nombre de compétences en attente de validation */
    enAttente: number
}

/**
 * Catégories de compétences prédéfinies
 */
export const CompetenceCategories = {
    PROGRAMMATION: 'PROGRAMMATION',
    FRAMEWORK: 'FRAMEWORK',
    BASE_DONNEES: 'BASE_DONNEES',
    CLOUD: 'CLOUD',
    DEVOPS: 'DEVOPS',
    SECURITE: 'SECURITE',
    DESIGN: 'DESIGN',
    MANAGEMENT: 'MANAGEMENT',
    COMMUNICATION: 'COMMUNICATION',
    LANGUES: 'LANGUES',
    AUTRE: 'AUTRE'
} as const

export type CompetenceCategory = typeof CompetenceCategories[keyof typeof CompetenceCategories]

/**
 * Niveaux de compétence (pour le matching)
 */
export const CompetenceLevels = {
    DEBUTANT: 'DEBUTANT',
    INTERMEDIAIRE: 'INTERMEDIAIRE',
    AVANCE: 'AVANCE',
    EXPERT: 'EXPERT'
} as const

export type CompetenceLevel = typeof CompetenceLevels[keyof typeof CompetenceLevels]