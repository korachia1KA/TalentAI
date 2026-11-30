import apiClient from './client';
import type {
    Conversation,
    Message,
    MessageRequest,
    CreateConversationRequest,
    CreateGroupRequest,
} from '@/types/messaging.types';

export const messagingApi = {
    // ============================================================
    // CONVERSATIONS
    // ============================================================

    /**
     * Récupérer toutes les conversations d'un utilisateur
     */
    getConversations: async (userId: string): Promise<Conversation[]> => {
        const { data } = await apiClient.get(`/conversations/user/${userId}`);
        return data;
    },

    /**
     * Créer une conversation directe
     */
    createDirectConversation: async (userId1: string, userId2: string): Promise<Conversation> => {
        const { data } = await apiClient.post(
            `/conversations/direct?userId1=${userId1}&userId2=${userId2}`
        );
        return data;
    },

    /**
     * Créer un groupe
     */
    createGroup: async (request: CreateGroupRequest): Promise<Conversation> => {
        const { data } = await apiClient.post(
            `/conversations/group?groupName=${encodeURIComponent(request.groupName)}&createdBy=${request.createdBy}`,
            request.participantIds
        );
        return data;
    },

    /**
     * Ajouter un participant à un groupe
     */
    addParticipant: async (conversationId: string, userId: string, adminId: string): Promise<Conversation> => {
        const { data } = await apiClient.post(
            `/conversations/${conversationId}/participants?userId=${userId}&adminId=${adminId}`
        );
        return data;
    },

    /**
     * Quitter une conversation
     */
    leaveConversation: async (conversationId: string, userId: string): Promise<void> => {
        await apiClient.delete(`/conversations/${conversationId}/participants/${userId}`);
    },

    // ============================================================
    // MESSAGES
    // ============================================================

    /**
     * Envoyer un message
     */
    sendMessage: async (request: MessageRequest): Promise<Message> => {
        const { data } = await apiClient.post('/messages', request);
        return data;
    },

    /**
     * Récupérer les messages d'une conversation
     */
    getMessages: async (
        conversationId: string,
        page: number = 0,
        size: number = 20
    ): Promise<{ content: Message[]; totalElements: number; totalPages: number }> => {
        const { data } = await apiClient.get(
            `/messages/conversation/${conversationId}?page=${page}&size=${size}`
        );
        return data;
    },

    /**
     * Récupérer les messages avant un ID
     */
    getMessagesBefore: async (
        conversationId: string,
        beforeId: string,
        page: number = 0,
        size: number = 20
    ): Promise<{ content: Message[]; totalElements: number; totalPages: number }> => {
        const { data } = await apiClient.get(
            `/messages/conversation/${conversationId}/before/${beforeId}?page=${page}&size=${size}`
        );
        return data;
    },

    /**
     * Marquer tous les messages comme lus
     */
    markAllAsRead: async (conversationId: string, userId: string): Promise<void> => {
        await apiClient.patch(`/messages/conversation/${conversationId}/read?userId=${userId}`);
    },

    /**
     * Supprimer un message
     */
    deleteMessage: async (messageId: string, userId: string): Promise<void> => {
        await apiClient.delete(`/messages/${messageId}?userId=${userId}`);
    },
};