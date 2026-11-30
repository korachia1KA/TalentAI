// src/components/AIAnalysisPanel.tsx
import { useState, useCallback, useEffect } from 'react'
import { aiService } from '@/services/ai.service'
import type { ScreeningResponse, AgenticScreeningResponse } from '@/services/ai.service'
import { FaSpinner, FaBrain, FaCheckCircle, FaExclamationTriangle, FaSync, FaMagic, FaRobot, FaFileAlt } from 'react-icons/fa'

interface AIAnalysisPanelProps {
    cvFileId?: string;           // ✅ ID du fichier CV
    lettreMotivationId?: string; // ✅ ID de la lettre de motivation
    jobDescription: string;
    jobTitle?: string;
    candidatureId: string;
    onAnalysisComplete?: (result: any) => void;
}

export const AIAnalysisPanel: React.FC<AIAnalysisPanelProps> = ({
                                                                    cvFileId,
                                                                    lettreMotivationId,
                                                                    jobDescription,
                                                                    jobTitle,
                                                                    candidatureId,
                                                                    onAnalysisComplete
                                                                }) => {
    const [mode, setMode] = useState<'standard' | 'rag' | 'agentic' | 'mcp'>('standard')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [screeningResult, setScreeningResult] = useState<ScreeningResponse | null>(null)
    const [agenticResult, setAgenticResult] = useState<AgenticScreeningResponse | null>(null)
    const [mcpResult, setMcpResult] = useState<any>(null)
    const [activeTab, setActiveTab] = useState<'result' | 'details' | 'guide'>('result')

    // ✅ Vérifier si les fichiers sont disponibles
    const hasCv = !!cvFileId
    const hasLettre = !!lettreMotivationId

    // ✅ Lancer l'analyse - Le backend récupère les fichiers via leurs IDs
    const handleAnalyze = useCallback(async () => {
        if (!cvFileId) {
            setError('Aucun CV trouvé pour cette candidature')
            return
        }

        setIsLoading(true)
        setError(null)

        try {
            // ✅ Le frontend envoie les IDs des fichiers
            const request = {
                cvFileId: cvFileId,                    // 🔑 ID du CV
                lettreMotivationId: lettreMotivationId, // 🔑 ID de la lettre (peut être null)
                jobDescription: jobDescription,
                jobTitle: jobTitle || 'Poste non spécifié'
            }

            let result
            switch (mode) {
                case 'rag':
                    result = await aiService.analyzeWithRAG(request)
                    setScreeningResult(result)
                    break
                case 'agentic':
                    result = await aiService.analyzeAgentic(request)
                    setAgenticResult(result)
                    break
                case 'mcp':
                    result = await aiService.analyzeWithMCP(request)
                    setMcpResult(result)
                    break
                default:
                    result = await aiService.analyzeResume(request)
                    setScreeningResult(result)
            }

            if (onAnalysisComplete) {
                onAnalysisComplete(result)
            }
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Erreur lors de l\'analyse')
        } finally {
            setIsLoading(false)
        }
    }, [cvFileId, lettreMotivationId, jobDescription, jobTitle, mode, onAnalysisComplete])

    // Helper pour la couleur du score
    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-600 dark:text-emerald-400'
        if (score >= 60) return 'text-blue-600 dark:text-blue-400'
        if (score >= 40) return 'text-amber-600 dark:text-amber-400'
        return 'text-red-600 dark:text-red-400'
    }

    const getScoreBarColor = (score: number) => {
        if (score >= 80) return 'bg-emerald-500'
        if (score >= 60) return 'bg-blue-500'
        if (score >= 40) return 'bg-amber-500'
        return 'bg-red-500'
    }

    const getRecommendationBadge = (recommendation: string) => {
        const config: Record<string, { color: string; label: string; icon: JSX.Element }> = {
            'STRONG_INTERVIEW': {
                color: 'bg-emerald-500',
                icon: <FaMagic className="w-3 h-3" />,
                label: 'Entretien Prioritaire'
            },
            'INTERVIEW': {
                color: 'bg-blue-500',
                icon: <FaMagic className="w-3 h-3" />,
                label: 'Entretien'
            },
            'CONSIDER': {
                color: 'bg-amber-500',
                icon: <FaMagic className="w-3 h-3" />,
                label: 'À Considérer'
            },
            'REVIEW': {
                color: 'bg-orange-500',
                icon: <FaMagic className="w-3 h-3" />,
                label: 'À Réviser'
            },
            'REJECT': {
                color: 'bg-red-500',
                icon: <FaMagic className="w-3 h-3" />,
                label: 'À Rejeter'
            },
        }
        return config[recommendation] || config['REVIEW']
    }

    // Rendu du résultat standard
    const renderStandardResult = () => {
        if (!screeningResult) return null

        const result = screeningResult
        const recommendation = getRecommendationBadge(result.recommendation)

        return (
            <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center border-4 ${
                        result.compatibilityScore >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500' :
                            result.compatibilityScore >= 60 ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-500' :
                                result.compatibilityScore >= 40 ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-500' :
                                    'bg-red-50 dark:bg-red-950/30 border-red-500'
                    }`}>
            <span className={`text-2xl font-bold ${getScoreColor(result.compatibilityScore)}`}>
              {Math.round(result.compatibilityScore)}%
            </span>
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Score de compatibilité</span>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${recommendation.color}`}>
                {recommendation.icon}
                                {recommendation.label}
              </span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-2">
                            <div
                                className={`h-full rounded-full transition-all duration-1000 ${getScoreBarColor(result.compatibilityScore)}`}
                                style={{ width: `${Math.min(100, Math.max(0, result.compatibilityScore))}%` }}
                            />
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <FaMagic className="w-3 h-3" />
                  {result.modelUsed}
              </span>
                            <span className="flex items-center gap-1">
                Confiance: {result.confidenceLevel}
              </span>
                        </div>
                    </div>
                </div>

                {/* Compétences */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-2">
                            <FaCheckCircle className="w-3.5 h-3.5" />
                            Correspondantes ({result.matchingSkills?.length || 0})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {result.matchingSkills?.map((skill, idx) => (
                                <span key={idx} className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-medium">
                  {skill}
                </span>
                            ))}
                            {(!result.matchingSkills || result.matchingSkills.length === 0) && (
                                <span className="text-xs text-gray-400 dark:text-gray-500 italic">Aucune</span>
                            )}
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5 mb-2">
                            <FaExclamationTriangle className="w-3.5 h-3.5" />
                            Manquantes ({result.missingSkills?.length || 0})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {result.missingSkills?.map((skill, idx) => (
                                <span key={idx} className="px-2.5 py-1 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-xs font-medium">
                  {skill}
                </span>
                            ))}
                            {(!result.missingSkills || result.missingSkills.length === 0) && (
                                <span className="text-xs text-gray-400 dark:text-gray-500 italic">Aucune</span>
                            )}
                        </div>
                    </div>
                </div>

                {result.justification && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-800/30">
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">📌 Justification</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{result.justification}</p>
                    </div>
                )}
            </div>
        )
    }

    // État de chargement
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <FaSpinner className="w-10 h-10 animate-spin text-blue-500" />
                <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">Analyse IA en cours...</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">Mode: {mode.toUpperCase()}</p>
                <div className="w-full max-w-xs mt-4 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse" style={{ width: '60%' }} />
                </div>
            </div>
        )
    }

    // Erreur
    if (error) {
        return (
            <div className="text-center py-8">
                <FaExclamationTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Erreur d'analyse</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{error}</p>
                <button
                    onClick={handleAnalyze}
                    className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                    Réessayer
                </button>
            </div>
        )
    }

    // Résultat
    if (screeningResult || agenticResult || mcpResult) {
        return (
            <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-2">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-2">Résultat:</span>
                    <button
                        onClick={() => setActiveTab('result')}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                            activeTab === 'result'
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                        Synthèse
                    </button>
                    <button
                        onClick={() => setActiveTab('details')}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                            activeTab === 'details'
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                        Détails
                    </button>
                    {agenticResult && (
                        <button
                            onClick={() => setActiveTab('guide')}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                                activeTab === 'guide'
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                    : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                            Guide
                        </button>
                    )}
                </div>
                <div className="min-h-[200px]">
                    {activeTab === 'result' && renderStandardResult()}
                    {activeTab === 'details' && renderStandardResult()}
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={handleAnalyze}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                    >
                        <FaSync className="w-3 h-3" />
                        Relancer
                    </button>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
            Mode: {mode.toUpperCase()}
          </span>
                </div>
            </div>
        )
    }

    // État initial
    return (
        <div className="space-y-4">
            {/* Indicateurs des fichiers disponibles */}
            <div className="flex flex-col gap-2">
                {hasCv && (
                    <div className="flex items-center gap-2 p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800">
                        <FaCheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs text-emerald-700 dark:text-emerald-300">
              CV disponible (ID: {cvFileId.substring(0, 8)})
            </span>
                    </div>
                )}
                {hasLettre && (
                    <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
                        <FaCheckCircle className="w-4 h-4 text-blue-500" />
                        <span className="text-xs text-blue-700 dark:text-blue-300">
              Lettre de motivation disponible (ID: {lettreMotivationId.substring(0, 8)})
            </span>
                    </div>
                )}
                {!hasCv && (
                    <div className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                        <FaExclamationTriangle className="w-4 h-4 text-amber-500" />
                        <span className="text-xs text-amber-700 dark:text-amber-300">
              Aucun CV trouvé pour cette candidature
            </span>
                    </div>
                )}
            </div>

            {/* Mode selector */}
            <div className="grid grid-cols-4 gap-2">
                {(['standard', 'rag', 'agentic', 'mcp'] as const).map((m) => (
                    <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
                            mode === m
                                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-700'
                                : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                    >
            <span className="block text-lg mb-0.5">
              {m === 'standard' && '📋'}
                {m === 'rag' && '📚'}
                {m === 'agentic' && '🤖'}
                {m === 'mcp' && '🔌'}
            </span>
                        {m.toUpperCase()}
                    </button>
                ))}
            </div>

            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {mode === 'standard' && 'Analyse standard avec prompt engineering avancé et few-shot examples.'}
                    {mode === 'rag' && 'Analyse enrichie par RAG (Retrieval-Augmented Generation) avec base vectorielle.'}
                    {mode === 'agentic' && 'Analyse multi-agents (Parser, Matcher, SoftSkills, Interviewer).'}
                    {mode === 'mcp' && 'Analyse avec MCP (Model Context Protocol) pour un contexte étendu.'}
                </p>
            </div>

            <button
                onClick={handleAnalyze}
                disabled={!hasCv}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FaBrain className="w-4 h-4" />
                Lancer l'analyse IA
                <span className="text-xs opacity-70">({mode.toUpperCase()})</span>
            </button>
        </div>
    )
}