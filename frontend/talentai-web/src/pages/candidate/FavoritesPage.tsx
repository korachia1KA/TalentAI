// src/pages/candidate/FavoritesPage.tsx
import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { favorisApi, OffreFavoriteResponse } from '@/api/favorisApi';
import { adminApi } from '@/api/adminApi';
import { entrepriseApi } from '@/api/entrepriseApi';
import { fileApi } from '@/api/fileApi';
import { STATUT_LABELS, STATUT_COLORS, MODE_TRAVAIL_OPTIONS } from '@/constants/offre';
import {
    FaBriefcase,
    FaMapMarkerAlt,
    FaBuilding,
    FaClock,
    FaFire,
    FaCheckCircle,
    FaHeart,
    FaSpinner,
    FaInbox,
    FaExternalLinkAlt,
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

export default function FavoritesPage() {
    const { userId, isAuthenticated } = useAuth();
    const { notifier } = useToast();
    const navigate = useNavigate();

    const [favorites, setFavorites] = useState<OffreFavoriteResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [removing, setRemoving] = useState<string | null>(null); // offreId en cours de suppression

    // ============================================================
    // ÉTATS POUR LES RECRUTEURS
    // ============================================================
    const [recruteurs, setRecruteurs] = useState<Record<string, RecruteurInfo>>({});
    const [loadingRecruteurs, setLoadingRecruteurs] = useState<Record<string, boolean>>({});
    const [recruiterPhotos, setRecruiterPhotos] = useState<Record<string, string>>({});

    // ============================================================
    // ÉTATS POUR LES LOGOS D'ENTREPRISE
    // ============================================================
    const [entreprises, setEntreprises] = useState<Record<string, EntrepriseInfo>>({});
    const [entrepriseLogos, setEntrepriseLogos] = useState<Record<string, string>>({});
    const [loadedEntrepriseIds, setLoadedEntrepriseIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (!isAuthenticated || !userId) {
            navigate('/connexion');
            return;
        }
        loadFavorites();
    }, [isAuthenticated, userId]);

    const loadFavorites = async () => {
        if (!userId) return;
        setLoading(true);
        try {
            const data = await favorisApi.getFavorites(userId);
            setFavorites(data);
        } catch (error) {
            notifier('erreur', 'Erreur lors du chargement des favoris');
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // CHARGEMENT DES RECRUTEURS À PARTIR DES recruteurId
    // ============================================================
    useEffect(() => {
        const loadAllRecruteurs = async () => {
            const recruteurIds = [
                ...new Set(
                    favorites
                        .map(f => f.offre.recruteurId)
                        .filter((id): id is string => Boolean(id))
                ),
            ];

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
                            },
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

        if (favorites.length > 0) {
            loadAllRecruteurs();
        }
    }, [favorites, recruteurs, loadingRecruteurs]);

    // ============================================================
    // CHARGEMENT DES ENTREPRISES AVEC LEURS LOGOS
    // ============================================================
    useEffect(() => {
        const loadAllEntreprises = async () => {
            const recruteurIds = [
                ...new Set(
                    favorites
                        .map(f => f.offre.recruteurId)
                        .filter((id): id is string => Boolean(id))
                ),
            ];

            for (const recruteurId of recruteurIds) {
                if (loadedEntrepriseIds.has(recruteurId)) {
                    continue;
                }

                try {
                    setLoadedEntrepriseIds(prev => new Set(prev).add(recruteurId));

                    const entrepriseData = await entrepriseApi.getByRecruteurId(recruteurId);

                    let logoUrl: string | null = null;
                    if (entrepriseData.logoUrl) {
                        try {
                            logoUrl = await fileApi.getFileHttpfUrl(entrepriseData.logoUrl);
                            setEntrepriseLogos(prev => ({
                                ...prev,
                                [recruteurId]: logoUrl as string,
                            }));
                        } catch (error) {
                            console.error('Erreur chargement logo entreprise:', error);
                        }
                    }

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
                        },
                    }));
                } catch (error) {
                    console.error(`Erreur chargement entreprise pour recruteur ${recruteurId}:`, error);
                    setLoadedEntrepriseIds(prev => new Set(prev).add(recruteurId));
                }
            }
        };

        if (favorites.length > 0) {
            loadAllEntreprises();
        }
    }, [favorites]);

    const handleRemove = async (offreId: string) => {
        if (!userId) return;
        if (!confirm('Voulez-vous retirer cette offre de vos favoris ?')) return;
        setRemoving(offreId);
        try {
            await favorisApi.removeFavorite(userId, offreId);
            // Mettre à jour la liste localement
            setFavorites(prev => prev.filter(f => f.offre.id !== offreId));
            notifier('succes', 'Offre retirée des favoris.');
        } catch (error) {
            notifier('erreur', 'Erreur lors du retrait des favoris');
        } finally {
            setRemoving(null);
        }
    };

    const goToDetail = (offreId: string) => navigate(`/offres/${offreId}`);

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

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

    const formatRelativeTime = (dateStr: string | null): string => {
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
    };

    // ✅ Fonction pour obtenir le recruteur d'une offre
    const getRecruteur = (recruteurId: string | undefined) => {
        return recruteurId ? recruteurs[recruteurId] : null;
    };

    // ✅ Fonction pour obtenir l'avatar du recruteur
    const getRecruiterAvatar = (recruteurId: string) => {
        if (recruiterPhotos[recruteurId]) {
            return recruiterPhotos[recruteurId];
        }
        const recruteur = recruteurs[recruteurId];
        const name = recruteur
            ? `${recruteur.prenom || 'R'} ${recruteur.nom || 'Recruteur'}`
            : 'Recruteur';
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f59e0b&color=fff&size=64&bold=true&rounded=true`;
    };

    // ✅ Fonction pour obtenir le logo de l'entreprise à partir du recruteurId
    const getEntrepriseLogoByRecruteurId = (recruteurId: string | undefined) => {
        if (!recruteurId) return null;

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

        const recruteur = recruteurs[recruteurId];
        return recruteur?.entrepriseNom || null;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <FaSpinner className="w-10 h-10 animate-spin text-amber-500" />
                    <p className="text-gray-500 dark:text-gray-400">Chargement de vos favoris...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="op-scope max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="mb-6">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                    Mes offres favorites
                </h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Retrouvez toutes les offres que vous avez mises en favori.
                </p>
            </div>

            {favorites.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
                    <div className="max-w-sm mx-auto">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                            <FaInbox className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun favori pour le moment
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                            Vous n'avez pas encore d'offres favorites.
                        </p>
                        <button
                            onClick={() => navigate('/offres')}
                            className="mt-2 px-4 py-2 text-sm text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors"
                        >
                            Découvrir des offres
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {favorites.map((fav, index) => {
                        const offre = fav.offre;
                        const gradient = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
                        const recruteur = getRecruteur(offre.recruteurId);

                        // ✅ Récupérer le logo et le nom de l'entreprise
                        const entrepriseLogo = getEntrepriseLogoByRecruteurId(offre.recruteurId);
                        const entrepriseNom =
                            getEntrepriseNomByRecruteurId(offre.recruteurId) ||
                            recruteur?.entrepriseNom ||
                            'Company';

                        return (
                            <div
                                key={offre.id}
                                className="group relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 transition-all hover:shadow-lg hover:border-amber-200 dark:hover:border-amber-700 cursor-pointer flex flex-col h-full"
                            >
                                <div onClick={() => goToDetail(offre.id)} className="flex-1">
                                    {/* En-tête */}
                                    <div className="flex items-start justify-between gap-3 mb-4">
                                        <div className="flex items-start gap-4 min-w-0 flex-1">
                                            {/* ✅ Logo de l'entreprise ou avatar par défaut */}
                                            <div className={`w-12 h-12 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br ${gradient} flex items-center justify-center shadow-md shadow-amber-500/20`}>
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
                                        <span>{formatRelativeTime(fav.dateAjout)}</span>
                                    </div>

                                    {/* Mode de travail + date d'ajout */}
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 mb-4">
                                        <div className="flex items-center gap-1.5">
                                            <FaBriefcase className="w-3.5 h-3.5" />
                                            <span>
                                                {MODE_TRAVAIL_OPTIONS.find(o => o.value === offre.modeTravail)?.label || offre.modeTravail}
                                            </span>
                                        </div>
                                        <span className="text-gray-300 dark:text-gray-600">•</span>
                                        <span>Ajouté le {new Date(fav.dateAjout).toLocaleDateString('fr-FR')}</span>
                                    </div>

                                    {/* Statut + expiration */}
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border ${STATUT_COLORS[offre.statut] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                                            {STATUT_LABELS[offre.statut] || offre.statut}
                                        </span>
                                        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-600">
                                            Expire le {formatDate(offre.dateExpiration)}
                                        </span>
                                    </div>

                                    {/* Footer (Salaire + Voir l'offre) */}
                                    <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between mt-auto">
                                        <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                                            {formatSalary(offre)}
                                        </div>
                                        <button
                                            className="px-4 py-1.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-medium rounded-lg hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                goToDetail(offre.id);
                                            }}
                                        >
                                            Voir l'offre
                                        </button>
                                    </div>
                                </div>

                                {/* ============================================================
                                    BAS DE LA CARTE - RECRUTEUR (CLICABLE VERS PROFIL)
                                    ============================================================ */}
                                {offre.recruteurId && recruteur && (
                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between gap-3">
                                        <Link
                                            to={`/admin/users/${offre.recruteurId}`}
                                            className="flex items-center gap-3 group/recruteur hover:bg-gray-50 dark:hover:bg-gray-700/30 rounded-lg p-2 -m-2 transition-all flex-1 min-w-0"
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
                                                <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                                                    {recruteur.poste || 'Recruteur'}
                                                    {recruteur.entrepriseNom && (
                                                        <span className="ml-1">· {recruteur.entrepriseNom}</span>
                                                    )}
                                                </p>
                                            </div>
                                        </Link>

                                        {/* Bouton Retirer */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemove(offre.id);
                                            }}
                                            disabled={removing === offre.id}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 border border-red-200 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 transition-colors shrink-0"
                                        >
                                            <FaHeart className="w-3 h-3" />
                                            {removing === offre.id ? 'Retrait...' : 'Retirer'}
                                        </button>
                                    </div>
                                )}

                                {/* Si pas de recruteur, on affiche quand même le bouton Retirer */}
                                {(!offre.recruteurId || !recruteur) && (
                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemove(offre.id);
                                            }}
                                            disabled={removing === offre.id}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 border border-red-200 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 transition-colors"
                                        >
                                            <FaHeart className="w-3 h-3" />
                                            {removing === offre.id ? 'Retrait...' : 'Retirer'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
