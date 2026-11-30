// src/types/ville.types.ts
export interface VilleRequest {
    nom: string;
    pays: string;
    actif?: boolean;
}

export interface VilleResponse {
    id: string;
    nom: string;
    pays: string;
    actif: boolean;
    validee: boolean;
}