// src/types/formation.types.ts

export interface Formation {
    id: string;
    etablissement: string;
    diplome: string;
    domaine: string | null;
    niveau: 'BAC' | 'BAC_PLUS_2' | 'LICENCE' | 'MASTER' | 'DOCTORAT' | null;
    dateDebut: string;
    dateFin: string | null;
    enCours: boolean;
    description: string | null;
    moyenne: number | null;
    competencesAcquises: string | null;
    estActif: boolean;
    ordreAffichage: number;
    dateCreation: string;
    dateModification: string;
}

export interface CreateFormationRequest {
    etablissement: string;
    diplome: string;
    domaine?: string;
    niveau?: string;
    dateDebut: string;
    dateFin?: string;
    enCours?: boolean;
    description?: string;
    moyenne?: number;
    competencesAcquises?: string;
}

export interface UpdateFormationRequest extends Partial<CreateFormationRequest> {}