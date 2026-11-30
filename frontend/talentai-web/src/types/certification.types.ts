// src/types/certification.types.ts

export interface Certification {
    id: string;
    nom: string;
    organisme: string;
    dateObtention: string;
    dateExpiration: string | null;
    urlCredential: string | null;
    identifiantCredential: string | null;
    description: string | null;
    estActif: boolean;
    ordreAffichage: number;
    dateCreation: string;
    dateModification: string;
}

export interface CreateCertificationRequest {
    nom: string;
    organisme: string;
    dateObtention: string;
    dateExpiration?: string;
    urlCredential?: string;
    identifiantCredential?: string;
    description?: string;
}

export interface UpdateCertificationRequest extends Partial<CreateCertificationRequest> {}