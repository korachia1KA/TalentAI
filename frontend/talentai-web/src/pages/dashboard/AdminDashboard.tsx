// src/pages/dashboard/AdminDashboard.tsx
import { useEffect, useState } from 'react';
import { dashboardApi } from '@/api/dashboardApi';
import { useNavigate } from 'react-router-dom';
import {
    Users, Briefcase, FileText, CheckCircle,
    UserPlus, TrendingUp, Clock, BarChart3,
    Eye, Calendar, ChevronDown, Save, Download,
    Sparkles, Activity, Zap, Award, Target, Layers,
    ArrowUpRight, ArrowDownRight, MoreVertical,
    FileBarChart, Home, Database, Brain, Mail, Bell, Settings, User
} from 'lucide-react';
import type { DashboardDTO, RapportStatistique } from '@/types/dashboard.types';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell, ComposedChart, Line
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444'];

type PeriodeRapport = 'QUOTIDIEN' | 'HEBDOMADAIRE' | 'MENSUEL' | 'GLOBAL';

const PERIODES: { value: PeriodeRapport; label: string }[] = [
    { value: 'QUOTIDIEN', label: '📊 Par heure (24h)' },
    { value: 'HEBDOMADAIRE', label: '📊 Par jour (7j)' },
    { value: 'MENSUEL', label: '📊 Par jour (30j)' },
    { value: 'GLOBAL', label: '📊 Par mois (6 mois)' }
];

// Composant MetricCard
const MetricCard = ({
    label,
    value,
    icon: Icon,
    change,
    color,
    subtitle
}: {
    label: string;
    value: number | string;
    icon: any;
    change?: string;
    color: string;
    subtitle?: string;
}) => (
    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 rounded-2xl`} />
        <div className="relative">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                        {label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2 tracking-tight">
                        {value}
                    </p>
                    {subtitle && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subtitle}</p>
                    )}
                </div>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>
            {change && (
                <div className="mt-3 flex items-center gap-1">
                    <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{change}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">vs mois dernier</span>
                </div>
            )}
        </div>
        <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl`} />
    </div>
);

