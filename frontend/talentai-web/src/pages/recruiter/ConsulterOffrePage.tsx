// src/pages/recruteur/ConsulterOffrePage.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { offreApi, OffreResponse, OffreVersionResponse } from '@/api/offreApi';
import { STATUT_LABELS, STATUT_COLORS } from '@/constants/offre';

const MODE_LABELS: Record<string, string> = {
    SUR_SITE: 'Présentiel', HYBRIDE: 'Hybride', DISTANCIEL: 'Télétravail',
};
const CONTRAT_LABELS: Record<string, string> = {
    CDI: 'CDI', CDD: 'CDD', STAGE: 'Stage', ALTERNANCE: 'Alternance', FREELANCE: 'Freelance',
};
const EXPERIENCE_LABELS: Record<string, string> = {
    DEBUTANT: 'Débutant', JUNIOR: 'Junior', CONFIRME: 'Confirmé', SENIOR: 'Senior', EXPERT: 'Expert',
};
const ETUDE_LABELS: Record<string, string> = {
    BAC: 'Bac', BAC_PLUS_2: 'Bac+2', LICENCE: 'Licence', MASTER: 'Master', DOCTORAT: 'Doctorat',
};

// ==========================================================
// ICÔNES SVG (Lucide-style) — design system unifié
// ==========================================================
const IconArrowLeft = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
);

const IconClock = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconUsers = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
);

const IconEdit = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
    </svg>
);

const IconX = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const IconBriefcase = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.073a2.25 2.25 0 01-1.856 2.219c-5.388.99-11.4.99-16.788 0A2.25 2.25 0 010 18.223V14.15M18 18.75h.008v.008H18v-.008zm-12 0h.008v.008H6v-.008zM3.75 6h16.5M5.25 6v12M18.75 6v12M8.25 6V4.5a2.25 2.25 0 012.25-2.25h3a2.25 2.25 0 012.25 2.25V6" />
    </svg>
);

const IconBuilding = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
    </svg>
);

const IconMapPin = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
);

const IconLayers = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
);

const IconFileText = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
);

const IconAlert = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
    </svg>
);

const IconTag = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
);

const IconCalendar = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
);

const IconEye = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const IconSparkles = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
    </svg>
);

