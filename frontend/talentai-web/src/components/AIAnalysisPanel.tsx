// src/components/AIAnalysisPanel.tsx
import { useState, useEffect } from 'react';
import { aiService } from '@/services/ai.service';
import {
    FaBrain,
    FaSpinner,
    FaCheckCircle,
    FaExclamationTriangle,
    FaRocket,
    FaChartLine,
    FaUsers,
    FaLightbulb,
    FaShieldAlt,
    FaCog,
    FaStar,
    FaClock,
    FaRedo,
    FaInfoCircle,
    FaTimes,
    FaCheck,
    FaUserCheck,
    FaUserTimes,
    FaHourglassHalf,
    FaFileAlt,
    FaTag
} from 'react-icons/fa';

interface AIAnalysisPanelProps {
    candidatureId: string;
    cvFileId?: string;
    lettreFileId?: string;
    jobDescription: string;
    jobTitle: string;
    recruteurId: string;
    recruteurEmail: string;
    recruteurPrenom: string;
    candidatId: string;
    candidatPrenom: string;
    candidatNom: string;
    offreId: string;
    offreTitre: string;
    onAnalysisComplete?: (result: any) => void;
    onAnalysisError?: (error: string) => void;
}

interface AnalyseComplete {
    // Score Matching
    scoreTechnique: number;
    justification: string;
    competencesValidees: string[];
    competencesManquantes: string[];
    competencesPartielles: string[];
    recommandation: string;

    // Soft Skills
    alignementCulturel: number;
    softSkillsDetectees: string[];
    forces: string[];
    faiblesses: string[];
    syntheseSoftSkills: string;

    // Guide Entretien
    questionsTechniques: string[];
    questionsApprofondissement: string[];
    questionsComportementales: string[];
    pointsForts: string[];
    zonesOmbre: string[];
    competencesEvaluer: string[];
    strategieGlobale: string;
    niveauDifficulte: string;
    dureeEstimee: number;

    // Synthèse Globale
    scoreGlobal: number;
    recommandationFinale: string;
    resumeCandidat: string;
    modeleUtilise: string;
    tempsAnalyseMs: number;
    ragUtilise: boolean;
    mcpUtilise: boolean;
    fineTuningUtilise: boolean;

    // Métadonnées
    sessionId: string;
    candidatureId: string;
    niveauConfiance: string;
    estimationPrecision: number;
}