export const AdminDashboard = () => {
    const [dashboard, setDashboard] = useState<DashboardDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [initializing, setInitializing] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [rapports, setRapports] = useState<RapportStatistique[]>([]);
    const [periodeSelectionnee, setPeriodeSelectionnee] = useState<PeriodeRapport>('MENSUEL');
    const [showPeriodeSelect, setShowPeriodeSelect] = useState(false);
    const [showRapports, setShowRapports] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const initAndLoad = async () => {
            try {
                setLoading(true);
                setInitializing(true);
                try {
                    await dashboardApi.initDashboard();
                } catch (initError) {
                    console.warn('⚠️ Erreur initialisation:', initError);
                } finally {
                    setInitializing(false);
                }
                await loadDashboardData(periodeSelectionnee);
            } catch (err) {
                setError('Erreur lors du chargement du dashboard');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        initAndLoad();
    }, []);

    const loadDashboardData = async (periode: PeriodeRapport) => {
        try {
            const [data, rapportsData] = await Promise.all([
                dashboardApi.getAdminDashboard(periode),
                dashboardApi.getAllRapports()
            ]);
            setDashboard(data);
            setRapports(Array.isArray(rapportsData) ? rapportsData : []);
        } catch (err) {
            console.error('Erreur chargement:', err);
            throw err;
        }
    };

    const handlePeriodeChange = async (periode: PeriodeRapport) => {
        setPeriodeSelectionnee(periode);
        setShowPeriodeSelect(false);
        setLoading(true);
        try {
            await loadDashboardData(periode);
        } catch (err) {
            setError('Erreur lors du changement de période');
        } finally {
            setLoading(false);
        }
    };

    const handleGenererRapport = async () => {
        try {
            setGenerating(true);
            const rapport = await dashboardApi.sauvegarderRapportDepuisDashboard(periodeSelectionnee);
            setRapports(prev => [rapport, ...(Array.isArray(prev) ? prev : [])]);
            await loadDashboardData(periodeSelectionnee);
        } catch (err) {
            console.error(err);
        } finally {
            setGenerating(false);
        }
    };

    const handleExporterCSV = async (rapportId: string) => {
        try {
            const blob = await dashboardApi.exporterRapportCSV(rapportId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `rapport_${rapportId}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            alert('❌ Erreur lors de l\'export du rapport');
            console.error(err);
        }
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

    const getXAxisLabel = () => {
        switch (periodeSelectionnee) {
            case 'QUOTIDIEN': return 'Heure';
            case 'HEBDOMADAIRE': return 'Jour';
            case 'MENSUEL': return 'Date';
            case 'GLOBAL': return 'Mois';
            default: return '';
        }
    };

    const getTooltipLabel = (label: string) => {
        switch (periodeSelectionnee) {
            case 'QUOTIDIEN': return `Heure: ${label}`;
            case 'HEBDOMADAIRE': return `Jour: ${label}`;
            case 'MENSUEL': return `Date: ${label}`;
            case 'GLOBAL': return `Mois: ${label}`;
            default: return label;
        }
    };

    if (loading || initializing) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900/30 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"></div>
                        <div className="absolute inset-2 border-4 border-violet-500/30 dark:border-violet-400/30 rounded-full border-b-transparent animate-spin [animation-duration:1.5s]"></div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 font-medium">
                        {initializing ? 'Initialisation du dashboard...' : 'Chargement des données...'}
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-2xl p-6 text-red-700 dark:text-red-300">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">⚠️</span>
                    </div>
                    <div>
                        <p className="font-semibold">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-2 px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                            Réessayer
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const stats = dashboard?.statuts;
    const rapportsList = Array.isArray(rapports) ? rapports : [];
    const validRapports = rapportsList.filter(r =>
        r.demographieUtilisateur !== null &&
        r.indicateurPerformance !== null
    );

    const pieData = [
        { name: 'Candidats', value: stats?.totalCandidats || 0 },
        { name: 'Recruteurs', value: stats?.totalRecruteurs || 0 }
    ].filter(item => item.value > 0);

    const tendances = dashboard?.tendances || [];
    const nbPoints = tendances.length;

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                        Tableau de bord Admin
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            Période: {getPeriodeLabel(periodeSelectionnee)}
                        </span>
                        <span className="text-sm text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            Mis à jour le {dashboard?.dateGeneration ? new Date(dashboard.dateGeneration).toLocaleString('fr-FR') : '-'}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <button
                        onClick={() => setShowRapports(!showRapports)}
                        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                    >
                        <FileBarChart className="w-4 h-4" />
                        Rapports
                        {validRapports.length > 0 && (
                            <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">
                                {validRapports.length}
                            </span>
                        )}
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setShowPeriodeSelect(!showPeriodeSelect)}
                            className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                        >
                            <Calendar className="w-4 h-4" />
                            {getPeriodeLabel(periodeSelectionnee)}
                            <ChevronDown className="w-4 h-4" />
                        </button>
                        {showPeriodeSelect && (
                            <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-20 min-w-[200px]">
                                {PERIODES.map((p) => (
                                    <button
                                        key={p.value}
                                        onClick={() => handlePeriodeChange(p.value)}
                                        className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                                            periodeSelectionnee === p.value
                                                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                                        }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleGenererRapport}
                        disabled={generating}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all duration-300 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-500/25"
                    >
                        {generating ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Génération...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                Sauvegarder
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Rapports */}
            {showRapports && validRapports.length > 0 && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <FileBarChart className="w-4 h-4 text-indigo-500" />
                            Rapports sauvegardés
                        </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {validRapports.slice(0, 4).map((rapport) => {
                            const demo = rapport.demographieUtilisateur;
                            const totalUsers = demo ? demo.totalCandidatsInscrits + demo.totalRecruteursInscrits : 0;
                            const offres = rapport.indicateurPerformance?.totalOffresActives || 0;
                            const candidatures = rapport.indicateurPerformance?.volumeCandidaturesMensuelles || 0;

                            return (
                                <div
                                    key={rapport.id}
                                    className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200 dark:border-slate-600/50 hover:shadow-md transition-all"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {new Date(rapport.dateGeneration).toLocaleDateString('fr-FR')}
                                            </p>
                                            <p className="text-sm font-medium text-slate-900 dark:text-white mt-1">
                                                {rapport.typePeriode}
                                            </p>
                                            <div className="flex items-center gap-3 mt-2 text-xs text-slate-600 dark:text-slate-400">
                                                <span>👤 {totalUsers}</span>
                                                <span>💼 {offres}</span>
                                                <span>📄 {candidatures}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleExporterCSV(rapport.id)}
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                                        >
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Métriques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    label="Utilisateurs"
                    value={stats?.totalUtilisateurs || 0}
                    icon={Users}
                    color="from-indigo-500 to-indigo-600"
                    change="+12%"
                    subtitle={`${stats?.totalCandidats || 0} Candidats, ${stats?.totalRecruteurs || 0} Recruteurs`}
                />
                <MetricCard
                    label="Offres"
                    value={stats?.totalOffres || 0}
                    icon={Briefcase}
                    color="from-violet-500 to-violet-600"
                    change="+8%"
                    subtitle={`${stats?.totalOffresActives || 0} actives`}
                />
                <MetricCard
                    label="Candidatures"
                    value={stats?.totalCandidatures || 0}
                    icon={FileText}
                    color="from-cyan-500 to-cyan-600"
                    change="+23%"
                    subtitle={`${stats?.totalRecrutementsFinalises || 0} recrutements`}
                />
                <MetricCard
                    label="Comptes actifs"
                    value={stats?.comptesActifs || 0}
                    icon={CheckCircle}
                    color="from-emerald-500 to-emerald-600"
                    subtitle={`${stats?.comptesInactifs || 0} inactifs`}
                />
            </div>

            {/* Graphiques */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-indigo-500" />
                            Évolution des candidatures et recrutements
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                                <span className="text-xs text-slate-500">Candidatures</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                                <span className="text-xs text-slate-500">Recrutements</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={tendances}>
                                <defs>
                                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8}/>
                                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} vertical={false} />
                                <XAxis
                                    dataKey="mois"
                                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                                    interval={nbPoints > 30 ? Math.floor(nbPoints / 15) : 0}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    formatter={(value: number) => `${value}`}
                                    labelFormatter={(label) => getTooltipLabel(label)}
                                    contentStyle={{
                                        backgroundColor: 'rgba(255,255,255,0.95)',
                                        border: 'none',
                                        borderRadius: '12px',
                                        padding: '12px 16px',
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Bar dataKey="nbCandidatures" fill="url(#barGradient)" name="Candidatures" barSize={24} radius={[6, 6, 0, 0]} />
                                <Line type="monotone" dataKey="nbRecrutements" stroke="#22c55e" strokeWidth={3} name="Recrutements" dot={{ r: 5, fill: '#22c55e', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-violet-500" />
                            Évolution des offres publiées
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-violet-500"></span>
                                <span className="text-xs text-slate-500">Offres</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                                <span className="text-xs text-slate-500">Candidatures</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={tendances}>
                                <defs>
                                    <linearGradient id="offresGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02}/>
                                    </linearGradient>
                                    <linearGradient id="candidaturesGradient2" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2}/>
                                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} vertical={false} />
                                <XAxis
                                    dataKey="mois"
                                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                                    interval={nbPoints > 30 ? Math.floor(nbPoints / 15) : 0}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    formatter={(value: number) => `${value}`}
                                    labelFormatter={(label) => getTooltipLabel(label)}
                                    contentStyle={{
                                        backgroundColor: 'rgba(255,255,255,0.95)',
                                        border: 'none',
                                        borderRadius: '12px',
                                        padding: '12px 16px',
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="nbOffres"
                                    fill="url(#offresGradient)"
                                    stroke="#7c3aed"
                                    name="Offres"
                                    strokeWidth={3}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="nbCandidatures"
                                    fill="url(#candidaturesGradient2)"
                                    stroke="#6366f1"
                                    name="Candidatures"
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Répartition et KPIs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6 lg:col-span-1">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-6 flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-500" />
                        Répartition des utilisateurs
                    </h3>
                    <div className="h-[220px]">
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <defs>
                                        <linearGradient id="pieGrad0" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9}/>
                                            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.6}/>
                                        </linearGradient>
                                        <linearGradient id="pieGrad1" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9}/>
                                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.6}/>
                                        </linearGradient>
                                    </defs>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={true}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        dataKey="value"
                                        stroke="white"
                                        strokeWidth={3}
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={`url(#pieGrad${index})`} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'rgba(255,255,255,0.95)',
                                            border: 'none',
                                            borderRadius: '12px',
                                            padding: '12px 16px',
                                            boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-slate-400">Aucune donnée</p>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-center gap-6 mt-3">
                        {pieData.map((item, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: ['#6366f1', '#8b5cf6'][index] }}></div>
                                <span className="text-sm text-slate-600 dark:text-slate-400">{item.name}: {item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 h-full">
                        {[
                            { label: 'Taux de conversion', value: `${dashboard?.resume?.tauxConversion?.toFixed(1) || 0}%`, color: 'from-indigo-500 to-indigo-600' },
                            { label: "Taux d'acceptation", value: `${dashboard?.resume?.tauxAcceptation?.toFixed(1) || 0}%`, color: 'from-emerald-500 to-emerald-600' },
                            { label: 'Croissance mensuelle', value: `+${dashboard?.resume?.croissanceMensuelle || 0}%`, color: 'from-cyan-500 to-cyan-600' },
                            { label: 'Jours moyen', value: `${dashboard?.resume?.joursMoyenRecrutement || 0} j`, color: 'from-violet-500 to-violet-600' }
                        ].map((item, index) => (
                            <div key={index} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-5 transition-all duration-300 hover:shadow-md">
                                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{item.label}</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{item.value}</p>
                                <div className={`w-8 h-1 rounded-full bg-gradient-to-r ${item.color} mt-3`} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </div>
    );
};