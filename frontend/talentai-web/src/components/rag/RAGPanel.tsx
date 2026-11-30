// src/components/rag/RAGPanel.tsx
import { useState } from 'react';
import { useRAG } from '@/hooks/useRAG';
import { FaSearch, FaSpinner, FaFileAlt, FaDatabase, FaSync, FaTrash } from 'react-icons/fa';

interface RAGPanelProps {
    onResultSelect?: (content: string) => void;
    initialQuery?: string;
}

export function RAGPanel({ onResultSelect, initialQuery = '' }: RAGPanelProps) {
    const [query, setQuery] = useState(initialQuery);
    const [contentType, setContentType] = useState<string>('ALL');
    const [topK, setTopK] = useState(5);
    const { isLoading, results, search, searchByType, error, clearResults } = useRAG();

    const handleSearch = () => {
        if (!query.trim()) return;

        if (contentType !== 'ALL') {
            searchByType(query, contentType, topK);
        } else {
            search(query, topK);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const contentTypeOptions = [
        { value: 'ALL', label: '📚 Tous' },
        { value: 'OFFRE', label: '💼 Offres' },
        { value: 'CV', label: '📄 CVs' },
        { value: 'COMPETENCE', label: '⚡ Compétences' },
        { value: 'QUESTION', label: '❓ Questions' },
        { value: 'GENERIC', label: '📝 Générique' },
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-950/20 dark:to-blue-950/20">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-600/10 dark:bg-purple-500/10 rounded-xl">
                        <FaDatabase className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Recherche RAG
                    </h2>
                    <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2.5 py-1 rounded-full">
                        Vector Search
                    </span>
                </div>
            </div>

            <div className="p-6 space-y-4">
                {/* Barre de recherche */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Rechercher dans la base vectorielle..."
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={contentType}
                            onChange={(e) => setContentType(e.target.value)}
                            className="px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                            {contentTypeOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select
                            value={topK}
                            onChange={(e) => setTopK(Number(e.target.value))}
                            className="px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                            {[3, 5, 10, 20].map(k => (
                                <option key={k} value={k}>Top {k}</option>
                            ))}
                        </select>
                        <button
                            onClick={handleSearch}
                            disabled={isLoading || !query.trim()}
                            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                            {isLoading ? (
                                <FaSpinner className="w-4 h-4 animate-spin" />
                            ) : (
                                <FaSearch className="w-4 h-4" />
                            )}
                            Rechercher
                        </button>
                    </div>
                </div>

                {/* Erreur */}
                {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
                        ⚠️ {error}
                    </div>
                )}

                {/* Résultats */}
                {results.length > 0 ? (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                {results.length} résultat{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
                            </span>
                            <button
                                onClick={clearResults}
                                className="text-xs text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1"
                            >
                                <FaTrash className="w-3 h-3" />
                                Effacer
                            </button>
                        </div>

                        <div className="space-y-2 max-h-[400px] overflow-y-auto">
                            {results.map((result, index) => (
                                <div
                                    key={result.id}
                                    onClick={() => onResultSelect?.(result.content)}
                                    className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700 cursor-pointer transition-all hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                                                {result.content}
                                            </p>
                                        </div>
                                        <span className="ml-3 flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                                            <FaFileAlt className="w-3 h-3" />
                                            {result.contentType}
                                        </span>
                                    </div>
                                    {result.metadata && (
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {Object.entries(result.metadata).map(([key, value]) => (
                                                <span key={key} className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-400">
                                                    {key}: {String(value).slice(0, 30)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 block">
                                        ID: {result.id.slice(0, 8)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    !isLoading && (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                                <FaDatabase className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                            </div>
                            <p className="text-gray-500 dark:text-gray-400">
                                {query ? 'Aucun résultat trouvé' : 'Effectuez une recherche pour commencer'}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                {query ? 'Essayez d\'autres mots-clés ou ajustez les filtres' : 'Utilisez la recherche sémantique avec RAG'}
                            </p>
                        </div>
                    )
                )}

                {/* Chargement */}
                {isLoading && (
                    <div className="text-center py-8">
                        <FaSpinner className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">Recherche en cours...</p>
                    </div>
                )}
            </div>
        </div>
    );
}