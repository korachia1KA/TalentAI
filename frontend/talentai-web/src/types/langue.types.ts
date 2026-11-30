// src/types/langue.types.ts

export interface Langue {
    id: string;
    nom: string;
    niveau: 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE' | 'COURANT' | 'NATIF';
    estActif: boolean;
    ordreAffichage: number;
    dateCreation: string;
}

export interface CreateLangueRequest {
    nom: string;
    niveau: string;
}

export interface UpdateLangueRequest extends Partial<CreateLangueRequest> {}