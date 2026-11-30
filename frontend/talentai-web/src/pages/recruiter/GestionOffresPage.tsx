// src/pages/recruteur/GestionOffresPage.tsx
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useHasRole } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { offreApi, OffreResponse, VueOffreStatistiqueDTO } from '@/api/offreApi';
import { STATUT_LABELS, STATUT_COLORS } from '@/constants/offre';
import { VisiteursModal } from '@/components/VisiteursModal';

// ==========================================================
// ICÔNES SVG (Lucide-style) — design system unifié
// ==========================================================
const IconBriefcase = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.073a2.25 2.25 0 01-1.856 2.219c-5.388.99-11.4.99-16.788 0A2.25 2.25 0 010 18.223V14.15M18 18.75h.008v.008H18v-.008zm-12 0h.008v.008H6v-.008zM3.75 6h16.5M5.25 6v12M18.75 6v12M8.25 6V4.5a2.25 2.25 0 012.25-2.25h3a2.25 2.25 0 012.25 2.25V6" />
    </svg>
);

const IconEye = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const IconUsers = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
);

const IconClock = ({ className = 'w-4 h-4' }: { className?: string }) => (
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

const IconMapPin = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
);

const IconCalendar = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
);

const IconCheckCircle = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconPauseCircle = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9v6m-4.5 0V9M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconXCircle = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconFileText = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
);

const IconEllipsis = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <circle cx="5" cy="12" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="12" r="2" />
    </svg>
);

const IconEdit = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
    </svg>
);

const IconTrash = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

const IconUserGraduate = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
    </svg>
);

const IconList = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
);

const IconGrid = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
);

