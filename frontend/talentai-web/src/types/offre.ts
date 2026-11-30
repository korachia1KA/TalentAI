// Définition des types pour les offres
export interface SalaireRequest {
    montantMin?: number;
    montantMax?: number;
    devise?: string;
    periodicite?: string;
    negociable?: boolean;
}

export interface CompetenceRequiseRequest {
    competenceId: string;
    niveauRequis: string; // DEBUTANT, INTERMEDIAIRE, CONFIRME, EXPERT
    obligatoire: boolean;
    poidsDansMatching?: number;
}

export interface OffreRequest {
    recruteurId: string;
    entrepriseId: string;
    titre: string;
    description: string;
    salaire?: SalaireRequest;
    dateExpiration?: string; // ISO date
    urgente?: boolean;
    niveauExperience: string;
    niveauEtude: string;
    typeContrat: string;
    modeTravail: string;
    secteurId: string;
    villeId: string;
    competences: CompetenceRequiseRequest[];
}

export interface OffreResponse {
    id: string;
    recruteurId: string;
    entrepriseId: string;
    entrepriseNom?: string;
    entrepriseSecteur?: string;
    entrepriseSiteWeb?: string;
    entrepriseDescription?: string;
    titre: string;
    description: string;
    salaire: SalaireRequest | null;
    dateCreation: string;
    dateExpiration: string | null;
    statut: string; // ACTIVE, SUSPENDUE, EXPIREE, BROUILLON, SUPPRIMEE
    urgente: boolean;
    nombreVues: number;
    nombreCandidatures: number;
    niveauExperience: string;
    niveauEtude: string;
    typeContrat: string;
    modeTravail: string;
    secteur: { id: string; nom: string } | null;
    ville: { id: string; nom: string; pays: string } | null;
    competences: CompetenceRequiseResponse[];
}

export interface CompetenceRequiseResponse {
    id: string;
    competence: { id: string; nom: string; categorie: string };
    niveauRequis: string;
    obligatoire: boolean;
    poidsDansMatching: number;
}