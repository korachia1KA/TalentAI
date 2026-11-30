// src/pages/admin/GestionCompetencesPage.tsx
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { competenceApi } from '@/api/competenceApi';
import { useToast } from '@/context/ToastContext';
import { useAuth, useHasRole } from '@/context/AuthContext';
import { Navigate } from 'react-router-dom';

// ==========================================================
// ICÔNES SVG (Lucide-style)
// ==========================================================
const IconWrench = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
    </svg>
);

const IconAward = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
    </svg>
);

const IconChat = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
    </svg>
);

const IconGlobe = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
);

const IconCode = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
    </svg>
);

const IconPackage = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
    </svg>
);

const IconGrid = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
);

const IconCheckCircle = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconBolt = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
);

const IconClock = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconPlus = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const IconSearch = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);

const IconX = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const IconEdit = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
    </svg>
);

const IconTrash = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

const IconAlert = ({ className = 'w-7 h-7' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
);

const IconSparkles = ({ className = 'w-10 h-10' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
);

// ==========================================================
// CATÉGORIES AVEC ICÔNES SVG (sans gradient)
// ==========================================================
const CATEGORIES = [
    { value: 'OUTIL', label: 'Outil', icon: IconWrench, color: 'bg-sky-500', text: 'text-sky-600', bg: 'bg-sky-50', border: 'border-sky-200' },
    { value: 'CERTIFICATION', label: 'Certification', icon: IconAward, color: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
    { value: 'SOFT_SKILL', label: 'Soft skill', icon: IconChat, color: 'bg-pink-500', text: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-200' },
    { value: 'LANGUE', label: 'Langue', icon: IconGlobe, color: 'bg-teal-500', text: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-200' },
    { value: 'LANGAGE_PROGRAMMATION', label: 'Langage', icon: IconCode, color: 'bg-indigo-500', text: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    { value: 'FRAMEWORK', label: 'Framework', icon: IconPackage, color: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
] as const;

interface Competence {
    id: string;
    nom: string;
    categorie: string;
    description: string | null;
    estCompetenceTechnique: boolean;
    validee: boolean;
}

const getCat = (value: string) => CATEGORIES.find(c => c.value === value) || CATEGORIES[0];

export default function GestionCompetencesPage() {
    const { notifier } = useToast();
    const { isAuthenticated } = useAuth();
    const isAdmin = useHasRole('ADMINISTRATEUR');

    const [competences, setCompetences] = useState<Competence[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [loading, setLoading] = useState(true);
    const [statutFilter, setStatutFilter] = useState<'tous' | 'validee' | 'enAttente'>('tous');
    const [categorieFilter, setCategorieFilter] = useState<string>('toutes');
    const [techniqueFilter, setTechniqueFilter] = useState<'toutes' | 'tech' | 'nonTech'>('toutes');

    const [showModal, setShowModal] = useState(false);
    const [editingCompetence, setEditingCompetence] = useState<Competence | null>(null);
    const [formData, setFormData] = useState({
        nom: '',
        categorie: 'LANGAGE_PROGRAMMATION',
        description: '',
        estCompetenceTechnique: true,
    });

    const [deleteTarget, setDeleteTarget] = useState<Competence | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const abortControllerRef = useRef<AbortController | null>(null);

    if (!isAuthenticated || !isAdmin) {
        return <Navigate to="/connexion" replace />;
    }

    const loadCompetences = useCallback(async () => {
        setLoading(true);
        try {
            const [validees, enAttente] = await Promise.all([
                competenceApi.getAllValidees(),
                competenceApi.getEnAttente()
            ]);
            setCompetences([...validees, ...enAttente]);
            setIsSearching(false);
        } catch {
            notifier('erreur', 'Erreur lors du chargement des compétences');
        } finally {
            setLoading(false);
        }
    }, [notifier]);

    useEffect(() => { loadCompetences(); }, [loadCompetences]);

    const handleSearch = useCallback(async (term: string) => {
        if (!term.trim()) return resetSearch();
        abortControllerRef.current?.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        try {
            const results = await competenceApi.search(term, { signal: controller.signal });
            setCompetences(results);
            setIsSearching(true);
            if (results.length === 0) notifier('info', 'Aucune compétence trouvée.');
        } catch (e) {
            if (e instanceof Error && e.name === 'AbortError') return;
            notifier('erreur', 'Erreur lors de la recherche');
        } finally {
            setLoading(false);
        }
    }, [notifier]);

    const resetSearch = useCallback(() => {
        setSearchTerm('');
        setIsSearching(false);
        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
        loadCompetences();
    }, [loadCompetences]);

    useEffect(() => {
        if (!searchTerm.trim()) { resetSearch(); return; }
        const t = setTimeout(() => handleSearch(searchTerm), 400);
        return () => clearTimeout(t);
    }, [searchTerm, handleSearch, resetSearch]);

    const stats = useMemo(() => ({
        total: competences.length,
        validees: competences.filter(c => c.validee).length,
        techniques: competences.filter(c => c.estCompetenceTechnique).length,
        enAttente: competences.filter(c => !c.validee).length,
    }), [competences]);

    const filtered = useMemo(() => {
        let r = competences;
        if (statutFilter === 'validee') r = r.filter(c => c.validee);
        else if (statutFilter === 'enAttente') r = r.filter(c => !c.validee);
        if (categorieFilter !== 'toutes') r = r.filter(c => c.categorie === categorieFilter);
        if (techniqueFilter === 'tech') r = r.filter(c => c.estCompetenceTechnique);
        else if (techniqueFilter === 'nonTech') r = r.filter(c => !c.estCompetenceTechnique);
        return r;
    }, [competences, statutFilter, categorieFilter, techniqueFilter]);

    const handleValider = async (id: string) => {
        try {
            await competenceApi.valider(id);
            notifier('succes', 'Compétence validée');
            await loadCompetences();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
        } catch {
            notifier('erreur', 'Échec de la validation');
        }
    };

    const confirmSupprimer = async () => {
        if (!deleteTarget) return;
        try {
            await competenceApi.delete(deleteTarget.id);
            notifier('succes', 'Compétence supprimée');
            setDeleteTarget(null);
            await loadCompetences();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
        } catch {
            notifier('erreur', 'Échec de la suppression');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                nom: formData.nom.trim(),
                categorie: formData.categorie,
                description: formData.description.trim() || null,
                estCompetenceTechnique: formData.estCompetenceTechnique,
            };
            if (editingCompetence) {
                await competenceApi.update(editingCompetence.id, payload);
                notifier('succes', 'Compétence modifiée');
            } else {
                await competenceApi.create(payload);
                notifier('succes', 'Compétence créée');
            }
            closeModal();
            await loadCompetences();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
        } catch {
            notifier('erreur', "Erreur lors de l'enregistrement");
        } finally {
            setSubmitting(false);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCompetence(null);
        setFormData({ nom: '', categorie: 'LANGAGE_PROGRAMMATION', description: '', estCompetenceTechnique: true });
    };

    const openEditModal = (c: Competence) => {
        setEditingCompetence(c);
        setFormData({
            nom: c.nom,
            categorie: c.categorie,
            description: c.description || '',
            estCompetenceTechnique: c.estCompetenceTechnique,
        });
        setShowModal(true);
    };

    const openCreateModal = () => {
        setEditingCompetence(null);
        setFormData({ nom: '', categorie: 'LANGAGE_PROGRAMMATION', description: '', estCompetenceTechnique: true });
        setShowModal(true);
    };

    const statCards = [
        { label: 'Total', value: stats.total, icon: IconGrid, color: 'bg-indigo-500', text: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Validées', value: stats.validees, icon: IconCheckCircle, color: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Techniques', value: stats.techniques, icon: IconBolt, color: 'bg-sky-500', text: 'text-sky-600', bg: 'bg-sky-50' },
        { label: 'En attente', value: stats.enAttente, icon: IconClock, color: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">

                {/* HEADER */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                            </span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Administration</span>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Gestion des compétences
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Validez, modifiez et gérez le référentiel de compétences.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
                    >
                        <IconPlus />
                        Ajouter une compétence
                    </button>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {statCards.map((s) => {
                        const Icon = s.icon;
                        return (
                            <div
                                key={s.label}
                                className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`w-10 h-10 rounded-lg ${s.bg} dark:bg-opacity-10 flex items-center justify-center`}>
                                        <div className={`${s.text} dark:opacity-80`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">
                                        {s.value}
                                    </div>
                                </div>
                                <p className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {s.label}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* CARD PRINCIPALE */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                            Référentiel de compétences
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {filtered.length} résultat{filtered.length > 1 ? 's' : ''} · {competences.length} au total
                        </p>
                    </div>

                    <div className="p-4 sm:p-6 space-y-5">
                        {/* FILTRES */}
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="inline-flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                                {([
                                    { key: 'tous', label: 'Toutes' },
                                    { key: 'validee', label: 'Validées' },
                                    { key: 'enAttente', label: 'En attente' },
                                ] as const).map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setStatutFilter(tab.key)}
                                        className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                            statutFilter === tab.key
                                                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="inline-flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                                {([
                                    { key: 'toutes', label: 'Tous types' },
                                    { key: 'tech', label: 'Technique' },
                                    { key: 'nonTech', label: 'Non-tech' },
                                ] as const).map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setTechniqueFilter(tab.key)}
                                        className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                            techniqueFilter === tab.key
                                                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <select
                                value={categorieFilter}
                                onChange={(e) => setCategorieFilter(e.target.value)}
                                className="px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                            >
                                <option value="toutes">Toutes catégories</option>
                                {CATEGORIES.map(c => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>

                            <div className="relative ml-auto">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                    <IconSearch />
                                </div>
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Rechercher..."
                                    className="pl-9 pr-9 py-2 text-sm w-64 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                                />
                                {isSearching && (
                                    <button
                                        onClick={resetSearch}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-white"
                                    >
                                        <IconX />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* TABLEAU */}
                        {loading ? (
                            <div className="space-y-2 py-2">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="flex items-center gap-4 p-3 animate-pulse">
                                        <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-800" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
                                            <div className="h-2 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                                    <IconSparkles className="w-8 h-8" />
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Aucune compétence</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Ajoutez la première ou ajustez vos filtres.</p>
                                </div>
                                <button
                                    onClick={openCreateModal}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                >
                                    <IconPlus />
                                    Ajouter une compétence
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto -mx-4 sm:mx-0">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-100 dark:border-gray-800">
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Compétence</th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Catégorie</th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Type</th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Statut</th>
                                            <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {filtered.map((c) => {
                                            const cat = getCat(c.categorie);
                                            const CatIcon = cat.icon;
                                            return (
                                                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-10 h-10 rounded-lg ${cat.color} flex items-center justify-center text-white flex-shrink-0`}>
                                                                <CatIcon className="w-5 h-5" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="font-medium text-gray-900 dark:text-white truncate">{c.nom}</div>
                                                                {c.description && (
                                                                    <div className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-xs">
                                                                        {c.description}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                                            <span className={`w-1.5 h-1.5 rounded-full ${cat.color}`} />
                                                            {cat.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        {c.estCompetenceTechnique ? (
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                                                                <IconBolt className="w-3.5 h-3.5" />
                                                                Technique
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-pink-600 dark:text-pink-400">
                                                                <IconChat className="w-3.5 h-3.5" />
                                                                Non-tech
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        {c.validee ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                                Validée
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-100 dark:border-amber-900">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                                En attente
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {!c.validee && (
                                                                <button
                                                                    onClick={() => handleValider(c.id)}
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white rounded-md bg-emerald-600 hover:bg-emerald-700 transition-colors"
                                                                >
                                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                                    </svg>
                                                                    Valider
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => openEditModal(c)}
                                                                className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-colors"
                                                                title="Modifier"
                                                            >
                                                                <IconEdit />
                                                            </button>
                                                            <button
                                                                onClick={() => setDeleteTarget(c)}
                                                                className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                                                                title="Supprimer"
                                                            >
                                                                <IconTrash />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MODAL AJOUT / ÉDITION */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-800 max-h-[90vh] overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                                    <IconSparkles className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        {editingCompetence ? 'Modifier la compétence' : 'Nouvelle compétence'}
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {editingCompetence ? 'Mettez à jour les informations' : 'Ajoutez une compétence au référentiel'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={closeModal}
                                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                <IconX className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[calc(90vh-140px)]">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                                    Nom de la compétence <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.nom}
                                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                    placeholder="Ex: React, Communication, AWS..."
                                    autoFocus
                                    className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                                    Catégorie <span className="text-red-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {CATEGORIES.map((cat) => {
                                        const CatIcon = cat.icon;
                                        const isSelected = formData.categorie === cat.value;
                                        return (
                                            <button
                                                key={cat.value}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, categorie: cat.value })}
                                                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors border ${
                                                    isSelected
                                                        ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
                                                        : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                                                }`}
                                            >
                                                <CatIcon className="w-4 h-4 flex-shrink-0" />
                                                <span className="truncate">{cat.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Courte description (optionnel)..."
                                    rows={3}
                                    className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors resize-none"
                                />
                            </div>

                            <label className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${formData.estCompetenceTechnique ? 'bg-indigo-100 dark:bg-indigo-950' : 'bg-pink-100 dark:bg-pink-950'}`}>
                                        {formData.estCompetenceTechnique ? (
                                            <IconBolt className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                        ) : (
                                            <IconChat className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Compétence technique</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Langages, frameworks, outils techniques</p>
                                    </div>
                                </div>
                                <div className={`relative w-11 h-6 rounded-full transition-colors ${formData.estCompetenceTechnique ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                    <input
                                        type="checkbox"
                                        checked={formData.estCompetenceTechnique}
                                        onChange={(e) => setFormData({ ...formData, estCompetenceTechnique: e.target.checked })}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${formData.estCompetenceTechnique ? 'translate-x-5' : ''}`} />
                                </div>
                            </label>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (
                                        <>
                                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Enregistrement...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                            </svg>
                                            {editingCompetence ? 'Enregistrer' : 'Créer'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL CONFIRMATION SUPPRESSION */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <div className="p-6">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-950 flex items-center justify-center text-red-600 dark:text-red-400 flex-shrink-0">
                                    <IconAlert className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Supprimer cette compétence ?
                                    </h3>
                                    <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                        La compétence <strong className="text-gray-900 dark:text-white">« {deleteTarget.nom} »</strong> sera définitivement supprimée. Cette action est irréversible.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
                            <button
                                onClick={() => setDeleteTarget(null)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmSupprimer}
                                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg bg-red-600 hover:bg-red-700 shadow-sm transition-colors"
                            >
                                <IconTrash className="w-4 h-4" />
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}