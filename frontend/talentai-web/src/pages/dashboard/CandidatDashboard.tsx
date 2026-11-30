// src/pages/dashboard/CandidatDashboard.tsx
import { useEffect, useState } from 'react';
import { dashboardApi } from '@/api/dashboardApi';
import { 
    FileText, Star, Eye, CheckCircle, 
    Clock, XCircle, UserCheck, TrendingUp, 
    Calendar, Award, Target, Sparkles, Activity,
    ArrowUpRight, ArrowDownRight, Zap, FileBarChart,
    Info
} from 'lucide-react';
import type { DashboardDTO } from '@/types/dashboard.types';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';

const COLORS = ['#f59e0b', '#6366f1', '#22c55e', '#ef4444'];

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

// Composant StatCard avec explication
const StatCard = ({
    label,
    value,
    color,
    description,
    icon: Icon
}: {
    label: string;
    value: string;
    color: string;
    description: string;
    icon?: any;
}) => (
    <div className="group bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 relative overflow-hidden flex flex-col">
        {/* Fond dégradé subtil */}
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-500`} />

        <div className="relative flex-1 flex flex-col">
            {/* En-tête avec icône */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">
                        {label}
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                        {value}
                    </p>
                </div>
                {Icon && (
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shadow-md flex-shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                        <Icon className="w-4 h-4 text-white" />
                    </div>
                )}
            </div>

            {/* Barre de progression décorative */}
            <div className={`w-10 h-1 rounded-full bg-gradient-to-r ${color} mb-3`} />

            {/* Explication */}
            <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-700/50">
                <div className="flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {description}
                    </p>
                </div>
            </div>
        </div>

        {/* Effet de bordure au survol */}
        <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl`} />
    </div>
);