const IconAlert = ({ className = 'w-6 h-6' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

type SortField = 'dateCreation' | 'dateExpiration' | null;
type SortDir = 'asc' | 'desc';
type ViewMode = 'table' | 'cards';

export default function GestionOffresPage() {
    const { notifier } = useToast();
    const { isAuthenticated, userId } = useAuth();
    const isAdmin = useHasRole('ADMINISTRATEUR');
    const isRecruteur = useHasRole('RECRUTEUR');
    const navigate = useNavigate();

    if (!isAuthenticated || (!isAdmin && !isRecruteur)) {
        return null;
    }

    const recruteurId = isRecruteur ? userId : null;

    const [offres, setOffres] = useState<OffreResponse[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [loading, setLoading] = useState(true);
    const [statutFilter, setStatutFilter] = useState<string>('tous');
    const [sortField, setSortField] = useState<SortField>(null);
    const [sortDir, setSortDir] = useState<SortDir>('desc');
    const [vuesStats, setVuesStats] = useState<VueOffreStatistiqueDTO[]>([]);
    const [loadingVues, setLoadingVues] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('cards');
    const [modalVisiteurs, setModalVisiteurs] = useState<{
        isOpen: boolean;
        offreId: string;
        offreTitre: string;
    }>({ isOpen: false, offreId: '', offreTitre: '' });
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; titre: string } | null>(null);

    const abortControllerRef = useRef<AbortController | null>(null);

    // Fermer le menu au clic ailleurs
    useEffect(() => {
        const closeMenu = () => setOpenMenuId(null);
        if (openMenuId) {
            document.addEventListener('click', closeMenu);
            return () => document.removeEventListener('click', closeMenu);
        }
    }, [openMenuId]);

    const loadOffres = useCallback(async () => {
        setLoading(true);
        try {
            let data;
            if (statutFilter === 'tous') {
                data = await offreApi.getAll();
            } else {
                data = await offreApi.getByStatut(statutFilter);
            }
            if (recruteurId) {
                data = data.filter((offre) => offre.recruteurId === recruteurId);
            }
            setOffres(data);
            setIsSearching(false);
        } catch (error) {
            notifier('erreur', 'Erreur lors du chargement des offres');
        } finally {
            setLoading(false);
        }
    }, [notifier, statutFilter, recruteurId]);

    const loadVuesStats = useCallback(async () => {
        if (!recruteurId) return;
        setLoadingVues(true);
        try {
            const stats = await offreApi.getVuesStatistiques(recruteurId);
            setVuesStats(stats);
        } catch (error) {
            console.error('Erreur chargement statistiques vues:', error);
        } finally {
            setLoadingVues(false);
        }
    }, [recruteurId]);

    useEffect(() => {
        loadOffres();
        loadVuesStats();
    }, [loadOffres, loadVuesStats]);

    const handleSearch = useCallback(async (term: string) => {
        if (!term.trim()) { resetSearch(); return; }
        if (abortControllerRef.current) abortControllerRef.current.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        try {
            let results = await offreApi.search(term, controller.signal);
            if (recruteurId) results = results.filter((offre) => offre.recruteurId === recruteurId);
            setOffres(results);
            setIsSearching(true);
            if (results.length === 0) notifier('info', 'Aucune offre trouvée pour ce titre.');
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') return;
            notifier('erreur', 'Erreur lors de la recherche');
        } finally {
            setLoading(false);
        }
    }, [notifier, recruteurId]);

    const resetSearch = useCallback(() => {
        setSearchTerm('');
        setIsSearching(false);
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        loadOffres();
    }, [loadOffres]);

    useEffect(() => {
        if (!searchTerm.trim()) { resetSearch(); return; }
        const timer = setTimeout(() => handleSearch(searchTerm), 400);
        return () => clearTimeout(timer);
    }, [searchTerm, handleSearch, resetSearch]);

    const handleSort = (field: SortField) => {
        if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('desc'); }
    };

    const filteredOffres = useMemo(() => {
        let result = [...offres];
        if (sortField) {
            result.sort((a, b) => {
                const aVal = a[sortField] ? new Date(a[sortField]!).getTime() : 0;
                const bVal = b[sortField] ? new Date(b[sortField]!).getTime() : 0;
                return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
            });
        }
        return result;
    }, [offres, sortField, sortDir]);

    const stats = useMemo(() => {
        const total = offres.length;
        const actives = offres.filter((o) => o.statut === 'ACTIVE').length;
        const suspendues = offres.filter((o) => o.statut === 'SUSPENDUE').length;
        const expirees = offres.filter((o) => o.statut === 'EXPIREE').length;
        const brouillons = offres.filter((o) => o.statut === 'BROUILLON').length;
        return { total, actives, suspendues, expirees, brouillons };
    }, [offres]);

    const totalVuesStats = useMemo(() => {
        const totalVues = vuesStats.reduce((acc, s) => acc + s.totalVues, 0);
        const totalUniques = vuesStats.reduce((acc, s) => acc + s.vuesUniques, 0);
        const offresAvecVues = vuesStats.filter(s => s.totalVues > 0).length;
        return { totalVues, totalUniques, offresAvecVues };
    }, [vuesStats]);

    const handleActiver = async (id: string) => {
        try {
            await offreApi.activer(id);
            notifier('succes', 'Offre activée avec succès');
            await loadOffres();
            await loadVuesStats();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
            setOpenMenuId(null);
        } catch { notifier('erreur', "Échec de l'activation"); }
    };

    const handleSuspendre = async (id: string) => {
        try {
            await offreApi.suspendre(id);
            notifier('succes', 'Offre suspendue');
            await loadOffres();
            await loadVuesStats();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
            setOpenMenuId(null);
        } catch { notifier('erreur', 'Échec de la suspension'); }
    };

    const handleExpirer = async (id: string) => {
        try {
            await offreApi.expirer(id);
            notifier('succes', 'Offre expirée');
            await loadOffres();
            await loadVuesStats();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
            setOpenMenuId(null);
        } catch { notifier('erreur', "Échec de l'expiration"); }
    };

    const confirmSupprimer = async () => {
        if (!deleteTarget) return;
        try {
            await offreApi.delete(deleteTarget.id);
            notifier('succes', 'Offre supprimée');
            setDeleteTarget(null);
            await loadOffres();
            await loadVuesStats();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
            setOpenMenuId(null);
        } catch { notifier('erreur', 'Échec de la suppression'); }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch(searchTerm);
        }
    };

    const goToCreate = () => navigate('/recruiter/offres/nouvelle');
    const goToEdit = (id: string) => navigate(`/recruiter/offres/${id}/modifier`);

    const handleVoirVisiteurs = (offreId: string, titre: string) => {
        setModalVisiteurs({ isOpen: true, offreId, offreTitre: titre });
        setOpenMenuId(null);
    };

    const handleCloseModalVisiteurs = () => {
        setModalVisiteurs({ isOpen: false, offreId: '', offreTitre: '' });
    };

    const toggleMenu = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setOpenMenuId(openMenuId === id ? null : id);
    };

    const getStatutIcon = (statut: string) => {
        switch (statut) {
            case 'ACTIVE': return <IconCheckCircle className="w-3.5 h-3.5" />;
            case 'SUSPENDUE': return <IconPauseCircle className="w-3.5 h-3.5" />;
            case 'EXPIREE': return <IconXCircle className="w-3.5 h-3.5" />;
            default: return <IconFileText className="w-3.5 h-3.5" />;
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

    const formatDate = (date: string | null) => {
        if (!date) return '—';
        const d = new Date(date);
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const getCompetenceName = (comp: any): string => {
        if (!comp) return '';
        if (comp.competence && typeof comp.competence === 'object') return comp.competence.nom || comp.competence.name || '';
        if (comp.nom) return comp.nom;
        if (comp.name) return comp.name;
        if (typeof comp === 'string') return comp;
        return '';
    };

    const getVilleName = (ville: any): string => {
        if (!ville) return '—';
        if (typeof ville === 'string') return ville;
        if (typeof ville === 'object') return ville.nom || ville.name || '—';
        return '—';
    };

    const getSecteurName = (secteur: any): string => {
        if (!secteur) return '—';
        if (typeof secteur === 'string') return secteur;
        if (typeof secteur === 'object') return secteur.nom || secteur.name || '—';
        return '—';
    };

    const statCards = [
        { label: 'Total', value: stats.total, icon: IconBriefcase, text: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Actives', value: stats.actives, icon: IconCheckCircle, text: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Suspendues', value: stats.suspendues, icon: IconPauseCircle, text: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Expirées', value: stats.expirees, icon: IconXCircle, text: 'text-red-600', bg: 'bg-red-50' },
        { label: 'Vues totales', value: totalVuesStats.totalVues, icon: IconEye, text: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">

                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                            </span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                {isRecruteur ? 'Espace recruteur' : 'Administration'}
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Gestion des offres
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {offres.length} offres · {stats.actives} actives · {totalVuesStats.totalVues} vues totales
                        </p>
                    </div>
                    <button
                        onClick={goToCreate}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
                    >
                        <IconPlus />
                        Nouvelle offre
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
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
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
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

                {/* Toolbar */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative flex-1 min-w-[240px] max-w-md">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                <IconSearch />
                            </div>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Rechercher une offre..."
                                className="w-full pl-9 pr-9 py-2 text-sm rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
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

                        <div className="flex items-center gap-3">
                            {/* Toggle view */}
                            <div className="inline-flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                                <button
                                    onClick={() => setViewMode('cards')}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                        viewMode === 'cards'
                                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    <IconGrid />
                                    Cartes
                                </button>
                                <button
                                    onClick={() => setViewMode('table')}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                        viewMode === 'table'
                                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    <IconList />
                                    Liste
                                </button>
                            </div>

                            <span className="text-xs text-gray-400 dark:text-gray-500">
                                {filteredOffres.length} résultat{filteredOffres.length > 1 ? 's' : ''}
                            </span>
                        </div>
                    </div>

                    {/* Filtres statut */}
                    <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-1">Statut :</span>
                        <div className="flex flex-wrap gap-1">
                            {(['tous', 'ACTIVE', 'SUSPENDUE', 'EXPIREE', 'BROUILLON'] as const).map((statut) => (
                                <button
                                    key={statut}
                                    onClick={() => setStatutFilter(statut)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                        statutFilter === statut
                                            ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    {statut === 'tous' ? 'Tous' : STATUT_LABELS[statut] || statut}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
                        <div className="divide-y divide-gray-100 dark:divide-gray-800">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
                                    <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-800" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
                                        <div className="h-2 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : filteredOffres.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-20 flex flex-col items-center justify-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                            <IconBriefcase className="w-8 h-8" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">Aucune offre</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Commencez par créer votre première offre d'emploi.</p>
                        </div>
                        <button
                            onClick={goToCreate}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                        >
                            <IconPlus />
                            Créer une offre
                        </button>
                    </div>
                ) : viewMode === 'table' ? (
                    /* ========== TABLE VIEW ========== */
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-800">
                                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Offre</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 hidden lg:table-cell">Localisation</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 hidden xl:table-cell">Secteur</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Statut</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 hidden md:table-cell">Publié</th>
                                        <th className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Vues</th>
                                        <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {filteredOffres.map((offre) => {
                                        const statVues = vuesStats.find(s => s.offreId === offre.id);
                                        return (
                                            <tr
                                                key={offre.id}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                                                onClick={() => navigate(`/recruiter/offres/${offre.id}`)}
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center text-white flex-shrink-0">
                                                            <IconBriefcase className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate max-w-xs">
                                                                {offre.titre}
                                                            </h4>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                                                                    <IconCalendar className="w-3 h-3" />
                                                                    {formatDate(offre.dateCreation)}
                                                                </span>
                                                                <span className="w-px h-3 bg-gray-200 dark:bg-gray-700"></span>
                                                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                                                    {getVilleName(offre.ville)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 hidden lg:table-cell">
                                                    <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
                                                        <IconMapPin className="text-gray-400" />
                                                        {getVilleName(offre.ville)}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 hidden xl:table-cell">
                                                    <span className="text-sm text-gray-600 dark:text-gray-300">
                                                        {getSecteurName(offre.secteur)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border ${getStatutStyle(offre.statut)}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${getStatutDot(offre.statut)}`} />
                                                        {STATUT_LABELS[offre.statut] || offre.statut}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap hidden md:table-cell">
                                                    {formatDate(offre.dateCreation)}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <span className="text-sm font-semibold text-gray-900 dark:text-white tabular-nums">
                                                        {statVues?.totalVues ?? 0}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                                                    <div className="relative inline-block">
                                                        <button
                                                            onClick={(e) => toggleMenu(offre.id, e)}
                                                            className="p-2 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                                        >
                                                            <IconEllipsis className="w-4 h-4" />
                                                        </button>
                                                        {openMenuId === offre.id && (
                                                            <OffreMenu
                                                                offre={offre}
                                                                onVoirVisiteurs={() => handleVoirVisiteurs(offre.id, offre.titre)}
                                                                onActiver={() => handleActiver(offre.id)}
                                                                onSuspendre={() => handleSuspendre(offre.id)}
                                                                onExpirer={() => handleExpirer(offre.id)}
                                                                onCandidatures={() => navigate(`/recruiter/offres/${offre.id}/candidatures`)}
                                                                onEdit={() => goToEdit(offre.id)}
                                                                onDelete={() => setDeleteTarget({ id: offre.id, titre: offre.titre })}
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    /* ========== CARDS VIEW ========== */
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filteredOffres.map((offre) => {
                            const statVues = vuesStats.find(s => s.offreId === offre.id);
                            return (
                                <div
                                    key={offre.id}
                                    className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
                                    onClick={() => navigate(`/recruiter/offres/${offre.id}`)}
                                >
                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-11 h-11 rounded-lg bg-indigo-500 flex items-center justify-center text-white flex-shrink-0">
                                                    <IconBriefcase className="w-5 h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                        {offre.titre}
                                                    </h3>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                                                        <IconMapPin className="w-3 h-3" />
                                                        {getVilleName(offre.ville)}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border whitespace-nowrap ${getStatutStyle(offre.statut)}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${getStatutDot(offre.statut)}`} />
                                                {STATUT_LABELS[offre.statut] || offre.statut}
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4 min-h-[2.5rem]">
                                            {offre.description || 'Aucune description fournie.'}
                                        </p>

                                        {/* Compétences */}
                                        <div className="flex flex-wrap gap-1.5 mb-4 min-h-[1.75rem]">
                                            {offre.competences && offre.competences.length > 0 ? (
                                                <>
                                                    {offre.competences.slice(0, 3).map((comp: any, idx: number) => {
                                                        const name = getCompetenceName(comp);
                                                        return name ? (
                                                            <span key={idx} className="px-2 py-0.5 text-[11px] font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded">
                                                                {name}
                                                            </span>
                                                        ) : null;
                                                    })}
                                                    {offre.competences.length > 3 && (
                                                        <span className="px-2 py-0.5 text-[11px] font-medium text-gray-400 dark:text-gray-500">
                                                            +{offre.competences.length - 3}
                                                        </span>
                                                    )}
                                                </>
                                            ) : (
                                                <span className="text-[11px] text-gray-400 dark:text-gray-500 italic">Aucune compétence</span>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1.5">
                                                    <IconEye className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                                        {statVues?.totalVues ?? 0}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <IconUsers className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        {statVues?.vuesUniques ?? 0}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="text-[11px] text-gray-400 dark:text-gray-500">
                                                {formatDate(offre.dateCreation)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="px-5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                                        <div className="relative inline-block">
                                            <button
                                                onClick={(e) => toggleMenu(offre.id, e)}
                                                className="p-1.5 rounded-md text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                            >
                                                <IconEllipsis className="w-4 h-4" />
                                            </button>
                                            {openMenuId === offre.id && (
                                                <OffreMenu
                                                    offre={offre}
                                                    position="top"
                                                    onVoirVisiteurs={() => handleVoirVisiteurs(offre.id, offre.titre)}
                                                    onActiver={() => handleActiver(offre.id)}
                                                    onSuspendre={() => handleSuspendre(offre.id)}
                                                    onExpirer={() => handleExpirer(offre.id)}
                                                    onCandidatures={() => navigate(`/recruiter/offres/${offre.id}/candidatures`)}
                                                    onEdit={() => goToEdit(offre.id)}
                                                    onDelete={() => setDeleteTarget({ id: offre.id, titre: offre.titre })}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-2">
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                        {filteredOffres.length} offre{filteredOffres.length > 1 ? 's' : ''} · Dernière mise à jour : {new Date().toLocaleString('fr-FR')}
                    </p>
                </div>
            </div>

            {/* Modal Suppression */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <div className="p-6">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-950 flex items-center justify-center text-red-600 dark:text-red-400 flex-shrink-0">
                                    <IconAlert />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Supprimer cette offre ?
                                    </h3>
                                    <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                        L'offre <strong className="text-gray-900 dark:text-white">« {deleteTarget.titre} »</strong> sera définitivement supprimée. Cette action est irréversible.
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

            <VisiteursModal
                isOpen={modalVisiteurs.isOpen}
                onClose={handleCloseModalVisiteurs}
                offreId={modalVisiteurs.offreId}
                offreTitre={modalVisiteurs.offreTitre}
            />
        </div>
    );
}

// ==========================================================
// Composant Menu contextuel (réutilisable)
// ==========================================================
interface OffreMenuProps {
    offre: OffreResponse;
    position?: 'top' | 'bottom';
    onVoirVisiteurs: () => void;
    onActiver: () => void;
    onSuspendre: () => void;
    onExpirer: () => void;
    onCandidatures: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

function OffreMenu({
    offre,
    position = 'bottom',
    onVoirVisiteurs,
    onActiver,
    onSuspendre,
    onExpirer,
    onCandidatures,
    onEdit,
    onDelete,
}: OffreMenuProps) {
    const positionClass = position === 'top' ? 'bottom-full mb-1' : 'top-full mt-1';

    return (
        <div className={`absolute right-0 ${positionClass} w-56 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-800 py-1 z-50`}>
            <MenuItem icon={<IconUsers className="w-4 h-4 text-purple-500" />} onClick={onVoirVisiteurs}>
                Voir les visiteurs
            </MenuItem>

            {(offre.statut === 'SUSPENDUE' || offre.statut === 'BROUILLON') && (
                <MenuItem icon={<IconCheckCircle className="w-4 h-4 text-emerald-500" />} onClick={onActiver}>
                    Activer
                </MenuItem>
            )}

            {offre.statut === 'ACTIVE' && (
                <>
                    <MenuItem icon={<IconPauseCircle className="w-4 h-4 text-amber-500" />} onClick={onSuspendre}>
                        Suspendre
                    </MenuItem>
                    <MenuItem icon={<IconXCircle className="w-4 h-4 text-orange-500" />} onClick={onExpirer}>
                        Expirer
                    </MenuItem>
                </>
            )}

            <div className="border-t border-gray-100 dark:border-gray-800 my-1" />

            <MenuItem icon={<IconUserGraduate className="w-4 h-4 text-indigo-500" />} onClick={onCandidatures}>
                Candidatures
            </MenuItem>
            <MenuItem icon={<IconEdit className="w-4 h-4 text-gray-500" />} onClick={onEdit}>
                Modifier
            </MenuItem>
            <MenuItem icon={<IconTrash className="w-4 h-4 text-red-500" />} onClick={onDelete} danger>
                Supprimer
            </MenuItem>
        </div>
    );
}

function MenuItem({
    icon,
    children,
    onClick,
    danger,
}: {
    icon: React.ReactNode;
    children: React.ReactNode;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            className={`w-full px-3 py-2 text-sm text-left flex items-center gap-3 transition-colors ${
                danger
                    ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
        >
            {icon}
            {children}
        </button>
    );
}