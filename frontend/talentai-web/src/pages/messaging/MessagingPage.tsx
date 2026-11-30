// src/pages/messaging/MessagingPage.tsx
import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useMessaging } from '@/context/MessagingContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { adminApi } from '@/api/adminApi';
import { ConversationList } from './ConversationList';
import { ConversationView } from './ConversationView';
import { NewConversationModal } from './NewConversationModal';
import { FaComments, FaSpinner, FaPlus, FaSearch } from 'react-icons/fa';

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
                spinner: 'text-violet-500',
                icon: 'text-violet-500',
                button: 'bg-violet-600 hover:bg-violet-700 text-white',
                text: 'text-violet-600',
                hoverBg: 'hover:bg-violet-50 dark:hover:bg-violet-900/20',
                ring: 'focus:ring-violet-500',
            };
        case 'ADMINISTRATEUR':
            return {
                spinner: 'text-indigo-500',
                icon: 'text-indigo-500',
                button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
                text: 'text-indigo-600',
                hoverBg: 'hover:bg-indigo-50 dark:hover:bg-indigo-900/20',
                ring: 'focus:ring-indigo-500',
            };
        case 'CANDIDAT':
        default:
            return {
                spinner: 'text-amber-500',
                icon: 'text-amber-500',
                button: 'bg-amber-600 hover:bg-amber-700 text-white',
                text: 'text-amber-600',
                hoverBg: 'hover:bg-amber-50 dark:hover:bg-amber-900/20',
                ring: 'focus:ring-amber-500',
            };
    }
};

// ============================================================
// COMPOSANT PRINCIPAL — EXPORT NOMMÉ
// ============================================================
export function MessagingPage() {
    const { user, isAuthenticated } = useAuth();
    const { notifier } = useToast();
    const location = useLocation();
    const {
        conversations,
        currentConversation,
        loading,
        connectionStatus,
        unreadCount,
        setCurrentConversation,
        refreshConversations,
        createDirectConversation,
        createGroup,
    } = useMessaging();

    const role = getUserRole();
    const colors = getRoleColors(role);

    const [showNewConversationModal, setShowNewConversationModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredConversations, setFilteredConversations] = useState(conversations);
    const hasOpenedFromState = useRef(false);

    // ✅ Ouvrir une conversation depuis l'état de navigation (location.state)
    useEffect(() => {
        if (hasOpenedFromState.current) return;

        const state = location.state as { conversationId?: string; userId?: string; userName?: string };
        if (state?.conversationId && conversations.length > 0) {
            const conversation = conversations.find(c => c.id === state.conversationId);
            if (conversation) {
                setCurrentConversation(conversation);
                hasOpenedFromState.current = true;
                window.history.replaceState({}, document.title);
                return;
            }
        }

        if (state?.userId && conversations.length > 0) {
            const conversation = conversations.find(c =>
                !c.isGroup && c.participants.some(p => p.userId === state.userId && p.isActive !== false)
            );
            if (conversation) {
                setCurrentConversation(conversation);
                hasOpenedFromState.current = true;
                window.history.replaceState({}, document.title);
            }
        }
    }, [conversations, location.state, setCurrentConversation]);

    // Filtrer les conversations par recherche
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredConversations(conversations);
            return;
        }

        const term = searchTerm.toLowerCase().trim();
        const filtered = conversations.filter(conv => {
            if (conv.isGroup && conv.groupName?.toLowerCase().includes(term)) {
                return true;
            }
            return conv.participants.some(p =>
                p.name.toLowerCase().includes(term) ||
                p.email.toLowerCase().includes(term)
            );
        });
        setFilteredConversations(filtered);
    }, [searchTerm, conversations]);

    // Rafraîchir les conversations toutes les 30 secondes
    useEffect(() => {
        const interval = setInterval(() => {
            if (isAuthenticated) {
                refreshConversations();
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [isAuthenticated, refreshConversations]);

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <FaComments className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                        Connectez-vous pour accéder à la messagerie
                    </h2>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-80px)] flex bg-gray-50 dark:bg-gray-950 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
            {/* COLONNE DE GAUCHE - LISTE DES CONVERSATIONS */}
            <div className="w-full sm:w-80 md:w-96 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <FaComments className={colors.icon} />
                            Messages
                            {unreadCount > 0 && (
                                <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                                    {unreadCount}
                                </span>
                            )}
                        </h2>
                        <button
                            onClick={() => setShowNewConversationModal(true)}
                            className={`p-2 ${colors.text} ${colors.hoverBg} rounded-lg transition-colors`}
                            title="Nouvelle conversation"
                        >
                            <FaPlus className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Rechercher une conversation..."
                            className={`w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 ${colors.ring} transition-all`}
                        />
                    </div>
                </div>

                <div className="px-4 py-1.5 text-xs flex items-center gap-2 border-b border-gray-200 dark:border-gray-800">
                    <span className={`w-2 h-2 rounded-full ${
                        connectionStatus === 'CONNECTED' ? 'bg-green-500' :
                            connectionStatus === 'CONNECTING' || connectionStatus === 'RECONNECTING' ? 'bg-yellow-500' :
                                'bg-red-500'
                    }`} />
                    <span className="text-gray-500 dark:text-gray-400">
                        {connectionStatus === 'CONNECTED' ? 'Connecté' :
                            connectionStatus === 'CONNECTING' ? 'Connexion...' :
                                connectionStatus === 'RECONNECTING' ? 'Reconnexion...' :
                                    'Déconnecté'}
                    </span>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading && conversations.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                            <FaSpinner className={`w-8 h-8 animate-spin ${colors.spinner}`} />
                        </div>
                    ) : filteredConversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center p-6">
                            <FaComments className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {searchTerm ? 'Aucune conversation trouvée' : 'Aucune conversation'}
                            </p>
                            <button
                                onClick={() => setShowNewConversationModal(true)}
                                className={`mt-3 px-4 py-2 text-sm ${colors.text} ${colors.hoverBg} rounded-lg transition-colors`}
                            >
                                Commencer une conversation
                            </button>
                        </div>
                    ) : (
                        <ConversationList
                            conversations={filteredConversations}
                            currentConversationId={currentConversation?.id}
                            onSelect={setCurrentConversation}
                        />
                    )}
                </div>
            </div>

            {/* COLONNE DE DROITE - VUE DE LA CONVERSATION */}
            <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-950">
                {currentConversation ? (
                    <ConversationView />
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                        <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-4">
                            <FaComments className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                            Sélectionnez une conversation
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
                            Choisissez une conversation dans la liste de gauche pour commencer à discuter.
                        </p>
                        <button
                            onClick={() => setShowNewConversationModal(true)}
                            className={`mt-4 px-6 py-2.5 ${colors.button} font-medium rounded-xl transition-colors`}
                        >
                            Nouvelle conversation
                        </button>
                    </div>
                )}
            </div>

            <NewConversationModal
                isOpen={showNewConversationModal}
                onClose={() => setShowNewConversationModal(false)}
                onCreateDirect={createDirectConversation}
                onCreateGroup={createGroup}
            />
        </div>
    );
}