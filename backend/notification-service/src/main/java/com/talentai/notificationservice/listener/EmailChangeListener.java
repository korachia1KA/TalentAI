// src/main/java/com/talentai/notificationservice/listener/EmailChangeListener.java
package com.talentai.notificationservice.listener;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentai.notificationservice.dto.NotificationRequestDTO;
import com.talentai.notificationservice.entity.TypeNotification;
import com.talentai.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmailChangeListener {

    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "email.change.requested", groupId = "notification-service")
    public void onEmailChangeRequested(String jsonMessage, Acknowledgment ack) {
        try {
            log.info("📧 Message reçu: {}", jsonMessage);

            Map<String, Object> data = objectMapper.readValue(jsonMessage, Map.class);

            String utilisateurId = (String) data.get("utilisateurId");
            String email = (String) data.get("email");
            String prenom = (String) data.getOrDefault("prenom", "Utilisateur");
            String newEmail = (String) data.get("newEmail");
            String tokenUrl = (String) data.get("tokenUrl");

            NotificationRequestDTO request = NotificationRequestDTO.builder()
                    .destinataireId(UUID.fromString(utilisateurId))
                    .destinataireEmail(newEmail)
                    .type(TypeNotification.CHANGEMENT_EMAIL)
                    .contexte(Map.of(
                            "prenom", prenom,
                            "ancienEmail", email,
                            "nouvelEmail", newEmail,
                            "lienVerification", tokenUrl,
                            // ✅ DONNÉES IN-APP
                            "email", email,
                            "unsubscribe_link", "mailto:support@talentai.com?subject=Desabonnement"
                    ))
                    .build();

            notificationService.creerEtEnvoyer(request);
            log.info("✅ Email de changement d'email envoyé à: {}", newEmail);
            ack.acknowledge();

        } catch (Exception e) {
            log.error("❌ Erreur: {}", e.getMessage(), e);
            ack.acknowledge();
        }
    }
}