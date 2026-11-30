// src/pages/messaging/NewConversationModal.tsx
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { adminApi } from '@/api/adminApi';
import {
    FaTimes,
    FaSearch,
    FaUser,
    FaUsers,
    FaUserPlus,
    FaCheck
} from 'react-icons/fa';
import type { Conversation } from '@/types/messaging.types';

interface UserSearchResult {
    id: string;
    email: string;
    nom: string;
    prenom: string;
    photoProfilUrl?: string;
}

interface NewConversationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreateDirect: (userId: string) => Promise<Conversation>;
    onCreateGroup: (name: string, participantIds: string[]) => Promise<Conversation>;
}

// ✅ Fonction utilitaire pour récupérer l'utilisateur depuis localStorage
const getUserFromLocalStorage = () => {
    try {
        const userStr = localStorage.getItem('talentai_user');
        if (userStr) {
            return JSON.parse(userStr);
        }
        return null;
    } catch (error) {
        console.error('❌ Erreur récupération user depuis localStorage:', error);
        return null;
    }
};

export function NewConversationModal({
    isOpen,
    onClose,
    onCreateDirect,
    onCreateGroup,
}: NewConversationModalProps) {
    const { notifier } = useToast();

    const [mode, setMode] = useState<'direct' | 'group'>('direct');
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<UserSearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [creating, setCreating] = useState(false);

    // ✅ Récupérer l'utilisateur depuis localStorage
    const currentUser = getUserFromLocalStorage();
    const currentUserId = currentUser?.userId || currentUser?.id;

    // ✅ Vérifier l'authentification à l'ouverture
    useEffect(() => {
        if (isOpen && !currentUserId) {
            console.warn('⚠️ Modal ouverte mais utilisateur non authentifié');
            notifier?.('erreur', 'Vous devez être connecté pour créer une conversation');
            // Fermer la modale après un court délai
            setTimeout(onClose, 1500);
        }
    }, [isOpen, currentUserId, notifier, onClose]);

    // ✅ Recherche d'utilisateurs
    useEffect(() => {
        const searchUsers = async () => {
            if (!searchTerm.trim() || searchTerm.length < 2) {
                setSearchResults([]);
                return;
            }

            // ✅ Vérifier l'authentification avant de rechercher
            if (!currentUserId) {
                console.warn('⚠️ Tentative de recherche sans authentification');
                setSearchResults([]);
                return;
            }

            try {
                setLoading(true);
                console.log('🔍 Recherche utilisateurs:', searchTerm);
                const response = await adminApi.getUsers({
                    search: searchTerm.trim(),
                    size: 20,
                });
                const filtered = response.users.filter(
                    (u: any) => u.id !== currentUserId
                );
                setSearchResults(filtered);
                console.log(`✅ ${filtered.length} utilisateurs trouvés`);
            } catch (error) {
                console.error('❌ Erreur recherche utilisateurs:', error);
                setSearchResults([]);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(searchUsers, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, currentUserId]);

    const handleSelectUser = (selectedUser: UserSearchResult) => {
        if (mode === 'direct') {
            setSelectedUsers([selectedUser]);
            setSearchTerm('');
            return;
        }

        setSelectedUsers(prev => {
            const exists = prev.some(u => u.id === selectedUser.id);
            if (exists) {
                return prev.filter(u => u.id !== selectedUser.id);
            }
            return [...prev, selectedUser];
        });
        setSearchTerm('');
    };

    const handleCreate = async () => {
        try {
            // ✅ Vérifier l'authentification avant de créer
            if (!currentUserId) {
                console.error('❌ Tentative de création sans authentification');
                notifier?.('erreur', 'Vous devez être connecté');
                return;
            }

            setCreating(true);

            if (mode === 'direct') {
                if (selectedUsers.length === 0) {
                    notifier?.('erreur', 'Veuillez sélectionner un utilisateur');
                    return;
                }
                console.log('📤 Création conversation directe avec:', selectedUsers[0].id);
                console.log('📤 Utilisateur courant:', currentUserId);
                await onCreateDirect(selectedUsers[0].id);
                notifier?.('succes', 'Conversation créée avec succès');
                onClose();
                return;
            }

            if (!groupName.trim()) {
                notifier?.('erreur', 'Veuillez donner un nom au groupe');
                return;
            }
            if (selectedUsers.length < 2) {
                notifier?.('erreur', 'Le groupe doit avoir au moins 2 participants');
                return;
            }

            const participantIds = selectedUsers.map(u => u.id);
            console.log('📤 Création groupe:', groupName, 'avec', participantIds.length, 'participants');
            await onCreateGroup(groupName.trim(), participantIds);
            notifier?.('succes', 'Groupe créé avec succès');
            onClose();

        } catch (error) {
            console.error('❌ Erreur création:', error);
            notifier?.('erreur', 'Erreur lors de la création');
        } finally {
            setCreating(false);
        }
    };

    // ✅ Fonction pour obtenir le nom complet d'un utilisateur
    const getUserDisplayName = (user: UserSearchResult) => {
        return `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                {/* En-tête */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Nouvelle conversation
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <FaTimes className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Corps */}
                <div className="p-4 overflow-y-auto max-h-[calc(90vh-140px)]">
                    {/* Mode selector */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => {
                                setMode('direct');
                                setSelectedUsers([]);
                            }}
                            className={`
                                flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all
                                ${mode === 'direct'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                            }
                            `}
                        >
                            <FaUser className="inline mr-2" />
                            Conversation directe
                        </button>
                        <button
                            onClick={() => {
                                setMode('group');
                                setSelectedUsers([]);
                            }}
                            className={`
                                flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all
                                ${mode === 'group'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                            }
                            `}
                        >
                            <FaUsers className="inline mr-2" />
                            Groupe
                        </button>
                    </div>

                    {/* Nom du groupe */}
                    {mode === 'group' && (
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Nom du groupe
                            </label>
                            <input
                                type="text"
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                placeholder="Entrez le nom du groupe..."
                                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            />
                        </div>
                    )}

                    {/* Recherche */}
                    <div className="relative mb-4">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={
                                mode === 'direct'
                                    ? 'Rechercher un utilisateur...'
                                    : 'Ajouter des participants...'
                            }
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div>

                    {/* Résultats de recherche */}
                    {loading ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            Recherche en cours...
                        </div>
                    ) : searchResults.length > 0 ? (
                        <div className="space-y-1 max-h-48 overflow-y-auto">
                            {searchResults.map((result) => {
                                const isSelected = selectedUsers.some(
                                    u => u.id === result.id
                                );
                                const displayName = getUserDisplayName(result);
                                return (
                                    <button
                                        key={result.id}
                                        onClick={() => handleSelectUser(result)}
                                        className={`
                                            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all
                                            ${isSelected
                                            ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700'
                                            : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                                        }
                                        `}
                                    >
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                                            {result.prenom?.[0] || result.nom?.[0] || 'U'}
                                        </div>
                                        <div className="flex-1 text-left">
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {displayName}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                {result.email}
                                            </p>
                                        </div>
                                        {isSelected && (
                                            <FaCheck className="w-5 h-5 text-blue-600" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    ) : searchTerm.length >= 2 ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            Aucun utilisateur trouvé
                        </div>
                    ) : null}

                    {/* Participants sélectionnés (groupe) */}
                    {mode === 'group' && selectedUsers.length > 0 && (
                        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Participants ({selectedUsers.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {selectedUsers.map((u) => (
                                    <span
                                        key={u.id}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm"
                                    >
                                        {getUserDisplayName(u)}
                                        <button
                                            onClick={() => handleSelectUser(u)}
                                            className="text-blue-500 hover:text-red-500 transition-colors"
                                        >
                                            <FaTimes className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Sélection directe */}
                    {mode === 'direct' && selectedUsers.length > 0 && (
                        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                            <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                                <FaUserPlus className="w-4 h-4" />
                                Conversation avec {getUserDisplayName(selectedUsers[0])}
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-all"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleCreate}
                        disabled={
                            creating ||
                            !currentUserId ||
                            (mode === 'direct' && selectedUsers.length === 0) ||
                            (mode === 'group' && (selectedUsers.length < 2 || !groupName.trim()))
                        }
                        className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {creating ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Création...
                            </>
                        ) : (
                            <>
                                <FaUserPlus className="w-4 h-4" />
                                {mode === 'direct' ? 'Démarrer' : 'Créer le groupe'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}