// src/pages/messaging/ConversationList.tsx
import { useState, useEffect } from 'react';
import type { Conversation } from '@/types/messaging.types';
import { fileApi } from '@/api/fileApi';

interface ConversationListProps {
    conversations: Conversation[];
    currentConversationId?: string;
    onSelect: (conversation: Conversation) => void;
}

// ✅ Récupération du rôle depuis localStorage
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

// ✅ Couleurs par rôle
const getRoleColors = (role: string) => {
    switch (role) {
        case 'RECRUTEUR':
            return {
                active: 'bg-violet-50 dark:bg-violet-900/20',
                gradient: 'bg-gradient-to-br from-violet-500 to-purple-600',
                avatarBg: '6366f1',
            };
        case 'ADMINISTRATEUR':
            return {
                active: 'bg-indigo-50 dark:bg-indigo-900/20',
                gradient: 'bg-gradient-to-br from-indigo-500 to-blue-600',
                avatarBg: '4f46e5',
            };
        case 'CANDIDAT':
        default:
            return {
                active: 'bg-amber-50 dark:bg-amber-900/20',
                gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
                avatarBg: 'f59e0b',
            };
    }
};

export function ConversationList({
                                     conversations,
                                     currentConversationId,
                                     onSelect,
                                 }: ConversationListProps) {
    const [avatarCache, setAvatarCache] = useState<Map<string, string>>(new Map());
    const [loadingAvatars, setLoadingAvatars] = useState<Set<string>>(new Set());

    const getUser = () => {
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

    const currentUser = getUser();
    const currentUserId = currentUser?.userId || null;
    const role = getUserRole();
    const colors = getRoleColors(role);

    const getAvatarUrl = async (avatar: string | undefined): Promise<string | null> => {
        try {
            return await fileApi.getFileHttpUrl(avatar);
        } catch (error) {
            console.error('❌ Erreur récupération avatar:', error);
            return null;
        }
    };

    useEffect(() => {
        const loadAvatars = async () => {
            for (const conv of conversations) {
                let avatarToLoad = null;

                if (conv.isGroup) {
                    // ✅ Groupe : on prend l'avatar du groupe
                    avatarToLoad = conv.groupAvatar;
                } else {
                    // ✅ Conversation directe : on prend l'avatar de L'AUTRE participant
                    const otherParticipant = conv.participants.find(
                        p => p.userId !== currentUserId && p.isActive !== false
                    );
                    // ✅ CORRECTION : utiliser l'autre participant en priorité (comme ConversationView)
                    avatarToLoad = otherParticipant?.avatar || conv.participants[0]?.avatar;
                }

                if (avatarToLoad && !avatarCache.has(conv.id) && !loadingAvatars.has(conv.id)) {
                    setLoadingAvatars(prev => new Set(prev).add(conv.id));
                    const url = await getAvatarUrl(avatarToLoad);
                    if (url) {
                        setAvatarCache(prev => new Map(prev).set(conv.id, url));
                    }
                    setLoadingAvatars(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(conv.id);
                        return newSet;
                    });
                }
            }
        };
        loadAvatars();
    }, [conversations, currentUserId]);

    if (conversations.length === 0) {
        return (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm">
                Aucune conversation
            </div>
        );
    }

    return (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {conversations.map((conversation) => {
                const isActive = conversation.id === currentConversationId;
                const hasUnread = (conversation.unreadCount || 0) > 0;

                let displayName = 'Conversation';
                let displayAvatar = conversation.groupAvatar;

                if (conversation.isGroup) {
                    displayName = conversation.groupName || 'Groupe';
                    displayAvatar = avatarCache.get(conversation.id) || conversation.groupAvatar;
                } else {
                    const otherParticipant = conversation.participants.find(
                        p => p.userId !== currentUserId && p.isActive !== false
                    );

                    if (otherParticipant) {
                        displayName = otherParticipant.name || 'Utilisateur';
                        displayAvatar = avatarCache.get(conversation.id) || otherParticipant.avatar;
                    } else if (conversation.participants.length > 0) {
                        displayName = conversation.participants[0].name || 'Utilisateur';
                        displayAvatar = avatarCache.get(conversation.id) || conversation.participants[0].avatar;
                    }
                }

                let timeLabel = '';
                if (conversation.lastMessageAt) {
                    const date = new Date(conversation.lastMessageAt);
                    const now = new Date();
                    if (date.getDate() === now.getDate() && date.getMonth() === now.getMonth()) {
                        timeLabel = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                    } else if (date.getDate() === now.getDate() - 1) {
                        timeLabel = 'Hier';
                    } else {
                        timeLabel = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
                    }
                }

                return (
                    <button
                        key={conversation.id}
                        onClick={() => onSelect(conversation)}
                        className={`
                            w-full text-left px-4 py-3 transition-colors
                            ${isActive ? colors.active : 'hover:bg-gray-50 dark:hover:bg-gray-800'}
                        `}
                    >
                        <div className="flex items-start gap-3">
                            {/* ✅ Avatar de l'autre participant ou du groupe */}
                            <div className="relative flex-shrink-0">
                                {displayAvatar && displayAvatar.startsWith('http') ? (
                                    <img
                                        src={displayAvatar}
                                        alt={displayName}
                                        className="w-12 h-12 rounded-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                `https://ui-avatars.com/api/?name=${displayName.charAt(0)}&background=${colors.avatarBg}&color=fff&size=128`;
                                        }}
                                    />
                                ) : (
                                    <div className={`
                                        w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold
                                        ${conversation.isGroup ? 'bg-gradient-to-br from-purple-500 to-pink-500' : colors.gradient}
                                    `}>
                                        {displayName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                {hasUnread && (
                                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full">
                                        {conversation.unreadCount}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium text-gray-900 dark:text-white truncate">
                                        {displayName}
                                    </span>
                                    {timeLabel && (
                                        <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0 ml-2">
                                            {timeLabel}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center justify-between mt-0.5">
                                    <span className={`
                                        text-sm truncate
                                        ${hasUnread ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-500 dark:text-gray-400'}
                                    `}>
                                        {conversation.lastMessage || 'Nouvelle conversation'}
                                    </span>
                                    {conversation.isGroup && (
                                        <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0 ml-2">
                                            {conversation.participants.filter(p => p.isActive).length} membres
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}