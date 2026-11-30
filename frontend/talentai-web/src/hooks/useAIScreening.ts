// src/hooks/useAIScreening.ts
import { useState } from 'react';
import { aiService, ScreeningRequest, ScreeningResponse, AgenticScreeningResponse } from '@/services/ai.service';

interface UseAIScreeningReturn {
    isLoading: boolean;
    error: string | null;
    screeningResult: ScreeningResponse | null;
    agenticResult: AgenticScreeningResponse | null;
    analyzeResume: (request: ScreeningRequest) => Promise<void>;
    analyzeWithAgentic: (request: ScreeningRequest) => Promise<void>;
    reset: () => void;
}

export function useAIScreening(): UseAIScreeningReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [screeningResult, setScreeningResult] = useState<ScreeningResponse | null>(null);
    const [agenticResult, setAgenticResult] = useState<AgenticScreeningResponse | null>(null);

    const analyzeResume = async (request: ScreeningRequest) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await aiService.analyzeResume(request);
            setScreeningResult(result);
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Erreur lors de l\'analyse');
        } finally {
            setIsLoading(false);
        }
    };

    const analyzeWithAgentic = async (request: ScreeningRequest) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await aiService.analyzeAgentic(request);
            setAgenticResult(result);
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Erreur lors de l\'analyse agentique');
        } finally {
            setIsLoading(false);
        }
    };

    const reset = () => {
        setScreeningResult(null);
        setAgenticResult(null);
        setError(null);
        setIsLoading(false);
    };

    return {
        isLoading,
        error,
        screeningResult,
        agenticResult,
        analyzeResume,
        analyzeWithAgentic,
        reset,
    };
}