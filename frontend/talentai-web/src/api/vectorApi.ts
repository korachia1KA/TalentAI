// src/api/vectorApi.ts

import { apiClient } from './client';

export interface VectorSearchResult {
    id: string;
    content: string;
    contentType: string;
    metadata?: Record<string, any>;
}

export interface VectorStats {
    totalDocuments: number;
    contentTypeStats: Record<string, number>;
    embeddingModel: string;
}

class VectorApi {
    // ============================================================
    // UPLOAD
    // ============================================================

    async uploadFile(file: File): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post('/ai/vector/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }

    // ============================================================
    // INDEX
    // ============================================================

    async indexFile(filePath: string, contentType: string = 'DOCUMENT', metadata?: Record<string, any>): Promise<any> {
        const formData = new FormData();
        formData.append('filePath', filePath);
        formData.append('contentType', contentType);
        if (metadata) {
            formData.append('metadata', JSON.stringify(metadata));
        }
        const response = await apiClient.post('/ai/vector/index', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }

    // ============================================================
    // UPLOAD + INDEX
    // ============================================================

    async uploadAndIndex(file: File, contentType: string = 'DOCUMENT', metadata?: Record<string, any>): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('contentType', contentType);
        if (metadata) {
            formData.append('metadata', JSON.stringify(metadata));
        }
        const response = await apiClient.post('/ai/vector/upload-and-index', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }

    // ============================================================
    // RECHERCHE - ✅ CORRIGÉE AVEC URLSearchParams
    // ============================================================

    async search(query: string, topK: number = 5, threshold: number = 0.7): Promise<VectorSearchResult[]> {
        // ✅ Utiliser URLSearchParams au lieu de FormData
        const params = new URLSearchParams();
        params.append('query', query);
        params.append('topK', String(topK));
        params.append('threshold', String(threshold));

        const response = await apiClient.post('/ai/vector/search', params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        return response.data.results || [];
    }

    async searchByType(query: string, contentType: string, topK: number = 5, threshold: number = 0.7): Promise<VectorSearchResult[]> {
        const params = new URLSearchParams();
        params.append('query', query);
        params.append('contentType', contentType);
        params.append('topK', String(topK));
        params.append('threshold', String(threshold));

        const response = await apiClient.post('/ai/vector/search/type', params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        return response.data.results || [];
    }

    // ============================================================
    // ADMIN
    // ============================================================

    async clearDatabase(): Promise<any> {
        const response = await apiClient.delete('/ai/vector/clear');
        return response.data;
    }

    async getStats(): Promise<VectorStats> {
        const response = await apiClient.get('/ai/vector/stats');
        return response.data;
    }
}

export const vectorApi = new VectorApi();