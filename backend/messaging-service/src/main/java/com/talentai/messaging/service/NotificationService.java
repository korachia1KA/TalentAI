package com.talentai.messaging.service;

import com.talentai.messaging.dto.MessageDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final WebClient webClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Value("${services.identity-service.url}")
    private String identityServiceUrl;

    @Value("${kafka.topic.new-message}")
    private String newMessageTopic;

    /**
     * Envoyer une notification push pour un nouveau message
     */
    public void notifyNewMessage(MessageDTO message, UUID receiverId) {
        log.info("🔔 Notification de nouveau message pour l'utilisateur: {}", receiverId);

        try {
            // 1. Récupérer les infos du destinataire depuis identity-service
            Map<String, Object> userInfo = getUserInfo(receiverId);

            if (userInfo == null) {
                log.warn("⚠️ Impossible de récupérer les infos de l'utilisateur: {}", receiverId);
                return;
            }

            // 2. Préparer la notification
            Map<String, Object> notification = new HashMap<>();
            notification.put("type", "NEW_MESSAGE");
            notification.put("userId", receiverId.toString());
            notification.put("messageId", message.getId().toString());
            notification.put("conversationId", message.getConversationId().toString());
            notification.put("senderId", message.getSenderId().toString());
            notification.put("content", message.getContent());
            notification.put("timestamp", message.getCreatedAt().toString());
            notification.put("userEmail", userInfo.get("email"));
            notification.put("userName", userInfo.get("prenom") + " " + userInfo.get("nom"));

            // 3. Publier l'événement Kafka pour le notification-service
            kafkaTemplate.send("messaging.notification", notification);

            log.info("✅ Notification envoyée pour le message: {}", message.getId());

        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi de la notification: {}", e.getMessage());
        }
    }

    /**
     * Notifier le changement de statut d'un message (lu/délivré)
     */
    public void notifyMessageStatusUpdate(UUID messageId, UUID userId, String status) {
        log.info("📊 Notification de changement de statut: {} pour le message {}", status, messageId);

        try {
            Map<String, Object> event = new HashMap<>();
            event.put("type", "MESSAGE_STATUS_UPDATE");
            event.put("messageId", messageId.toString());
            event.put("userId", userId.toString());
            event.put("status", status);
            event.put("timestamp", java.time.LocalDateTime.now().toString());

            kafkaTemplate.send("messaging.status", event);

        } catch (Exception e) {
            log.error("❌ Erreur lors de l'envoi de la notification de statut: {}", e.getMessage());
        }
    }

    /**
     * Récupérer les infos d'un utilisateur depuis identity-service
     */
    private Map<String, Object> getUserInfo(UUID userId) {
        try {
            String url = identityServiceUrl + "/api/v1/users/" + userId.toString();

            return webClient.get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

        } catch (Exception e) {
            log.error("❌ Erreur lors de la récupération des infos utilisateur: {}", e.getMessage());
            return null;
        }
    }
}