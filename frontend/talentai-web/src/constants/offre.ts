// src/constants/offre.ts

export const STATUT_LABELS: Record<string, string> = {
    ACTIVE: 'Active',
    SUSPENDUE: 'Suspendue',
    EXPIREE: 'Expirée',
    BROUILLON: 'Brouillon',
    SUPPRIMEE: 'Supprimée',
};

export const STATUT_COLORS: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    SUSPENDUE: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    EXPIREE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    BROUILLON: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    SUPPRIMEE: 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-500',
};

export const NIVEAU_EXPERIENCE_OPTIONS = [
    { value: 'DEBUTANT', label: 'Débutant (0-2 ans)' },
    { value: 'JUNIOR', label: 'Intermédiaire (2-5 ans)' },
    { value: 'CONFIRME', label: 'Confirmé (5-10 ans)' },
    { value: 'SENIOR', label: 'Senior (10-15 ans)' },
    { value: 'EXPERT', label: 'Expert (15+ ans)' },
];


export const NIVEAU_ETUDE_OPTIONS = [
    { value: 'BAC', label: 'Bac' },
    { value: 'BAC_PLUS_2', label: 'Bac+2' },
    { value: 'LICENCE', label: 'Licence (Bac+3)' },
    { value: 'MASTER', label: 'Master (Bac+5)' },
    { value: 'DOCTORAT', label: 'Doctorat (Bac+8)' },
];

export const TYPE_CONTRAT_OPTIONS = [
    { value: 'CDI', label: 'CDI' },
    { value: 'CDD', label: 'CDD' },
    { value: 'STAGE', label: 'Stage' },
    { value: 'ALTERNANCE', label: 'Alternance' },
    { value: 'FREELANCE', label: 'Freelance' },
];

export const MODE_TRAVAIL_OPTIONS = [
    { value: 'SUR_SITE', label: 'Présentiel' },
    { value: 'HYBRIDE', label: 'Hybride' },
    { value: 'DISTANCIEL', label: 'Télétravail' },
];

export const NIVEAU_MAITRISE_OPTIONS = [
    { value: 'NOTIONS', label: 'Notions' },
    { value: 'INTERMEDIAIRE', label: 'Intermédiaire' },
    { value: 'AVANCE', label: 'Avancé' },
    { value: 'EXPERT', label: 'Expert' },
];

export const DEVISE_OPTIONS = [
    { value: 'EUR', label: 'Euro (€)' },
    { value: 'USD', label: 'Dollar ($)' },
    { value: 'MAD', label: 'Dirham (MAD)' },
];

export const PERIODICITE_OPTIONS = [
    { value: 'HORAIRE', label: 'À l\'heure' },
    { value: 'JOURNALIER', label: 'Par jour' },
    { value: 'MENSUEL', label: 'Par mois' },
    { value: 'ANNUEL', label: 'Par an' },
];