export default function ConsulterOffrePage() {
    const { id } = useParams<{ id: string }>();
    const { userId, entrepriseNom } = useAuth();
    const { notifier } = useToast();
    const navigate = useNavigate();

    const [offre, setOffre] = useState<OffreResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [showVersions, setShowVersions] = useState(false);
    const [versions, setVersions] = useState<OffreVersionResponse[]>([]);
    const [loadingVersions, setLoadingVersions] = useState(false);

    useEffect(() => {
        const load = async () => {
            if (!id) return;
            try {
                const data = await offreApi.getById(id, userId || id);
                setOffre(data);
            } catch {
                notifier('erreur', 'Erreur lors du chargement');
                navigate('/recruiter/offres');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, userId, notifier, navigate]);

    const loadVersions = async () => {
        if (!id) return;
        setLoadingVersions(true);
        try {
            const data = await offreApi.getVersions(id);
            setVersions(data);
            setShowVersions(true);
        } catch {
            notifier('erreur', 'Erreur lors du chargement des versions');
        } finally {
            setLoadingVersions(false);
        }
    };

    const getStatutStyle = (statut: string) => {
        switch (statut) {
            case 'ACTIVE': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900';
            case 'SUSPENDUE': return 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border-amber-100 dark:border-amber-900';
            case 'EXPIREE': return 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400 border-red-100 dark:border-red-900';
            default: return 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700';
        }
    };

    const getStatutDot = (statut: string) => {
        switch (statut) {
            case 'ACTIVE': return 'bg-emerald-500';
            case 'SUSPENDUE': return 'bg-amber-500 animate-pulse';
            case 'EXPIREE': return 'bg-red-500';
            default: return 'bg-gray-400';
        }
    };

    // ========== LOADING ==========
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                    <div className="h-8 w-64 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
                    <div className="h-4 w-96 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="h-48 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
                            <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
                        </div>
                        <div className="space-y-6">
                            <div className="h-64 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
                            <div className="h-40 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!offre) return null;

    // Compétences obligatoires / optionnelles
    const competencesObligatoires = offre.competences?.filter(c => c.obligatoire) || [];
    const competencesOptionnelles = offre.competences?.filter(c => !c.obligatoire) || [];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">

                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0">
                        <button
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                        >
                            <IconArrowLeft className="w-3.5 h-3.5" />
                            Retour aux offres
                        </button>
                        <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-lg bg-indigo-500 flex items-center justify-center text-white flex-shrink-0">
                                <IconBriefcase className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white truncate">
                                    {offre.titre}
                                </h1>
                                <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    {offre.ville?.nom && (
                                        <span className="inline-flex items-center gap-1">
                                            <IconMapPin className="w-3.5 h-3.5" />
                                            {offre.ville.nom}
                                        </span>
                                    )}
                                    {offre.secteur?.nom && (
                                        <>
                                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
                                            <span className="inline-flex items-center gap-1">
                                                <IconLayers className="w-3.5 h-3.5" />
                                                {offre.secteur.nom}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={loadVersions}
                            disabled={loadingVersions}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                        >
                            {loadingVersions ? (
                                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                            ) : (
                                <IconClock className="w-3.5 h-3.5" />
                            )}
                            Historique
                        </button>
                        <button
                            onClick={() => navigate(`/recruteur/offres/${id}/candidatures`)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                            <IconUsers className="w-3.5 h-3.5" />
                            Candidatures
                        </button>
                        <button
                            onClick={() => navigate(`/recruiter/offres/${id}/modifier`)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
                        >
                            <IconEdit className="w-3.5 h-3.5" />
                            Modifier
                        </button>
                    </div>
                </div>

                {/* Badges statut */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${getStatutStyle(offre.statut)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatutDot(offre.statut)}`} />
                        {STATUT_LABELS[offre.statut] || offre.statut}
                    </span>
                    {offre.urgente && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400 border border-red-100 dark:border-red-900">
                            <IconAlert className="w-3.5 h-3.5" />
                            Urgent
                        </span>
                    )}
                    {offre.dateExpiration && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                            <IconCalendar className="w-3.5 h-3.5" />
                            Expire le {new Date(offre.dateExpiration).toLocaleDateString('fr-FR')}
                        </span>
                    )}
                </div>

                {/* Layout 2 colonnes */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Colonne principale */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                    <IconFileText className="w-4 h-4" />
                                </div>
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                    Description du poste
                                </h2>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line leading-relaxed">
                                {offre.description || 'Aucune description fournie.'}
                            </p>
                        </div>

                        {/* Compétences */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                    <IconSparkles className="w-4 h-4" />
                                </div>
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                    Compétences requises
                                </h2>
                                <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">
                                    {offre.competences?.length || 0} compétence{(offre.competences?.length || 0) > 1 ? 's' : ''}
                                </span>
                            </div>

                            {offre.competences?.length > 0 ? (
                                <div className="space-y-4">
                                    {competencesObligatoires.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                                Obligatoires
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {competencesObligatoires.map((c) => (
                                                    <span
                                                        key={c.id}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900"
                                                    >
                                                        {c.competence.nom}
                                                        <span className="opacity-60">· {c.niveauRequis}</span>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {competencesOptionnelles.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                                Optionnelles
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {competencesOptionnelles.map((c) => (
                                                    <span
                                                        key={c.id}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                                                    >
                                                        {c.competence.nom}
                                                        <span className="opacity-60">· {c.niveauRequis}</span>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Aucune compétence définie pour cette offre.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Colonne latérale */}
                    <div className="space-y-6">
                        {/* Détails */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                                Détails du poste
                            </h2>
                            <div className="space-y-3">
                                {[
                                    { label: 'Contrat', value: CONTRAT_LABELS[offre.typeContrat] || offre.typeContrat },
                                    { label: 'Mode', value: MODE_LABELS[offre.modeTravail] || offre.modeTravail },
                                    { label: 'Expérience', value: EXPERIENCE_LABELS[offre.niveauExperience] || offre.niveauExperience },
                                    { label: 'Études', value: ETUDE_LABELS[offre.niveauEtude] || offre.niveauEtude },
                                    { label: 'Ville', value: offre.ville?.nom || '—' },
                                    { label: 'Secteur', value: offre.secteur?.nom || '—' },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">{label}</span>
                                        <span className="font-medium text-gray-900 dark:text-white text-right">
                                            {value || '—'}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <IconUsers className="w-3.5 h-3.5" />
                                        Candidatures
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
                                        {offre.nombreCandidatures ?? 0}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <IconEye className="w-3.5 h-3.5" />
                                        Vues
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
                                        {offre.nombreVues ?? 0}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <IconCalendar className="w-3.5 h-3.5" />
                                        Créée le
                                    </span>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {offre.dateCreation ? new Date(offre.dateCreation).toLocaleDateString('fr-FR') : '—'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Salaire */}
                        {offre.salaire && (
                            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                        <IconTag className="w-4 h-4" />
                                    </div>
                                    <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                        Rémunération
                                    </h2>
                                </div>
                                <div className="space-y-3">
                                    {offre.salaire.montantMin && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Minimum</span>
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                {offre.salaire.montantMin} {offre.salaire.devise}
                                            </span>
                                        </div>
                                    )}
                                    {offre.salaire.montantMax && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Maximum</span>
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                {offre.salaire.montantMax} {offre.salaire.devise}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Périodicité</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {offre.salaire.periodicite}
                                        </span>
                                    </div>
                                </div>
                                {offre.salaire.negociable && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            Négociable
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Entreprise */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400">
                                    <IconBuilding className="w-4 h-4" />
                                </div>
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                    Entreprise
                                </h2>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Nom</span>
                                    <span className="font-medium text-gray-900 dark:text-white text-right">
                                        {entrepriseNom || '—'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">ID</span>
                                    <span className="font-mono text-xs text-gray-500 dark:text-gray-400 truncate max-w-[140px]">
                                        {offre.entrepriseId || '—'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ============ Panneau Historique des versions ============ */}
            {showVersions && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
                        onClick={() => setShowVersions(false)}
                    />
                    <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 h-full overflow-y-auto shadow-2xl flex flex-col border-l border-gray-200 dark:border-gray-800">
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center text-white">
                                    <IconClock className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                        Historique des versions
                                    </h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {versions.length} version{versions.length > 1 ? 's' : ''}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowVersions(false)}
                                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                <IconX className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 p-6 space-y-4">
                            {versions.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-3">
                                    <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                                        <IconClock className="w-8 h-8" />
                                    </div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        Aucune version disponible
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Les modifications futures apparaîtront ici.
                                    </p>
                                </div>
                            ) : (
                                versions.map((v) => (
                                    <div
                                        key={v.id}
                                        className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-3"
                                    >
                                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-gray-900 dark:bg-white text-white dark:text-gray-900">
                                                    v{v.numeroVersion}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {v.titreSnapshot}
                                                </span>
                                            </div>
                                            <span className="text-xs text-gray-400 dark:text-gray-500">
                                                {v.dateModification ? new Date(v.dateModification).toLocaleString('fr-FR') : '—'}
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            {[
                                                { label: 'Titre', value: v.titreSnapshot },
                                                { label: 'Description', value: v.descriptionSnapshot?.slice(0, 150) + (v.descriptionSnapshot && v.descriptionSnapshot.length > 150 ? '...' : '') },
                                                { label: 'Contrat', value: CONTRAT_LABELS[v.typeContratSnapshot || ''] || v.typeContratSnapshot },
                                                { label: 'Mode', value: MODE_LABELS[v.modeTravailSnapshot || ''] || v.modeTravailSnapshot },
                                                { label: 'Expérience', value: EXPERIENCE_LABELS[v.niveauExperienceSnapshot || ''] || v.niveauExperienceSnapshot },
                                                { label: 'Études', value: ETUDE_LABELS[v.niveauEtudeSnapshot || ''] || v.niveauEtudeSnapshot },
                                                { label: 'Salaire min', value: v.salaireMinSnapshot ? `${v.salaireMinSnapshot} ${v.salaireDeviseSnapshot || ''}` : null },
                                                { label: 'Salaire max', value: v.salaireMaxSnapshot ? `${v.salaireMaxSnapshot} ${v.salaireDeviseSnapshot || ''}` : null },
                                                { label: 'Périodicité', value: v.salairePeriodiciteSnapshot || null },
                                                { label: 'Négociable', value: v.salaireNegociableSnapshot ? 'Oui' : null },
                                                { label: 'Expire le', value: v.dateExpirationSnapshot ? new Date(v.dateExpirationSnapshot).toLocaleDateString('fr-FR') : null },
                                                { label: 'Urgent', value: v.urgenteSnapshot ? 'Oui' : 'Non' },
                                                { label: 'Modifié par', value: v.modifiePar || null },
                                                { label: 'Raison', value: v.raisonModification || null },
                                            ]
                                                .filter(({ value }) => value !== null && value !== undefined && value !== '' && value !== 'Non')
                                                .map(({ label, value }) => (
                                                    <div key={label} className="flex items-start justify-between text-xs gap-4">
                                                        <span className="text-gray-500 dark:text-gray-400 flex-shrink-0">{label}</span>
                                                        <span className="font-medium text-gray-900 dark:text-white text-right break-words">
                                                            {value}
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 bg-white dark:bg-gray-900">
                            <button
                                onClick={() => setShowVersions(false)}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                <IconX className="w-4 h-4" />
                                Fermer l'historique
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}