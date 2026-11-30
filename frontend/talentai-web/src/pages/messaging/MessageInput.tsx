// src/pages/messaging/MessageInput.tsx
import { useState, useRef, useEffect } from 'react';
import { FaPaperPlane, FaSmile } from 'react-icons/fa';

interface MessageInputProps {
    onSend: (content: string) => Promise<void>;
    onTyping?: (isTyping: boolean) => void;
    disabled?: boolean;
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
                ring: 'focus:ring-violet-500',
                button: 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/25',
            };
        case 'ADMINISTRATEUR':
            return {
                ring: 'focus:ring-indigo-500',
                button: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25',
            };
        case 'CANDIDAT':
        default:
            return {
                ring: 'focus:ring-amber-500',
                button: 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-500/25',
            };
    }
};

export function MessageInput({ onSend, onTyping, disabled }: MessageInputProps) {
    const [content, setContent] = useState('');
    const [isSending, setIsSending] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const role = getUserRole();
    const colors = getRoleColors(role);

    // Ajuster automatiquement la hauteur
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
        }
    }, [content]);

    const handleTyping = () => {
        if (onTyping) {
            onTyping(true);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
            typingTimeoutRef.current = setTimeout(() => {
                onTyping(false);
            }, 2000);
        }
    };

    const handleSend = async () => {
        const trimmed = content.trim();
        if (!trimmed || isSending || disabled) return;

        setIsSending(true);
        try {
            await onSend(trimmed);
            setContent('');
            if (inputRef.current) {
                inputRef.current.style.height = 'auto';
            }
            if (onTyping) {
                onTyping(false);
            }
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
            <div className="flex items-end gap-2">
                <button
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title="Émoticône"
                >
                    <FaSmile className="w-5 h-5" />
                </button>

                <textarea
                    ref={inputRef}
                    value={content}
                    onChange={(e) => {
                        setContent(e.target.value);
                        handleTyping();
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={disabled ? 'Chargement...' : 'Écrivez votre message...'}
                    disabled={disabled || isSending}
                    rows={1}
                    className={`flex-1 resize-none px-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 ${colors.ring} transition-all min-h-[44px] max-h-[120px]`}
                />

                <button
                    onClick={handleSend}
                    disabled={!content.trim() || isSending || disabled}
                    className={`
                        p-3 rounded-xl transition-all flex-shrink-0
                        ${content.trim() && !isSending && !disabled
                        ? colors.button
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    }
                    `}
                >
                    <FaPaperPlane className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}