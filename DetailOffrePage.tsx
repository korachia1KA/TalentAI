// src/pages/candidate/DetailOffrePage.tsx
import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { offreApi, OffreResponse } from '@/api/offreApi';
import { favorisApi } from '@/api/favorisApi';
import { candidatureApi } from '@/api/candidatureApi';
import { adminApi } from '@/api/adminApi';
import { entrepriseApi } from '@/api/entrepriseApi';
import { fileApi } from '@/api/fileApi';
import { STATUT_LABELS, STATUT_COLORS } from '@/constants/offre';
import {
  FaArrowLeft,
  FaRegHeart,
  FaPaperPlane,
  FaBuilding,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaClock,
  FaEye,
  FaUsers,
  FaTag,
  FaBriefcase,
  FaGraduationCap,
  FaLaptop,
  FaMoneyBillWave,
  FaStar,
  FaRegStar,
  FaExternalLinkAlt,
  FaSpinner,
  FaExclamationTriangle,
  FaCheckCircle,
  FaInfoCircle,
  FaFire,
  FaEnvelope,
  FaUserTie,
  FaShieldAlt,
} from 'react-icons/fa';

const MODE_LABELS: Record<string, string> = {
    SUR_SITE: 'Présentiel',
    HYBRIDE: 'Hybride',
    DISTANCIEL: 'Télétravail',
};

const CONTRAT_LABELS: Record<string, string> = {
    CDI: 'CDI',
    CDD: 'CDD',
    STAGE: 'Stage',
    ALTERNANCE: 'Alternance',
    FREELANCE: 'Freelance',
};

const EXPERIENCE_LABELS: Record<string, string> = {
    DEBUTANT: 'Débutant',
    JUNIOR: 'Junior',
    CONFIRME: 'Confirmé',
    SENIOR: 'Senior',
    EXPERT: 'Expert',
};

const ETUDE_LABELS: Record<string, string> = {
    BAC: 'Bac',
    BAC_PLUS_2: 'Bac+2',
    LICENCE: 'Licence',
    MASTER: 'Master',
    DOCTORAT: 'Doctorat',
};

const PERIODICITE_LABELS: Record<string, string> = {
    MENSUEL: 'Mensuel',
    ANNUEL: 'Annuel',
    HORAIRE: 'Horaire',
    JOURNALIER: 'Journalier',
};

interface RecruteurInfo {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    photoProfilFileId: string | null;
    poste: string | null;
    entrepriseNom: string | null;
}

interface EntrepriseInfo {
    id: string;
    nom: string;
    logoFileId: string | null;
    logoUrl: string | null;
    secteurActivite?: string;
    description?: string;
    siteWeb?: string;
}

