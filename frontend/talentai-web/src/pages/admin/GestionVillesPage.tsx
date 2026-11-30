// src/pages/admin/GestionVillesPage.tsx
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { villeApi } from '@/api/villeApi';
import { useToast } from '@/context/ToastContext';
import { useAuth, useHasRole } from '@/context/AuthContext';
import { Navigate } from 'react-router-dom';
import Select from 'react-select';
// ✅ Package local — 150 000+ villes, 250 pays, AUCUNE API
import { Country, City } from 'country-state-city';

// ==========================================================
// ICÔNES SVG (Lucide-style)
// ==========================================================
const IconBuilding = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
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

const IconAlert = ({ className = 'w-6 h-6' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
);

const IconMapPin = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
);

const IconGlobe = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

interface Ville {
    id: string;
    nom: string;
    pays: string;
    actif: boolean;
    validee: boolean;
}

interface CountryOption {
    value: string;
    label: string;
    code: string;
}

interface CityOption {
    value: string;
    label: string;
}

export default function GestionVillesPage() {
    const { notifier } = useToast();
    const { isAuthenticated } = useAuth();
    const isAdmin = useHasRole('ADMINISTRATEUR');

    const [villes, setVilles] = useState<Ville[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [loading, setLoading] = useState(true);
    const [statutFilter, setStatutFilter] = useState<'tous' | 'validee' | 'enAttente'>('tous');

    const [showModal, setShowModal] = useState(false);
    const [editingVille, setEditingVille] = useState<Ville | null>(null);
    const [formData, setFormData] = useState({ nom: '', pays: '', actif: true });

    const [countries, setCountries] = useState<CountryOption[]>([]);
    const [cities, setCities] = useState<CityOption[]>([]);
    const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
    const [selectedCity, setSelectedCity] = useState<CityOption | null>(null);
    const [loadingCities, setLoadingCities] = useState(false);

    const [manualCountry, setManualCountry] = useState('');
    const [manualCity, setManualCity] = useState('');
    const [useManualInput, setUseManualInput] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState<Ville | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const abortControllerRef = useRef<AbortController | null>(null);

    if (!isAuthenticated || !isAdmin) {
        return <Navigate to="/connexion" replace />;
    }

    // ==========================================================
    // 1) CHARGEMENT DES PAYS
    // ==========================================================
    useEffect(() => {
        const rawCountries = Country.getAllCountries();
        const list: CountryOption[] = rawCountries
            .map(c => ({
                value: c.isoCode,
                label: c.name,
                code: c.isoCode,
            }))
            .sort((a, b) => a.label.localeCompare(b.label, 'fr'));

        setCountries(list);
        console.log('✅ ' + list.length + ' pays chargés en local');
    }, []);

    // ==========================================================
    // 2) CHARGEMENT DES VILLES
    // ==========================================================
    const loadCities = useCallback((countryCode: string) => {
        setLoadingCities(true);
        setCities([]);
        setSelectedCity(null);
        setManualCity('');

        setTimeout(() => {
            try {
                const rawCities = City.getCitiesOfCountry(countryCode) || [];
                console.log('🌍 ' + rawCities.length + ' villes trouvées pour ' + countryCode);

                if (rawCities.length === 0) {
                    setCities([]);
                    notifier('info', 'Aucune ville disponible pour ce pays');
                    setLoadingCities(false);
                    return;
                }

                const uniqueNames = [...new Set(rawCities.map(c => c.name))];
                const list: CityOption[] = uniqueNames
                    .map(name => ({ value: name, label: name }))
                    .sort((a, b) => a.label.localeCompare(b.label, 'fr'));

                setCities(list);
                notifier('succes', list.length + ' villes chargées');
            } catch (e) {
                console.error('❌ Erreur villes:', e);
                notifier('erreur', 'Impossible de charger les villes');
                setCities([]);
            } finally {
                setLoadingCities(false);
            }
        }, 100);
    }, [notifier]);

    // ==========================================================
    // 3) CHARGEMENT DES VILLES (BDD)
    // ==========================================================
    const loadVilles = useCallback(async () => {
        setLoading(true);
        try {
            const [validees, enAttente] = await Promise.all([
                villeApi.getAllValidees(),
                villeApi.getEnAttente(),
            ]);
            setVilles([...validees, ...enAttente]);
            setIsSearching(false);
        } catch {
            notifier('erreur', 'Erreur lors du chargement des villes');
        } finally {
            setLoading(false);
        }
    }, [notifier]);

    useEffect(() => {
        loadVilles();
    }, [loadVilles]);

    // ==========================================================
    // RECHERCHE
    // ==========================================================
    const handleSearch = useCallback(async (term: string) => {
        if (!term.trim()) return resetSearch();
        abortControllerRef.current?.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        try {
            const results = await villeApi.search(term, { signal: controller.signal });
            setVilles(results);
            setIsSearching(true);
            if (results.length === 0) notifier('info', 'Aucune ville trouvée.');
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
        loadVilles();
    }, [loadVilles]);

    useEffect(() => {
        if (!searchTerm.trim()) { resetSearch(); return; }
        const t = setTimeout(() => handleSearch(searchTerm), 400);
        return () => clearTimeout(t);
    }, [searchTerm, handleSearch, resetSearch]);

    // ==========================================================
    // STATS
    // ==========================================================
    const stats = useMemo(() => ({
        total: villes.length,
        validees: villes.filter(v => v.validee).length,
        actives: villes.filter(v => v.actif).length,
        enAttente: villes.filter(v => !v.validee).length,
    }), [villes]);

    const filteredVilles = useMemo(() => {
        if (statutFilter === 'validee') return villes.filter(v => v.validee);
        if (statutFilter === 'enAttente') return villes.filter(v => !v.validee);
        return villes;
    }, [villes, statutFilter]);

    // ==========================================================
    // ACTIONS
    // ==========================================================
    const handleValider = async (id: string) => {
        try {
            await villeApi.valider(id);
            notifier('succes', 'Ville validée avec succès');
            await loadVilles();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
        } catch {
            notifier('erreur', 'Échec de la validation');
        }
    };

    const confirmSupprimer = async () => {
        if (!deleteTarget) return;
        try {
            await villeApi.delete(deleteTarget.id);
            notifier('succes', 'Ville supprimée');
            setDeleteTarget(null);
            await loadVilles();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
        } catch {
            notifier('erreur', 'Échec de la suppression');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const cityName = useManualInput ? (manualCity || formData.nom) : (selectedCity?.label || formData.nom);
        const countryName = useManualInput
            ? (manualCountry || formData.pays || selectedCountry?.label || '')
            : (selectedCountry?.label || formData.pays);

        if (!cityName || !countryName) {
            notifier('erreur', 'Veuillez renseigner la ville et le pays');
            return;
        }
        const fullName = cityName + ', ' + countryName;

        setSubmitting(true);
        try {
            if (editingVille) {
                await villeApi.update(editingVille.id, { ...formData, nom: fullName, pays: countryName });
                notifier('succes', 'Ville modifiée');
            } else {
                await villeApi.create({ ...formData, nom: fullName, pays: countryName });
                notifier('succes', 'Ville créée');
            }
            closeModal();
            await loadVilles();
            if (isSearching && searchTerm.trim()) await handleSearch(searchTerm);
        } catch {
            notifier('erreur', "Erreur lors de l'enregistrement");
        } finally {
            setSubmitting(false);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingVille(null);
        setFormData({ nom: '', pays: '', actif: true });
        setSelectedCountry(null);
        setSelectedCity(null);
        setCities([]);
        setManualCountry('');
        setManualCity('');
        setUseManualInput(false);
    };

    const openEditModal = (ville: Ville) => {
        setEditingVille(ville);
        const [cityName = '', countryName = ville.pays] = ville.nom.split(', ');
        setFormData({ nom: ville.nom, pays: ville.pays, actif: ville.actif });
        setManualCity(cityName);
        setManualCountry(countryName);

        const country = countries.find(c => c.label === countryName);
        if (country) {
            setSelectedCountry(country);
            const rawCities = City.getCitiesOfCountry(country.code) || [];
            const uniqueNames = [...new Set(rawCities.map(c => c.name))];
            const list: CityOption[] = uniqueNames
                .map(name => ({ value: name, label: name }))
                .sort((a, b) => a.label.localeCompare(b.label, 'fr'));
            setCities(list);
            const found = list.find(c => c.label === cityName);
            if (found) setSelectedCity(found);
            else setUseManualInput(true);
        } else {
            setUseManualInput(true);
        }
        setShowModal(true);
    };

    const openCreateModal = () => {
        closeModal();
        setShowModal(true);
    };

    // ==========================================================
    // STYLES REACT-SELECT (flat, sans gradient)
    // ==========================================================
    const selectStyles = {
        control: (p: any, s: any) => ({
            ...p,
            minHeight: 44,
            borderWidth: '1px',
            borderColor: s.isFocused ? '#4f46e5' : '#e5e7eb',
            borderRadius: 10,
            padding: '2px 8px',
            backgroundColor: 'white',
            boxShadow: s.isFocused ? '0 0 0 3px rgba(79,70,229,0.1)' : 'none',
            transition: 'all 0.15s ease',
            '&:hover': { borderColor: s.isFocused ? '#4f46e5' : '#d1d5db' },
        }),
        menu: (p: any) => ({
            ...p,
            borderRadius: 10,
            boxShadow: '0 10px 30px -10px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)',
            overflow: 'hidden',
            marginTop: 4,
            zIndex: 100,
        }),
        menuList: (p: any) => ({ ...p, padding: 4, maxHeight: 280 }),
        option: (p: any, s: any) => ({
            ...p,
            borderRadius: 6,
            padding: '9px 12px',
            fontSize: 14,
            backgroundColor: s.isSelected ? '#4f46e5' : s.isFocused ? '#f5f3ff' : 'transparent',
            color: s.isSelected ? 'white' : '#111827',
            cursor: 'pointer',
        }),
        input: (p: any) => ({ ...p, color: '#111827', fontSize: 14 }),
        singleValue: (p: any) => ({ ...p, color: '#111827', fontSize: 14, fontWeight: 500 }),
        placeholder: (p: any) => ({ ...p, color: '#9ca3af', fontSize: 14 }),
        indicatorSeparator: () => ({ display: 'none' }),
        dropdownIndicator: (p: any) => ({ ...p, color: '#9ca3af', '&:hover': { color: '#4f46e5' } }),
        clearIndicator: (p: any) => ({ ...p, color: '#9ca3af', '&:hover': { color: '#ef4444' } }),
    };

    const statCards = [
        { label: 'Total villes', value: stats.total, icon: IconBuilding, color: 'bg-indigo-500', text: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Validées', value: stats.validees, icon: IconCheckCircle, color: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Actives', value: stats.actives, icon: IconBolt, color: 'bg-sky-500', text: 'text-sky-600', bg: 'bg-sky-50' },
        { label: 'En attente', value: stats.enAttente, icon: IconClock, color: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    // ==========================================================
    // RENDU
    // ==========================================================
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
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Administration</span>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Gestion des villes
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Validez, modifiez et gérez vos villes en temps réel.
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
                    >
                        <IconPlus />
                        Ajouter une ville
                    </button>
                </div>

                {/* Stats */}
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

                {/* Card principale */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Liste des villes</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {filteredVilles.length} résultat{filteredVilles.length > 1 ? 's' : ''}
                        </p>
                    </div>

                    <div className="p-4 sm:p-6 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                                {([
                                    { key: 'tous', label: 'Tous' },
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

                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                    <IconSearch />
                                </div>
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Rechercher une ville..."
                                    className="pl-9 pr-9 py-2 text-sm w-72 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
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
                        ) : filteredVilles.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                                    <IconMapPin className="w-8 h-8" />
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Aucune ville</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Ajustez vos filtres ou ajoutez une ville.</p>
                                </div>
                                <button
                                    onClick={openCreateModal}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                >
                                    <IconPlus />
                                    Ajouter une ville
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto -mx-4 sm:mx-0">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-100 dark:border-gray-800">
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Ville</th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Pays</th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Statut</th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Actif</th>
                                            <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {filteredVilles.map((ville) => {
                                            const [cityName = ville.nom, countryName = ville.pays] = ville.nom.split(', ');
                                            return (
                                                <tr key={ville.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-lg bg-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                                {cityName.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span className="font-medium text-gray-900 dark:text-white">{cityName}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400">{countryName}</td>
                                                    <td className="px-4 py-3.5">
                                                        {ville.validee ? (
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
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                                                            ville.actif
                                                                ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-400 border-sky-100 dark:border-sky-900'
                                                                : 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                                                        }`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${ville.actif ? 'bg-sky-500' : 'bg-gray-400'}`} />
                                                            {ville.actif ? 'Actif' : 'Inactif'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {!ville.validee && (
                                                                <button
                                                                    onClick={() => handleValider(ville.id)}
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white rounded-md bg-emerald-600 hover:bg-emerald-700 transition-colors"
                                                                >
                                                                    <IconCheck className="w-3 h-3" />
                                                                    Valider
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => openEditModal(ville)}
                                                                className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-colors"
                                                                title="Modifier"
                                                            >
                                                                <IconEdit />
                                                            </button>
                                                            <button
                                                                onClick={() => setDeleteTarget(ville)}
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

            {/* ============ Modal Ajout / Édition ============ */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-800 max-h-[90vh] overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                                    <IconMapPin className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        {editingVille ? 'Modifier la ville' : 'Ajouter une ville'}
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {editingVille ? 'Mettez à jour les informations' : 'Renseignez les informations ci-dessous'}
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
                            {/* PAYS */}
                            <div>
                                <label className="flex items-center justify-between text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                                    <span>Pays <span className="text-red-500">*</span></span>
                                    <button
                                        type="button"
                                        onClick={() => setUseManualInput(!useManualInput)}
                                        className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 normal-case tracking-normal"
                                    >
                                        {useManualInput ? 'Utiliser la recherche' : 'Saisie manuelle'}
                                    </button>
                                </label>
                                {!useManualInput ? (
                                    <Select
                                        styles={selectStyles}
                                        options={countries}
                                        value={selectedCountry}
                                        onChange={(option) => {
                                            setSelectedCountry(option);
                                            setSelectedCity(null);
                                            setCities([]);
                                            setManualCountry('');
                                            if (option?.code) {
                                                loadCities(option.code);
                                            }
                                        }}
                                        placeholder="Rechercher un pays..."
                                        isClearable
                                        isSearchable
                                        noOptionsMessage={() => 'Aucun pays trouvé'}
                                    />
                                ) : (
                                    <input
                                        type="text"
                                        value={manualCountry}
                                        onChange={(e) => setManualCountry(e.target.value)}
                                        placeholder="Nom du pays..."
                                        className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                                        required
                                    />
                                )}
                            </div>

                            {/* VILLE */}
                            <div>
                                <label className="flex items-center justify-between text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                                    <span>Ville <span className="text-red-500">*</span></span>
                                    {selectedCountry && cities.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setUseManualInput(!useManualInput)}
                                            className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 normal-case tracking-normal"
                                        >
                                            {useManualInput ? 'Utiliser la recherche' : 'Saisie manuelle'}
                                        </button>
                                    )}
                                </label>
                                {!useManualInput && selectedCountry ? (
                                    <Select
                                        styles={selectStyles}
                                        options={cities}
                                        value={selectedCity}
                                        onChange={setSelectedCity}
                                        placeholder={
                                            loadingCities
                                                ? 'Chargement des villes...'
                                                : cities.length === 0
                                                    ? 'Aucune ville disponible'
                                                    : 'Choisir parmi ' + cities.length + ' villes...'
                                        }
                                        isLoading={loadingCities}
                                        isDisabled={loadingCities || cities.length === 0}
                                        isClearable
                                        isSearchable
                                        noOptionsMessage={() =>
                                            loadingCities ? 'Chargement...' : 'Aucune ville trouvée'
                                        }
                                    />
                                ) : (
                                    <input
                                        type="text"
                                        value={manualCity}
                                        onChange={(e) => setManualCity(e.target.value)}
                                        placeholder={selectedCountry || manualCountry ? 'Nom de la ville...' : "Sélectionnez d'abord un pays"}
                                        className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors disabled:opacity-60"
                                        required
                                        disabled={!selectedCountry && !manualCountry}
                                    />
                                )}
                                {!selectedCountry && !manualCountry && (
                                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                                        </svg>
                                        Veuillez d'abord sélectionner un pays
                                    </p>
                                )}
                            </div>

                            {/* ACTIF */}
                            <label className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${formData.actif ? 'bg-sky-100 dark:bg-sky-950' : 'bg-gray-200 dark:bg-gray-700'}`}>
                                        <div className={formData.actif ? 'text-sky-600 dark:text-sky-400' : 'text-gray-500'}>
                                            <IconBolt className="w-4 h-4" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Ville active</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Visible dans les recherches</p>
                                    </div>
                                </div>
                                <div className={`relative w-11 h-6 rounded-full transition-colors ${formData.actif ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                    <input
                                        type="checkbox"
                                        checked={formData.actif}
                                        onChange={(e) => setFormData({ ...formData, actif: e.target.checked })}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${formData.actif ? 'translate-x-5' : ''}`} />
                                </div>
                            </label>

                            {/* ACTIONS */}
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
                                    disabled={submitting || (!selectedCountry && !manualCountry) || (!selectedCity && !manualCity)}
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
                                            <IconCheck />
                                            {editingVille ? 'Enregistrer' : 'Créer la ville'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ============ Modal Suppression ============ */}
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
                                        Supprimer cette ville ?
                                    </h3>
                                    <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                        La ville <strong className="text-gray-900 dark:text-white">« {deleteTarget.nom} »</strong> sera définitivement supprimée. Cette action est irréversible.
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