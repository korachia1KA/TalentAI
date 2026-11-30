import { useEffect, useState } from 'react'
import { candidatureApi } from '@/api/candidatureApi'
import type { AnalyseMLDTO } from '@/types/candidature.types'
import { FaBrain, FaCheckCircle, FaTimesCircle, FaChartBar } from 'react-icons/fa'

const MODELS = ['logistic_regression', 'random_forest', 'xgboost', 'lightgbm', 'catboost']
const MODEL_LABELS: Record<string, string> = {
    logistic_regression: 'Logistic Reg.',
    random_forest: 'Random Forest',
    xgboost: 'XGBoost',
    lightgbm: 'LightGBM',
    catboost: 'CatBoost',
}

interface Props { candidatureId: string }

export function MLAnalysisPanel({ candidatureId }: Props) {
    const [analyses, setAnalyses] = useState<AnalyseMLDTO[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedModel, setSelectedModel] = useState<string>('catboost')
    const [activeTab, setActiveTab] = useState<'shap' | 'lime'>('shap')

    useEffect(() => {
        candidatureApi.getAnalysesML(candidatureId)
            .then(data => {
                setAnalyses(data)
                if (data.length > 0 && !data.find(a => a.modelName === 'catboost')) {
                    setSelectedModel(data[0].modelName)
                }
            })
            .finally(() => setLoading(false))
    }, [candidatureId])

    if (loading) return (
        <div className="flex items-center justify-center py-10">
            <div className="animate-spin rounded-full h-7 w-7 border-2 border-violet-500 border-t-transparent" />
        </div>
    )

    if (analyses.length === 0) return (
        <div className="text-center py-10 text-slate-400 dark:text-slate-500 text-sm">
            Aucune analyse ML disponible pour cette candidature.
        </div>
    )

    const current = analyses.find(a => a.modelName === selectedModel) ?? analyses[0]
    const explanation = activeTab === 'shap' ? current.shapExplanation : current.limeExplanation

    return (
        <div className="space-y-5">

            {/* Filtre modèles */}
            <div className="flex flex-wrap gap-2">
                {MODELS.filter(m => analyses.find(a => a.modelName === m)).map(model => {
                    const a = analyses.find(a => a.modelName === model)!
                    const isActive = selectedModel === model
                    return (
                        <button
                            key={model}
                            onClick={() => setSelectedModel(model)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                                isActive
                                    ? 'bg-violet-50 dark:bg-violet-950/30 border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-400 shadow-sm'
                                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                        >
                            {a.shortlisted
                                ? <FaCheckCircle className="w-3 h-3 text-emerald-500" />
                                : <FaTimesCircle className="w-3 h-3 text-rose-400" />
                            }
                            {MODEL_LABELS[model]}
                            <span className={`font-bold ${a.prediction === 1 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                                {Math.round((a.probabilityMatch ?? 0) * 100)}%
                            </span>
                        </button>
                    )
                })}
            </div>

            {/* Score cards */}
            <div className="grid grid-cols-3 gap-3">
                {[
                    {
                        label: 'Prédiction',
                        value: current.prediction === 1 ? 'Match ✓' : 'No Match ✗',
                        color: current.prediction === 1 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    },
                    {
                        label: 'Prob. Match',
                        value: `${Math.round((current.probabilityMatch ?? 0) * 100)}%`,
                        color: 'text-violet-600 dark:text-violet-400'
                    },
                    {
                        label: 'Shortlisté',
                        value: current.shortlisted ? 'Oui ✓' : 'Non',
                        color: current.shortlisted ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                    }
                ].map(card => (
                    <div key={card.label} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 text-center">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">{card.label}</p>
                        <p className={`text-sm font-bold ${card.color}`}>{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Tabs SHAP / LIME */}
            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
                {(['shap', 'lime'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            activeTab === tab
                                ? 'bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-400 shadow-sm'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                    >
                        <FaChartBar className="w-3 h-3" />
                        {tab.toUpperCase()}
                    </button>
                ))}
            </div>

            {/* Explication Ollama uniquement */}
            {explanation ? (
                <div className="rounded-xl border border-violet-100 dark:border-violet-900/50 bg-violet-50/50 dark:bg-violet-950/20 p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <FaBrain className="w-3.5 h-3.5 text-violet-500" />
                        <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                            Explication {activeTab.toUpperCase()} (Ollama)
                        </p>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {explanation}
                    </p>
                </div>
            ) : (
                <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-sm">
                    Aucune explication {activeTab.toUpperCase()} disponible pour ce modèle.
                </div>
            )}
        </div>
    )
}