// src/pages/candidate/OffresPage.tsx
import { useEffect, useState, useCallback, useRef, useMemo, type CSSProperties } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { offreApi, OffreResponse } from '@/api/offreApi';
import { competenceApi } from '@/api/competenceApi';
import { secteurApi } from '@/api/secteurApi';
import { villeApi } from '@/api/villeApi';
import { useToast } from '@/context/ToastContext';
import { fileApi } from '@/api/fileApi';
import { adminApi } from '@/api/adminApi';
import { entrepriseApi } from '@/api/entrepriseApi';
import {
    STATUT_LABELS,
    STATUT_COLORS,
    MODE_TRAVAIL_OPTIONS,
    TYPE_CONTRAT_OPTIONS,
    NIVEAU_EXPERIENCE_OPTIONS,
    NIVEAU_ETUDE_OPTIONS,
} from '@/constants/offre';
import {
    FaSearch,
    FaTimes,
    FaBriefcase,
    FaMapMarkerAlt,
    FaBuilding,
    FaTags,
    FaGraduationCap,
    FaSpinner,
    FaInbox,
    FaChevronRight,
    FaFire,
    FaSlidersH,
    FaFilter,
    FaClock,
    FaCheck,
    FaCheckCircle,
    FaChevronDown,
    FaChevronUp,
    FaUserTie,
    FaThList,
    FaThLarge,
    FaUserCircle,
    FaExternalLinkAlt
} from 'react-icons/fa';

const CONTRAT_LABELS: Record<string, string> = {
    CDI: 'CDI',
    CDD: 'CDD',
    STAGE: 'Stage',
    ALTERNANCE: 'Alternance',
    FREELANCE: 'Freelance',
};

// Palette d'avatars tournante pour donner un aspect "logo" à chaque carte
const AVATAR_GRADIENTS = [
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-violet-500 to-purple-600',
    'from-orange-400 to-amber-600',
    'from-pink-500 to-rose-600',
    'from-cyan-500 to-sky-600',
];

// Tranches de salaire pour le filtre (basé sur salaire.montantMin)
const SALARY_RANGES: { key: string; label: string; min: number; max: number }[] = [
    { key: '0-5000', label: '0 - 5 000 MAD', min: 0, max: 5000 },
    { key: '5000-10000', label: '5 000 - 10 000 MAD', min: 5000, max: 10000 },
    { key: '10000-15000', label: '10 000 - 15 000 MAD', min: 10000, max: 15000 },
    { key: '15000-20000', label: '15 000 - 20 000 MAD', min: 15000, max: 20000 },
    { key: '20000-30000', label: '20 000 - 30 000 MAD', min: 20000, max: 30000 },
    { key: '30000-50000', label: '30 000 - 50 000 MAD', min: 30000, max: 50000 },
];

// Style de ligne "à l'épreuve des balles" pour les filtres à cocher
const FILTER_ROW_STYLE: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '16px 1fr auto',
    alignItems: 'center',
    columnGap: '0.75rem',
    cursor: 'pointer',
    width: '100%',
};

interface Filters {
    modeTravail: string;
    typeContrat: string;
    competenceId: string;
    niveauEtude: string;
    niveauExperience: string;
    secteurId: string;
    villeId: string;
    salaryRange: string;
}

const EMPTY_FILTERS: Filters = {
    modeTravail: '',
    typeContrat: '',
    competenceId: '',
    niveauEtude: '',
    niveauExperience: '',
    secteurId: '',
    villeId: '',
    salaryRange: '',
};

// Type pour le recruteur
interface RecruteurInfo {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    photoProfilFileId: string | null;
    poste: string | null;
    entrepriseNom: string | null;
}

// Type pour l'entreprise avec logo
interface EntrepriseInfo {
    id: string;
    nom: string;
    logoFileId: string | null;
    logoUrl: string | null;
    secteurActivite?: string;
    description?: string;
    siteWeb?: string;
}

