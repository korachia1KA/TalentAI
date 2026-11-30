// src/pages/messaging/MessageBubble.tsx
import { useState } from 'react';
import { FaCheck, FaCheckDouble, FaTrash } from 'react-icons/fa';
import type { Message } from '@/types/messaging.types';

interface MessageBubbleProps {
    message: Message;
    onDelete?: (id: string) => void;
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
                ownBubble: 'bg-violet-600 text-white rounded-br-sm',
                senderName: 'text-violet-600 dark:text-violet-400',
                checkIcon: 'text-violet-300',
            };
        case 'ADMINISTRATEUR':
            return {
                ownBubble: 'bg-indigo-600 text-white rounded-br-sm',
                senderName: 'text-indigo-600 dark:text-indigo-400',
                checkIcon: 'text-indigo-300',
            };
        case 'CANDIDAT':
        default:
            return {
                ownBubble: 'bg-amber-600 text-white rounded-br-sm',
                senderName: 'text-amber-600 dark:text-amber-400',
                checkIcon: 'text-amber-300',
            };
    }
};

export function MessageBubble({ message, onDelete }: MessageBubbleProps) {
    const [showMenu, setShowMenu] = useState(false);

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
    const isOwn = message.senderId === currentUserId;
    const role = getUserRole();
    const colors = getRoleColors(role);

    const time = new Date(message.createdAt).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
    });

    return (
        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group`}>
            <div className={`max-w-[75%] relative`}>
                <div
                    className={`
                        px-4 py-2.5 rounded-2xl text-sm break-words
                        ${isOwn
                        ? colors.ownBubble
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm shadow-sm border border-gray-200 dark:border-gray-700'
                    }
                        ${message.contentType === 'SYSTEM'
                        ? 'bg-gray-100 dark:bg-gray-700 text-center text-gray-500 dark:text-gray-400 text-xs'
                        : ''
                    }
                    `}
                >
                    {!isOwn && message.senderName && (
                        <div className={`text-xs font-semibold ${colors.senderName} mb-1`}>
                            {message.senderName}
                        </div>
                    )}

                    {message.content}

                    <div className={`flex items-center gap-1 mt-1 text-[10px] ${isOwn ? colors.checkIcon : 'text-gray-400 dark:text-gray-500'}`}>
                        <span>{time}</span>
                        {isOwn && (
                            <span>
                                {message.isRead ? (
                                    <FaCheckDouble className={`w-3 h-3 ${colors.checkIcon}`} />
                                ) : message.isDelivered ? (
                                    <FaCheckDouble className={`w-3 h-3 ${colors.checkIcon} opacity-60`} />
                                ) : (
                                    <FaCheck className="w-3 h-3" />
                                )}
                            </span>
                        )}
                    </div>
                </div>

                {isOwn && onDelete && (
                    <button
                        onClick={() => {
                            if (confirm('Voulez-vous vraiment supprimer ce message ?')) {
                                onDelete(message.id);
                            }
                        }}
                        className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                        title="Supprimer"
                    >
                        <FaTrash className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>
        </div>
    );
}