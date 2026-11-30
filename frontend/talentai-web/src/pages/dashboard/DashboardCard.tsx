// src/pages/dashboard/DashboardCard.tsx
import { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
    label: string;
    value: number;
    icon: LucideIcon;
    color: string;
    detail?: string;
    subValue?: string;
    trend?: number;
    loading?: boolean;
}

export const DashboardCard = ({ 
    label, 
    value, 
    icon: Icon, 
    color, 
    detail, 
    subValue,
    trend,
    loading = false
}: DashboardCardProps) => {
    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 p-6 animate-pulse">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
                        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                        {label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2 tracking-tight">
                        {value}
                    </p>
                    {subValue && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subValue}</p>
                    )}
                    {detail && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{detail}</p>
                    )}
                    {trend !== undefined && trend !== 0 && (
                        <div className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                            trend > 0 
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                                : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                        }`}>
                            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                        </div>
                    )}
                </div>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>
        </div>
    );
};