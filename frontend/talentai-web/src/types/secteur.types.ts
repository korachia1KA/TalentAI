// src/types/secteur.types.ts
export interface SecteurRequest {
    nom: string;
    description?: string | null;
    actif?: boolean;
}

export interface SecteurResponse {
    id: string;
    nom: string;
    description: string | null;
    actif: boolean;
    validee: boolean;
}