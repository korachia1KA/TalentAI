// src/pages/DashboardPage.tsx
import { useAuth } from '@/context/AuthContext';
import { AdminDashboard } from './dashboard/AdminDashboard';
import { RecruteurDashboard } from './dashboard/RecruteurDashboard';
import { CandidatDashboard } from './dashboard/CandidatDashboard';
import { Role } from '@/types/auth.types';

const roleComponents: Record<Role, React.ComponentType> = {
    ADMINISTRATEUR: AdminDashboard,
    RECRUTEUR: RecruteurDashboard,
    CANDIDAT: CandidatDashboard
};

export const DashboardPage = () => {
    const { role, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500">Chargement...</p>
                </div>
            </div>
        );
    }

    if (!role || !(role in roleComponents)) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <p className="text-slate-500">Rôle non reconnu</p>
            </div>
        );
    }

    const Component = roleComponents[role];
    return <Component />;
};