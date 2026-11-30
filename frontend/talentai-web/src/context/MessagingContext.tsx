// src/contexts/MessagingContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '@/context/ToastContext';
import { messagingApi } from '@/api/messagingApi';
import type { Conversation, Message, TypingEvent, ConnectionStatus } from '@/types/messaging.types';
import { Client } from '@stomp/stompjs';
// ✅ IMPORT CORRIGÉ - Utiliser l'import par défaut
import SockJS from 'sockjs-client';

interface MessagingContextValue {
    conversations: Conversation[];
    currentConversation: Conversation | null;
    messages: Message[];
    loading: boolean;
    connectionStatus: ConnectionStatus;
    unreadCount: number;
    setCurrentConversation: (conversation: Conversation | null) => void;
    sendMessage: (content: string) => Promise<void>;
    loadMoreMessages: () => Promise<void>;
    markAsRead: (conversationId: string) => Promise<void>;
    createDirectConversation: (userId: string) => Promise<Conversation>;
    createGroup: (name: string, participants: string[]) => Promise<Conversation>;
    leaveConversation: (conversationId: string) => Promise<void>;
    deleteMessage: (messageId: string) => Promise<void>;
    sendTyping: (isTyping: boolean) => void;
    refreshConversations: () => Promise<void>;
}

const MessagingContext = createContext<MessagingContextValue | null>(null);

export const useMessaging = () => {
    const context = useContext(MessagingContext);
    if (!context) {
        throw new Error('useMessaging must be used within a MessagingProvider');
    }
    return context;
};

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

const getToken = () => {
    return localStorage.getItem('talentai_access_token') || localStorage.getItem('talentai_token');
};

const isUserAuthenticated = () => {
    const token = getToken();
    const user = getUserFromLocalStorage();
    return !!(token && user?.userId);
};

