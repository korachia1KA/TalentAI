// ============================================================
// TYPES DE BASE
// ============================================================

export interface User {
    id: string;
    email: string;
    nom: string;
    prenom: string;
    photoProfilUrl?: string;
    role?: string;
}

export interface Participant {
    userId: string;
    name: string;
    email: string;
    avatar?: string;
    isAdmin: boolean;
    isActive: boolean;
    unreadCount: number;
    lastReadAt?: string;
}

export interface Conversation {
    id: string;
    isGroup: boolean;
    groupName?: string;
    groupAvatar?: string;
    lastMessage?: string;
    lastMessageAt?: string;
    participants: Participant[];
    unreadCount?: number;
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    senderName?: string;
    receiverId?: string;
    content: string;
    contentType: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
    isRead: boolean;
    isDelivered: boolean;
    createdAt: string;
    readAt?: string;
    isOwn?: boolean;
}

// ============================================================
// DTOs POUR LES REQUÊTES
// ============================================================

export interface MessageRequest {
    conversationId: string;
    senderId: string;
    receiverId?: string;
    content: string;
    contentType?: 'TEXT' | 'IMAGE' | 'FILE';
}

export interface CreateConversationRequest {
    userId1: string;
    userId2: string;
}

export interface CreateGroupRequest {
    groupName: string;
    createdBy: string;
    participantIds: string[];
}

// ============================================================
// ÉVÉNEMENTS WEBSOCKET
// ============================================================

export interface TypingEvent {
    conversationId: string;
    userId: string;
    userName: string;
    isTyping: boolean;
}

export interface MessageEvent {
    type: 'NEW_MESSAGE' | 'MESSAGE_READ' | 'MESSAGE_DELETED' | 'USER_TYPING';
    data: any;
}

// ============================================================
// ÉTATS DE CONNEXION
// ============================================================

export type ConnectionStatus = 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED' | 'RECONNECTING';