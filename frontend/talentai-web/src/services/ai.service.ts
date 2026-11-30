// src/services/ai.service.ts
import { apiClient } from '@/api/client'

// ============================================================
// STORAGE KEYS
// ============================================================
const STORAGE_KEYS = {
    USER: 'talentai_user',
    ACCESS_TOKEN: 'talentai_access_token',
    REFRESH_TOKEN: 'talentai_refresh_token',
};

// ============================================================
// TYPES
// ============================================================
export interface ParsedResume {
    name: string;
    contact: { email: string; phone: string; location: string };
    skills: { name: string; proficiency: string }[];
    experience: { company: string; title: string; startDate: string; endDate: string; description: string; technologies: string[] }[];
    education: { school: string; degree: string; field: string; startDate: string; endDate: string }[];
    certifications: { name: string; issuer: string; date: string }[];
    languages: { name: string; proficiency: string }[];
    projects: { name: string; description: string; technologies: string[] }[];
}

export interface MatchAnalysis {
    compatibilityScore: number;
    matchingSkills: string[];
    missingSkills: string[];
    partialSkills: string[];
    justification: string;
    summary: string;
    recommendation: string;
    confidenceLevel: string;
    estimatedAccuracy: number;
}

export interface SoftSkillsAnalysis {
    culturalAlignment: number;
    softSkillsDetected: string[];
    strengths: string[];
    weaknesses: string[];
    synthesis: string;
    recommendation: string;
}

export interface InterviewGuide {
    technicalQuestions: string[];
    probingQuestions: string[];
    behavioralQuestions: string[];
    redFlags: string[];
    greenFlags: string[];
    scoringRubric: Record<string, string>;
    overallStrategy: string;
}

export interface UnifiedAnalysisResponse {
    sessionId: string;
    analysisId: string;
    parsedResume: ParsedResume;
    matchAnalysis: MatchAnalysis;
    softSkills: SoftSkillsAnalysis;
    interviewGuide: InterviewGuide;
    summary: string;
    recommendation: 'STRONG_INTERVIEW' | 'INTERVIEW' | 'CONSIDER' | 'REVIEW' | 'REJECT';
    overallScore: number;
    processingTimeMs: number;
    modelUsed: string;
    ragUsed: boolean;
    mcpUsed: boolean;
    fineTuningUsed: boolean;
    ragSources?: string[];
    mcpSessionId?: string;
    error?: string;
}

export interface AnalysisRequest {
    candidatureId: string;
    recruteurId?: string;
    candidatId?: string;
    resumeText?: string;
    motivationLetter?: string;
    jobDescription: string;
    jobTitle?: string;
    cvUrl?: string;
    lettreUrl?: string;
    cvFileId?: string;
    lettreFileId?: string;
    recruteurEmail?: string;
    recruteurPrenom?: string;
    candidatPrenom?: string;
    candidatNom?: string;
    offreId?: string;
    offreTitre?: string;
}

export interface AnalyseCompleteDTO {
    scoreTechnique: number;
    justification: string;
    competencesValidees: string[];
    competencesManquantes: string[];
    competencesPartielles: string[];
    recommandation: string;
    alignementCulturel: number;
    softSkillsDetectees: string[];
    forces: string[];
    faiblesses: string[];
    syntheseSoftSkills: string;
    questionsTechniques: string[];
    questionsApprofondissement: string[];
    questionsComportementales: string[];
    pointsForts: string[];
    zonesOmbre: string[];
    competencesEvaluer: string[];
    strategieGlobale: string;
    niveauDifficulte: string;
    dureeEstimee: number;
    scoreGlobal: number;
    recommandationFinale: string;
    resumeCandidat: string;
    modeleUtilise: string;
    tempsAnalyseMs: number;
    ragUtilise: boolean;
    mcpUtilise: boolean;
    fineTuningUtilise: boolean;
    sessionId: string;
    candidatureId: string;
    niveauConfiance: string;
    estimationPrecision: number;
}

export interface TrainingSession {
    sessionId: string;
    modelName: string;
    status: 'STARTED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    startTime: string;
    endTime?: string;
    samples: number;
}

export interface FineTuningStatus {
    enabled: boolean;
    dataPath: string;
    modelName: string;
    epochs: number;
    batchSize: number;
    modelAvailable: boolean;
    modelActive: boolean;
    dataCount: number;
    sessions: TrainingSession[];
}

// ============================================================
// AI SERVICE UNIFIÉ
// ============================================================
class AIService {
    private readonly DEFAULT_TIMEOUT = 2000000;

    private getUserIdFromStorage(): string | null {
        try {
            const userStr = localStorage.getItem(STORAGE_KEYS.USER);
            if (userStr) {
                const user = JSON.parse(userStr);
                return user?.id || user?.userId || user?.sub || null;
            }
            return null;
        } catch {
            return null;
        }
    }

    private getTokenFromStorage(): string | null {
        return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }

    // ============================================================
    // ANALYSE
    // ============================================================
    async analyze(request: AnalysisRequest): Promise<UnifiedAnalysisResponse> {
        const response = await apiClient.post('/ai/analysis/analyze/full', request, {
            params: { enableRAG: true, enableMCP: true, enableFineTuning: false },
            timeout: this.DEFAULT_TIMEOUT
        });
        return response.data;
    }

    async analyzeWithOptions(
        request: AnalysisRequest,
        options: { enableRAG: boolean; enableMCP: boolean; enableFineTuning: boolean }
    ): Promise<UnifiedAnalysisResponse> {
        const response = await apiClient.post('/ai/analysis/analyze/full', request, {
            params: {
                enableRAG: options.enableRAG,
                enableMCP: options.enableMCP,
                enableFineTuning: options.enableFineTuning
            },
            timeout: this.DEFAULT_TIMEOUT
        });
        return response.data;
    }

