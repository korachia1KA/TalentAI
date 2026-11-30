// src/pages/dashboard/DashboardTabs.tsx
import { AdminDashboard } from './AdminDashboard';
import { RecruteurDashboard } from './RecruteurDashboard';
import { CandidatDashboard } from './CandidatDashboard';
import { useAuth } from '@/context/AuthContext';

export const DashboardTabs = () => {
    const { role } = useAuth();
    
    if (role === 'ADMINISTRATEUR') {
        return <AdminDashboard />;
    }
    
    if (role === 'RECRUTEUR') {
        return <RecruteurDashboard />;
    }
    
    if (role === 'CANDIDAT') {
        return <CandidatDashboard />;
    }
    
    return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 text-center max-w-md">
                <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
                    <span className="text-3xl">🔒</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 font-medium">Rôle non reconnu</p>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Veuillez vous reconnecter</p>
            </div>
        </div>
    );
};