export const MessagingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { notifier } = useToast();

    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('DISCONNECTED');
    const [unreadCount, setUnreadCount] = useState(0);

    const stompClientRef = useRef<Client | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const messagesPageRef = useRef(0);
    const hasMoreMessagesRef = useRef(true);

    const getUser = useCallback(() => {
        return getUserFromLocalStorage();
    }, []);

    const getUserId = useCallback(() => {
        const user = getUser();
        return user?.userId || null;
    }, [getUser]);

    const checkAuth = useCallback(() => {
        return isUserAuthenticated();
    }, []);

    // ============================================================
    // GESTION DES ÉVÉNEMENTS
    // ============================================================

    const handleNewMessage = useCallback((message: Message) => {
        const currentUserId = getUserId();

        setMessages(prev => {
            if (prev.some(m => m.id === message.id)) {
                return prev;
            }
            return [...prev, { ...message, isOwn: message.senderId === currentUserId }];
        });

        setConversations(prev =>
            prev.map(c =>
                c.id === message.conversationId
                    ? { ...c, lastMessage: message.content, lastMessageAt: message.createdAt }
                    : c
            )
        );

        if (message.senderId !== currentUserId) {
            setUnreadCount(prev => prev + 1);
        }
    }, [getUserId]);

    const handleMessagesRead = useCallback((data: { conversationId: string; userId: string }) => {
        const currentUserId = getUserId();
        if (data.userId === currentUserId) {
            setMessages(prev =>
                prev.map(m =>
                    m.conversationId === data.conversationId
                        ? { ...m, isRead: true }
                        : m
                )
            );
            setUnreadCount(0);
            setConversations(prev =>
                prev.map(c =>
                    c.id === data.conversationId
                        ? { ...c, unreadCount: 0 }
                        : c
                )
            );
        }
    }, [getUserId]);

    const handleTypingEvent = useCallback((event: TypingEvent) => {
        console.log(`⌨️ ${event.userName} est en train d'écrire...`);
    }, []);

    const sendTyping = useCallback((isTyping: boolean) => {
        const stompClient = stompClientRef.current;
        if (!stompClient || !stompClient.connected || !currentConversation) {
            return;
        }

        const userId = getUserId();
        if (!userId) return;

        const user = getUser();
        const userName = user ? `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Utilisateur' : 'Utilisateur';

        const event: TypingEvent = {
            conversationId: currentConversation.id,
            userId: userId,
            userName: userName,
            isTyping: isTyping,
        };

        stompClient.publish({
            destination: '/app/chat.typing',
            body: JSON.stringify(event),
        });
    }, [currentConversation, getUserId, getUser]);

    // ============================================================
    // ENVOYER UN MESSAGE
    // ============================================================

    const sendMessage = useCallback(async (content: string) => {
        if (!checkAuth() || !currentConversation) {
            notifier?.('erreur', 'Impossible d\'envoyer le message');
            return;
        }

        const userId = getUserId();
        if (!userId) {
            notifier?.('erreur', 'Utilisateur non identifié');
            return;
        }

        if (!content.trim()) {
            notifier?.('erreur', 'Le message ne peut pas être vide');
            return;
        }

        try {
            const request = {
                conversationId: currentConversation.id,
                senderId: userId,
                content: content.trim(),
                contentType: 'TEXT' as const,
            };

            const message = await messagingApi.sendMessage(request);

            setMessages(prev => [
                ...prev,
                { ...message, isOwn: true }
            ]);

            setConversations(prev =>
                prev.map(c =>
                    c.id === currentConversation.id
                        ? {
                            ...c,
                            lastMessage: content.trim(),
                            lastMessageAt: new Date().toISOString(),
                        }
                        : c
                )
            );

            const stompClient = stompClientRef.current;
            if (stompClient && stompClient.connected) {
                stompClient.publish({
                    destination: '/app/chat.sendMessage',
                    body: JSON.stringify(request),
                });
            }

        } catch (error) {
            console.error('❌ Erreur envoi message:', error);
            notifier?.('erreur', 'Erreur lors de l\'envoi du message');
        }
    }, [checkAuth, getUserId, currentConversation, notifier]);

    // ============================================================
    // CHARGEMENT DES CONVERSATIONS
    // ============================================================

    const refreshConversations = useCallback(async () => {
        if (!checkAuth()) {
            console.log('⏭️ refreshConversations ignoré - utilisateur non authentifié');
            return;
        }

        const userId = getUserId();
        if (!userId) {
            console.log('⏭️ refreshConversations ignoré - userId manquant');
            return;
        }

        try {
            setLoading(true);
            const data = await messagingApi.getConversations(userId);
            setConversations(data);

            const totalUnread = data.reduce((sum, conv) => sum + (conv.unreadCount || 0), 0);
            setUnreadCount(totalUnread);
        } catch (error) {
            console.error('❌ Erreur chargement conversations:', error);
        } finally {
            setLoading(false);
        }
    }, [checkAuth, getUserId]);

    // ============================================================
    // CHARGEMENT DES MESSAGES
    // ============================================================

    const loadMessages = useCallback(async (conversationId: string, page: number = 0) => {
        if (!checkAuth()) return;

        const userId = getUserId();

        try {
            setLoading(true);
            const response = await messagingApi.getMessages(conversationId, page, 20);

            const messagesWithOwn = response.content.map(msg => ({
                ...msg,
                isOwn: msg.senderId === userId,
            }));

            if (page === 0) {
                setMessages(messagesWithOwn);
                messagesPageRef.current = 0;
            } else {
                setMessages(prev => [...messagesWithOwn, ...prev]);
                messagesPageRef.current = page;
            }

            hasMoreMessagesRef.current = response.totalPages > page + 1;
        } catch (error) {
            console.error('❌ Erreur chargement messages:', error);
        } finally {
            setLoading(false);
        }
    }, [checkAuth, getUserId]);

    const loadMoreMessages = useCallback(async () => {
        if (!currentConversation || !hasMoreMessagesRef.current || loading) return;
        await loadMessages(currentConversation.id, messagesPageRef.current + 1);
    }, [currentConversation, loading, loadMessages]);

    // ============================================================
    // POLLING DE FALLBACK
    // ============================================================

    useEffect(() => {
        let intervalId: NodeJS.Timeout | null = null;

        if (connectionStatus !== 'CONNECTED' && currentConversation) {
            console.log('🔄 Polling des messages (fallback)');
            intervalId = setInterval(() => {
                loadMessages(currentConversation.id, 0);
            }, 3000);
        }

        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [connectionStatus, currentConversation, loadMessages]);

    // ============================================================
    // MARQUER COMME LU
    // ============================================================

    const markAsRead = useCallback(async (conversationId: string) => {
        if (!checkAuth()) return;

        const userId = getUserId();
        if (!userId) return;

        try {
            await messagingApi.markAllAsRead(conversationId, userId);

            setMessages(prev =>
                prev.map(m =>
                    m.conversationId === conversationId
                        ? { ...m, isRead: true }
                        : m
                )
            );

            setConversations(prev =>
                prev.map(c =>
                    c.id === conversationId
                        ? { ...c, unreadCount: 0 }
                        : c
                )
            );

            const stompClient = stompClientRef.current;
            if (stompClient && stompClient.connected) {
                stompClient.publish({
                    destination: `/app/chat.markRead/${conversationId}`,
                });
            }

        } catch (error) {
            console.error('❌ Erreur marquage comme lu:', error);
        }
    }, [checkAuth, getUserId]);

    // ============================================================
    // CRÉER UNE CONVERSATION
    // ============================================================

    const createDirectConversation = useCallback(async (targetUserId: string) => {
        if (!checkAuth()) {
            throw new Error('Non authentifié');
        }

        const userId = getUserId();
        if (!userId) {
            throw new Error('Utilisateur non identifié');
        }

        try {
            const conversation = await messagingApi.createDirectConversation(
                userId,
                targetUserId
            );

            setConversations(prev => {
                const exists = prev.some(c => c.id === conversation.id);
                if (exists) return prev;
                return [conversation, ...prev];
            });

            return conversation;
        } catch (error) {
            console.error('❌ Erreur création conversation:', error);
            throw error;
        }
    }, [checkAuth, getUserId]);

    const createGroup = useCallback(async (groupName: string, participantIds: string[]) => {
        if (!checkAuth()) {
            throw new Error('Non authentifié');
        }

        const userId = getUserId();
        if (!userId) {
            throw new Error('Utilisateur non identifié');
        }

        try {
            const conversation = await messagingApi.createGroup({
                groupName,
                createdBy: userId,
                participantIds,
            });

            setConversations(prev => [conversation, ...prev]);
            return conversation;
        } catch (error) {
            console.error('❌ Erreur création groupe:', error);
            throw error;
        }
    }, [checkAuth, getUserId]);

    // ============================================================
    // QUITTER / SUPPRIMER
    // ============================================================

    const leaveConversation = useCallback(async (conversationId: string) => {
        if (!checkAuth()) return;

        const userId = getUserId();
        if (!userId) return;

        try {
            await messagingApi.leaveConversation(conversationId, userId);

            setConversations(prev => prev.filter(c => c.id !== conversationId));

            if (currentConversation?.id === conversationId) {
                setCurrentConversation(null);
                setMessages([]);
            }

            notifier?.('succes', 'Vous avez quitté la conversation');
        } catch (error) {
            console.error('❌ Erreur départ conversation:', error);
            notifier?.('erreur', 'Erreur lors du départ');
        }
    }, [checkAuth, getUserId, currentConversation, notifier]);

    const deleteMessage = useCallback(async (messageId: string) => {
        if (!checkAuth()) return;

        const userId = getUserId();
        if (!userId) return;

        try {
            await messagingApi.deleteMessage(messageId, userId);
            setMessages(prev => prev.filter(m => m.id !== messageId));
        } catch (error) {
            console.error('❌ Erreur suppression message:', error);
            notifier?.('erreur', 'Erreur lors de la suppression');
        }
    }, [checkAuth, getUserId, notifier]);

    // ============================================================
    // CHANGER DE CONVERSATION
    // ============================================================

    const handleSetCurrentConversation = useCallback((conversation: Conversation | null) => {
        if (currentConversation?.id === conversation?.id) return;

        setCurrentConversation(conversation);
        setMessages([]);
        messagesPageRef.current = 0;
        hasMoreMessagesRef.current = true;

        if (conversation) {
            loadMessages(conversation.id, 0);
            markAsRead(conversation.id);
        }
    }, [currentConversation, loadMessages, markAsRead]);

    // ============================================================
    // CONNEXION WEBSOCKET - VERSION CORRIGÉE
    // ============================================================

    const connectWebSocket = useCallback(() => {
        if (!checkAuth()) {
            console.log('🔌 Non authentifié, WebSocket non connecté');
            return;
        }

        const token = getToken();
        if (!token) {
            console.log('🔌 Pas de token, WebSocket non connecté');
            return;
        }

        try {
            console.log('🔌 Connexion WebSocket STOMP...');
            setConnectionStatus('CONNECTING');

            // ✅ Version 1: Avec SockJS (import corrigé)
            // const socket = new SockJS('http://localhost:8089/ws');
            // const stompClient = new Client({
            //     webSocketFactory: () => socket,
            //     ...
            // });

            // ✅ Version 2: Sans SockJS (RECOMMANDÉ - plus simple)
            const stompClient = new Client({
                brokerURL: 'ws://localhost:8089/ws',
                reconnectDelay: 5000,
                heartbeatIncoming: 4000,
                heartbeatOutgoing: 4000,
                connectHeaders: {
                    Authorization: `Bearer ${token}`
                },
                onConnect: () => {
                    console.log('✅ WebSocket STOMP connecté !');
                    setConnectionStatus('CONNECTED');

                    // ✅ S'abonner aux queues
                    stompClient.subscribe('/user/queue/messages', (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.log('📨 Message reçu en temps réel:', data);
                            handleNewMessage(data);
                        } catch (error) {
                            console.error('❌ Erreur parsing message:', error);
                        }
                    });

                    stompClient.subscribe('/user/queue/read-receipts', (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.log('📖 Accusé de lecture reçu:', data);
                            handleMessagesRead(data);
                        } catch (error) {
                            console.error('❌ Erreur parsing read receipt:', error);
                        }
                    });

                    stompClient.subscribe('/user/queue/typing', (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            handleTypingEvent(data);
                        } catch (error) {
                            console.error('❌ Erreur parsing typing event:', error);
                        }
                    });

                    // ✅ Marquer l'utilisateur comme connecté
                    refreshConversations();
                },
                onDisconnect: () => {
                    console.log('🔌 WebSocket STOMP déconnecté');
                    setConnectionStatus('DISCONNECTED');
                    // Tentative de reconnexion après 3 secondes
                    setTimeout(() => {
                        connectWebSocket();
                    }, 3000);
                },
                onStompError: (frame) => {
                    console.error('❌ Erreur STOMP:', frame);
                    setConnectionStatus('RECONNECTING');
                },
                onWebSocketClose: () => {
                    console.log('🔌 WebSocket fermé');
                    setConnectionStatus('DISCONNECTED');
                },
                onWebSocketError: (error) => {
                    console.error('❌ Erreur WebSocket:', error);
                    setConnectionStatus('RECONNECTING');
                }
            });

            stompClient.activate();
            stompClientRef.current = stompClient;

        } catch (error) {
            console.error('❌ Erreur lors de la connexion WebSocket:', error);
            setConnectionStatus('DISCONNECTED');
        }
    }, [checkAuth, getToken, handleNewMessage, handleMessagesRead, handleTypingEvent, refreshConversations]);

    // ============================================================
    // EFFETS
    // ============================================================

    useEffect(() => {
        if (checkAuth()) {
            // ✅ Attendre un peu avant de se connecter
            const timer = setTimeout(() => {
                connectWebSocket();
                refreshConversations();
            }, 500);

            return () => clearTimeout(timer);
        }

        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [checkAuth, connectWebSocket, refreshConversations]);

    // ============================================================
    // VALEUR DU CONTEXTE
    // ============================================================

    const value: MessagingContextValue = {
        conversations,
        currentConversation,
        messages,
        loading,
        connectionStatus,
        unreadCount,
        setCurrentConversation: handleSetCurrentConversation,
        sendMessage,
        loadMoreMessages,
        markAsRead,
        createDirectConversation,
        createGroup,
        leaveConversation,
        deleteMessage,
        sendTyping,
        refreshConversations,
    };

    return (
        <MessagingContext.Provider value={value}>
            {children}
        </MessagingContext.Provider>
    );
};