    async analyzeWithFileIds(request: AnalysisRequest): Promise<UnifiedAnalysisResponse> {
        const response = await apiClient.post('/ai/analysis/analyze/file-ids', null, {
            params: {
                candidatureId: request.candidatureId,
                cvFileId: request.cvFileId,
                lettreFileId: request.lettreFileId,
                jobDescription: request.jobDescription,
                jobTitle: request.jobTitle || '',
                recruteurId: request.recruteurId || '',
                candidatId: request.candidatId || ''
            },
            timeout: this.DEFAULT_TIMEOUT
        });
        return response.data;
    }

    async analyzeWithUrls(request: AnalysisRequest): Promise<UnifiedAnalysisResponse> {
        const response = await apiClient.post('/ai/analysis/analyze/urls', null, {
            params: {
                candidatureId: request.candidatureId,
                cvUrl: request.cvUrl,
                lettreUrl: request.lettreUrl || '',
                jobDescription: request.jobDescription,
                jobTitle: request.jobTitle || '',
                recruteurId: request.recruteurId || '',
                candidatId: request.candidatId || ''
            },
            timeout: this.DEFAULT_TIMEOUT
        });
        return response.data;
    }

    async getAnalyseComplete(candidatureId: string): Promise<AnalyseCompleteDTO | null> {
        try {
            const response = await apiClient.get(`/candidatures/${candidatureId}/analyse-complete`);
            if (response.status === 404 || !response.data || Object.keys(response.data).length === 0) {
                return null;
            }
            return response.data as AnalyseCompleteDTO;
        } catch (error: any) {
            if (error.response?.status === 404) return null;
            console.error('❌ Erreur récupération analyse complète:', error);
            throw error;
        }
    }

    // ============================================================
    // HEALTH & STATUS
    // ============================================================
    async health(): Promise<string> {
        const response = await apiClient.get('/ai/analysis/health');
        return response.data;
    }

    async getSystemStatus(): Promise<{
        system: string;
        chatModel: string;
        embeddingModel: string;
        ragEnabled: boolean;
        mcpEnabled: boolean;
        fineTuningAvailable: boolean;
        fineTuningActive: boolean;
        fineTuningModel: string;
    }> {
        const response = await apiClient.get('/ai/analysis/status');
        return response.data;
    }

    // ============================================================
    // FINE-TUNING
    // ============================================================
    async getFineTuningStatus(): Promise<FineTuningStatus> {
        const response = await apiClient.get('/ai/fine-tuning/status');
        return response.data;
    }

    async uploadDataset(file: File, proprietaireId?: string): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);

        const ownerId = proprietaireId || this.getUserIdFromStorage();
        if (!ownerId) {
            throw new Error('proprietaireId est requis. Veuillez vous reconnecter.');
        }
        formData.append('proprietaireId', ownerId);

        const token = this.getTokenFromStorage();
        const response = await apiClient.post('/ai/fine-tuning/upload-dataset', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            },
            timeout: 120000,
        });
        return response.data;
    }

    async checkDatasetExists(): Promise<any> {
        const response = await apiClient.get('/ai/fine-tuning/check-dataset');
        return response.data;
    }

    async prepareDataFromUrl(fileUrl: string): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/prepare/url', null, { params: { fileUrl } });
        return response.data;
    }

    async prepareDataFromFileId(fileId: string): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/prepare/file-id', null, { params: { fileId } });
        return response.data;
    }

    async prepareDataFromLocalFile(filePath: string): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/prepare/local', null, { params: { filePath } });
        return response.data;
    }

    async prepareFineTuningData(): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/prepare');
        return response.data;
    }

    async generateModelfile(): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/generate-modelfile');
        return response.data;
    }

    async startFineTuning(): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/start');
        return response.data;
    }

    async createFineTunedModel(): Promise<any> {
        const response = await apiClient.post('/ai/fine-tuning/create-model');
        return response.data;
    }

    async getTrainingSessionStatus(sessionId: string): Promise<any> {
        const response = await apiClient.get(`/ai/fine-tuning/session/${sessionId}`);
        return response.data;
    }

    async listTrainingSessions(): Promise<TrainingSession[]> {
        const response = await apiClient.get('/ai/fine-tuning/sessions');
        return response.data;
    }

    async isFineTunedModelAvailable(): Promise<{ available: boolean; modelName: string }> {
        const response = await apiClient.get('/ai/fine-tuning/model/available');
        return response.data;
    }

    async toggleFineTunedModel(active: boolean): Promise<any> {
        const response = await apiClient.post(`/ai/fine-tuning/toggle/${active}`);
        return response.data;
    }

    async fineTuningHealth(): Promise<string> {
        const response = await apiClient.get('/ai/fine-tuning/health');
        return response.data;
    }


async getRAGStatus(): Promise<any> {
    const response = await apiClient.get('/ai/rag/status');
    return response.data;
}

async listRAGDocuments(): Promise<any[]> {
    const response = await apiClient.get('/ai/rag/documents');
    return response.data;
}

async uploadRAGDocument(file: File, proprietaireId: string): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('proprietaireId', proprietaireId);

    const response = await apiClient.post('/ai/rag/index', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
    });
    return response.data;
}

async searchRAG(query: string, topK: number = 5): Promise<any[]> {
    const response = await apiClient.get('/ai/rag/search', {
        params: { query, topK }
    });
    return response.data;
}

async deleteRAGDocument(documentId: string): Promise<void> {
    await apiClient.delete(`/ai/rag/documents/${documentId}`);
}

async clearRAGDocuments(): Promise<void> {
    await apiClient.delete('/ai/rag/documents');
}
}

export const aiService = new AIService();