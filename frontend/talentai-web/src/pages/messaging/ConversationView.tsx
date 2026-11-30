// src/pages/messaging/ConversationView.tsx
import { useEffect, useRef, useState } from 'react';
import { useMessaging } from '@/context/MessagingContext';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { FaEllipsisV, FaUsers, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { fileApi } from '@/api/fileApi';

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
                spinner: 'border-violet-500',
                gradient: 'bg-gradient-to-br from-violet-500 to-purple-600',
                avatarBg: '6366f1',
            };
        case 'ADMINISTRATEUR':
            return {
                spinner: 'border-indigo-500',
                gradient: 'bg-gradient-to-br from-indigo-500 to-blue-600',
                avatarBg: '4f46e5',
            };
        case 'CANDIDAT':
        default:
            return {
                spinner: 'border-amber-500',
                gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
                avatarBg: 'f59e0b',
            };
    }
};

export function ConversationView() {
    const navigate = useNavigate();
    const {
        currentConversation,
        messages,
        loading,
        sendMessage,
        loadMoreMessages,
        leaveConversation,
        deleteMessage,
        sendTyping,
    } = useMessaging();

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [showMenu, setShowMenu] = useState(false);
    const [isAtTop, setIsAtTop] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    const role = getUserRole();
    const colors = getRoleColors(role);

    const getUserId = () => {
        try {
            const userStr = localStorage.getItem('talentai_user');
            if (userStr) {
                const user = JSON.parse(userStr);
                return user?.userId || null;
            }
            return null;
        } catch (error) {
            console.error('❌ Erreur récupération userId depuis localStorage:', error);
            return null;
        }
    };

    const currentUserId = getUserId();

    const getAvatarUrlFromParticipant = async (avatar: string | undefined): Promise<string | null> => {
        if (!avatar) return null;

        if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
            return avatar;
        }

        try {
            return await fileApi.getFileHttpUrl(avatar);
        } catch (error) {
            console.error('❌ Erreur récupération avatar:', error);
            return null;
        }
    };

    useEffect(() => {
        if (!currentConversation) return;

        let avatar = null;

        if (currentConversation.isGroup) {
            avatar = currentConversation.groupAvatar;
        } else {
            const otherParticipant = currentConversation.participants.find(
                p => p.userId !== currentUserId && p.isActive !== false
            );

            if (otherParticipant) {
                avatar = otherParticipant.avatar;
            } else if (currentConversation.participants.length > 0) {
                avatar = currentConversation.participants[0].avatar;
            }
        }

        if (avatar) {
            getAvatarUrlFromParticipant(avatar).then(url => {
                setAvatarUrl(url);
            });
        } else {
            setAvatarUrl(null);
        }
    }, [currentConversation, currentUserId]);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.currentTarget;
        const atTop = target.scrollTop === 0;
        setIsAtTop(atTop);

        if (atTop && !loading) {
            loadMoreMessages();
        }
    };

    if (!currentConversation) {
        return null;
    }

    let displayName = 'Conversation';
    let participantsCount = 0;
    let isOnline = false;

    if (currentConversation.isGroup) {
        displayName = currentConversation.groupName || 'Groupe';
        participantsCount = currentConversation.participants.filter(p => p.isActive).length;
    } else {
        const otherParticipant = currentConversation.participants.find(
            p => p.userId !== currentUserId && p.isActive !== false
        );

        if (otherParticipant) {
            displayName = otherParticipant.name || 'Utilisateur';
            isOnline = otherParticipant.isOnline || false;
        } else if (currentConversation.participants.length > 0) {
            displayName = currentConversation.participants[0].name || 'Utilisateur';
        }
        participantsCount = 2;
    }

    const sortedMessages = [...messages].sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        onClick={() => navigate('/messages')}
                        className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <FaArrowLeft className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>

                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={displayName}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                    `https://ui-avatars.com/api/?name=${displayName.charAt(0)}&background=${colors.avatarBg}&color=fff&size=128`;
                            }}
                        />
                    ) : (
                        <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center text-white font-bold
                            ${currentConversation.isGroup ? 'bg-gradient-to-br from-purple-500 to-pink-500' : colors.gradient}
                        `}>
                            {displayName.charAt(0).toUpperCase()}
                        </div>
                    )}

                    <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {displayName}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                            {currentConversation.isGroup ? (
                                <>
                                    <FaUsers className="w-3 h-3" />
                                    {participantsCount} membres
                                </>
                            ) : (
                                <>
                                    <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
                                    {isOnline ? 'En ligne' : 'Hors ligne'}
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <FaEllipsisV className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>

                    {showMenu && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                            {currentConversation.isGroup && (
                                <button
                                    onClick={() => setShowMenu(false)}
                                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Gérer le groupe
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    setShowMenu(false);
                                    if (confirm('Voulez-vous vraiment quitter cette conversation ?')) {
                                        leaveConversation(currentConversation.id);
                                    }
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                                {currentConversation.isGroup ? 'Quitter le groupe' : 'Supprimer la conversation'}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div
                ref={containerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-4 space-y-1 bg-gray-50 dark:bg-gray-950"
            >
                {isAtTop && loading && (
                    <div className="flex justify-center py-2">
                        <div className={`w-6 h-6 border-2 ${colors.spinner} border-t-transparent rounded-full animate-spin`} />
                    </div>
                )}

                {sortedMessages.length === 0 && !loading ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
                        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium">Aucun message</p>
                        <p className="text-xs">Soyez le premier à envoyer un message</p>
                    </div>
                ) : (
                    sortedMessages.map((message, index) => {
                        const showDate = index === 0 || (
                            new Date(message.createdAt).getDate() !== new Date(sortedMessages[index - 1].createdAt).getDate()
                        );

                        let senderName = '';
                        if (!message.isOwn && currentConversation.isGroup) {
                            const participant = currentConversation.participants.find(
                                p => p.userId === message.senderId
                            );
                            senderName = participant?.name || 'Utilisateur';
                        }

                        const messageWithSender = {
                            ...message,
                            senderName: senderName || message.senderName,
                        };

                        return (
                            <div key={message.id}>
                                {showDate && (
                                    <div className="flex justify-center py-2">
                                        <span className="px-3 py-1 text-xs text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-700 rounded-full">
                                            {new Date(message.createdAt).toLocaleDateString('fr-FR', {
                                                weekday: 'long',
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                )}
                                <MessageBubble
                                    message={messageWithSender}
                                    onDelete={() => deleteMessage(message.id)}
                                />
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <MessageInput onSend={sendMessage} onTyping={sendTyping} />
        </div>
    );
}