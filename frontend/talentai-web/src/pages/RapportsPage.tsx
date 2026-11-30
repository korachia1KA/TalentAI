// src/pages/RapportsPage.tsx
import { useEffect, useState } from 'react';
import { dashboardApi } from '@/api/dashboardApi';
import type { RapportStatistique } from '@/types/dashboard.types';
import { 
    Calendar, Download, Eye, Trash2, BarChart3,
    TrendingUp, Users, Briefcase, FileText,
    ChevronDown, ChevronUp, X, RefreshCw
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, 
    CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    ComposedChart
} from 'recharts';
import { useNavigate } from 'react-router-dom';

export const RapportsPage = () => {
    const [rapports, setRapports] = useState<RapportStatistique[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        chargerRapports();
    }, []);

    const chargerRapports = async () => {
        try {
            setLoading(true);
            const data = await dashboardApi.getAllRapports();
            setRapports(Array.isArray(data) ? data : []);
        } catch (err) {
            setError('Erreur lors du chargement des rapports');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSupprimer = async (id: string) => {
        if (confirm('Voulez-vous vraiment supprimer ce rapport ?')) {
            try {
                await dashboardApi.deleteRapport(id);
                setRapports(rapports.filter(r => r.id !== id));
            } catch (err) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    const handleExporterCSV = async (id: string) => {
        try {
            const blob = await dashboardApi.exporterRapportCSV(id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `rapport_${id}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            alert('Erreur lors de l\'export');
        }
    };

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getPeriodeLabel = (periode: string) => {
        const labels: Record<string, string> = {
            QUOTIDIEN: 'Quotidien',
            HEBDOMADAIRE: 'Hebdomadaire',
            MENSUEL: 'Mensuel',
            GLOBAL: 'Global'
        };
        return labels[periode] || periode;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500">Chargement des rapports...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                {error}
                <button 
                    onClick={chargerRapports}
                    className="ml-4 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                >
                    Réessayer
                </button>
            </div>
        );
    }

    // ✅ Filtrer les rapports qui ont des données valides
    const validRapports = rapports.filter(r => 
        r.demographieUtilisateur !== null && 
        r.indicateurPerformance !== null
    );

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-blue-500" />
                        Historique des rapports
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {validRapports.length} rapport(s) sauvegardé(s)
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors flex items-center gap-2"
                    >
                        ← Retour au dashboard
                    </button>
                    <button
                        onClick={chargerRapports}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* Liste des rapports */}
            {validRapports.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-12 text-center">
                    <BarChart3 className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                    <p className="text-lg font-medium text-slate-700 dark:text-slate-300">Aucun rapport généré</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                        Générez un rapport depuis le tableau de bord Admin
                    </p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                    >
                        Aller au dashboard
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {validRapports.map((rapport) => {
                        // ✅ Sécurité : valeurs par défaut si null
                        const demo = rapport.demographieUtilisateur;
                        const ind = rapport.indicateurPerformance;
                        const totalUsers = demo ? demo.totalCandidatsInscrits + demo.totalRecruteursInscrits : 0;
                        const offres = ind?.totalOffresActives || 0;
                        const candidatures = ind?.volumeCandidaturesMensuelles || 0;
                        const recrutements = ind?.totalRecrutementsFinalises || 0;
                        const tauxConversion = candidatures > 0 ? Math.round((recrutements / candidatures) * 100) : 0;

                        return (
                            <div
                                key={rapport.id}
                                className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-all hover:shadow-md"
                            >
                                {/* En-tête du rapport */}
                                <div 
                                    className="p-4 flex flex-wrap items-center justify-between gap-2 cursor-pointer" 
                                    onClick={() => toggleExpand(rapport.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                                            <Calendar className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                Rapport {getPeriodeLabel(rapport.typePeriode)}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {formatDate(rapport.dateGeneration)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-4 text-xs">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                👤 {totalUsers}
                                            </span>
                                            <span className="text-slate-500 dark:text-slate-400">
                                                💼 {offres}
                                            </span>
                                            <span className="text-slate-500 dark:text-slate-400">
                                                📄 {candidatures}
                                            </span>
                                            <span className={`font-medium ${tauxConversion > 50 ? 'text-green-600' : 'text-orange-500'}`}>
                                                {tauxConversion}%
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleExporterCSV(rapport.id); }}
                                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-500 hover:text-blue-600"
                                                title="Exporter en CSV"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleSupprimer(rapport.id); }}
                                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-500 hover:text-red-600"
                                                title="Supprimer"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            <button 
                                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-500"
                                                onClick={(e) => { e.stopPropagation(); toggleExpand(rapport.id); }}
                                            >
                                                {expandedId === rapport.id ? (
                                                    <ChevronUp className="w-4 h-4" />
                                                ) : (
                                                    <ChevronDown className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Détails expandables */}
                                {expandedId === rapport.id && (
                                    <div className="border-t border-slate-200 dark:border-slate-700 p-4 space-y-4">
                                        {/* Stats détaillées */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                                                <p className="text-xs text-slate-500">Candidats</p>
                                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                                    {demo?.totalCandidatsInscrits || 0}
                                                </p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                                                <p className="text-xs text-slate-500">Recruteurs</p>
                                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                                    {demo?.totalRecruteursInscrits || 0}
                                                </p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                                                <p className="text-xs text-slate-500">Offres actives</p>
                                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                                    {ind?.totalOffresActives || 0}
                                                </p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                                                <p className="text-xs text-slate-500">Taux conversion</p>
                                                <p className="text-lg font-bold text-green-600">
                                                    {tauxConversion}%
                                                </p>
                                            </div>
                                        </div>

                                        {/* Graphique des tendances */}
                                        {rapport.tendancesMensuelles && rapport.tendancesMensuelles.length > 0 && (
                                            <div>
                                                <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                                                    Évolution mensuelle
                                                </h4>
                                                <div className="h-[200px]">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <ComposedChart data={rapport.tendancesMensuelles}>
                                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                            <XAxis dataKey="anneeMois" tick={{ fontSize: 10 }} />
                                                            <YAxis tick={{ fontSize: 10 }} />
                                                            <Tooltip />
                                                            <Legend />
                                                            <Bar dataKey="volumeCandidatures" fill="#3b82f6" name="Candidatures" barSize={20} />
                                                            <Bar dataKey="recrutementsReussis" fill="#22c55e" name="Recrutements" barSize={20} />
                                                            <Line type="monotone" dataKey="nouvellesOffresPubliees" stroke="#8b5cf6" name="Offres" strokeWidth={2} />
                                                        </ComposedChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};