export function AIAnalysisPanel({
    candidatureId,
    cvFileId,
    lettreFileId,
    jobDescription,
    jobTitle,
    recruteurId,
    recruteurEmail,
    recruteurPrenom,
    candidatId,
    candidatPrenom,
    candidatNom,
    offreId,
    offreTitre,
    onAnalysisComplete,
    onAnalysisError
}: AIAnalysisPanelProps) {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AnalyseComplete | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isAnalyseExistante, setIsAnalyseExistante] = useState(false);
    const [reloadTrigger, setReloadTrigger] = useState(0);

    // ✅ Charger l'analyse existante au montage
    useEffect(() => {
        loadExistingAnalysis();
    }, [candidatureId, reloadTrigger]);

    const loadExistingAnalysis = async () => {
        try {
            setLoading(true);
            setError(null);

            // ✅ Appel pour récupérer l'analyse complète stockée
            const existingAnalysis = await aiService.getAnalyseComplete(candidatureId);

            if (existingAnalysis) {
                setResult(existingAnalysis);
                setIsAnalyseExistante(true);
            } else {
                setIsAnalyseExistante(false);
                setResult(null);
            }
        } catch (err: any) {
            if (err.response?.status === 404) {
                // Pas d'analyse trouvée - normal
                setIsAnalyseExistante(false);
                setResult(null);
            } else {
                console.error('Erreur chargement analyse:', err);
                setError('Impossible de charger l\'analyse existante');
            }
        } finally {
            setLoading(false);
        }
    };

    // ✅ Recharger l'analyse existante
    const handleReload = () => {
        setReloadTrigger(prev => prev + 1);
    };

    // ✅ Score color
    const getScoreColor = (score: number | null | undefined) => {
        if (score === null || score === undefined) return 'text-slate-400';
        if (score >= 80) return 'text-emerald-600 dark:text-emerald-400';
        if (score >= 60) return 'text-blue-600 dark:text-blue-400';
        if (score >= 40) return 'text-amber-600 dark:text-amber-400';
        return 'text-rose-600 dark:text-rose-400';
    };

    const getScoreBarColor = (score: number | null | undefined) => {
        if (score === null || score === undefined) return 'bg-slate-200';
        if (score >= 80) return 'bg-emerald-500';
        if (score >= 60) return 'bg-blue-500';
        if (score >= 40) return 'bg-amber-500';
        return 'bg-rose-500';
    };

    const getScoreRingColor = (score: number | null | undefined) => {
        if (score === null || score === undefined) return '#94a3b8';
        if (score >= 80) return '#10b981';
        if (score >= 60) return '#3b82f6';
        if (score >= 40) return '#f59e0b';
        return '#ef4444';
    };

    const getRecommendationBadge = (recommendation: string) => {
        const config: Record<string, { label: string; color: string; bg: string; icon: JSX.Element }> = {
            'STRONG_INTERVIEW': {
                label: 'Entretien fort',
                color: 'text-emerald-700',
                bg: 'bg-emerald-50 dark:bg-emerald-500/10',
                icon: <FaUserCheck className="w-3.5 h-3.5" />
            },
            'INTERVIEW': {
                label: 'Entretien',
                color: 'text-blue-700',
                bg: 'bg-blue-50 dark:bg-blue-500/10',
                icon: <FaUserCheck className="w-3.5 h-3.5" />
            },
            'CONSIDER': {
                label: 'À considérer',
                color: 'text-amber-700',
                bg: 'bg-amber-50 dark:bg-amber-500/10',
                icon: <FaHourglassHalf className="w-3.5 h-3.5" />
            },
            'REVIEW': {
                label: 'À réviser',
                color: 'text-orange-700',
                bg: 'bg-orange-50 dark:bg-orange-500/10',
                icon: <FaTimes className="w-3.5 h-3.5" />
            },
            'REJECT': {
                label: 'Refusé',
                color: 'text-rose-700',
                bg: 'bg-rose-50 dark:bg-rose-500/10',
                icon: <FaUserTimes className="w-3.5 h-3.5" />
            }
        };
        return config[recommendation] || config['REVIEW'];
    };

    // ✅ ÉTAT DE CHARGEMENT
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-700"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {isAnalyseExistante ? 'Chargement de l\'analyse...' : 'Lancement de l\'analyse IA...'}
                </p>
            </div>
        );
    }

    // ✅ ERREUR
    if (error) {
        return (
            <div className="text-center py-8">
                <div className="flex flex-col items-center gap-3">
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-full">
                        <FaExclamationTriangle className="w-6 h-6 text-amber-500" />
                    </div>
                    <p className="text-sm font-medium text-amber-700 dark:text-amber-400">{error}</p>

                </div>
            </div>
        );
    }

    // ✅ PAS D'ANALYSE EXISTANTE - Afficher le bouton pour lancer
    if (!isAnalyseExistante || !result) {
        return (
            <div className="text-center py-10">
                <div className="flex flex-col items-center gap-4">
                    <div className="p-4 bg-gradient-to-br from-blue-100 to-violet-100 dark:from-blue-900/20 dark:to-violet-900/20 rounded-2xl">
                        <FaBrain className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Analyse IA non disponible
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1">
                            Aucune analyse n'a encore été réalisée pour cette candidature.
                            Lancez l'analyse pour obtenir une évaluation complète.
                        </p>
                    </div>

                    {!cvFileId && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                            ⚠️ Aucun CV disponible pour l'analyse
                        </p>
                    )}
                </div>
            </div>
        );
    }

    // ✅ ANALYSE EXISTANTE - AFFICHAGE COMPLET
    const recommendationBadge = getRecommendationBadge(result.recommandationFinale);

    return (
        <div className="space-y-6">
            {/* ============================================================
                EN-TÊTE AVEC SCORE
                ============================================================ */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 flex-shrink-0">
                        <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
                            <circle cx="40" cy="40" r="34" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                            <circle
                                cx="40" cy="40" r="34" fill="none"
                                stroke={getScoreRingColor(result.scoreGlobal)}
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 34}`}
                                strokeDashoffset={`${2 * Math.PI * 34 * (1 - Math.min(100, Math.max(0, result.scoreGlobal || 0)) / 100)}`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className={`text-xl font-bold font-display ${getScoreColor(result.scoreGlobal)}`}>
                                {Math.round(result.scoreGlobal || 0)}%
                            </span>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                                Analyse IA
                            </h3>
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${recommendationBadge.bg} ${recommendationBadge.color}`}>
                                {recommendationBadge.icon}
                                {recommendationBadge.label}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                            <span className="flex items-center gap-1">
                                <FaBrain className="w-3 h-3" />
                                {result.modeleUtilise || 'llama3.2'}
                            </span>
                            <span className="w-px h-3 bg-slate-300 dark:bg-slate-600"></span>
                            <span className="flex items-center gap-1">
                                <FaClock className="w-3 h-3" />
                                {result.tempsAnalyseMs ? `${(result.tempsAnalyseMs / 1000).toFixed(1)}s` : '—'}
                            </span>
                            <span className="w-px h-3 bg-slate-300 dark:bg-slate-600"></span>
                            <span className="flex items-center gap-1">
                                <FaShieldAlt className="w-3 h-3" />
                                Confiance: {result.niveauConfiance || 'MEDIUM'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                  </div>
            </div>

            {/* ============================================================
                RÉSULTAT DÉTAILLÉ
                ============================================================ */}

            {/* 1. SCORE TECHNIQUE + JUSTIFICATION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            Score technique
                        </h4>
                        <span className={`text-lg font-bold font-display ${getScoreColor(result.scoreTechnique)}`}>
                            {Math.round(result.scoreTechnique || 0)}%
                        </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-700 ${getScoreBarColor(result.scoreTechnique)}`}
                            style={{ width: `${Math.min(100, Math.max(0, result.scoreTechnique || 0))}%` }}
                        />
                    </div>
                    {result.justification && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                            {result.justification}
                        </p>
                    )}
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                        Soft Skills
                    </h4>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600 dark:text-slate-300">Alignement culturel</span>
                        <span className={`text-lg font-bold font-display ${getScoreColor(result.alignementCulturel ? result.alignementCulturel * 100 : 0)}`}>
                            {Math.round((result.alignementCulturel || 0) * 100)}%
                        </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1">
                        <div
                            className={`h-full rounded-full transition-all duration-700 ${getScoreBarColor(result.alignementCulturel ? result.alignementCulturel * 100 : 0)}`}
                            style={{ width: `${Math.min(100, Math.max(0, (result.alignementCulturel || 0) * 100))}%` }}
                        />
                    </div>
                    {result.softSkillsDetectees && result.softSkillsDetectees.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                            {result.softSkillsDetectees.map((skill, i) => (
                                <span key={i} className="px-2 py-0.5 bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs rounded-full border border-violet-200 dark:border-violet-800/30">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* 2. COMPÉTENCES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800/30">
                    <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FaCheckCircle className="w-3.5 h-3.5" />
                        Compétences validées ({result.competencesValidees?.length || 0})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                        {result.competencesValidees?.map((skill, i) => (
                            <span key={i} className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs rounded-lg border border-emerald-200 dark:border-emerald-800/30">
                                {skill}
                            </span>
                        ))}
                        {(!result.competencesValidees || result.competencesValidees.length === 0) && (
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 italic">Aucune compétence validée</span>
                        )}
                    </div>
                </div>

                <div className="p-4 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-200 dark:border-rose-800/30">
                    <h4 className="text-xs font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FaTimes className="w-3.5 h-3.5" />
                        Compétences manquantes ({result.competencesManquantes?.length || 0})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                        {result.competencesManquantes?.map((skill, i) => (
                            <span key={i} className="px-2.5 py-1 bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs rounded-lg border border-rose-200 dark:border-rose-800/30">
                                {skill}
                            </span>
                        ))}
                        {(!result.competencesManquantes || result.competencesManquantes.length === 0) && (
                            <span className="text-xs text-rose-600 dark:text-rose-400 italic">Aucune compétence manquante</span>
                        )}
                    </div>
                </div>
            </div>

            {/* 3. FORCES ET FAIBLESSES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-200 dark:border-blue-800/30">
                    <h4 className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FaStar className="w-3.5 h-3.5" />
                        Points forts
                    </h4>
                    <ul className="space-y-1.5">
                        {result.forces?.map((force, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                <FaCheck className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                {force}
                            </li>
                        ))}
                        {(!result.forces || result.forces.length === 0) && (
                            <li className="text-xs text-slate-500 dark:text-slate-400 italic">Aucun point fort identifié</li>
                        )}
                    </ul>
                </div>

                <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800/30">
                    <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FaExclamationTriangle className="w-3.5 h-3.5" />
                        Points d'attention
                    </h4>
                    <ul className="space-y-1.5">
                        {result.faiblesses?.map((faiblesse, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                <FaTimes className="w-3.5 h-3.5 text-rose-500 mt-0.5 flex-shrink-0" />
                                {faiblesse}
                            </li>
                        ))}
                        {(!result.faiblesses || result.faiblesses.length === 0) && (
                            <li className="text-xs text-slate-500 dark:text-slate-400 italic">Aucun point d'attention identifié</li>
                        )}
                    </ul>
                </div>
            </div>

            {/* 4. GUIDE D'ENTRETIEN */}
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-800/30">
                <h4 className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <FaLightbulb className="w-3.5 h-3.5" />
                    Guide d'entretien
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Questions techniques */}
                    <div>
                        <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                            <FaCog className="w-3.5 h-3.5 text-indigo-500" />
                            Questions techniques
                        </h5>
                        <ul className="space-y-1.5">
                            {result.questionsTechniques?.map((q, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                                    <span className="text-indigo-500 font-bold text-xs mt-0.5">{i+1}.</span>
                                    {q}
                                </li>
                            ))}
                            {(!result.questionsTechniques || result.questionsTechniques.length === 0) && (
                                <li className="text-xs text-slate-500 dark:text-slate-400 italic">Aucune question technique</li>
                            )}
                        </ul>
                    </div>

                    {/* Questions comportementales */}
                    <div>
                        <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                            <FaUsers className="w-3.5 h-3.5 text-indigo-500" />
                            Questions comportementales
                        </h5>
                        <ul className="space-y-1.5">
                            {result.questionsComportementales?.map((q, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                                    <span className="text-indigo-500 font-bold text-xs mt-0.5">{i+1}.</span>
                                    {q}
                                </li>
                            ))}
                            {(!result.questionsComportementales || result.questionsComportementales.length === 0) && (
                                <li className="text-xs text-slate-500 dark:text-slate-400 italic">Aucune question comportementale</li>
                            )}
                        </ul>
                    </div>
                </div>

                {result.strategieGlobale && (
                    <div className="mt-4 pt-4 border-t border-indigo-200 dark:border-indigo-800/30">
                        <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                            <FaInfoCircle className="w-3.5 h-3.5 text-indigo-500" />
                            Stratégie globale
                        </h5>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {result.strategieGlobale}
                        </p>
                    </div>
                )}
            </div>

            {/* 5. RÉSUMÉ CANDIDAT + MÉTADONNÉES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.resumeCandidat && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                        <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <FaFileAlt className="w-3.5 h-3.5" />
                            Résumé du candidat
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {result.resumeCandidat}
                        </p>
                    </div>
                )}

                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FaTag className="w-3.5 h-3.5" />
                        Métadonnées de l'analyse
                    </h4>
                    <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                            <span className="text-slate-500 dark:text-slate-400">Session</span>
                            <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{result.sessionId?.slice(0, 8) || '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 dark:text-slate-400">Modèle</span>
                            <span className="text-slate-700 dark:text-slate-300">{result.modeleUtilise || '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 dark:text-slate-400">Précision estimée</span>
                            <span className="text-slate-700 dark:text-slate-300">{result.estimationPrecision ? `${Math.round(result.estimationPrecision * 100)}%` : '—'}</span>
                        </div>
                        <div className="flex justify-between flex-wrap gap-1">
                            <span className="text-slate-500 dark:text-slate-400">Technologies</span>
                            <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                {result.ragUtilise && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 rounded-full text-[10px]">
                                        RAG
                                    </span>
                                )}
                                {result.mcpUtilise && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 rounded-full text-[10px]">
                                        MCP
                                    </span>
                                )}
                                {result.fineTuningUtilise && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 rounded-full text-[10px]">
                                        Fine-Tuning
                                    </span>
                                )}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}