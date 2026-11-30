// src/types/projet.types.ts
export interface Projet {
    id: string;
    titre: string;
    description: string | null;
    role: string | null;
    statut: 'TERMINE' | 'EN_COURS' | 'EN_PAUSE' | 'ABANDONNE' | null;
    dateDebut: string | null;
    dateFin: string | null;
    enCours: boolean;
    urlProjet: string | null;
    urlRepo: string | null;
    imagePrincipale: string | null;
    technologiePrincipale: string | null;
    technologies: string | null;
    competencesAcquises: string | null;
    estActif: boolean;
    ordreAffichage: number;
    dateCreation: string;
    dateModification: string;
}