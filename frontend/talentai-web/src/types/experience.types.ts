// src/types/experience.types.ts

export interface Experience {
    id: string;
    titre: string;
    entreprise: string;
    poste: string | null;
    lieu: string | null;
    typeEmploi: 'CDI' | 'CDD' | 'STAGE' | 'FREELANCE' | 'ALTERNANCE' | null;
    dateDebut: string;
    dateFin: string | null;
    enCours: boolean;
    description: string | null;
    competencesAcquises: string | null;
    estActif: boolean;
    ordreAffichage: number;
    dateCreation: string;
    dateModification: string;
}

export interface CreateExperienceRequest {
    titre: string;
    entreprise: string;
    poste?: string;
    lieu?: string;
    typeEmploi?: string;
    dateDebut: string;
    dateFin?: string;
    enCours?: boolean;
    description?: string;
    competencesAcquises?: string;
}

export interface UpdateExperienceRequest extends Partial<CreateExperienceRequest> {}