export default function OffresPage() {
    const { notifier } = useToast();
    const navigate = useNavigate();
    const [offres, setOffres] = useState<OffreResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [pageSize, setPageSize] = useState(12);
    const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const abortControllerRef = useRef<AbortController | null>(null);

    // État des filtres
    const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

    // Listes pour les sélecteurs
    const [competencesList, setCompetencesList] = useState<{ id: string; nom: string; categorie: string }[]>([]);
    const [loadingCompetences, setLoadingCompetences] = useState(true);
    const [secteursList, setSecteursList] = useState<{ id: string; nom: string }[]>([]);
    const [loadingSecteurs, setLoadingSecteurs] = useState(true);
    const [villesList, setVillesList] = useState<{ id: string; nom: string }[]>([]);
    const [loadingVilles, setLoadingVilles] = useState(true);

    // ============================================================
    // ÉTATS POUR LES RECRUTEURS (RÉCUPÉRÉS VIA adminApi)
    // ============================================================
    const [recruteurs, setRecruteurs] = useState<Record<string, RecruteurInfo>>({});
    const [loadingRecruteurs, setLoadingRecruteurs] = useState<Record<string, boolean>>({});
    const [recruiterPhotos, setRecruiterPhotos] = useState<Record<string, string>>({});

    // ============================================================
    // ÉTATS POUR LES LOGOS D'ENTREPRISE
    // ============================================================
    const [entreprises, setEntreprises] = useState<Record<string, EntrepriseInfo>>({});
    const [entrepriseLogos, setEntrepriseLogos] = useState<Record<string, string>>({});
    // ✅ Track des IDs déjà chargés pour éviter les boucles
    const [loadedEntrepriseIds, setLoadedEntrepriseIds] = useState<Set<string>>(new Set());

    // Chargement des compétences
    useEffect(() => {
        const loadCompetences = async () => {
            try {
                const data = await competenceApi.getAllValidees();
                setCompetencesList(data);
            } catch (error) {
                notifier('erreur', 'Erreur lors du chargement des compétences');
            } finally {
                setLoadingCompetences(false);
            }
        };
        loadCompetences();
    }, [notifier]);

    // Chargement des secteurs
    useEffect(() => {
        const loadSecteurs = async () => {
            try {
                const data = await secteurApi.getAllValidees();
                setSecteursList(data);
            } catch (error) {
                notifier('erreur', 'Erreur lors du chargement des secteurs');
            } finally {
                setLoadingSecteurs(false);
            }
        };
        loadSecteurs();
    }, [notifier]);

    // Chargement des villes
    useEffect(() => {
        const loadVilles = async () => {
            try {
                const data = await villeApi.getAllValidees();
                setVillesList(data);
            } catch (error) {
                notifier('erreur', 'Erreur lors du chargement des villes');
            } finally {
                setLoadingVilles(false);
            }
        };
        loadVilles();
    }, [notifier]);

    // Chargement des offres actives
    const loadOffres = useCallback(async () => {
        setLoading(true);
        try {
            const data = await offreApi.getActives();
            setOffres(data);
            setIsSearching(false);
        } catch (error) {
            notifier('erreur', 'Erreur lors du chargement des offres');
        } finally {
            setLoading(false);
        }
    }, [notifier]);

    useEffect(() => {
        loadOffres();
    }, [loadOffres]);

    // ============================================================
    // CHARGEMENT DES RECRUTEURS À PARTIR DES recruteurId
    // ============================================================
    useEffect(() => {
        const loadAllRecruteurs = async () => {
            const recruteurIds = [...new Set(offres.map(o => o.recruteurId).filter(Boolean))];

            for (const recruteurId of recruteurIds) {
                if (!recruteurs[recruteurId] && !loadingRecruteurs[recruteurId]) {
                    try {
                        setLoadingRecruteurs(prev => ({ ...prev, [recruteurId]: true }));
                        const user = await adminApi.getUserById(recruteurId);

                        setRecruteurs(prev => ({
                            ...prev,
                            [recruteurId]: {
                                id: user.id,
                                nom: user.nom || 'Recruteur',
                                prenom: user.prenom || '',
                                email: user.email || '',
                                photoProfilFileId: user.photoProfilFileId || null,
                                poste: user.poste || null,
                                entrepriseNom: user.entrepriseNom || null,
                            }
                        }));

                        // Charger la photo du recruteur
                        if (user.photoProfilFileId) {
                            try {
                                const url = await fileApi.getFileHttpUrl(user.photoProfilFileId);
                                setRecruiterPhotos(prev => ({ ...prev, [recruteurId]: url }));
                            } catch (error) {
                                console.error('Erreur chargement photo recruteur:', error);
                            }
                        }
                    } catch (error) {
                        console.error(`Erreur chargement recruteur ${recruteurId}:`, error);
                    } finally {
                        setLoadingRecruteurs(prev => ({ ...prev, [recruteurId]: false }));
                    }
                }
            }
        };

        if (offres.length > 0) {
            loadAllRecruteurs();
        }
    }, [offres, recruteurs, loadingRecruteurs]);

    // ============================================================
    // ✅ CHARGEMENT DES ENTREPRISES AVEC LEURS LOGOS (CORRIGÉ - SANS BOUCLE INFINIE)
    // ============================================================
    useEffect(() => {
        const loadAllEntreprises = async () => {
            // Récupérer les recruteurId uniques pour charger les entreprises
            const recruteurIds = [...new Set(offres.map(o => o.recruteurId).filter(Boolean))];

            for (const recruteurId of recruteurIds) {
                // ✅ Vérifier si déjà chargé
                if (loadedEntrepriseIds.has(recruteurId)) {
                    continue;
                }

                try {
                    // ✅ Marquer comme en cours de chargement
                    setLoadedEntrepriseIds(prev => new Set(prev).add(recruteurId));

                    // ✅ Utilisation de getByRecruteurId
                    const entrepriseData = await entrepriseApi.getByRecruteurId(recruteurId);

                    let logoUrl = null;
                    if (entrepriseData.logoUrl) {
                        try {
                            logoUrl = await fileApi.getFileHttpfUrl(entrepriseData.logoUrl);
                            setEntrepriseLogos(prev => ({
                                ...prev,
                                [recruteurId]: logoUrl
                            }));
                        } catch (error) {
                            console.error('Erreur chargement logo entreprise:', error);
                        }
                    }

                    // Stocker l'entreprise avec une clé basée sur le recruteurId
                    const entrepriseKey = `recruteur_${recruteurId}`;
                    setEntreprises(prev => ({
                        ...prev,
                        [entrepriseKey]: {
                            id: entrepriseData.id || recruteurId,
                            nom: entrepriseData.nom || 'Entreprise',
                            logoFileId: entrepriseData.logoFileId || null,
                            logoUrl: logoUrl || null,
                            secteurActivite: entrepriseData.secteurActivite,
                            description: entrepriseData.description,
                            siteWeb: entrepriseData.siteWeb,
                        }
                    }));
                } catch (error) {
                    console.error(`Erreur chargement entreprise pour recruteur ${recruteurId}:`, error);
                    // ✅ En cas d'erreur, marquer quand même comme chargé pour ne pas réessayer
                    setLoadedEntrepriseIds(prev => new Set(prev).add(recruteurId));
                }
            }
        };

            loadAllEntreprises();
    }, [offres]); // ✅ Dépendance uniquement à offres

    // Recherche par titre (debounce)
    const handleSearch = useCallback(async (term: string) => {
        if (!term.trim()) {
            resetSearch();
            return;
        }
        if (abortControllerRef.current) abortControllerRef.current.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        try {
            const results = await offreApi.search(term, controller.signal);
            const actives = results.filter(o => o.statut === 'ACTIVE');
            setOffres(actives);
            setIsSearching(true);
            if (actives.length === 0) notifier('info', 'Aucune offre trouvée.');
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') return;
            notifier('erreur', 'Erreur lors de la recherche');
        } finally {
            setLoading(false);
        }
    }, [notifier]);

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
        if (!searchTerm.trim()) {
            resetSearch();
            return;
        }
        const timer = setTimeout(() => handleSearch(searchTerm), 400);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Filtrage combiné avec salaire.montantMin
    const filteredOffresAll = useMemo(() => {
        let result = offres;

        if (filters.modeTravail) {
            result = result.filter(o => o.modeTravail === filters.modeTravail);
        }
        if (filters.typeContrat) {
            result = result.filter(o => o.typeContrat === filters.typeContrat);
        }
        if (filters.competenceId) {
            result = result.filter(o =>
                o.competences.some(c => c.competence.id === filters.competenceId)
            );
        }
        if (filters.niveauEtude) {
            result = result.filter(o => o.niveauEtude === filters.niveauEtude);
        }
        if (filters.niveauExperience) {
            result = result.filter(o => o.niveauExperience === filters.niveauExperience);
        }
        if (filters.secteurId) {
            result = result.filter(o => o.secteur?.id === filters.secteurId);
        }
        if (filters.villeId) {
            result = result.filter(o => o.ville?.id === filters.villeId);
        }
        if (filters.salaryRange) {
            const range = SALARY_RANGES.find(r => r.key === filters.salaryRange);
            if (range) {
                result = result.filter(o => {
                    const salaire = o.salaire?.montantMin ?? 0;
                    return salaire >= range.min && salaire < range.max;
                });
            }
        }

        result = [...result].sort((a, b) => {
            const dateA = new Date(a.dateCreation).getTime();
            const dateB = new Date(b.dateCreation).getTime();
            return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
        });

        return result;
    }, [offres, filters, sortBy]);

    const filteredOffres = useMemo(
        () => filteredOffresAll.slice(0, pageSize),
        [filteredOffresAll, pageSize]
    );

    const resetFilters = () => {
        setFilters(EMPTY_FILTERS);
        resetSearch();
    };

    const goToDetail = (id: string) => navigate(`/offres/${id}`);

    const getDaysRemaining = (dateStr: string | null) => {
        if (!dateStr) return null;
        const diff = new Date(dateStr).getTime() - Date.now();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    const hasActiveFilters = useMemo(() => Object.values(filters).some(v => v !== ''), [filters]);

    const secteurCounts = useMemo(() => {
        const map: Record<string, number> = {};
        offres.forEach(o => {
            if (o.secteur?.id) map[o.secteur.id] = (map[o.secteur.id] || 0) + 1;
        });
        return map;
    }, [offres]);

    const salaryCounts = useMemo(() => {
        const map: Record<string, number> = {};
        SALARY_RANGES.forEach(r => {
            map[r.key] = offres.filter(o => {
                const s = o.salaire?.montantMin ?? 0;
                return s >= r.min && s < r.max;
            }).length;
        });
        return map;
    }, [offres]);

    // Fonction pour obtenir le recruteur d'une offre
    const getRecruteur = (offre: OffreResponse) => {
        return offre.recruteurId ? recruteurs[offre.recruteurId] : null;
    };

    // Fonction pour obtenir l'avatar du recruteur
    const getRecruiterAvatar = (recruteurId: string) => {
        if (recruiterPhotos[recruteurId]) {
            return recruiterPhotos[recruteurId];
        }
        const recruteur = recruteurs[recruteurId];
        const name = recruteur ? `${recruteur.prenom || 'R'} ${recruteur.nom || 'Recruteur'}` : 'Recruteur';
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f59e0b&color=fff&size=64&bold=true&rounded=true`;
    };

    // ✅ Fonction pour obtenir le logo de l'entreprise à partir du recruteurId
    const getEntrepriseLogoByRecruteurId = (recruteurId: string | undefined) => {
        if (!recruteurId) return null;

        // Si on a déjà chargé le logo
        if (entrepriseLogos[recruteurId]) {
            return entrepriseLogos[recruteurId];
        }

        const entrepriseKey = `recruteur_${recruteurId}`;
        const entreprise = entreprises[entrepriseKey];
        if (entreprise && entreprise.logoUrl) {
            return entreprise.logoUrl;
        }

        return null;
    };

    // ✅ Fonction pour obtenir le nom de l'entreprise à partir du recruteurId
    const getEntrepriseNomByRecruteurId = (recruteurId: string | undefined) => {
        if (!recruteurId) return null;

        const entrepriseKey = `recruteur_${recruteurId}`;
        const entreprise = entreprises[entrepriseKey];

        if (entreprise?.nom) {
            return entreprise.nom;
        }

        // Fallback: utiliser le nom de l'entreprise du recruteur
        const recruteur = recruteurs[recruteurId];
        return recruteur?.entrepriseNom || null;
    };

    // Fonction pour formater le salaire
    const formatSalary = (offre: any) => {
        if (!offre.salaire) return '—';
        const min = offre.salaire.montantMin;
        const max = offre.salaire.montantMax;
        const devise = offre.salaire.devise || 'MAD';

        if (min && max && min !== max) {
            return `${min.toLocaleString()} - ${max.toLocaleString()} ${devise}`;
        }
        if (min) {
            return `${min.toLocaleString()} ${devise}`;
        }
        return '—';
    };

    // ✅ Fonction pour aller à la page de détails avec l'ID utilisateur (pour le suivi des vues)
    const goToDetailWithTracking = (offreId: string) => {
        navigate(`/offres/${offreId}`);
    };

    // RENDU - CHARGEMENT
    if (loading && offres.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <FaSpinner className="w-10 h-10 animate-spin text-amber-500" />
                    <p className="text-gray-500 dark:text-gray-400">Chargement des offres...</p>
                </div>
            </div>
        );
    }

    // RENDU - PRINCIPAL
    return (
        <div className="op-scope max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-screen bg-gray-50 dark:bg-gray-900">
            <style>{`
                .op-scope select.op-select-icon,
                .op-scope select.op-select-plain,
                .op-scope input.op-input-icon {
                    box-sizing: border-box !important;
                    appearance: none !important;
                    -webkit-appearance: none !important;
                    -moz-appearance: none !important;
                    margin: 0 !important;
                    font-size: 14px !important;
                    line-height: 1.25rem !important;
                    font-family: inherit !important;
                }
                .op-scope select.op-select-icon {
                    width: 100% !important;
                    height: 44px !important;
                    padding: 0 12px 0 40px !important;
                    border-radius: 12px !important;
                }
                .op-scope select.op-select-plain {
                    height: 38px !important;
                    padding: 0 28px 0 12px !important;
                    border-radius: 8px !important;
                }
                .op-scope input.op-input-icon {
                    width: 100% !important;
                    height: 48px !important;
                    padding: 0 16px 0 48px !important;
                    border-radius: 12px !important;
                }
                .op-scope input.op-checkbox {
                    width: 16px !important;
                    height: 16px !important;
                    min-width: 16px !important;
                    margin: 0 !important;
                    flex: none !important;
                }
            `}</style>

            <div className="flex flex-col lg:flex-row gap-8">

                {/* SIDEBAR - FILTRE AVANCÉ */}
                <aside className="w-full lg:w-80 flex-shrink-0">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 lg:sticky lg:top-6">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <FaSlidersH className="w-4 h-4 text-amber-600" />
                                Advance Filter
                            </h2>
                            {hasActiveFilters && (
                                <button onClick={resetFilters} className="text-sm text-red-600 hover:text-red-700 font-medium">
                                    Reset
                                </button>
                            )}
                        </div>

                        {/* Recherche localisation */}
                        <div className="relative mb-6">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaMapMarkerAlt className="h-4 w-4 text-gray-400" />
                            </div>
                            <select
                                value={filters.villeId}
                                onChange={(e) => setFilters(prev => ({ ...prev, villeId: e.target.value }))}
                                className="op-select-icon w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                disabled={loadingVilles}
                            >
                                <option value="">Toutes les villes</option>
                                {villesList.map(v => (
                                    <option key={v.id} value={v.id}>{v.nom}</option>
                                ))}
                            </select>
                        </div>

                        {/* Section Industry */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Industry</h3>
                            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                                <label className="group" style={{ display: 'block' }}>
                                    <div style={FILTER_ROW_STYLE}>
                                        <input
                                            type="checkbox"
                                            style={{ width: 16, height: 16, margin: 0, flex: 'none' }}
                                            className="op-checkbox rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                            checked={filters.secteurId === ''}
                                            onChange={() => setFilters(prev => ({ ...prev, secteurId: '' }))}
                                        />
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">All</span>
                                        <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                            {offres.length}
                                        </span>
                                    </div>
                                </label>
                                {loadingSecteurs ? (
                                    <p className="text-xs text-gray-400">Chargement...</p>
                                ) : (
                                    secteursList.map((secteur) => (
                                        <label key={secteur.id} className="group" style={{ display: 'block' }}>
                                            <div style={FILTER_ROW_STYLE}>
                                                <input
                                                    type="checkbox"
                                                    style={{ width: 16, height: 16, margin: 0, flex: 'none' }}
                                                    className="op-checkbox rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                                    checked={filters.secteurId === secteur.id}
                                                    onChange={(e) => {
                                                        setFilters(prev => ({
                                                            ...prev,
                                                            secteurId: e.target.checked ? secteur.id : ''
                                                        }))
                                                    }}
                                                />
                                                <span className="text-sm text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white truncate">
                                                    {secteur.nom}
                                                </span>
                                                <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                                    {secteurCounts[secteur.id] || 0}
                                                </span>
                                            </div>
                                        </label>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Section Salary Range */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Salary Range</h3>
                            <div className="space-y-2.5">
                                <label className="group" style={{ display: 'block' }}>
                                    <div style={FILTER_ROW_STYLE}>
                                        <input
                                            type="checkbox"
                                            style={{ width: 16, height: 16, margin: 0, flex: 'none' }}
                                            className="op-checkbox rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                            checked={filters.salaryRange === ''}
                                            onChange={() => setFilters(prev => ({ ...prev, salaryRange: '' }))}
                                        />
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">All</span>
                                        <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                            {offres.length}
                                        </span>
                                    </div>
                                </label>
                                {SALARY_RANGES.map((range) => (
                                    <label key={range.key} className="group" style={{ display: 'block' }}>
                                        <div style={FILTER_ROW_STYLE}>
                                            <input
                                                type="checkbox"
                                                style={{ width: 16, height: 16, margin: 0, flex: 'none' }}
                                                className="op-checkbox rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                                checked={filters.salaryRange === range.key}
                                                onChange={(e) => {
                                                    setFilters(prev => ({
                                                        ...prev,
                                                        salaryRange: e.target.checked ? range.key : ''
                                                    }))
                                                }}
                                            />
                                            <span className="text-sm text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white truncate">
                                                {range.label}
                                            </span>
                                            <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                                {salaryCounts[range.key] || 0}
                                            </span>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Section Niveau d'expérience */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Expérience</h3>
                            <div className="space-y-2.5">
                                {NIVEAU_EXPERIENCE_OPTIONS.map((opt) => (
                                    <label key={opt.value} className="group" style={{ display: 'block' }}>
                                        <div style={{ ...FILTER_ROW_STYLE, gridTemplateColumns: '16px 1fr' }}>
                                            <input
                                                type="checkbox"
                                                style={{ width: 16, height: 16, margin: 0, flex: 'none' }}
                                                className="op-checkbox rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                                checked={filters.niveauExperience === opt.value}
                                                onChange={(e) => {
                                                    setFilters(prev => ({
                                                        ...prev,
                                                        niveauExperience: e.target.checked ? opt.value : ''
                                                    }))
                                                }}
                                            />
                                            <span className="text-sm text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white truncate">
                                                {opt.label}
                                            </span>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Popular Keyword */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Popular Keyword</h3>
                            <div className="flex flex-wrap gap-2">
                                {loadingCompetences ? (
                                    <p className="text-xs text-gray-400">Chargement...</p>
                                ) : (
                                    competencesList.slice(0, 10).map((comp) => {
                                        const active = filters.competenceId === comp.id;
                                        return (
                                            <button
                                                key={comp.id}
                                                type="button"
                                                onClick={() =>
                                                    setFilters(prev => ({
                                                        ...prev,
                                                        competenceId: active ? '' : comp.id
                                                    }))
                                                }
                                                className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                                                    active
                                                        ? 'bg-amber-600 border-amber-600 text-white shadow-sm shadow-amber-600/20'
                                                        : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-amber-300 hover:text-amber-600'
                                                }`}
                                            >
                                                {comp.nom}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* CONTENU PRINCIPAL */}
                <div className="flex-1 min-w-0">

                    {/* Header & Search Info */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                                Showing <span className="text-amber-600">{filteredOffres.length}</span> of {filteredOffresAll.length} jobs
                            </h1>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">Show :</span>
                                <select
                                    value={pageSize}
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                    className="op-select-plain border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                >
                                    <option value={12}>12</option>
                                    <option value={24}>24</option>
                                    <option value={48}>48</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">Sort by :</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
                                    className="op-select-plain border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                >
                                    <option value="newest">Newest Post</option>
                                    <option value="oldest">Oldest Post</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    aria-pressed={viewMode === 'list'}
                                    className={`p-2 rounded-lg transition-colors ${
                                        viewMode === 'list'
                                            ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/20'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    <FaThList className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    aria-pressed={viewMode === 'grid'}
                                    className={`p-2 rounded-lg transition-colors ${
                                        viewMode === 'grid'
                                            ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/20'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    <FaThLarge className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Barre de recherche rapide */}
                    <div className="relative mb-6">
                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by job title, company, or skill..."
                            className="op-input-icon w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent shadow-sm"
                        />
                        {searchTerm && (
                            <button onClick={resetSearch} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                <FaTimes className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* GRILLE DES OFFRES */}
                    {loading && offres.length > 0 ? (
                        <div className="flex items-center justify-center py-12">
                            <FaSpinner className="w-8 h-8 animate-spin text-amber-500" />
                        </div>
                    ) : filteredOffres.length === 0 ? (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
                            <div className="max-w-sm mx-auto">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                    <FaInbox className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No jobs found</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                    {hasActiveFilters ? 'Try adjusting your filters or search terms.' : 'No jobs available at the moment.'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5' : 'flex flex-col gap-4'}>
                            {filteredOffres.map((offre, index) => {
                                const daysRemaining = getDaysRemaining(offre.dateExpiration);
                                const gradient = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
                                const recruteur = getRecruteur(offre);

                                // ✅ Récupérer le logo et le nom de l'entreprise à partir du recruteurId
                                const entrepriseLogo = getEntrepriseLogoByRecruteurId(offre.recruteurId);
                                const entrepriseNom = getEntrepriseNomByRecruteurId(offre.recruteurId) || recruteur?.entrepriseNom || 'Company';

                                return (
                                    <div
                                        key={offre.id}
                                        className={`group relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 transition-all hover:shadow-lg hover:border-amber-200 dark:hover:border-amber-700 cursor-pointer flex flex-col h-full ${
                                            viewMode === 'list' ? 'sm:flex-row sm:items-center sm:gap-6' : ''
                                        }`}
                                    >
                                        {/* ✅ Carte entière cliquable avec tracking des vues */}
                                        <div onClick={() => goToDetailWithTracking(offre.id)} className="flex-1">
                                            {/* En-tête */}
                                            <div className="flex items-start justify-between gap-3 mb-4">
                                                <div className="flex items-start gap-4 min-w-0 flex-1">
                                                    {/* ✅ Logo de l'entreprise ou avatar par défaut */}
                                                    <div className="w-12 h-12 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/20">
                                                        {entrepriseLogo ? (
                                                            <img
                                                                src={entrepriseLogo}
                                                                alt={entrepriseNom || 'Entreprise'}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).src =
                                                                        `https://ui-avatars.com/api/?name=${(entrepriseNom || 'E').charAt(0)}&background=f59e0b&color=fff&size=64&bold=true&rounded=true`;
                                                                }}
                                                            />
                                                        ) : (
                                                            <span className="text-white text-lg font-bold">
                                                                {(entrepriseNom || offre.titre).charAt(0).toUpperCase()}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100 min-w-0">
                                                            <FaBuilding className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                                                            <span className="truncate">{entrepriseNom}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                                            <FaMapMarkerAlt className="w-3 h-3 flex-shrink-0" />
                                                            <span className="truncate">{offre.ville?.nom || 'Remote'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                                    {offre.urgente && (
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-red-50 text-red-600 dark:bg-red-500/20 dark:text-red-400 border border-red-100 dark:border-red-800/30 whitespace-nowrap">
                                                            <FaFire className="w-3 h-3" />
                                                            Urgent
                                                        </span>
                                                    )}
                                                    <FaCheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" title="Offre vérifiée" />
                                                </div>
                                            </div>

                                            {/* Titre */}
                                            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1.5 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                                                {offre.titre}
                                            </h3>

                                            {/* Métadonnées */}
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 mb-4">
                                                <div className="flex items-center gap-1.5">
                                                    <FaClock className="w-3.5 h-3.5" />
                                                    <span>{CONTRAT_LABELS[offre.typeContrat] || offre.typeContrat}</span>
                                                </div>
                                                <span className="text-gray-300 dark:text-gray-600">•</span>
                                                <span>{formatRelativeTime(offre.dateCreation)}</span>
                                            </div>

                                            {/* Description */}
                                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-4 leading-relaxed">
                                                {offre.description || 'Aucune description fournie pour cette offre.'}
                                            </p>

                                            {/* Compétences */}
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {offre.competences && offre.competences.slice(0, 3).map((c, idx) => (
                                                    <span key={idx} className="px-3 py-1 bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-600">
                                                        {c.competence.nom}
                                                    </span>
                                                ))}
                                                {offre.competences && offre.competences.length > 3 && (
                                                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-600">
                                                        +{offre.competences.length - 3}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Footer (Salaire + Apply Now) */}
                                            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between mt-auto">
                                                <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                                                    {formatSalary(offre)}
                                                </div>
                                                <button
                                                    className="px-4 py-1.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-medium rounded-lg hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        goToDetailWithTracking(offre.id);
                                                    }}
                                                >
                                                    Apply Now
                                                </button>
                                            </div>
                                        </div>

                                        {/* ============================================================
                                            BAS DE LA CARTE - RECRUTEUR (CLICABLE VERS PROFIL)
                                            ============================================================ */}
                                        {offre.recruteurId && recruteur && (
                                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                                                <Link
                                                    to={`/admin/users/${offre.recruteurId}`}
                                                    className="flex items-center gap-3 group/recruteur hover:bg-gray-50 dark:hover:bg-gray-700/30 rounded-lg p-2 -m-2 transition-all flex-1"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {/* Photo du recruteur */}
                                                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 flex-shrink-0 ring-2 ring-amber-100 dark:ring-amber-900/30 group-hover/recruteur:ring-4 group-hover/recruteur:ring-amber-200 dark:group-hover/recruteur:ring-amber-700/50 transition-all">
                                                        <img
                                                            src={getRecruiterAvatar(offre.recruteurId)}
                                                            alt={`${recruteur.prenom} ${recruteur.nom}`}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                const name = `${recruteur.prenom || 'R'} ${recruteur.nom || 'Recruteur'}`;
                                                                (e.target as HTMLImageElement).src =
                                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f59e0b&color=fff&size=64&bold=true&rounded=true`;
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                                                                {recruteur.prenom} {recruteur.nom}
                                                            </span>
                                                            <FaExternalLinkAlt className="w-3 h-3 text-amber-500 opacity-0 group-hover/recruteur:opacity-100 transition-opacity flex-shrink-0" />
                                                        </div>
                                                        <p className="text-xs text-gray-400 dark:text-gray-500">
                                                            {recruteur.poste || 'Recruteur'}
                                                            {recruteur.entrepriseNom && (
                                                                <span className="ml-1">· {recruteur.entrepriseNom}</span>
                                                            )}
                                                        </p>
                                                    </div>
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Charger plus */}
                    {filteredOffresAll.length > filteredOffres.length && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={() => setPageSize(prev => prev + 12)}
                                className="px-6 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
                            >
                                Load more jobs
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ============================================================
// UTILITAIRE DE FORMATAGE DE DATE
// ============================================================
function formatRelativeTime(dateStr: string | null): string {
    if (!dateStr) return 'Just now';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
