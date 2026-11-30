// src/components/entretien/CalendrierEntretiens.tsx
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { entretienApi, Entretien } from '@/api/entretienApi';
import { MiniCalendrier } from './MiniCalendrier';
import { AgendaDetail } from './AgendaDetail';
import { PlanifierEntretienModal } from './PlanifierEntretienModal';
import { FaSpinner, FaCalendarCheck, FaBuilding } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================================
// HELPERS - RÉCUPÉRATION DYNAMIQUE DU RÔLE
// ============================================================
const getUserRole = (): string => {
    try {
        const userStr = localStorage.getItem('talentai_user');
        if (userStr) {
            const user = JSON.parse(userStr);
            return user?.role || 'CANDIDAT';
        }
        return 'CANDIDAT';
    } catch (error) {
        console.error('❌ Erreur récupération role depuis localStorage:', error);
        return 'CANDIDAT';
    }
};

// ============================================================
// COULEURS PAR RÔLE
// ============================================================
const getRoleColors = (role: string) => {
    switch (role) {
        case 'RECRUTEUR':
            return {
                borderLight: 'border-violet-100 dark:border-violet-900/30',
                borderTop: 'border-t-violet-600',
                icon: 'text-violet-600',
                gradientText: 'from-violet-600 to-purple-600',
                badge: 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300',
            };
        case 'ADMINISTRATEUR':
            return {
                borderLight: 'border-indigo-100 dark:border-indigo-900/30',
                borderTop: 'border-t-indigo-600',
                icon: 'text-indigo-600',
                gradientText: 'from-indigo-600 to-blue-600',
                badge: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300',
            };
        case 'CANDIDAT':
        default:
            return {
                borderLight: 'border-amber-100 dark:border-amber-900/30',
                borderTop: 'border-t-amber-600',
                icon: 'text-amber-600',
                gradientText: 'from-amber-600 to-orange-600',
                badge: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300',
            };
    }
};

export function CalendrierEntretiens() {
    const { role } = useAuth();
    const { notifier } = useToast();

    // ✅ Rôle récupéré depuis localStorage (fallback si useAuth ne renvoie rien)
    const currentRole = role || getUserRole();
    const colors = getRoleColors(currentRole);

    const [entretiens, setEntretiens] = useState<Entretien[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [showPlanifierModal, setShowPlanifierModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    useEffect(() => {
        loadEntretiens();
        const interval = setInterval(loadEntretiens, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadEntretiens = async () => {
        try {
            setLoading(true);
            let data: Entretien[] = [];

            if (role === 'ADMINISTRATEUR') {
                data = await entretienApi.getAll();
            } else if (role === 'RECRUTEUR') {
                data = await entretienApi.getByRecruteur();
            } else if (role === 'CANDIDAT') {
                data = await entretienApi.getByCandidat();
            }

            setEntretiens(data);
        } catch (error) {
            notifier('erreur', 'Erreur lors du chargement des entretiens');
        } finally {
            setLoading(false);
        }
    };

    const handleAddEvent = (date?: string) => {
        setSelectedDate(date || null);
        setShowPlanifierModal(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[500px]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4"
                >
                    <div className="relative">
                        <div className={`w-16 h-16 rounded-full border-4 ${colors.borderLight}`}>
                            <div className={`w-16 h-16 rounded-full border-4 ${colors.borderTop} border-r-transparent border-b-transparent border-l-transparent animate-spin`} />
                        </div>
                        <FaCalendarCheck className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 ${colors.icon}`} />
                    </div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        Chargement de votre calendrier...
                    </p>
                </motion.div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
        >
            {/* Header avec statistiques */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <span className={`bg-gradient-to-r ${colors.gradientText} bg-clip-text text-transparent`}>
                            Calendrier
                        </span>
                        <span className="text-gray-400 dark:text-gray-600">|</span>
                        <span className="text-xl font-medium text-gray-600 dark:text-gray-300">
                            Entretiens
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${colors.badge} text-xs font-medium`}>
                            <FaBuilding className="w-3 h-3" />
                            {entretiens.length} entretien{entretiens.length > 1 ? 's' : ''}
                        </span>
                        <span className="text-gray-300 dark:text-gray-700">•</span>
                        <span>Gérez tous vos rendez-vous en un seul endroit</span>
                    </p>
                </div>
            </div>

            {/* Deux colonnes avec espacement amélioré */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Colonne gauche - Mini calendrier */}
                <div className="lg:col-span-3">
                    <MiniCalendrier
                        entretiens={entretiens}
                        currentDate={currentDate}
                        onDateChange={setCurrentDate}
                        onDayClick={(date) => handleAddEvent(date.toISOString())}
                        onAddEvent={() => handleAddEvent()}
                    />
                </div>

                {/* Colonne droite - Agenda détaillé */}
                <div className="lg:col-span-9">
                    <AgendaDetail
                        entretiens={entretiens}
                        currentDate={currentDate}
                        onDateChange={setCurrentDate}
                        onAddEvent={() => handleAddEvent()}
                    />
                </div>
            </div>

            {/* Modal avec animation */}
            <AnimatePresence>
                {showPlanifierModal && (
                    <PlanifierEntretienModal
                        isOpen={showPlanifierModal}
                        onClose={() => {
                            setShowPlanifierModal(false);
                            setSelectedDate(null);
                        }}
                        selectedDate={selectedDate}
                        onSuccess={() => {
                            setShowPlanifierModal(false);
                            setSelectedDate(null);
                            loadEntretiens();
                        }}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
}