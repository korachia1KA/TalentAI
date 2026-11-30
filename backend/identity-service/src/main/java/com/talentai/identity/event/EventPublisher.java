// src/main/java/com/talentai/identity/event/EventPublisher.java
package com.talentai.identity.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EventPublisher {

    private static final String TOPIC_VERIFICATION_EMAIL = "email.verification";
    private static final String TOPIC_RESET_PASSWORD = "password.reset";
    private static final String TOPIC_EMAIL_CHANGE = "email.change.requested";
    private static final String TOPIC_NOUVEAU_RECRUTEUR = "nouveau.recruteur";  // ✅ AJOUTER

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publierVerificationEmail(EmailVerificationEvent event) {
        log.info("📤 Publication evenement verification_email pour utilisateurId={}", event.getUtilisateurId());
        kafkaTemplate.send(TOPIC_VERIFICATION_EMAIL, event.getUtilisateurId().toString(), event);
    }

    public void publierResetMotDePasse(PasswordResetRequestedEvent event) {
        log.info("📤 Publication evenement password_reset pour utilisateurId={}", event.getUtilisateurId());
        kafkaTemplate.send(TOPIC_RESET_PASSWORD, event.getUtilisateurId().toString(), event);
    }
    public void publierNouveauRecruteur(NouveauRecruteurEvent event) {
        log.info("📤 Publication evenement nouveau_recruteur pour recruteurId={}", event.getRecruteurId());
        kafkaTemplate.send(TOPIC_NOUVEAU_RECRUTEUR, event.getRecruteurId().toString(), event);
    }
    public void publierEmailChangeRequested(EmailChangeRequestedEvent event) {
        log.info("📤 Publication evenement email_change.requested pour utilisateurId={}", event.getUtilisateurId());
        kafkaTemplate.send(TOPIC_EMAIL_CHANGE, event.getUtilisateurId().toString(), event);
    }
}