// src/hooks/useRAG.ts
import { useState } from 'react';
import { vectorApi, VectorSearchResult } from '@/api/vectorApi';

interface UseRAGReturn {
    isLoading: boolean;
    results: VectorSearchResult[];
    search: (query: string, topK?: number, threshold?: number) => Promise<void>;
    searchByType: (query: string, contentType: string, topK?: number, threshold?: number) => Promise<void>;
    error: string | null;
    clearResults: () => void;
}

export function useRAG(): UseRAGReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<VectorSearchResult[]>([]);
    const [error, setError] = useState<string | null>(null);

    const search = async (query: string, topK: number = 5, threshold: number = 0.7) => {
        if (!query || query.trim().length < 3) {
            setError('La requête doit contenir au moins 3 caractères');
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const data = await vectorApi.search(query, topK, threshold);
            setResults(data);
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la recherche RAG');
            setResults([]);
        } finally {
            setIsLoading(false);
        }
    };

    const searchByType = async (query: string, contentType: string, topK: number = 5, threshold: number = 0.7) => {
        if (!query || query.trim().length < 3) {
            setError('La requête doit contenir au moins 3 caractères');
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const data = await vectorApi.searchByType(query, contentType, topK, threshold);
            setResults(data);
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la recherche RAG');
            setResults([]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearResults = () => {
        setResults([]);
        setError(null);
    };

    return { isLoading, results, search, searchByType, error, clearResults };
}