// src/types/dashboard.types.ts

export interface StatutsDTO {
    totalUtilisateurs?: number;
    totalCandidats?: number;
    totalRecruteurs?: number;
    totalOffres?: number;
    totalCandidatures?: number;
    totalOffresActives?: number;
    totalRecrutementsFinalises?: number;
    comptesActifs?: number;
    comptesInactifs?: number;
    mesOffres?: number;
    mesOffresActives?: number;
    mesOffresExpirees?: number;
    mesCandidaturesRecues?: number;
    mesCandidaturesEnAttente?: number;
    mesCandidaturesEntretien?: number;
    mesCandidaturesAcceptees?: number;
    mesCandidaturesRefusees?: number;
    mesCandidatures?: number;
    mesFavoris?: number;
    nbOffresVues?: number;
}

export interface TendanceDTO {
    mois: string;
    nbCandidatures: number;
    nbOffres: number;
    nbRecrutements: number;
}

export interface ActiviteDTO {
    date: string;
    type: string;
    libelle: string;
    details: string;
}

export interface ResumeDTO {
    tauxConversion: number;
    tauxAcceptation: number;
    croissanceMensuelle: number;
    joursMoyenRecrutement: number;
}

export interface DashboardDTO {
    statuts: StatutsDTO;
    tendances: TendanceDTO[];
    activites: ActiviteDTO[];
    resume: ResumeDTO;
    dateGeneration: string;
}

export interface RapportStatistique {
    id: string;
    dateGeneration: string;
    typePeriode: string;
    indicateurPerformance: {
        totalOffresActives: number;
        totalRecrutementsFinalises: number;
        volumeCandidaturesMensuelles: number;
    };
    demographieUtilisateur: {
        totalCandidatsInscrits: number;
        totalRecruteursInscrits: number;
        totalComptesActifs: number;
        totalComptesDesactives: number;
    };
    tendancesMensuelles: {
        id: string;
        anneeMois: string;
        volumeCandidatures: number;
        recrutementsReussis: number;
        nouvellesOffresPubliees: number;
    }[];
}