export default function DetailOffrePage() {
    const { id } = useParams<{ id: string }>();
    const { isAuthenticated, userId, role } = useAuth();
    const { notifier } = useToast();
    const navigate = useNavigate();

    const hasLoaded = useRef(false);
    const [offre, setOffre] = useState<OffreResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);

    // ============================================================
    // ÉTATS RECRUTEUR + ENTREPRISE
    // ============================================================
    const [recruteur, setRecruteur] = useState<RecruteurInfo | null>(null);
    const [recruteurPhotoUrl, setRecruteurPhotoUrl] = useState<string | null>(null);
    const [loadingRecruteur, setLoadingRecruteur] = useState(false);

    const [entreprise, setEntreprise] = useState<EntrepriseInfo | null>(null);
    const [entrepriseLogoUrl, setEntrepriseLogoUrl] = useState<string | null>(null);
    const [loadingEntreprise, setLoadingEntreprise] = useState(false);

    // ============================================================
    // ✅ NOMBRE DE CANDIDATURES
    // ============================================================
    const [nombreCandidatures, setNombreCandidatures] = useState<number>(0);

    // Vérifier si l'offre est déjà en favori
    useEffect(() => {
        if (isAuthenticated && id && userId) {
            favorisApi.isFavorite(userId, id)
                .then(setIsFavorite)
                .catch(() => setIsFavorite(false));
        }
    }, [isAuthenticated, id, userId]);

    // Chargement de l'offre
    useEffect(() => {
        const load = async () => {
            if (!id) return;

            if (hasLoaded.current) return;
            hasLoaded.current = true;

            try {
                setLoading(true);
                const utilisateurId = isAuthenticated && userId ? userId : undefined;
                const data = await offreApi.getById(id, utilisateurId, role || undefined);
                setOffre(data);
                setError(false);
            } catch (err) {
                console.error('Erreur chargement offre:', err);
                setError(true);
                notifier('erreur', 'Erreur lors du chargement de l\'offre');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, isAuthenticated, userId, role, notifier]);

    // ============================================================
    // CHARGEMENT DU RECRUTEUR
    // ============================================================
    useEffect(() => {
        const loadRecruteur = async () => {
            if (!offre?.recruteurId) return;
            try {
                setLoadingRecruteur(true);
                const user = await adminApi.getUserById(offre.recruteurId);

                setRecruteur({
                    id: user.id,
                    nom: user.nom || 'Recruteur',
                    prenom: user.prenom || '',
                    email: user.email || '',
                    photoProfilFileId: user.photoProfilFileId || null,
                    poste: user.poste || null,
                    entrepriseNom: user.entrepriseNom || null,
                });

                if (user.photoProfilFileId) {
                    try {
                        const url = await fileApi.getFileHttpUrl(user.photoProfilFileId);
                        setRecruteurPhotoUrl(url);
                    } catch {
                        setRecruteurPhotoUrl(null);
                    }
                }
            } catch (err) {
                console.error('Erreur chargement recruteur:', err);
            } finally {
                setLoadingRecruteur(false);
            }
        };
        loadRecruteur();
    }, [offre?.recruteurId]);

    // ============================================================
    // CHARGEMENT DE L'ENTREPRISE
    // ============================================================
    useEffect(() => {
        const loadEntreprise = async () => {
            if (!offre?.recruteurId) return;
            try {
                setLoadingEntreprise(true);
                const data = await entrepriseApi.getByRecruteurId(offre.recruteurId);

                let logoUrl: string | null = null;
                if (data.logoUrl) {
                    try {
                        logoUrl = await fileApi.getFileHttpfUrl(data.logoUrl);
                        setEntrepriseLogoUrl(logoUrl);
                    } catch (err) {
                        console.error('Erreur chargement logo entreprise:', err);
                    }
                }

                setEntreprise({
                    id: data.id || offre.recruteurId,
                    nom: data.nom || offre.entrepriseNom || 'Entreprise',
                    logoFileId: data.logoFileId || null,
                    logoUrl: logoUrl,
                    secteurActivite: data.secteurActivite,
                    description: data.description,
                    siteWeb: data.siteWeb,
                });
            } catch (err) {
                console.error('Erreur chargement entreprise:', err);
            } finally {
                setLoadingEntreprise(false);
            }
        };
        loadEntreprise();
    }, [offre?.recruteurId]);

    // ============================================================
    // ✅ CHARGEMENT DU NOMBRE DE CANDIDATURES
    // ============================================================
    useEffect(() => {
        const loadCount = async () => {
            if (!offre?.id) return;
            try {
                const liste = await candidatureApi.listerParOffre(offre.id);
                setNombreCandidatures(liste.length);
            } catch (err) {
                console.error('Erreur chargement nombre candidatures:', err);
                setNombreCandidatures(0);
            }
        };
        loadCount();
    }, [offre?.id]);

    const goToPostuler = () => {
        if (!isAuthenticated) {
            notifier('info', 'Veuillez vous connecter pour postuler.');
            navigate('/connexion', { state: { from: `/offres/${id}` } });
            return;
        }
        navigate(`/postuler/${id}`);
    };

    const toggleFavorite = async () => {
        if (!isAuthenticated || !userId) {
            notifier('info', 'Veuillez vous connecter pour gérer vos favoris.');
            navigate('/connexion', { state: { from: `/offres/${id}` } });
            return;
        }
        setFavoriteLoading(true);
        try {
            if (isFavorite) {
                await favorisApi.removeFavorite(userId, id!);
                setIsFavorite(false);
                notifier('succes', 'Offre retirée des favoris.');
            } else {
                await favorisApi.addFavorite(userId, id!);
                setIsFavorite(true);
                notifier('succes', 'Offre ajoutée aux favoris.');
            }
        } catch (error) {
            console.error('Erreur favoris:', error);
            notifier('erreur', 'Erreur lors de la modification des favoris.');
        } finally {
            setFavoriteLoading(false);
        }
    };

    // ============================================================
    // RENDU - CHARGEMENT
    // ============================================================
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <FaSpinner className="w-10 h-10 animate-spin text-amber-500" />
                <p className="text-gray-500 dark:text-gray-400">Chargement de l'offre...</p>
            </div>
        );
    }

    // ============================================================
    // RENDU - ERREUR
    // ============================================================
    if (error || !offre) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
                <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                    <FaExclamationTriangle className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Offre introuvable
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mb-6">
                    L'offre à laquelle vous essayez d'accéder n'existe pas ou a été supprimée.
                </p>
                <button
                    onClick={() => navigate('/offres')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-xl transition-colors"
                >
                    <FaArrowLeft className="w-4 h-4" />
                    Voir toutes les offres
                </button>
            </div>
        );
    }

    const entrepriseNomAffiche = entreprise?.nom || offre.entrepriseNom || offre.entrepriseId || 'Non renseigné';
    const estOuverte = offre.statut === 'ACTIVE' || offre.statut === 'PUBLIEE';
    const estExpiree = offre.dateExpiration && new Date(offre.dateExpiration) < new Date();

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 min-h-screen bg-white dark:bg-gray-950">

            {/* ============================================================
                HEADER PREMIUM
                ============================================================ */}
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">

                <div className="flex items-start gap-5 flex-1 min-w-0">
                    <button
                        onClick={() => navigate('/offres')}
                        className="p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-all shrink-0"
                        title="Retour aux offres"
                    >
                        <FaArrowLeft className="w-5 h-5" />
                    </button>

                    {/* LOGO ENTREPRISE */}
                    <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                        {entrepriseLogoUrl ? (
                            <img
                                src={entrepriseLogoUrl}
                                alt={entrepriseNomAffiche}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(entrepriseNomAffiche)}&background=f59e0b&color=fff&size=128&bold=true&rounded=true`;
                                }}
                            />
                        ) : (
                            <span className="text-gray-900 dark:text-white text-2xl font-bold">
                                {(entrepriseNomAffiche || 'E').charAt(0).toUpperCase()}
                            </span>
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            {offre.urgente && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900">
                                    <FaFire className="w-3 h-3" />
                                    Urgent
                                </span>
                            )}
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                STATUT_COLORS[offre.statut] || 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                            }`}>
                                {STATUT_LABELS[offre.statut] || offre.statut}
                            </span>
                            {estExpiree && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                                    <FaClock className="w-3 h-3" />
                                    Expirée
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-[32px] font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
                            {offre.titre}
                        </h1>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1.5">
                                <FaBuilding className="w-3.5 h-3.5" />
                                {entrepriseNomAffiche}
                            </span>
                            {offre.ville?.nom && (
                                <span className="flex items-center gap-1.5">
                                    <FaMapMarkerAlt className="w-3.5 h-3.5" />
                                    {offre.ville.nom}
                                </span>
                            )}
                            {offre.secteur?.nom && (
                                <span className="flex items-center gap-1.5">
                                    <FaTag className="w-3.5 h-3.5" />
                                    {offre.secteur.nom}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5">
                                <FaClock className="w-3.5 h-3.5" />
                                Publiée le {new Date(offre.dateCreation).toLocaleDateString('fr-FR')}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {isAuthenticated && (
                        <button
                            onClick={toggleFavorite}
                            disabled={favoriteLoading}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                                isFavorite
                                    ? 'bg-gray-900 hover:bg-gray-800 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 dark:border-white'
                                    : 'bg-white hover:bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-800'
                            } ${favoriteLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {favoriteLoading ? (
                                <FaSpinner className="w-4 h-4 animate-spin" />
                            ) : isFavorite ? (
                                <FaStar className="w-4 h-4" />
                            ) : (
                                <FaRegStar className="w-4 h-4" />
                            )}
                            {isFavorite ? 'Enregistrée' : 'Enregistrer'}
                        </button>
                    )}
                    <button
                        onClick={goToPostuler}
                        disabled={!estOuverte || estExpiree}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FaPaperPlane className="w-4 h-4" />
                        Postuler
                    </button>
                </div>
            </div>

            {/* ============================================================
                GRILLE PRINCIPALE
                ============================================================ */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ============================================================
                    COLONNE DE GAUCHE (2/3)
                    ============================================================ */}
                <div className="lg:col-span-2 space-y-6">

                    {/* DESCRIPTION */}
                    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                        <header className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                            <FaInfoCircle className="w-4 h-4 text-gray-400" />
                            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                Description du poste
                            </h2>
                        </header>
                        <div className="p-6">
                            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                                {offre.description || 'Aucune description disponible.'}
                            </p>
                        </div>
                    </section>

                    {/* COMPÉTENCES */}
                    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                        <header className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                            <FaCheckCircle className="w-4 h-4 text-gray-400" />
                            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                Compétences requises
                            </h2>
                            <span className="ml-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                                {offre.competences?.length || 0} compétence{offre.competences?.length !== 1 ? 's' : ''}
                            </span>
                        </header>
                        <div className="p-6">
                            {offre.competences && offre.competences.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {offre.competences.map((c) => (
                                        <span
                                            key={c.id}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                                                c.obligatoire
                                                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
                                                    : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                                            }`}
                                        >
                                            {c.competence.nom}
                                            {c.niveauRequis && (
                                                <span className="opacity-60 text-[10px]">· {c.niveauRequis}</span>
                                            )}
                                            {c.obligatoire && (
                                                <span className="ml-0.5 text-[10px] font-bold opacity-80">*</span>
                                            )}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Aucune compétence définie pour cette offre.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* RECRUTEUR */}
                    {offre.recruteurId && (recruteur || loadingRecruteur) && (
                        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                            <header className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                                <FaUserTie className="w-4 h-4 text-gray-400" />
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                    Contact recruteur
                                </h2>
                                <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                                    <FaShieldAlt className="w-3 h-3" /> Vérifié
                                </span>
                            </header>

                            <div className="p-6">
                                {loadingRecruteur ? (
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
                                        <div className="space-y-2 flex-1">
                                            <div className="h-4 w-40 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                                            <div className="h-3 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                                        </div>
                                    </div>
                                ) : recruteur ? (
                                    <Link
                                        to={`/admin/users/${recruteur.id}`}
                                        className="group flex items-center gap-4 p-3 -m-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
                                    >
                                        {/* PHOTO RECRUTEUR */}
                                        <div className="w-14 h-14 shrink-0 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                            <img
                                                src={
                                                    recruteurPhotoUrl ||
                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        `${recruteur.prenom} ${recruteur.nom}`
                                                    )}&background=f59e0b&color=fff&size=128&bold=true&rounded=true`
                                                }
                                                alt={`${recruteur.prenom} ${recruteur.nom}`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src =
                                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                            `${recruteur.prenom} ${recruteur.nom}`
                                                        )}&background=f59e0b&color=fff&size=128&bold=true&rounded=true`;
                                                }}
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                    {recruteur.prenom} {recruteur.nom}
                                                </p>
                                                <FaExternalLinkAlt className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                                                {recruteur.poste || 'Recruteur'}
                                                {recruteur.entrepriseNom && (
                                                    <span> · {recruteur.entrepriseNom}</span>
                                                )}
                                            </p>
                                            {recruteur.email && (
                                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1.5 truncate">
                                                    <FaEnvelope className="w-3 h-3" />
                                                    {recruteur.email}
                                                </p>
                                            )}
                                        </div>

                                        <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg group-hover:bg-white dark:group-hover:bg-gray-900 transition-colors">
                                            Voir profil
                                        </span>
                                    </Link>
                                ) : (
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Informations recruteur non disponibles.
                                    </p>
                                )}
                            </div>
                        </section>
                    )}

                    {/* À PROPOS DE L'ENTREPRISE */}
                    {entreprise && (entreprise.description || entreprise.siteWeb) && (
                        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                            <header className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                                <FaBuilding className="w-4 h-4 text-gray-400" />
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                    À propos de l'entreprise
                                </h2>
                            </header>
                            <div className="p-6 space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                        {entrepriseLogoUrl ? (
                                            <img
                                                src={entrepriseLogoUrl}
                                                alt={entreprise.nom}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src =
                                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(entreprise.nom)}&background=f59e0b&color=fff&size=96&bold=true&rounded=true`;
                                                }}
                                            />
                                        ) : (
                                            <span className="text-gray-900 dark:text-white text-lg font-bold">
                                                {entreprise.nom.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                            {entreprise.nom}
                                        </p>
                                        {entreprise.secteurActivite && (
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                {entreprise.secteurActivite}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {entreprise.description && (
                                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {entreprise.description}
                                    </p>
                                )}

                                {entreprise.siteWeb && (
                                    <a
                                        href={entreprise.siteWeb}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                                    >
                                        <FaExternalLinkAlt className="w-3 h-3" />
                                        Visiter le site web
                                    </a>
                                )}
                            </div>
                        </section>
                    )}
                </div>

                {/* ============================================================
                    COLONNE DE DROITE (1/3)
                    ============================================================ */}
                <div className="space-y-6">

                    {/* RÉSUMÉ DE L'OFFRE */}
                    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                            <div className="flex items-center justify-between">
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                                    Résumé de l'offre
                                </h2>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                    <FaCheckCircle className="w-3 h-3" /> Vérifiée
                                </span>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Salaire en évidence */}
                            {offre.salaire && (
                                <div className="pb-4 border-b border-gray-100 dark:border-gray-800">
                                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                        Salaire
                                    </p>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                                        {offre.salaire.montantMin && offre.salaire.montantMax
                                            ? `${offre.salaire.montantMin.toLocaleString()} – ${offre.salaire.montantMax.toLocaleString()} ${offre.salaire.devise || 'MAD'}`
                                            : offre.salaire.montantMin
                                                ? `${offre.salaire.montantMin.toLocaleString()} ${offre.salaire.devise || 'MAD'}`
                                                : '—'}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                        {PERIODICITE_LABELS[offre.salaire.periodicite] || offre.salaire.periodicite}
                                        {offre.salaire.negociable && ' · Négociable'}
                                    </p>
                                </div>
                            )}

                            {/* Grille d'infos clés */}
                            <div className="grid grid-cols-1 gap-3">
                                {[
                                    { icon: <FaTag className="w-3.5 h-3.5" />, label: 'Contrat', value: CONTRAT_LABELS[offre.typeContrat] || offre.typeContrat || '—' },
                                    { icon: <FaLaptop className="w-3.5 h-3.5" />, label: 'Mode', value: MODE_LABELS[offre.modeTravail] || offre.modeTravail || '—' },
                                    { icon: <FaGraduationCap className="w-3.5 h-3.5" />, label: 'Expérience', value: EXPERIENCE_LABELS[offre.niveauExperience] || offre.niveauExperience || '—' },
                                    { icon: <FaGraduationCap className="w-3.5 h-3.5" />, label: 'Études', value: ETUDE_LABELS[offre.niveauEtude] || offre.niveauEtude || '—' },
                                    { icon: <FaMapMarkerAlt className="w-3.5 h-3.5" />, label: 'Ville', value: offre.ville?.nom || '—' },
                                    { icon: <FaTag className="w-3.5 h-3.5" />, label: 'Secteur', value: offre.secteur?.nom || '—' },
                                    { icon: <FaCalendarAlt className="w-3.5 h-3.5" />, label: 'Publiée le', value: offre.dateCreation ? new Date(offre.dateCreation).toLocaleDateString('fr-FR') : '—' },
                                    { icon: <FaClock className="w-3.5 h-3.5" />, label: 'Expire le', value: offre.dateExpiration ? new Date(offre.dateExpiration).toLocaleDateString('fr-FR') : '—' },
                                ].map(({ icon, label, value }) => (
                                    <div key={label} className="flex items-center justify-between gap-3 text-sm">
                                        <span className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                            {icon}
                                            {label}
                                        </span>
                                        <span className="font-medium text-gray-900 dark:text-white text-right truncate">
                                            {value}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="rounded-xl bg-gray-50 dark:bg-gray-800/60 px-4 py-3">
                                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
                                        <FaEye className="w-3.5 h-3.5" />
                                        <span className="text-[11px] font-medium">Vues</span>
                                    </div>
                                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                                        {offre.nombreVues ?? 0}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-gray-50 dark:bg-gray-800/60 px-4 py-3">
                                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
                                        <FaUsers className="w-3.5 h-3.5" />
                                        <span className="text-[11px] font-medium">Candidatures</span>
                                    </div>
                                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                                        {nombreCandidatures}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* CTA POSTULER */}
                    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                            Intéressé par cette offre ? Envoyez votre candidature dès maintenant.
                        </p>
                        <button
                            onClick={goToPostuler}
                            disabled={!estOuverte || estExpiree}
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FaPaperPlane className="w-4 h-4" />
                            Postuler maintenant
                        </button>
                        {!estOuverte && (
                            <p className="mt-3 text-xs text-center text-gray-500 dark:text-gray-400">
                                Cette offre n'est plus disponible.
                            </p>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
