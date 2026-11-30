// src/pages/admin/FineTuningPage.tsx
import { useState, useEffect, useRef } from 'react';
import { aiService, FineTuningStatus, TrainingSession } from '@/services/ai.service';
import { useToast } from '@/context/ToastContext';
import { useNavigate } from 'react-router-dom';
import {
    FaBrain,
    FaSpinner,
    FaCheckCircle,
    FaTimesCircle,
    FaHourglassHalf,
    FaDatabase,
    FaFile,
    FaPlay,
    FaHistory,
    FaCog,
    FaRocket,
    FaSync,
    FaTrash,
    FaUpload,
    FaFileCsv,
    FaDownload,
    FaExclamationTriangle,
    FaUser,
    FaBriefcase,
    FaChartBar,
    FaCheck,
    FaArrowUpRight,
    FaShieldAlt,
    FaCrown,
    FaMicrochip,
    FaNetworkWired,
    FaTachometerAlt,
    FaClock,
    FaFolderOpen
} from 'react-icons/fa';

export function FineTuningPage() {
    const navigate = useNavigate();
    const { notifier } = useToast();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<FineTuningStatus | null>(null);
    const [sessions, setSessions] = useState<TrainingSession[]>([]);
    const [selectedSession, setSelectedSession] = useState<string | null>(null);
    const [sessionDetail, setSessionDetail] = useState<any>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState<any>(null);
    const [datasetExists, setDatasetExists] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // ============================================================
    // AUTH
    // ============================================================
    const getUserIdFromStorage = (): string | null => {
        try {
            const userStr = localStorage.getItem('talentai_user');
            if (userStr) {
                const user = JSON.parse(userStr);
                return user?.id || user?.userId || user?.sub || null;
            }
            const userIdFromStorage = localStorage.getItem('userId');
            if (userIdFromStorage) return userIdFromStorage;
            const token = localStorage.getItem('talentai_access_token') || localStorage.getItem('access_token');
            if (token) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    return payload?.userId || payload?.sub || payload?.id || null;
                } catch { /* ignore */ }
            }
            return null;
        } catch { return null; }
    };

    const getTokenFromStorage = (): string | null => {
        return localStorage.getItem('talentai_access_token') ||
               localStorage.getItem('access_token') ||
               localStorage.getItem('token');
    };

    const checkAuth = (): boolean => {
        const token = getTokenFromStorage();
        const id = getUserIdFromStorage();
        const isAuth = !!token && !!id;
        setIsAuthenticated(isAuth);
        setUserId(id);
        return isAuth;
    };

    // ============================================================
    // DATA LOADING
    // ============================================================
    const loadStatus = async () => {
        if (!checkAuth()) {
            notifier('erreur', 'Vous devez être connecté');
            return;
        }
        try {
            setLoading(true);
            const data = await aiService.getFineTuningStatus();
            setStatus(data);
            const sessionsData = await aiService.listTrainingSessions();
            setSessions(sessionsData);
            await checkDataset();
        } catch (error) {
            console.error('Error loading status:', error);
            notifier('erreur', 'Erreur lors du chargement du statut');
        } finally {
            setLoading(false);
        }
    };

    const checkDataset = async () => {
        try {
            const result = await aiService.checkDatasetExists();
            const exists = result?.exists === true || result?.exists === 'true' || result?.exists === 1;
            setDatasetExists(exists);
            if (exists) setUploadStatus(result);
        } catch (error) {
            console.error('Error checking dataset:', error);
            setDatasetExists(false);
        }
    };

    const loadSessionDetail = async (sessionId: string) => {
        try {
            const data = await aiService.getTrainingSessionStatus(sessionId);
            setSessionDetail(data);
        } catch (error) {
            console.error('Error loading session:', error);
            notifier('erreur', 'Erreur lors du chargement de la session');
        }
    };

    // ============================================================
    // UPLOAD
    // ============================================================
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setUploadedFile(file);
            setUploadStatus(null);
        }
    };

    const handleUploadDataset = async () => {
        if (!uploadedFile) {
            notifier('erreur', 'Veuillez sélectionner un fichier CSV');
            return;
        }

        const maxSize = 200 * 1024 * 1024;
        if (uploadedFile.size > maxSize) {
            notifier('erreur', `Le fichier est trop volumineux (${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB). Taille maximale: 200 MB`);
            return;
        }

        const currentUserId = getUserIdFromStorage();
        const token = getTokenFromStorage();

        if (!token || !currentUserId) {
            notifier('erreur', 'Vous devez être connecté pour effectuer cette action');
            return;
        }

        try {
            setUploading(true);
            const result = await aiService.uploadDataset(uploadedFile, currentUserId);

            if (result?.success === true) {
                setUploadStatus(result);
                setDatasetExists(true);
                notifier('succes', `Fichier "${result.fileName || uploadedFile.name}" uploadé ! (${result.sizeMB || '?'} MB)`);
                await loadStatus();
                return;
            }

            if (result?.id) {
                const status = {
                    success: true,
                    id: result.id,
                    fileName: result.nomOriginal || uploadedFile.name,
                    sizeMB: (result.tailleOctets / 1024 / 1024).toFixed(2),
                    path: result.url,
                    nomOriginal: result.nomOriginal,
                    typeMime: result.typeMime,
                    tailleOctets: result.tailleOctets,
                    typeFichier: result.typeFichier,
                    proprietaireId: result.proprietaireId
                };
                setUploadStatus(status);
                setDatasetExists(true);
                notifier('succes', `Fichier "${result.nomOriginal || uploadedFile.name}" uploadé ! (${status.sizeMB} MB)`);
                await loadStatus();
                return;
            }

            if (result?.success === false) {
                notifier('erreur', result.error || 'Erreur lors de l\'upload');
                return;
            }

            notifier('erreur', 'Réponse inattendue du serveur');

        } catch (error: any) {
            console.error('Upload error:', error);
            const message = error?.response?.data?.message ||
                           error?.message ||
                           'Erreur lors de l\'upload. Vérifiez la taille du fichier.';
            notifier('erreur', message);
        } finally {
            setUploading(false);
        }
    };

    // ============================================================
    // ACTIONS
    // ============================================================
    const handlePrepareData = async () => {
        const currentUserId = getUserIdFromStorage();
        if (!currentUserId) {
            notifier('erreur', 'Utilisateur non authentifié');
            return;
        }
        try {
            setLoading(true);
            const result = await aiService.prepareFineTuningData();
            notifier('succes', `${result.count || 'Données'} préparées avec succès`);
            await loadStatus();
        } catch (error) {
            notifier('erreur', 'Erreur lors de la préparation des données');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateModelfile = async () => {
        try {
            setLoading(true);
            const result = await aiService.generateModelfile();
            if (result?.success) {
                notifier('succes', `Modelfile généré avec ${result.samples} échantillons`);
            } else {
                notifier('erreur', result?.error || 'Erreur lors de la génération');
            }
            await loadStatus();
        } catch (error) {
            notifier('erreur', 'Erreur lors de la génération');
        } finally {
            setLoading(false);
        }
    };

    const handleStartFineTuning = async () => {
        try {
            setLoading(true);
            const result = await aiService.startFineTuning();
            if (result?.success) {
                notifier('succes', `Fine-tuning lancé ! Session: ${result.sessionId}`);
                await loadStatus();
            } else {
                notifier('erreur', result?.error || result?.message || 'Erreur');
            }
        } catch (error) {
            notifier('erreur', 'Erreur lors du lancement');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateModel = async () => {
        try {
            setLoading(true);
            const result = await aiService.createFineTunedModel();
            if (result?.success) {
                notifier('succes', `Modèle "${result.modelName}" créé avec succès`);
                await loadStatus();
            } else {
                notifier('erreur', result?.error || 'Erreur');
            }
        } catch (error) {
            notifier('erreur', 'Erreur lors de la création du modèle');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleModel = async () => {
        if (!status) return;
        try {
            setLoading(true);
            const newState = !status.modelActive;
            const result = await aiService.toggleFineTunedModel(newState);
            if (result?.success) {
                notifier('succes', result.message);
                await loadStatus();
            } else {
                notifier('erreur', result?.error || 'Erreur');
            }
        } catch (error) {
            notifier('erreur', 'Erreur lors du basculement');
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // BADGE
    // ============================================================
    const getStatusBadge = (status: string) => {
        const config: Record<string, { color: string; icon: JSX.Element; label: string }> = {
            'STARTED': { color: 'bg-blue-500', icon: <FaHourglassHalf />, label: 'Démarré' },
            'RUNNING': { color: 'bg-amber-500', icon: <FaSpinner className="animate-spin" />, label: 'En cours' },
            'COMPLETED': { color: 'bg-emerald-500', icon: <FaCheckCircle />, label: 'Terminé' },
            'FAILED': { color: 'bg-red-500', icon: <FaTimesCircle />, label: 'Échoué' },
        };
        return config[status] || config['STARTED'];
    };

    // ============================================================
    // EFFECT
    // ============================================================
    useEffect(() => {
        const isAuth = checkAuth();
        if (isAuth) loadStatus();
        const interval = setInterval(() => {
            const hasRunning = sessions.some(s => s.status === 'STARTED' || s.status === 'RUNNING');
            if (hasRunning && isAuthenticated) loadStatus();
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    // ============================================================
    // RENDER
    // ============================================================
    if (loading && !status) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900/30 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"></div>
                        <div className="absolute inset-2 border-4 border-violet-500/30 dark:border-violet-400/30 rounded-full border-b-transparent animate-spin [animation-duration:1.5s]"></div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 font-medium">Chargement du fine-tuning...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !userId) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] px-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800/50 flex items-center justify-center mb-5">
                    <FaExclamationTriangle className="w-7 h-7 text-amber-500 dark:text-amber-400" />
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2">Accès non autorisé</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-7 leading-relaxed">
                    Vous devez être connecté pour accéder à cette page.
                </p>
                <button
                    onClick={() => navigate('/connexion')}
                    className="px-5 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
                >
                    Se connecter
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* ========== HEADER ========== */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">

                        Fine-Tuning
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            Personnalisez le modèle IA avec vos propres données
                        </span>
                    </div>
                </div>
                <button
                    onClick={loadStatus}
                    disabled={loading}
                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                >
                    <FaSync className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Rafraîchir
                </button>
            </div>

            {/* ========== STATS ========== */}
            {status && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-indigo-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Modèle</p>
                                <FaMicrochip className="w-4 h-4 text-indigo-400" />
                            </div>
                            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1 truncate">{status.modelName}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                                    status.modelAvailable
                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                }`}>
                                    {status.modelAvailable ? '✅ Disponible' : '⏳ Non disponible'}
                                </span>
                                <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                                    status.modelActive
                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                        : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                }`}>
                                    {status.modelActive ? '🟢 Actif' : '⚪ Inactif'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-emerald-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Données</p>
                                <FaDatabase className="w-4 h-4 text-emerald-400" />
                            </div>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{status.dataCount}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">échantillons d'entraînement</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-violet-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Paramètres</p>
                                <FaTachometerAlt className="w-4 h-4 text-violet-400" />
                            </div>
                            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">{status.epochs} Epochs</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Batch size: {status.batchSize}</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-cyan-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Sessions</p>
                                <FaHistory className="w-4 h-4 text-cyan-400" />
                            </div>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{status.sessions?.length || 0}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">entraînements effectués</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-amber-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Chemin</p>
                                <FaFolderOpen className="w-4 h-4 text-amber-400" />
                            </div>
                            <p className="text-sm font-mono text-slate-700 dark:text-slate-300 truncate mt-1">{status.dataPath}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">emplacement des données</p>
                        </div>
                    </div>
                </div>
            )}

            {/* ========== UPLOAD DATASET ========== */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                        <FaFileCsv className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                             Importer un dataset
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Uploader un fichier CSV pour l'entraînement
                        </p>
                    </div>
                    {datasetExists && (
                        <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full">
                            <FaCheck className="w-3 h-3" />
                            Dataset présent
                        </span>
                    )}
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                    <div className="flex-1 w-full">
                        <div
                            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                                uploadedFile
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-700/30'
                            }`}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".csv"
                                className="hidden"
                            />
                            {uploadedFile ? (
                                <div className="flex items-center justify-center gap-4">
                                    <FaFileCsv className="w-10 h-10 text-blue-500" />
                                    <div className="text-left">
                                        <p className="font-medium text-slate-900 dark:text-white">
                                            {uploadedFile.name}
                                        </p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setUploadedFile(null);
                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                        }}
                                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                    >
                                        <FaTrash className="w-5 h-5" />
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    <FaUpload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                                    <p className="text-slate-500 dark:text-slate-400">
                                        Cliquez pour sélectionner un fichier CSV
                                    </p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                        Format: CSV (max 200 MB)
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={handleUploadDataset}
                        disabled={!uploadedFile || uploading}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-500/25 whitespace-nowrap"
                    >
                        {uploading ? (
                            <>
                                <FaSpinner className="w-4 h-4 animate-spin" />
                                Upload en cours...
                            </>
                        ) : (
                            <>
                                <FaUpload className="w-4 h-4" />
                                Uploader
                            </>
                        )}
                    </button>
                </div>

                {uploadStatus && (
                    <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                        <div className="flex items-center gap-3">
                            <FaCheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            <div>
                                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                    Fichier uploadé avec succès ! ({uploadStatus.sizeMB})
                                </p>
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                                    Chemin: {uploadStatus.path || uploadStatus.nomOriginal}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handlePrepareData}
                            className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2"
                        >
                            <FaDatabase className="w-4 h-4" />
                            Préparer les données maintenant
                        </button>
                    </div>
                )}


            </div>

            {/* ========== FORMAT DATASET ========== */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                        <FaFileCsv className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                             Format du dataset requis
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Le fichier CSV doit respecter le format suivant
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                                <th className="text-left py-3 px-3 font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wider">Colonne</th>
                                <th className="text-left py-3 px-3 font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wider">Type</th>
                                <th className="text-left py-3 px-3 font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wider">Description</th>
                                <th className="text-left py-3 px-3 font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wider">Obligatoire</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="bg-slate-50 dark:bg-slate-900/30">
                                <td colSpan={4} className="py-2 px-3 font-semibold text-slate-700 dark:text-slate-300 text-xs">
                                    <FaUser className="inline mr-2 text-blue-500" /> Informations du Candidat
                                </td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">resume_id</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Identifiant unique du candidat</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400 font-bold">resume_text</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String (texte long)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">📄 Contenu complet du CV</td>
                                <td className="py-2.5 px-3 text-emerald-600 dark:text-emerald-400 font-bold text-xs">✅ Requis</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">resume_skills</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String (liste)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Compétences extraites du CV</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">experience_years</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Number</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Années d'expérience</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">education_level</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Niveau d'éducation</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">projects</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Description des projets</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">certifications</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String (liste)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Certifications obtenues</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>

                            <tr className="bg-slate-50 dark:bg-slate-900/30">
                                <td colSpan={4} className="py-2 px-3 font-semibold text-slate-700 dark:text-slate-300 text-xs">
                                    <FaBriefcase className="inline mr-2 text-purple-500" /> Informations sur l'Offre
                                </td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-purple-600 dark:text-purple-400">job_role</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Titre du poste</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-purple-600 dark:text-purple-400">required_skills</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String (liste)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Compétences requises</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-purple-600 dark:text-purple-400">job_experience_required</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Number</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Expérience requise (années)</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-purple-600 dark:text-purple-400">job_description</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">String (texte long)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Description du poste</td>
                                <td className="py-2.5 px-3 text-amber-600 dark:text-amber-400 text-xs">⚠️ Recommandé</td>
                            </tr>

                            <tr className="bg-slate-50 dark:bg-slate-900/30">
                                <td colSpan={4} className="py-2 px-3 font-semibold text-slate-700 dark:text-slate-300 text-xs">
                                    <FaChartBar className="inline mr-2 text-green-500" /> Résultats du Matching
                                </td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400">skill_match_score</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Number (0-1)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Score de correspondance</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400">experience_match</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Boolean (0/1)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Expérience suffisante</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400">education_match</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Boolean (0/1)</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Niveau d'éducation suffisant</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400 font-bold">ats_score</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Number</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Score ATS (0-100) ou (0-1)</td>
                                <td className="py-2.5 px-3 text-emerald-600 dark:text-emerald-400 font-bold text-xs">✅ Recommandé</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400">final_score</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Number</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Score final combiné</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr className="border-b border-slate-100 dark:border-slate-700/50">
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400">shortlisted</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Boolean (0/1) ou String</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Présélectionné</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                            <tr>
                                <td className="py-2.5 px-3 font-mono text-xs text-green-600 dark:text-green-400">similarity_score</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Number</td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">Score de similarité NLP</td>
                                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-xs">❌ Optionnel</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">📄 Exemple de ligne CSV :</p>
                    <code className="text-xs bg-slate-900 text-slate-300 p-3 rounded-lg block overflow-x-auto whitespace-pre-wrap font-mono">
                        resume_id,resume_text,resume_skills,experience_years,education_level,projects,certifications,job_role,required_skills,job_experience_required,job_description,skill_match_score,experience_match,education_match,ats_score,shortlisted,similarity_score
                        <br />
                        "RES-001","Expert en IA avec 8 ans d'expérience...","Python,TensorFlow,NLP",8,"PhD","Projet NLP...","AWS Certified","Data Scientist","Python,TensorFlow,Deep Learning",5,"Poste Data Scientist...",0.85,1,1,85.5,1,0.92
                    </code>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                        📊 17 colonnes max
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                        📏 Max 200 MB
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-full">
                        🔤 UTF-8
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full">
                        📁 .csv
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full">
                        <FaCheck className="w-3 h-3" /> 3 colonnes minimum
                    </span>
                </div>
            </div>

            {/* ========== ACTIONS ========== */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                    onClick={handlePrepareData}
                    disabled={loading || !datasetExists}
                    className="group flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 hover:border-blue-500 dark:hover:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FaDatabase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">Préparer les données</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {datasetExists ? 'Extraire et formater les données' : 'Uploader un dataset d\'abord'}
                        </p>
                    </div>
                </button>

                <button
                    onClick={handleGenerateModelfile}
                    disabled={loading}
                    className="group flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 hover:border-purple-500 dark:hover:border-purple-500 transition-all disabled:opacity-50"
                >
                    <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FaFile className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">Générer Modelfile</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Créer la configuration Ollama</p>
                    </div>
                </button>

                <button
                    onClick={handleStartFineTuning}
                    disabled={loading}
                    className="group flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all disabled:opacity-50"
                >
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FaPlay className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">Lancer l'entraînement</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Démarrer le fine-tuning</p>
                    </div>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                    onClick={handleCreateModel}
                    disabled={loading}
                    className="group flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all disabled:opacity-50"
                >
                    <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FaCog className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">Créer le modèle</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Générer le modèle fine-tuné</p>
                    </div>
                </button>

                <button
                    onClick={handleToggleModel}
                    disabled={loading || !status}
                    className="group flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 hover:border-amber-500 dark:hover:border-amber-500 transition-all disabled:opacity-50"
                >
                    <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FaRocket className={`w-5 h-5 ${status?.modelActive ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`} />
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">
                            {status?.modelActive ? 'Désactiver' : 'Activer'} le modèle
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {status?.modelActive ? 'Utiliser le modèle fine-tuné' : 'Utiliser le modèle générique'}
                        </p>
                    </div>
                </button>

                <button
                    onClick={loadStatus}
                    disabled={loading}
                    className="group flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 hover:border-slate-400 dark:hover:border-slate-500 transition-all disabled:opacity-50"
                >
                    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FaSync className={`w-5 h-5 text-slate-600 dark:text-slate-400 ${loading ? 'animate-spin' : ''}`} />
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">Rafraîchir</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Mettre à jour les données</p>
                    </div>
                </button>
            </div>

            {/* ========== SESSIONS ========== */}
            {sessions.length > 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FaHistory className="w-5 h-5 text-slate-500" />
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Historique des sessions</h3>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{sessions.length} session(s)</span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {sessions.map((session) => {
                            const badge = getStatusBadge(session.status);
                            const isSelected = selectedSession === session.sessionId;
                            return (
                                <div
                                    key={session.sessionId}
                                    className={`px-6 py-4 cursor-pointer transition-colors ${
                                        isSelected
                                            ? 'bg-blue-50 dark:bg-blue-900/20'
                                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                                    }`}
                                    onClick={() => {
                                        setSelectedSession(isSelected ? null : session.sessionId);
                                        if (!isSelected) loadSessionDetail(session.sessionId);
                                    }}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl ${badge.color} text-white flex items-center justify-center flex-shrink-0`}>
                                                {badge.icon}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white text-sm">{session.modelName}</p>
                                                <div className="flex items-center gap-3 mt-0.5">
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                                        {session.sessionId.substring(0, 8)}...
                                                    </span>
                                                    <span className="text-xs text-slate-400 dark:text-slate-500">
                                                        {session.samples} échantillons
                                                    </span>
                                                    <span className="text-xs text-slate-400 dark:text-slate-500">
                                                        {new Date(session.startTime).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${badge.color} text-white`}>
                                                {badge.label}
                                            </span>
                                            {session.endTime && (
                                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                                    {new Date(session.endTime).toLocaleString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {isSelected && sessionDetail && (
                                        <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Session ID</p>
                                                    <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{sessionDetail.sessionId}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Statut</p>
                                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{sessionDetail.status}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Échantillons</p>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300">{sessionDetail.samples}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Modèle</p>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300">{sessionDetail.modelName}</p>
                                                </div>
                                            </div>
                                            {sessionDetail.output && (
                                                <div className="mt-3">
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Sortie</p>
                                                    <pre className="mt-1 p-3 bg-slate-900 text-slate-300 rounded-xl text-xs max-h-40 overflow-auto font-mono">
                                                        {sessionDetail.output.substring(0, 500)}
                                                        {sessionDetail.output.length > 500 && '...'}
                                                    </pre>
                                                </div>
                                            )}
                                            {sessionDetail.error && (
                                                <div className="mt-3">
                                                    <p className="text-xs text-red-500 dark:text-red-400">Erreur</p>
                                                    <pre className="mt-1 p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-xl text-xs max-h-40 overflow-auto font-mono">
                                                        {sessionDetail.error}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-12 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center">
                        <FaHistory className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">Aucune session</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Lancez votre premier fine-tuning pour voir apparaître l'historique ici.
                    </p>
                </div>
            )}
        </div>
    );
}