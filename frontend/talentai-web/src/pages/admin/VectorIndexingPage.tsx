// src/pages/admin/VectorIndexingPage.tsx
import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { vectorApi } from '@/api/vectorApi';
import {
    FaDatabase,
    FaSpinner,
    FaCheckCircle,
    FaUpload,
    FaFile,
    FaSearch,
    FaBrain,
    FaRocket,
    FaSync,
    FaTrash,
    FaList,
    FaMicrochip,
    FaTachometerAlt,
    FaExclamationTriangle
} from 'react-icons/fa';

interface RAGStatus {
    enabled: boolean;
    embeddingModel: string;
    chunkSize: number;
    chunkOverlap: number;
    topK: number;
    documentsCount: number;
    chunksCount: number;
    lastIndexed: string | null;
    vectorStoreType: string;
}

interface RAGDocument {
    id: string;
    fileName: string;
    fileType: string;
    chunkCount: number;
    indexedAt: string;
    status: 'INDEXED' | 'PROCESSING' | 'FAILED';
}

export function VectorIndexingPage() {
    const navigate = useNavigate();
    const { notifier } = useToast();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<RAGStatus | null>(null);
    const [documents, setDocuments] = useState<RAGDocument[]>([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    // Upload
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState<any>(null);
    const [indexStatus, setIndexStatus] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Search
    const [searchQuery, setSearchQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showSearch, setShowSearch] = useState(false);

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
            const stats = await vectorApi.getStats();
            setStatus({
                enabled: true,
                embeddingModel: stats.embeddingModel || 'nomic-embed-text',
                chunkSize: 800,
                chunkOverlap: 150,
                topK: 5,
                documentsCount: stats.totalDocuments || 0,
                chunksCount: stats.totalDocuments || 0,
                lastIndexed: null,
                vectorStoreType: 'PGVector'
            });

            try {
                const results = await vectorApi.search('', 100, 0.0);
                if (results && Array.isArray(results)) {
                    const docs = results.map((r: any, index: number) => ({
                        id: r.id || `doc-${index}`,
                        fileName: r.metadata?.fileName || `Document ${index + 1}`,
                        fileType: r.contentType || 'unknown',
                        chunkCount: 1,
                        indexedAt: new Date().toISOString(),
                        status: 'INDEXED' as const
                    }));
                    setDocuments(docs);
                }
            } catch (e) {
                console.warn('Could not fetch documents list:', e);
                setDocuments([]);
            }
        } catch (error) {
            console.error('Error loading RAG status:', error);
            notifier('erreur', 'Erreur lors du chargement du statut RAG');
        } finally {
            setLoading(false);
        }
    };

    // ============================================================
    // UPLOAD & INDEX - 2 étapes comme fine-tuning
    // ============================================================
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setUploadedFile(file);
            setUploadStatus(null);
            setIndexStatus(null);
        }
    };

    const handleUploadAndIndex = async () => {
        if (!uploadedFile) {
            notifier('erreur', 'Veuillez sélectionner un fichier');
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
            setUploadStatus(null);
            setIndexStatus(null);

            // ✅ Étape 1: Upload du fichier vers C:/uploads (comme fine-tuning)
            notifier('info', '📤 Upload du fichier...');
            const uploadResult = await vectorApi.uploadFile(uploadedFile);

            if (!uploadResult?.success) {
                notifier('erreur', uploadResult?.error || 'Erreur lors de l\'upload');
                setUploading(false);
                return;
            }

            setUploadStatus(uploadResult);
            notifier('succes', `✅ Fichier uploadé: ${uploadResult.fileName} (${uploadResult.sizeMB})`);

            // ✅ Étape 2: Indexer le fichier depuis C:/uploads (comme prepare)
            notifier('info', '📚 Indexation en cours...');
            const metadata = {
                fileName: uploadedFile.name,
                userId: currentUserId,
                uploadedAt: new Date().toISOString(),
                filePath: uploadResult.filePath
            };

            const indexResult = await vectorApi.indexFile(
                uploadResult.filePath,
                'DOCUMENT',
                metadata
            );

            setIndexStatus(indexResult);

            if (indexResult?.success) {
                notifier('succes', `✅ Fichier "${uploadedFile.name}" indexé avec succès ! (ID: ${indexResult.id})`);
                await loadStatus();
                setUploadedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            } else {
                notifier('erreur', indexResult?.error || 'Erreur lors de l\'indexation');
            }
        } catch (error: any) {
            console.error('Upload/Index error:', error);
            notifier('erreur', error?.message || 'Erreur lors de l\'indexation');
        } finally {
            setUploading(false);
        }
    };

    // ============================================================
    // SEARCH - ✅ CORRIGÉE
    // ============================================================
    // src/pages/admin/VectorIndexingPage.tsx
    // NE CHANGER QUE LA FONCTION handleSearch

    const handleSearch = async () => {
        // ✅ Vérifier que la requête n'est pas vide
        const trimmedQuery = searchQuery.trim();
        if (!trimmedQuery) {
            notifier('erreur', 'Veuillez entrer une requête de recherche');
            return;
        }

        try {
            setSearching(true);

            // ✅ Appeler la recherche avec la requête
const results = await vectorApi.search(trimmedQuery, 10, 1.0); // ✅ threshold = 1.0 (permissif)
            setSearchResults(results);
            setShowSearch(true);

            if (results.length === 0) {
                notifier('info', `Aucun résultat pour "${trimmedQuery}"`);
            } else {
                notifier('succes', `${results.length} résultats trouvés`);
            }
        } catch (error: any) {
            console.error('Search error:', error);
            notifier('erreur', error?.message || 'Erreur lors de la recherche');
        } finally {
            setSearching(false);
        }
    };
    // ============================================================
    // CLEAR ALL
    // ============================================================
    const handleClearAll = async () => {
        if (!confirm('Voulez-vous vraiment supprimer TOUS les documents de la base vectorielle ?')) return;

        try {
            await vectorApi.clearDatabase();
            notifier('succes', 'Tous les documents ont été supprimés');
            await loadStatus();
        } catch (error: any) {
            console.error('Clear error:', error);
            notifier('erreur', error?.message || 'Erreur lors de la suppression');
        }
    };

    // ============================================================
    // EFFECT
    // ============================================================
    useEffect(() => {
        const isAuth = checkAuth();
        if (isAuth) loadStatus();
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
                    <p className="text-slate-600 dark:text-slate-300 font-medium">Chargement de la base vectorielle...</p>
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
                        <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/25">
                            <FaBrain className="w-5 h-5 text-white" />
                        </div>
                        Base Vectorielle (RAG)
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            Indexez vos documents pour une recherche sémantique avancée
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
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-emerald-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Documents</p>
                                <FaFile className="w-4 h-4 text-emerald-400" />
                            </div>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{status.documentsCount}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">fichiers indexés</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-blue-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Chunks</p>
                                <FaList className="w-4 h-4 text-blue-400" />
                            </div>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{status.chunksCount}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">fragments de texte</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-violet-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Configuration</p>
                                <FaTachometerAlt className="w-4 h-4 text-violet-400" />
                            </div>
                            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">{status.chunkSize}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">taille des chunks</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-amber-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Modèle</p>
                                <FaMicrochip className="w-4 h-4 text-amber-400" />
                            </div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">{status.embeddingModel}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">embedding</p>
                        </div>
                    </div>

                    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-cyan-600 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl" />
                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">Top-K</p>
                                <FaSearch className="w-4 h-4 text-cyan-400" />
                            </div>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{status.topK}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">résultats par recherche</p>
                        </div>
                    </div>
                </div>
            )}

            {/* ========== UPLOAD & INDEX ========== */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                        <FaUpload className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            📤 Upload + Index (procédure fine-tuning)
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Étape 1: Upload vers C:/uploads → Étape 2: Indexation dans la base vectorielle
                        </p>
                    </div>
                    {status && status.documentsCount > 0 && (
                        <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full">
                            <FaCheckCircle className="w-3 h-3" />
                            {status.documentsCount} documents indexés
                        </span>
                    )}
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                    <div className="flex-1 w-full">
                        <div
                            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                                uploadedFile
                                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-700/30'
                            }`}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".pdf,.docx,.txt,.md,.csv,.json"
                                className="hidden"
                            />
                            {uploadedFile ? (
                                <div className="flex items-center justify-center gap-4">
                                    <FaFile className="w-10 h-10 text-emerald-500" />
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
                                            setUploadStatus(null);
                                            setIndexStatus(null);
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
                                        Cliquez pour sélectionner un fichier
                                    </p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                        PDF, DOCX, TXT, MD, CSV, JSON (max 50 MB)
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={handleUploadAndIndex}
                        disabled={!uploadedFile || uploading}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-emerald-500/25 whitespace-nowrap"
                    >
                        {uploading ? (
                            <>
                                <FaSpinner className="w-4 h-4 animate-spin" />
                                Upload & Index...
                            </>
                        ) : (
                            <>
                                <FaRocket className="w-4 h-4" />
                                Upload & Index
                            </>
                        )}
                    </button>
                </div>

                {uploadStatus && (
                    <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-3">
                            <FaCheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            <div>
                                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                    ✅ Étape 1: Upload terminé !
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                                    📁 {uploadStatus.filePath}
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                    📦 {uploadStatus.sizeMB} - {uploadStatus.fileName}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {indexStatus && (
                    <div className={`mt-2 p-4 rounded-xl border ${
                        indexStatus.success
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    }`}>
                        <div className="flex items-center gap-3">
                            {indexStatus.success ? (
                                <FaCheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                                <FaExclamationTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                            )}
                            <div>
                                <p className={`text-sm font-medium ${
                                    indexStatus.success
                                        ? 'text-emerald-700 dark:text-emerald-300'
                                        : 'text-red-700 dark:text-red-300'
                                }`}>
                                    {indexStatus.success ? '✅ Étape 2: Indexation terminée !' : '❌ Étape 2: Indexation échouée'}
                                </p>
                                {indexStatus.success ? (
                                    <>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                                            🆔 ID: {indexStatus.id}
                                        </p>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                            📄 Type: {indexStatus.contentType}
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                                        {indexStatus.error || 'Erreur inconnue'}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        💡 Procédure en 2 étapes (identique au fine-tuning) :
                        <br />
                        1️⃣ Upload du fichier vers <strong>C:/uploads</strong>
                        <br />
                        2️⃣ Indexation du fichier dans la base vectorielle
                    </p>
                </div>
            </div>

            {/* ========== SEARCH ========== */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-xl">
                        <FaSearch className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            🔍 Recherche sémantique
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Trouvez des informations pertinentes dans vos documents indexés
                        </p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            placeholder="Rechercher dans les documents..."
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 transition-all"
                        />
                    </div>
                    <button
                        onClick={handleSearch}
                        disabled={searching || !searchQuery.trim()}
                        className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-cyan-500/25 whitespace-nowrap"
                    >
                        {searching ? (
                            <>
                                <FaSpinner className="w-4 h-4 animate-spin" />
                                Recherche...
                            </>
                        ) : (
                            <>
                                <FaSearch className="w-4 h-4" />
                                Rechercher
                            </>
                        )}
                    </button>
                </div>

                {showSearch && (
                    <div className="mt-4">
                        {searchResults.length > 0 ? (
                            <div className="space-y-3">
                                {searchResults.map((result, index) => (
                                    <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="text-sm text-slate-700 dark:text-slate-300">
                                                    {result.content || 'Contenu du document'}
                                                </p>
                                                {result.metadata?.fileName && (
                                                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                                                        📄 {result.metadata.fileName}
                                                    </p>
                                                )}
                                                {result.metadata?.filePath && (
                                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                        📁 {result.metadata.filePath}
                                                    </p>
                                                )}
                                                {result.contentType && (
                                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                        Type: {result.contentType}
                                                    </p>
                                                )}
                                            </div>
                                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                                                #{index + 1}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-3">
                                    <FaSearch className="w-6 h-6 text-slate-400" />
                                </div>
                                <p className="text-slate-500 dark:text-slate-400">Aucun résultat trouvé</p>
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Essayez une autre requête</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ========== DOCUMENTS LIST ========== */}
            {documents.length > 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FaList className="w-5 h-5 text-slate-500" />
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Documents indexés</h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 dark:text-slate-400">{documents.length} document(s)</span>
                            <button
                                onClick={handleClearAll}
                                className="px-3 py-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                            >
                                <FaTrash className="w-3 h-3 inline mr-1" />
                                Tout supprimer
                            </button>
                        </div>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {documents.map((doc) => (
                            <div key={doc.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        doc.status === 'INDEXED'
                                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                                            : doc.status === 'PROCESSING'
                                            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                                            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                    }`}>
                                        {doc.status === 'INDEXED' ? <FaCheckCircle className="w-5 h-5" /> : <FaSpinner className="w-5 h-5 animate-spin" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-white text-sm">{doc.fileName}</p>
                                        <div className="flex items-center gap-3 mt-0.5">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">{doc.chunkCount} chunks</span>
                                            <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">{doc.fileType}</span>
                                            <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                {new Date(doc.indexedAt).toLocaleString()}
                                            </span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                                                doc.status === 'INDEXED'
                                                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                                                    : doc.status === 'PROCESSING'
                                                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                                                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                            }`}>
                                                {doc.status === 'INDEXED' ? '✅ Indexé' : doc.status === 'PROCESSING' ? '⏳ En cours' : '❌ Échoué'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={handleClearAll}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                >
                                    <FaTrash className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-12 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center">
                        <FaDatabase className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">Aucun document indexé</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Commencez par uploader et indexer vos documents via le bouton ci-dessus.
                    </p>
                </div>
            )}
        </div>
    );
}