export const CandidatDashboard = () => {
    const [dashboard, setDashboard] = useState<DashboardDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [initializing, setInitializing] = useState(false);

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
                const data = await dashboardApi.getCandidatDashboard();
                setDashboard(data);
            } catch (err) {
                setError('Erreur lors du chargement du dashboard');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        initAndLoad();
    }, []);

    if (loading || initializing) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-amber-100 dark:border-amber-900/30 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-amber-500 dark:border-amber-400 rounded-full border-t-transparent animate-spin"></div>
                        <div className="absolute inset-2 border-4 border-orange-500/30 dark:border-orange-400/30 rounded-full border-b-transparent animate-spin [animation-duration:1.5s]"></div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 font-medium">
                        {initializing ? 'Initialisation...' : 'Chargement...'}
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
                    </div>
                </div>
            </div>
        );
    }

    const stats = dashboard?.statuts;

    const pieData = [
        { name: 'En attente', value: stats?.mesCandidaturesEnAttente || 0 },
        { name: 'Entretien', value: stats?.mesCandidaturesEntretien || 0 },
        { name: 'Acceptées', value: stats?.mesCandidaturesAcceptees || 0 },
        { name: 'Refusées', value: stats?.mesCandidaturesRefusees || 0 }
    ].filter(item => item.value > 0);

    const radarData = [
        { subject: 'Candidatures', A: Math.min((stats?.mesCandidatures || 0) / 10, 10), fullMark: 10 },
        { subject: 'Entretiens', A: Math.min((stats?.mesCandidaturesEntretien || 0) / 10, 10), fullMark: 10 },
        { subject: 'Acceptées', A: Math.min((stats?.mesCandidaturesAcceptees || 0) / 10, 10), fullMark: 10 },
        { subject: 'Favoris', A: Math.min((stats?.mesFavoris || 0) / 10, 10), fullMark: 10 },
    ];

    // Données des cartes stats avec explications
    const statCards = [
        {
            label: 'Taux de conversion',
            value: `${dashboard?.resume?.tauxConversion?.toFixed(1) || 0}%`,
            color: 'from-indigo-500 to-indigo-600',
            icon: TrendingUp,
            description: 'Pourcentage de candidatures qui aboutissent à un entretien. Un taux élevé indique que votre profil correspond bien aux offres visées.'
        },
        {
            label: "Taux d'acceptation",
            value: `${dashboard?.resume?.tauxAcceptation?.toFixed(1) || 0}%`,
            color: 'from-emerald-500 to-emerald-600',
            icon: CheckCircle,
            description: 'Proportion de candidatures acceptées parmi celles envoyées. Reflète l\'adéquation entre votre profil et les attentes des recruteurs.'
        },
        {
            label: 'Croissance',
            value: `+${dashboard?.resume?.croissanceMensuelle || 0}%`,
            color: 'from-cyan-500 to-cyan-600',
            icon: Activity,
            description: 'Évolution mensuelle de votre activité de candidature. Une croissance positive montre une dynamique active dans votre recherche.'
        },
        {
            label: 'Jours moyen',
            value: `${dashboard?.resume?.joursMoyenRecrutement || 0} j`,
            color: 'from-violet-500 to-violet-600',
            icon: Calendar,
            description: 'Durée moyenne entre l\'envoi d\'une candidature et la réponse du recruteur. Un délai court indique une réactivité favorable.'
        }
    ];

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                        Tableau de bord Candidat
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            Mis à jour le {dashboard?.dateGeneration ? new Date(dashboard.dateGeneration).toLocaleString('fr-FR') : '-'}
                        </span>
                    </div>
                </div>
                <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-xl text-sm font-medium flex items-center gap-2 border border-amber-200 dark:border-amber-800/30">
                    <Award className="w-4 h-4" />
                    Candidat
                </div>
            </div>

            {/* Métriques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    label="Mes candidatures"
                    value={stats?.mesCandidatures || 0}
                    icon={FileText}
                    color="from-indigo-500 to-indigo-600"
                    change="+5%"
                    subtitle={`${stats?.mesCandidaturesEnAttente || 0} en attente`}
                />
                <MetricCard
                    label="Entretiens"
                    value={stats?.mesCandidaturesEntretien || 0}
                    icon={UserCheck}
                    color="from-amber-500 to-amber-600"
                    change="+12%"
                    subtitle={`${stats?.mesCandidaturesAcceptees || 0} acceptées`}
                />
                <MetricCard
                    label="Offres favorites"
                    value={stats?.mesFavoris || 0}
                    icon={Star}
                    color="from-yellow-500 to-yellow-600"
                    subtitle={`${stats?.nbOffresVues || 0} offres vues`}
                />
                <MetricCard
                    label="Taux de réussite"
                    value={Math.round((stats?.mesCandidaturesAcceptees || 0) / (stats?.mesCandidatures || 1) * 100)}
                    icon={CheckCircle}
                    color="from-emerald-500 to-emerald-600"
                    change="+8%"
                    subtitle={`${stats?.mesCandidaturesRefusees || 0} refusées`}
                />
            </div>

            {/* Graphiques */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-amber-500" />
                            Évolution de mes candidatures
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
                            <LineChart data={dashboard?.tendances || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} vertical={false} />
                                <XAxis dataKey="mois" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(255,255,255,0.95)',
                                        border: 'none',
                                        borderRadius: '12px',
                                        padding: '12px 16px',
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Legend />
                                <Line type="monotone" dataKey="nbCandidatures" stroke="#6366f1" strokeWidth={3} name="Candidatures" dot={{ r: 5, fill: '#6366f1' }} activeDot={{ r: 7 }} />
                                <Line type="monotone" dataKey="nbRecrutements" stroke="#22c55e" strokeWidth={3} name="Recrutements" dot={{ r: 5, fill: '#22c55e' }} activeDot={{ r: 7 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-6 flex items-center gap-2">
                        <Target className="w-4 h-4 text-amber-500" />
                        Répartition de mes candidatures
                    </h3>
                    <div className="h-[280px] flex items-center justify-center">
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <defs>
                                        {COLORS.map((color, index) => (
                                            <linearGradient key={`grad-${index}`} id={`pieGradCand-${index}`} x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0%" stopColor={color} stopOpacity={0.9}/>
                                                <stop offset="100%" stopColor={color} stopOpacity={0.6}/>
                                            </linearGradient>
                                        ))}
                                    </defs>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={true}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={85}
                                        dataKey="value"
                                        stroke="white"
                                        strokeWidth={3}
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={`url(#pieGradCand-${index})`} />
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
                            <div className="text-center">
                                <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-3">
                                    <FileText className="w-7 h-7 text-slate-400" />
                                </div>
                                <p className="text-slate-400 dark:text-slate-500">Aucune candidature</p>
                            </div>
                        )}
                    </div>
                    <div className="flex flex-wrap justify-center gap-4 mt-3">
                        {pieData.map((item, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs">
                                <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: COLORS[index] }}></div>
                                <span className="text-slate-600 dark:text-slate-400">{item.name}: {item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Performances */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6 lg:col-span-1">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                        <Target className="w-4 h-4 text-amber-500" />
                        Performances
                    </h3>
                    <div className="h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(255,255,255,0.95)',
                                        border: 'none',
                                        borderRadius: '12px',
                                        padding: '12px 16px',
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                                    }}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 h-full">
                        {statCards.map((item, index) => (
                            <StatCard
                                key={index}
                                label={item.label}
                                value={item.value}
                                color={item.color}
                                icon={item.icon}
                                description={item.description}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};