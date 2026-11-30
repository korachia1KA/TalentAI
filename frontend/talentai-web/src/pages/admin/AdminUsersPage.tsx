// src/pages/admin/AdminUsersPage.tsx
import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '@/api/adminApi.ts'
import { fileApi } from '@/api/fileApi'
import { extraireMessageErreur } from '@/api/client.ts'
import { useToast } from '@/context/ToastContext.tsx'
import { Loader } from '../../components/admin/Loader.tsx'
import { Card } from '../../components/admin/Card.tsx'
import { UserTable } from '../../components/admin/UserTable.tsx'
import { UserFilters } from '../../components/admin/UserFilters.tsx'
import { UserStatsCards } from '../../components/admin/UserStatsCards.tsx'
import type { UserDTO, UserFilterDTO, UserStats } from '@/types/admin.types.ts'
import {
    Users, UserPlus, UserCheck, UserX,
    Search, Filter, ArrowUpDown, Download,
    Plus, MoreVertical, ChevronDown, ChevronLeft,
    ChevronRight, Calendar, TrendingUp, Activity,
    Sparkles, Home, Database, Brain, BarChart3,
    Mail, Bell, Settings, User, FileBarChart,
    ArrowUpRight, ArrowDownRight
} from 'lucide-react'

// Composant de statistique amélioré
const StatCard = ({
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

// Composant de filtre amélioré
const FilterSection = ({
                           children,
                           title,
                           icon: Icon
                       }: {
    children: React.ReactNode;
    title: string;
    icon: any
}) => (
    <div className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 transition-all duration-300 hover:shadow-lg">
        <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
                <Icon className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {title}
            </h3>
        </div>
        {children}
    </div>
);

// Composant de carte utilisateur (pour le header)
const UserHeaderCard = ({
                            total,
                            actifs,
                            inactifs,
                            loading
                        }: {
    total: number;
    actifs: number;
    inactifs: number;
    loading: boolean
}) => {
    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 animate-pulse">
                <div className="flex items-center justify-between">
                    <div className="space-y-3">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
                        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-violet-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                        Total Utilisateurs
                    </p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                        {total}
                    </p>
                    <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                {actifs} actifs
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                {inactifs} inactifs
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                        <Users className="w-5 h-5 text-white" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export function AdminUsersPage() {
    const [users, setUsers] = useState<UserDTO[]>([])
    const [stats, setStats] = useState<UserStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [loadingStats, setLoadingStats] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [filters, setFilters] = useState<UserFilterDTO>({
        page: 0,
        size: 20,
        sortBy: 'dateInscription',
        sortDirection: 'desc'
    })
    const [totalElements, setTotalElements] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [showFilters, setShowFilters] = useState(false)

    // ✅ Cache des URLs des photos de profil
    const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})

    const { notifier } = useToast()

    // ✅ Fonction pour charger les photos des utilisateurs
    const chargerPhotosUtilisateurs = useCallback(async (usersList: UserDTO[]) => {
        const urls: Record<string, string> = {}

        for (const user of usersList) {
            if (user.photoProfilFileId && !photoUrls[user.id]) {
                try {
                    const url = await fileApi.getFileHttpUrl(user.photoProfilFileId)
                    urls[user.id] = url
                } catch (err) {
                    console.error(`❌ Erreur chargement photo pour ${user.id}:`, err)
                }
            } else if (photoUrls[user.id]) {
                urls[user.id] = photoUrls[user.id]
            }
        }

        if (Object.keys(urls).length > 0) {
            setPhotoUrls(prev => ({ ...prev, ...urls }))
        }
    }, [photoUrls])

    const loadUsers = async (currentFilters: UserFilterDTO) => {
        setLoading(true)
        setError(null)
        try {
            const response = await adminApi.getUsers(currentFilters)
            setUsers(response.users)
            setTotalElements(response.totalElements)
            setTotalPages(response.totalPages)

            // ✅ Charger les photos des utilisateurs
            await chargerPhotosUtilisateurs(response.users)
        } catch (err) {
            setError(extraireMessageErreur(err))
            notifier('erreur', 'Erreur lors du chargement des utilisateurs')
        } finally {
            setLoading(false)
        }
    }

    // ⚡ Fonction corrigée pour charger les statistiques
    const loadStats = async () => {
        setLoadingStats(true)
        try {
            const response = await adminApi.getStats()
            console.log('📊 Stats reçues :', response)

            const statsData = response.data || response

            setStats({
                total: statsData.total ?? statsData.totalUsers ?? 0,
                actifs: statsData.actifs ?? statsData.activeUsers ?? 0,
                inactifs: statsData.inactifs ?? statsData.inactiveUsers ?? 0,
                nouveauxMois: statsData.nouveauxMois ?? statsData.newUsersThisMonth ?? 0,
            })
        } catch (err) {
            console.error('Erreur chargement stats:', err)
            notifier('erreur', 'Impossible de charger les statistiques')
            setStats({ total: 0, actifs: 0, inactifs: 0, nouveauxMois: 0 })
        } finally {
            setLoadingStats(false)
        }
    }

    useEffect(() => {
        loadUsers(filters)
        loadStats()
    }, [])

    const handleFilterChange = (newFilters: Partial<UserFilterDTO>) => {
        const updatedFilters = { ...filters, ...newFilters, page: 0 }
        setFilters(updatedFilters)
        loadUsers(updatedFilters)
    }

    const handlePageChange = (page: number) => {
        const updatedFilters = { ...filters, page }
        setFilters(updatedFilters)
        loadUsers(updatedFilters)
    }

    const handleUserUpdate = () => {
        loadUsers(filters)
        loadStats()
        notifier('succes', '✅ Utilisateur mis à jour avec succès')
    }

    const handleUserDelete = () => {
        loadUsers(filters)
        loadStats()
        notifier('succes', 'Utilisateur supprimé avec succès')
    }

    if (loading && users.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900/30 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"></div>
                        <div className="absolute inset-2 border-4 border-violet-500/30 dark:border-violet-400/30 rounded-full border-b-transparent animate-spin [animation-duration:1.5s]"></div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 font-medium">
                        Chargement des utilisateurs...
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* En-tête avec gradient */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 dark:from-indigo-800 dark:via-indigo-700 dark:to-violet-800 rounded-3xl p-8 shadow-2xl shadow-indigo-500/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-400/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <Users className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-indigo-100/80 uppercase tracking-wider">
                                    Administration
                                </p>
                                <h1 className="text-3xl font-bold text-white tracking-tight">
                                    Gestion des utilisateurs
                                </h1>
                            </div>
                        </div>
                        <p className="text-indigo-100/80 text-sm flex items-center gap-2">
                            <Activity className="w-4 h-4" />
                            {totalElements} utilisateurs au total
                        </p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 border border-white/20"
                        >
                            <Filter className="w-4 h-4" />
                            Filtres
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
                        </button>

                    </div>
                </div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Total Utilisateurs"
                    value={stats?.total || 0}
                    icon={Users}
                    color="from-indigo-500 to-indigo-600"
                    change="+12%"
                />
                <StatCard
                    label="Utilisateurs actifs"
                    value={stats?.actifs || 0}
                    icon={UserCheck}
                    color="from-emerald-500 to-emerald-600"
                    change="+8%"
                />
                <StatCard
                    label="Utilisateurs inactifs"
                    value={stats?.inactifs || 0}
                    icon={UserX}
                    color="from-red-500 to-red-600"
                />
                <StatCard
                    label="Nouveaux ce mois"
                    value={stats?.nouveauxMois || 0}
                    icon={UserPlus}
                    color="from-cyan-500 to-cyan-600"
                    change="+23%"
                />
            </div>

            {/* Filtres */}
            {showFilters && (
                <div className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 transition-all duration-300 hover:shadow-lg animate-fade-in">
                    <UserFilters
                        filters={filters}
                        onFilterChange={handleFilterChange}
                        onSearch={(search) => handleFilterChange({ search })}
                    />
                </div>
            )}

            {/* Tableau des utilisateurs */}
            <div className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="px-6 py-4 border-b border-slate-200/60 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                            <Users className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Liste des utilisateurs
                        </span>
                        <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full">
                            {totalElements}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                            <ArrowUpDown className="w-4 h-4 text-slate-400" />
                        </button>
                    </div>
                </div>
                <div className="p-4">
                    {error ? (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl p-6 text-red-700 dark:text-red-300">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                                    <span className="text-2xl">⚠️</span>
                                </div>
                                <div>
                                    <p className="font-semibold">{error}</p>
                                    <button
                                        onClick={() => loadUsers(filters)}
                                        className="mt-2 px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                                    >
                                        Réessayer
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <UserTable
                            users={users}
                            loading={loading}
                            totalPages={totalPages}
                            currentPage={filters.page || 0}
                            onPageChange={handlePageChange}
                            onUserUpdate={handleUserUpdate}
                            onUserDelete={handleUserDelete}
                            photoUrls={photoUrls}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}