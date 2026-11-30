package com.talentai.messaging.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketService {

    private final SimpMessageSendingOperations messagingTemplate;

    public void sendMessageToUser(String userId, String destination, Object payload) {
        try {
            String userDestination = "/user/" + userId + destination;
            messagingTemplate.convertAndSend(userDestination, payload);
            log.debug("📨 Message envoyé à l'utilisateur {} sur {}", userId, userDestination);
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi du message à l'utilisateur {}: {}", userId, e.getMessage());
        }
    }

    public void sendMessageToConversation(String conversationId, String destination, Object payload) {
        try {
            String topicDestination = "/topic/conversations/" + conversationId + destination;
            messagingTemplate.convertAndSend(topicDestination, payload);
            log.debug("📨 Message envoyé à la conversation {} sur {}", conversationId, topicDestination);
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi du message à la conversation {}: {}", conversationId, e.getMessage());
        }
    }

    public void sendTypingEvent(String conversationId, Object payload) {
        try {
            String destination = "/topic/conversations/" + conversationId + "/typing";
            messagingTemplate.convertAndSend(destination, payload);
            log.debug("⌨️ Typing event envoyé à la conversation {}", conversationId);
        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi du typing event: {}", e.getMessage());
        }
    }
}